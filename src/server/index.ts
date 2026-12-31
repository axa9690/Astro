/**
 * Outer layer: intake form + PDF endpoint.
 *
 *   npm run serve            → http://127.0.0.1:3000
 *   POST /api/report         → application/pdf   (JSON body: person details + language)
 *   POST /api/report?format=json → the computed ReportData (debugging)
 *
 *   GET  /terms /privacy /contact   → compliance pages (./pages.ts, src/site/pages/)
 *   GET  /api/checkout-config   → { paymentsEnabled, priceInr, listPriceInr, mode }   (public facts only)
 *   POST /api/validate-coupon   → { valid, token? }                      (100%-off codes, server-side only)
 *   POST /api/create-order      → { bypassed, token } or { order_id, payment_session_id }
 *   GET  /api/verify-order      → { paid, status }                       (asks Cashfree; or checks a free token)
 *   POST /api/cashfree-webhook  → logs paid orders (signature checked)
 *   POST /api/feedback          → { ok: true }                          (rating 1-5 + optional comment, emailed to our own Gmail)
 *
 * No database. Nothing from the request is stored or logged. The email address is used once, to mail the finished PDF
 * (../lib/mailer.ts), and is then dropped; the phone number only goes to Cashfree.
 * Payments live in ./payments.ts. With PAYMENTS_ENABLED=false (the default) the PDF is open, as before.
 */
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { Browser } from 'playwright';
import { generateReportPdf, launchBrowser } from '../generate-pdf';
import { buildReport, validatePersonInput, type PersonInput, type QuizAnswers } from '../engine/build-report';
import { detectChartStyle } from '../engine/chart-style';
import { summarize } from '../engine/summary';
import { searchPlaces, warmPlaces } from '../engine/places';
import { reportFileName } from '../lib/filename';
import { personalizeReport } from '../engine/personalize';
import { LANGS, validateReport, type Lang } from '../types/report';
import {
  PaymentError, cleanPhone, couponValid, createCashfreeOrder, describeWebhook, detailsHash, issueToken, loadPaymentsConfig,
  orderPaidFor, orderStatus, tokenReason, tokenValid, webhookSignatureValid, type FetchLike, type PaymentsConfig,
} from './payments';
import { cleanComment, createMailer, createSentGuard, loadMailerConfig, validEmail, type FeedbackInput, type Mailer, type SentGuard } from '../lib/mailer';
import { loadBusiness, loadPages, type Business } from './pages';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const MAX_BODY = 16 * 1024;
const MAX_PARALLEL_PDFS = 2;
const RATE_LIMIT = { windowMs: 60_000, max: 10 };

// ── the website (src/site) is served from an allow-list built at start-up: no request path ever reaches the file system ──
const SITE = path.join(HERE, '../site');
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.woff2': 'font/woff2', '.png': 'image/png',
};
/** Strict by default. Only when payments are on does it allow Cashfree's checkout script and its pages. */
function siteCsp(payments: boolean): string {
  const cf = payments ? ' https://*.cashfree.com' : '';
  return (
    `default-src 'self'; script-src 'self'${payments ? ' https://sdk.cashfree.com' : ''}; style-src 'self' 'unsafe-inline'; font-src 'self'; ` +
    `img-src 'self' data: blob:${cf}; connect-src 'self'${cf}; frame-src ${payments ? 'https://*.cashfree.com' : "'none'"}; ` +
    `object-src 'none'; base-uri 'none'; form-action ${payments ? "'self' https://*.cashfree.com" : "'none'"}; frame-ancestors 'none'`
  );
}
async function siteAssets(): Promise<Map<string, { file: string; type: string }>> {
  const map = new Map<string, { file: string; type: string }>();
  for (const name of await readdir(SITE)) {
    const ext = path.extname(name);
    if (['.css', '.js', '.json', '.png'].includes(ext)) map.set(`/${name}`, { file: path.join(SITE, name), type: TYPES[ext]! });
  }
  for (const name of await readdir(path.join(SITE, 'fonts'))) {
    if (name.endsWith('.woff2')) map.set(`/fonts/${name}`, { file: path.join(SITE, 'fonts', name), type: TYPES['.woff2']! });
  }
  // UI dictionaries: /i18n/en.json, te.json, hi.json, ta.json (only these four names)
  for (const code of LANGS) {
    const file = path.join(SITE, 'i18n', `${code}.json`);
    await readFile(file); // fails at start-up, not on first visit, if a dictionary is missing
    map.set(`/i18n/${code}.json`, { file, type: TYPES['.json']! });
  }
  return map;
}

// ── tiny helpers ──
class HttpError extends Error {
  constructor(readonly status: number, readonly errors: string[]) {
    super(errors.join('; '));
  }
}

function send(res: ServerResponse, status: number, body: string | Buffer, headers: Record<string, string>): void {
  res.writeHead(status, {
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'no-referrer',
    'cache-control': 'no-store',
    ...headers,
  });
  res.end(body);
}
const sendJson = (res: ServerResponse, status: number, value: unknown): void =>
  send(res, status, JSON.stringify(value), { 'content-type': 'application/json; charset=utf-8' });

async function readJson(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size > MAX_BODY) throw new HttpError(413, ['Request body too large']);
    chunks.push(chunk as Buffer);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new HttpError(400, ['Body must be valid JSON']);
  }
}

async function readRaw(req: IncomingMessage, max = 64 * 1024): Promise<string> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size > max) throw new HttpError(413, ['Request body too large']);
    chunks.push(chunk as Buffer);
  }
  return Buffer.concat(chunks).toString('utf8');
}

// ── rate limit (per client address, in memory) ──
const hits = new Map<string, number[]>();
const searchHits = new Map<string, number[]>();
const orderHits = new Map<string, number[]>();
const couponHits = new Map<string, number[]>();
const verifyHits = new Map<string, number[]>();
const hookHits = new Map<string, number[]>();
const feedbackHits = new Map<string, number[]>();
/** Every feedback mail uses the same Gmail quota as the reports, so the whole site is capped too (per instance). */
const FEEDBACK_SITE_MAX_PER_HOUR = 100;
const feedbackSiteHits: number[] = [];
function feedbackSiteFull(): boolean {
  const now = Date.now();
  while (feedbackSiteHits.length && now - feedbackSiteHits[0]! > 3600_000) feedbackSiteHits.shift();
  if (feedbackSiteHits.length >= FEEDBACK_SITE_MAX_PER_HOUR) return true;
  feedbackSiteHits.push(now);
  return false;
}
function overLimit(table: Map<string, number[]>, ip: string, max: number): boolean {
  const now = Date.now();
  const recent = (table.get(ip) ?? []).filter((t) => now - t < RATE_LIMIT.windowMs);
  recent.push(now);
  table.set(ip, recent);
  return recent.length > max;
}
const limited = (ip: string): boolean => overLimit(hits, ip, RATE_LIMIT.max);
/** City search is cheap; typing fires several requests, so it gets its own, wider limit. */
const searchLimited = (ip: string): boolean => overLimit(searchHits, ip, 240);

/**
 * The client address. Behind Cloud Run or another single trusted proxy set TRUST_PROXY=1: the address that proxy added
 * (last entry of X-Forwarded-For) is used, because every request otherwise appears to come from the proxy itself.
 */
function clientIp(req: IncomingMessage): string {
  if (process.env['TRUST_PROXY'] === '1') {
    const fwd = req.headers['x-forwarded-for'];
    const last = (Array.isArray(fwd) ? fwd.join(',') : fwd ?? '').split(',').pop()?.trim();
    if (last) return last.slice(0, 64);
  }
  return req.socket.remoteAddress ?? 'unknown';
}

// ── shared browser + small queue ──
let browserPromise: Promise<Browser> | null = null;
async function getBrowser(): Promise<Browser> {
  if (browserPromise) {
    const b = await browserPromise;
    if (b.isConnected()) return b;
  }
  browserPromise = launchBrowser();
  return browserPromise;
}
let running = 0;
const waiting: (() => void)[] = [];
async function withSlot<T>(fn: () => Promise<T>): Promise<T> {
  if (running >= MAX_PARALLEL_PDFS) await new Promise<void>((r) => waiting.push(r));
  running++;
  try {
    return await fn();
  } finally {
    running--;
    waiting.shift()?.();
  }
}

/** Copies only the known quiz fields, with the right types; validation of the values happens in the engine. */
function parseAnswers(raw: unknown): QuizAnswers | undefined {
  if (typeof raw !== 'object' || raw === null) return undefined;
  const o = raw as Record<string, unknown>;
  const out: Record<string, string | number> = {};
  for (const k of ['focus', 'age', 'second', 'practice', 'situation', 'decision', 'holdback']) {
    if (typeof o[k] === 'string') out[k] = o[k] as string;
  }
  for (const k of ['keyMonth', 'mood']) if (typeof o[k] === 'number') out[k] = o[k] as number;
  return Object.keys(out).length ? (out as QuizAnswers) : undefined;
}

// ── request → PersonInput (explicit field copy: unknown fields are ignored) ──
function parseInput(raw: unknown, opts: { needEmail?: boolean } = {}): { person: PersonInput; lang: Lang; email: string } {
  if (typeof raw !== 'object' || raw === null) throw new HttpError(400, ['Body must be a JSON object']);
  const o = raw as Record<string, unknown>;
  const str = (k: string): string => (typeof o[k] === 'string' ? (o[k] as string) : '');
  const num = (k: string): number => (typeof o[k] === 'number' ? (o[k] as number) : NaN);
  const language = str('language') || 'en';
  if (!(LANGS as readonly string[]).includes(language)) throw new HttpError(400, ['language: en, te, hi or ta']);
  const answers = parseAnswers(o['answers']);
  const person: PersonInput = {
    name: str('name'),
    gender: str('gender') as PersonInput['gender'],
    birthDate: str('birthDate'),
    birthTime: str('birthTime'),
    placeName: str('placeName'),
    latitude: num('latitude'),
    longitude: num('longitude'),
    timeZone: str('timeZone'),
    ...(answers ? { answers } : {}),
  };
  // The website no longer asks for a chart style: an explicit value still wins, otherwise it follows the birth place.
  const asked = str('chartStyle');
  person.chartStyle = asked === 'north' || asked === 'south' ? asked : detectChartStyle(person);
  const problems: string[] = [];
  try {
    validatePersonInput(person);
  } catch (e) {
    problems.push(...(e instanceof Error ? e.message.split('\n').slice(1).map((l) => l.replace(/^- /, '')) : []));
  }
  const contact = (typeof o['contact'] === 'object' && o['contact'] !== null ? o['contact'] : {}) as Record<string, unknown>;
  const emailText = typeof contact['email'] === 'string' ? contact['email'].trim() : '';
  if (emailText && !validEmail(emailText)) problems.push('email: not a valid address');
  else if (!emailText && opts.needEmail) problems.push('email: required (the report is also sent to this address)');
  if (typeof contact['phone'] === 'string' && contact['phone'] && !/^[+\d][\d\s().-]{5,19}$/.test(contact['phone'])) {
    problems.push('phone: not a valid number');
  }
  if (problems.length) throw new HttpError(400, problems);
  return { person, lang: language as Lang, email: validEmail(emailText) ? emailText : '' };
}

interface Services {
  payments: PaymentsConfig;
  fetchImpl: FetchLike;
  mailer: Mailer;
  sent: SentGuard;
  /** The support address shown in the email (from business.json / SUPPORT_EMAIL). */
  supportEmail: () => Promise<string>;
}

/** How the visitor got access, for the confirmation line in the email and for the one-email-per-order key. */
type Access = { kind: 'order'; orderId: string } | { kind: 'coupon' } | { kind: 'launch' };

/** Who may get the full report: everyone while payments are off, otherwise a valid free token or a PAID order for these birth details. Returns how, or null. */
async function authorized(svc: Services, person: PersonInput, raw: unknown): Promise<Access | null> {
  if (!svc.payments.enabled) return { kind: 'launch' };
  const o = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  const hash = detailsHash(svc.payments, person);
  if (typeof o['accessToken'] === 'string' && tokenValid(svc.payments, o['accessToken'], hash)) {
    return { kind: tokenReason(o['accessToken']) === 'launch' ? 'launch' : 'coupon' };
  }
  if (typeof o['orderId'] === 'string' && (await orderPaidFor(svc.payments, o['orderId'], hash, svc.fetchImpl))) return { kind: 'order', orderId: o['orderId'] };
  return null;
}

/**
 * Emails the finished PDF. Every way of getting the report (PAID order, coupon, free launch) ends in /api/report, and that is the
 * only place that has both the birth details and the PDF (there is no database to keep them), so this is where the mail is sent.
 * It never waits for SMTP and never throws: a mail problem must not stop the download on screen. One mail per order and address
 * (refreshing the page does not send it again).
 */
function mailReport(svc: Services, a: { person: PersonInput; lang: Lang; email: string; access: Access; pdf: Buffer }): void {
  if (!svc.mailer.enabled || !a.email) return;
  const base = a.access.kind === 'order' ? `order:${a.access.orderId}` : `free:${detailsHash(svc.payments, a.person)}`;
  const variant = `${a.email.toLowerCase()}|${a.lang}`;
  if (!svc.sent.claim(base, variant)) return; // already sent (or being sent) to this address
  const tag = a.access.kind === 'order' ? `order=${a.access.orderId}` : a.access.kind;
  void (async () => {
    try {
      await svc.mailer.sendReport({ to: a.email, name: a.person.name, lang: a.lang, access: a.access, pdf: a.pdf, supportEmail: await svc.supportEmail() });
      console.log(`email: sent ${tag}`); // no address or name in the log
    } catch (e) {
      svc.sent.release(base, variant); // let a later try send it
      console.warn(`email: failed ${tag} (${e instanceof Error ? e.message.slice(0, 80).replace(/[\w.+'-]+@[\w.-]+/g, '<address>') : 'error'})`);
    }
  })();
}

async function handleReport(svc: Services, req: IncomingMessage, res: ServerResponse, url: URL): Promise<void> {
  const raw = await readJson(req);
  const format = url.searchParams.get('format');
  // The PDF is also emailed, so it needs a valid address. The teaser and the JSON do not.
  const { person, lang, email } = parseInput(raw, { needEmail: format === null });
  const data = buildReport(person); // contact is not copied into the report
  validateReport(data);
  if (format === 'summary') return sendJson(res, 200, summarize(data, lang)); // the free teaser, worded in the visitor's language
  // The PDF and the full JSON are the paid product.
  const access = await authorized(svc, person, raw);
  if (!access) {
    return sendJson(res, 402, { errors: ['Payment is needed to get the full report.'], code: 'payment_required' });
  }
  if (format === 'json') return sendJson(res, 200, data);

  // Optional LLM rewrite of pages 4-6 (off unless PERSONALIZE_PROVIDER is set). Any failure keeps the deterministic text.
  let final = data;
  try {
    const done = await personalizeReport(data, lang);
    validateReport(done.data);
    final = done.data;
    if (done.report.areas !== 'deterministic' || done.report.months !== 'deterministic' || done.report.notes.length) {
      console.warn(`personalize: areas=${done.report.areas} months=${done.report.months} notes=${done.report.notes.length}`); // no personal data in logs
    }
  } catch {
    console.warn('personalize: failed, using deterministic text');
  }
  const result = await withSlot(async () => generateReportPdf(await getBrowser(), final, lang));
  if (result.warnings.length) console.warn('render warnings:', result.warnings.length); // no personal data in logs
  mailReport(svc, { person, lang, email, access, pdf: Buffer.from(result.pdf) });
  send(res, 200, result.pdf, {
    'content-type': 'application/pdf',
    'content-disposition': `inline; filename="${reportFileName(person.name, lang)}"`,
  });
}

// ── payments ──
const checkoutConfig = (p: PaymentsConfig): unknown => ({ paymentsEnabled: p.enabled, priceInr: p.enabled ? p.priceInr : 0, listPriceInr: p.enabled ? p.listPriceInr : 0, mode: p.env });

/** Coupon check on its own, so the page can show "100% discount applied" before the button is pressed. */
async function handleValidateCoupon(svc: Services, req: IncomingMessage, res: ServerResponse): Promise<void> {
  const raw = await readJson(req);
  const { person } = parseInput(raw, { needEmail: true });
  const code = (raw as Record<string, unknown>)['coupon'];
  if (!couponValid(svc.payments, code)) return sendJson(res, 200, { valid: false });
  return sendJson(res, 200, { valid: true, token: issueToken(svc.payments, 'coupon', detailsHash(svc.payments, person)) });
}

async function handleCreateOrder(svc: Services, req: IncomingMessage, res: ServerResponse): Promise<void> {
  const raw = await readJson(req);
  const { person } = parseInput(raw, { needEmail: true }); // only valid birth details (and a valid email) can be sold
  const o = raw as Record<string, unknown>;
  const hash = detailsHash(svc.payments, person);
  // 1. launch switch: nobody pays, Cashfree is not called.
  if (!svc.payments.enabled) return sendJson(res, 200, { bypassed: true, reason: 'launch', token: issueToken(svc.payments, 'launch', hash) });
  // 2. a 100%-off coupon. A wrong code is an error, never a silent charge.
  if (typeof o['coupon'] === 'string' && o['coupon'].trim()) {
    if (!couponValid(svc.payments, o['coupon'])) throw new HttpError(400, ['That coupon code is not valid.']);
    return sendJson(res, 200, { bypassed: true, reason: 'coupon', token: issueToken(svc.payments, 'coupon', hash) });
  }
  // 3. Cashfree order.
  const contact = (typeof o['contact'] === 'object' && o['contact'] !== null ? o['contact'] : {}) as Record<string, unknown>;
  const phone = cleanPhone(o['phone'] ?? contact['phone']);
  if (!phone) throw new HttpError(400, ['Please enter a valid mobile number for the payment receipt.']);
  try {
    const order = await createCashfreeOrder(svc.payments, { hash, phone }, svc.fetchImpl);
    return sendJson(res, 200, { bypassed: false, order_id: order.orderId, payment_session_id: order.paymentSessionId });
  } catch (e) {
    if (e instanceof PaymentError) throw new HttpError(e.status, [e.message]);
    throw e;
  }
}

/** Return-page check. `?order_id=` asks Cashfree (PAID or not); `?token=` checks a free-access token's signature and expiry. */
async function handleVerifyOrder(svc: Services, res: ServerResponse, url: URL): Promise<void> {
  if (!svc.payments.enabled) return sendJson(res, 200, { paid: true, status: 'FREE_LAUNCH' });
  const token = url.searchParams.get('token');
  if (token) return sendJson(res, 200, tokenValid(svc.payments, token, null) ? { paid: true, status: 'FREE_ACCESS' } : { paid: false, status: 'INVALID_TOKEN' });
  const orderId = url.searchParams.get('order_id');
  if (!orderId) throw new HttpError(400, ['order_id or token is required']);
  try {
    const st = await orderStatus(svc.payments, orderId.slice(0, 60), svc.fetchImpl);
    return sendJson(res, 200, { paid: st.paid, status: st.status });
  } catch (e) {
    if (e instanceof PaymentError) throw new HttpError(e.status, [e.message]);
    throw e;
  }
}

/** Cashfree's server-to-server notice. It only writes a log line, so a customer who closed the tab can be found later. */
async function handleWebhook(svc: Services, req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (!svc.payments.enabled) throw new HttpError(404, ['Not found']);
  const raw = await readRaw(req); // the signature covers the raw text, not parsed JSON
  const ok = webhookSignatureValid(svc.payments, raw, req.headers['x-webhook-signature'], req.headers['x-webhook-timestamp']);
  if (!ok) throw new HttpError(401, ['Invalid signature']);
  const info = describeWebhook(raw);
  if (info && /SUCCESS/i.test(`${info.type} ${info.status}`)) console.log(`payment: ${info.type} order=${info.orderId} status=${info.status} amount=${info.amount}`);
  return sendJson(res, 200, { ok: true });
}

// ── feedback (the card on the report-ready screen) ──
const ORDER_ID_RE = /^[A-Za-z0-9_-]{1,64}$/;

/** Rating is required and must be a whole number 1-5. Comment, order_id and user_email are optional: a bad optional value is dropped, it never blocks the feedback. */
function parseFeedback(raw: unknown): FeedbackInput {
  if (typeof raw !== 'object' || raw === null) throw new HttpError(400, ['Body must be a JSON object']);
  const o = raw as Record<string, unknown>;
  const rating = o['rating'];
  if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5) throw new HttpError(400, ['rating: a whole number from 1 to 5']);
  const language = typeof o['language'] === 'string' && o['language'] ? o['language'] : 'en';
  if (!(LANGS as readonly string[]).includes(language)) throw new HttpError(400, ['language: en, te, hi or ta']);
  const orderId = typeof o['order_id'] === 'string' && ORDER_ID_RE.test(o['order_id']) ? o['order_id'] : undefined;
  const userEmail = validEmail(o['user_email']) ? o['user_email'] : undefined;
  return {
    rating,
    comment: typeof o['comment'] === 'string' ? cleanComment(o['comment']) : '',
    lang: language as Lang,
    ...(orderId ? { orderId } : {}),
    ...(userEmail ? { userEmail } : {}),
  };
}

/**
 * Emails the feedback to our own Gmail address. Nothing is stored. It is a separate request from the PDF, so a failure here
 * (SMTP down, email switched off, limits) can only show a small message on the feedback card; the report stays available.
 * Logs the rating only, never the comment, the address or the order ID.
 */
async function handleFeedback(svc: Services, req: IncomingMessage, res: ServerResponse): Promise<void> {
  const fb = parseFeedback(await readJson(req));
  if (!svc.mailer.enabled) return sendJson(res, 503, { ok: false, errors: ['Feedback is not available right now.'] });
  if (feedbackSiteFull()) return sendJson(res, 429, { ok: false, errors: ['Too much feedback right now, please try again later.'] });
  let timer: NodeJS.Timeout | undefined;
  try {
    await Promise.race([svc.mailer.sendFeedback(fb), new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error('timeout')), 15_000); })]);
  } catch (e) {
    console.warn(`feedback: failed (${e instanceof Error ? e.message.slice(0, 80).replace(/[\w.+'-]+@[\w.-]+/g, '<address>') : 'error'})`);
    return sendJson(res, 502, { ok: false, errors: ['Could not send your feedback. Please try again.'] });
  } finally {
    clearTimeout(timer);
  }
  console.log(`feedback: sent rating=${fb.rating}`);
  return sendJson(res, 200, { ok: true });
}

export interface AppOptions {
  payments?: PaymentsConfig;
  /** For tests: replaces the network call to Cashfree. */
  fetchImpl?: FetchLike;
  /** Business details shown on the legal pages. Default: src/server/business.json (+ SUPPORT_EMAIL). */
  business?: Business;
  /** For tests: replaces the Gmail mailer. Default: GMAIL_USER / GMAIL_APP_PASSWORD from the environment (off when unset). */
  mailer?: Mailer;
}

export function createApp(opts: AppOptions = {}): ReturnType<typeof createServer> {
  let formHtml: Promise<string> | null = null;
  let places: Promise<string> | null = null;
  const assets = siteAssets();
  const businessP = (async () => opts.business ?? (await loadBusiness(path.join(HERE, 'business.json'))))();
  const pages = (async () => loadPages(SITE, await businessP))();
  pages.catch(() => undefined); // a bad business.json is reported on the first page request, not as an unhandled rejection
  const svc: Services = {
    payments: opts.payments ?? loadPaymentsConfig(),
    fetchImpl: opts.fetchImpl ?? ((u, i) => fetch(u, i) as ReturnType<FetchLike>),
    mailer: opts.mailer ?? createMailer(loadMailerConfig()),
    sent: createSentGuard(),
    supportEmail: async () => { try { return (await businessP).supportEmail; } catch { return ''; } },
  };
  const csp = siteCsp(svc.payments.enabled);
  return createServer((req, res) => {
    void (async () => {
      try {
        const url = new URL(req.url ?? '/', 'http://localhost');
        if (req.method === 'GET' || req.method === 'HEAD') {
          // the quiz page and the four legal pages (a trailing slash is tolerated)
          const pagePath = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, '') : url.pathname;
          const page = (await pages).get(pagePath);
          if (page !== undefined) return send(res, 200, page, { 'content-type': TYPES['.html']!, 'content-security-policy': csp });
          const hit = (await assets).get(url.pathname);
          if (hit) {
            const cacheable = hit.type === TYPES['.woff2'] || hit.type === TYPES['.png'];
            return send(res, 200, await readFile(hit.file), {
              'content-type': hit.type,
              'content-security-policy': csp,
              ...(cacheable ? { 'cache-control': 'public, max-age=86400' } : {}),
            });
          }
        }
        if (req.method === 'GET' && url.pathname === '/classic') {
          // The plain form cannot take a payment, so while payments are on it sends people to the main site.
          if (svc.payments.enabled) return send(res, 302, '', { location: '/' });
          formHtml ??= readFile(path.join(HERE, 'form.html'), 'utf8');
          return send(res, 200, await formHtml, {
            'content-type': 'text/html; charset=utf-8',
            'content-security-policy':
              "default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' blob: data:; connect-src 'self'; frame-ancestors 'none'",
          });
        }
        if (req.method === 'GET' && url.pathname === '/api/places' && url.searchParams.has('q')) {
          if (searchLimited(clientIp(req))) throw new HttpError(429, ['Too many searches, try again in a minute']);
          const q = (url.searchParams.get('q') ?? '').slice(0, 60);
          return sendJson(res, 200, searchPlaces(q, 8));
        }
        if (req.method === 'GET' && url.pathname === '/api/places') {
          places ??= readFile(path.join(HERE, '../data/places.json'), 'utf8');
          return send(res, 200, await places, { 'content-type': 'application/json; charset=utf-8' });
        }
        if (req.method === 'GET' && url.pathname === '/health') return sendJson(res, 200, { ok: true });
        if (req.method === 'POST' && url.pathname === '/api/report') {
          if (limited(clientIp(req))) throw new HttpError(429, ['Too many requests, try again in a minute']);
          return await handleReport(svc, req, res, url);
        }
        if (req.method === 'GET' && url.pathname === '/api/checkout-config') return sendJson(res, 200, checkoutConfig(svc.payments));
        if (req.method === 'POST' && url.pathname === '/api/validate-coupon') {
          if (overLimit(couponHits, clientIp(req), 8)) throw new HttpError(429, ['Too many attempts, try again in a minute']);
          return await handleValidateCoupon(svc, req, res);
        }
        if (req.method === 'POST' && url.pathname === '/api/create-order') {
          if (overLimit(orderHits, clientIp(req), 10)) throw new HttpError(429, ['Too many requests, try again in a minute']);
          return await handleCreateOrder(svc, req, res);
        }
        if (req.method === 'GET' && url.pathname === '/api/verify-order') {
          if (overLimit(verifyHits, clientIp(req), 30)) throw new HttpError(429, ['Too many requests, try again in a minute']);
          return await handleVerifyOrder(svc, res, url);
        }
        if (req.method === 'POST' && url.pathname === '/api/feedback') {
          if (overLimit(feedbackHits, clientIp(req), 5)) throw new HttpError(429, ['Too many requests, try again in a minute']);
          return await handleFeedback(svc, req, res);
        }
        if (req.method === 'POST' && url.pathname === '/api/cashfree-webhook') {
          if (overLimit(hookHits, clientIp(req), 120)) throw new HttpError(429, ['Too many requests']);
          return await handleWebhook(svc, req, res);
        }
        throw new HttpError(404, ['Not found']);
      } catch (err) {
        if (err instanceof HttpError) return sendJson(res, err.status, { errors: err.errors });
        console.error('unhandled error:', err instanceof Error ? err.message : 'unknown');
        return sendJson(res, 500, { errors: ['Could not create the report. Please try again.'] });
      }
    })();
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  // Local convenience: read ./.env when it exists (Cloud Run and Docker set real environment variables instead).
  try {
    process.loadEnvFile('.env');
  } catch {
    /* no .env file: fine */
  }
  const payments = loadPaymentsConfig(); // throws a plain message when payments are on but something is missing
  const business = await loadBusiness(path.join(HERE, 'business.json'));
  if (!business.supportEmail) {
    if (payments.enabled) throw new Error('SUPPORT_EMAIL is required when payments are on (Cashfree reviews the Contact page). Set it in .env or Cloud Run.');
    console.warn('Warning: SUPPORT_EMAIL is not set, so the Contact page shows a placeholder.');
  }
  console.log(
    payments.enabled
      ? `Payments: ON (Cashfree ${payments.env}, INR ${payments.priceInr.toFixed(2)}${payments.listPriceInr ? ` against ${payments.listPriceInr.toFixed(2)}` : ''}, ${payments.coupons.length} coupon code(s))`
      : `Payments: OFF (free launch access${payments.coupons.length ? `, ${payments.coupons.length} coupon code(s) set but unused` : ''})`,
  );
  const mailer = createMailer(loadMailerConfig()); // throws on a half-set GMAIL_USER / GMAIL_APP_PASSWORD
  console.log(mailer.enabled ? 'Email delivery: ON (Gmail SMTP)' : 'Email delivery: OFF (set GMAIL_USER and GMAIL_APP_PASSWORD to email each report)');
  const port = Number(process.env['PORT'] ?? 3000);
  const host = process.env['HOST'] ?? '127.0.0.1';
  const server = createApp({ payments, business, mailer });
  server.listen(port, host, () => console.log(`Panchangam report server: http://${host}:${port}`));
  setTimeout(() => console.log(`City index ready: ${warmPlaces()} places`), 50);
  const stop = (): void => {
    server.close();
    void browserPromise?.then((b) => b.close()).finally(() => process.exit(0));
    if (!browserPromise) process.exit(0);
  };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}
