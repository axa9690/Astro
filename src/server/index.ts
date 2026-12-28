/**
 * Outer layer: intake form + PDF endpoint.
 *
 *   npm run serve            → http://127.0.0.1:3000
 *   POST /api/report         → application/pdf   (JSON body: person details + language)
 *   POST /api/report?format=json → the computed ReportData (debugging)
 *
 * No DB, auth or payments. Nothing from the request is stored or logged; contact details are validated and dropped.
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
import { personalizeReport } from '../engine/personalize';
import { LANGS, validateReport, type Lang } from '../types/report';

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
const SITE_CSP =
  "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; " +
  "connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
async function siteAssets(): Promise<Map<string, { file: string; type: string }>> {
  const map = new Map<string, { file: string; type: string }>();
  for (const name of await readdir(SITE)) {
    const ext = path.extname(name);
    if (name === 'index.html') map.set('/', { file: path.join(SITE, name), type: TYPES['.html']! });
    else if (['.css', '.js', '.json', '.png'].includes(ext)) map.set(`/${name}`, { file: path.join(SITE, name), type: TYPES[ext]! });
  }
  for (const name of await readdir(path.join(SITE, 'fonts'))) {
    if (name.endsWith('.woff2')) map.set(`/fonts/${name}`, { file: path.join(SITE, 'fonts', name), type: TYPES['.woff2']! });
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

// ── rate limit (per client address, in memory) ──
const hits = new Map<string, number[]>();
const searchHits = new Map<string, number[]>();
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
function parseInput(raw: unknown): { person: PersonInput; lang: Lang } {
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
  if (typeof contact['email'] === 'string' && contact['email'] && !/^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(contact['email'])) {
    problems.push('email: not a valid address');
  }
  if (typeof contact['phone'] === 'string' && contact['phone'] && !/^[+\d][\d\s().-]{5,19}$/.test(contact['phone'])) {
    problems.push('phone: not a valid number');
  }
  if (problems.length) throw new HttpError(400, problems);
  return { person, lang: language as Lang };
}

async function handleReport(req: IncomingMessage, res: ServerResponse, url: URL): Promise<void> {
  const { person, lang } = parseInput(await readJson(req));
  const data = buildReport(person); // contact is not copied into the report
  validateReport(data);
  if (url.searchParams.get('format') === 'json') return sendJson(res, 200, data);
  if (url.searchParams.get('format') === 'summary') return sendJson(res, 200, summarize(data));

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
  send(res, 200, result.pdf, {
    'content-type': 'application/pdf',
    'content-disposition': `inline; filename="Tara-Astro-Kundli-2027-${lang}.pdf"`,
  });
}

export function createApp(): ReturnType<typeof createServer> {
  let formHtml: Promise<string> | null = null;
  let places: Promise<string> | null = null;
  const assets = siteAssets();
  return createServer((req, res) => {
    void (async () => {
      try {
        const url = new URL(req.url ?? '/', 'http://localhost');
        if (req.method === 'GET' || req.method === 'HEAD') {
          const hit = (await assets).get(url.pathname);
          if (hit) {
            const cacheable = hit.type === TYPES['.woff2'] || hit.type === TYPES['.png'];
            return send(res, 200, await readFile(hit.file), {
              'content-type': hit.type,
              'content-security-policy': SITE_CSP,
              ...(cacheable ? { 'cache-control': 'public, max-age=86400' } : {}),
            });
          }
        }
        if (req.method === 'GET' && url.pathname === '/classic') {
          formHtml ??= readFile(path.join(HERE, 'form.html'), 'utf8');
          return send(res, 200, await formHtml, {
            'content-type': 'text/html; charset=utf-8',
            'content-security-policy':
              "default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' blob: data:; connect-src 'self'; frame-ancestors 'none'",
          });
        }
        if (req.method === 'GET' && url.pathname === '/api/places' && url.searchParams.has('q')) {
          if (searchLimited(req.socket.remoteAddress ?? 'unknown')) throw new HttpError(429, ['Too many searches, try again in a minute']);
          const q = (url.searchParams.get('q') ?? '').slice(0, 60);
          return sendJson(res, 200, searchPlaces(q, 8));
        }
        if (req.method === 'GET' && url.pathname === '/api/places') {
          places ??= readFile(path.join(HERE, '../data/places.json'), 'utf8');
          return send(res, 200, await places, { 'content-type': 'application/json; charset=utf-8' });
        }
        if (req.method === 'GET' && url.pathname === '/health') return sendJson(res, 200, { ok: true });
        if (req.method === 'POST' && url.pathname === '/api/report') {
          if (limited(req.socket.remoteAddress ?? 'unknown')) throw new HttpError(429, ['Too many requests, try again in a minute']);
          return await handleReport(req, res, url);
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
  const port = Number(process.env['PORT'] ?? 3000);
  const host = process.env['HOST'] ?? '127.0.0.1';
  const server = createApp();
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
