/**
 * Payments and access control for the PDF (Cashfree Hosted Checkout, web redirect, API version 2025-01-01).
 *
 * No database. Access is proven in one of three ways, all checked on the server:
 *   1. PAYMENTS_ENABLED=false  -> the PDF is open (launch mode); create-order still answers { bypassed: true, token }.
 *   2. A free-access token     -> signed (HMAC), expires, and is tied to the person's birth details.
 *   3. A Cashfree order        -> GET /pg/orders/{id} must say PAID, and the order must carry the same details hash.
 * The details hash (order tag `rk`) stops one payment from being reused for other people's charts.
 *
 * Secrets come from the environment only: CASHFREE_APP_ID, CASHFREE_SECRET_KEY, FREE_COUPON_CODES, ACCESS_TOKEN_SECRET.
 * None of them is ever sent to the browser, logged or written to a file. The mobile number is forwarded to Cashfree (it
 * requires one) and is not stored or logged here.
 */
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { PersonInput } from '../engine/build-report';

export const CASHFREE_API_VERSION = '2025-01-01';
const BASES = { sandbox: 'https://sandbox.cashfree.com/pg', production: 'https://api.cashfree.com/pg' } as const;
const TOKEN_TTL_MS = 6 * 60 * 60 * 1000;
const PAID_CACHE_MS = 10 * 60 * 1000;

export type CashfreeEnv = keyof typeof BASES;

/** Launch price and the regular price it is shown against (rupees). The charge always comes from REPORT_PRICE_INR / this default. */
export const DEFAULT_PRICE_INR = 108;
export const DEFAULT_LIST_PRICE_INR = 299;

/** Unset: show the default regular price only when it is higher than the real price. "0": show none. Anything else must be higher than the price. */
function listPrice(raw: string | undefined, price: number): number {
  const v = (raw ?? '').trim();
  if (!v) return DEFAULT_LIST_PRICE_INR > price ? DEFAULT_LIST_PRICE_INR : 0;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0 || Math.round(n * 100) !== n * 100) throw new Error('REPORT_LIST_PRICE_INR must be a number with at most 2 decimals (0 hides it)');
  if (n !== 0 && n <= price) throw new Error('REPORT_LIST_PRICE_INR must be higher than REPORT_PRICE_INR (or 0 to hide it)');
  return n;
}

export interface PaymentsConfig {
  enabled: boolean;
  /** What the customer is charged (launch price). */
  priceInr: number;
  /** The regular price shown struck through next to the launch price, for display only. 0 = show none. */
  listPriceInr: number;
  env: CashfreeEnv;
  appId: string;
  secretKey: string;
  /** Upper-case, trimmed. Never sent to the browser. */
  coupons: string[];
  /** Public https address of this site, for Cashfree's return_url and notify_url. */
  baseUrl: string | undefined;
  tokenSecret: Buffer;
}

export type FetchLike = (
  url: string,
  init: { method: string; headers: Record<string, string>; body?: string; signal?: AbortSignal },
) => Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>;

// ───────────────────────── configuration ─────────────────────────

/** Reads and checks the environment. Throws a plain message at start-up when payments are on but something is missing. */
export function loadPaymentsConfig(env: NodeJS.ProcessEnv = process.env): PaymentsConfig {
  const flag = (env['PAYMENTS_ENABLED'] ?? 'false').trim().toLowerCase();
  if (flag !== 'true' && flag !== 'false') throw new Error('PAYMENTS_ENABLED must be true or false');
  const enabled = flag === 'true';

  const coupons = (env['FREE_COUPON_CODES'] ?? '')
    .split(',')
    .map((c) => c.trim().toUpperCase())
    .filter((c) => c.length > 0);
  for (const c of coupons) if (!/^[A-Z0-9_-]{3,40}$/.test(c)) throw new Error('FREE_COUPON_CODES: use letters, digits, - and _ only (3-40 characters each)');

  const appId = (env['CASHFREE_APP_ID'] ?? '').trim();
  const secretKey = (env['CASHFREE_SECRET_KEY'] ?? '').trim();
  const cfEnv = (env['CASHFREE_ENV'] ?? 'sandbox').trim().toLowerCase();
  if (cfEnv !== 'sandbox' && cfEnv !== 'production') throw new Error('CASHFREE_ENV must be sandbox or production');
  const priceInr = Number((env['REPORT_PRICE_INR'] ?? '').trim() || (enabled ? String(DEFAULT_PRICE_INR) : '0'));
  const baseUrl = (env['PUBLIC_BASE_URL'] ?? '').trim().replace(/\/+$/, '') || undefined;

  if (enabled) {
    const missing = [!appId && 'CASHFREE_APP_ID', !secretKey && 'CASHFREE_SECRET_KEY'].filter(Boolean);
    if (missing.length) throw new Error(`PAYMENTS_ENABLED=true needs ${missing.join(' and ')}`);
    if (!Number.isFinite(priceInr) || priceInr < 1 || Math.round(priceInr * 100) !== priceInr * 100) {
      throw new Error('REPORT_PRICE_INR must be a number of at least 1 with at most 2 decimals');
    }
    if (cfEnv === 'production' && !(baseUrl && baseUrl.startsWith('https://'))) {
      throw new Error('CASHFREE_ENV=production needs PUBLIC_BASE_URL starting with https://');
    }
  }
  const listPriceInr = enabled ? listPrice(env['REPORT_LIST_PRICE_INR'], priceInr) : 0;
  if (baseUrl && !/^https?:\/\/[^\s/]+$/.test(baseUrl)) throw new Error('PUBLIC_BASE_URL must look like https://example.com (no path)');

  // A stable secret matters: it signs tokens and the details hash that is stored on paid orders.
  const explicit = (env['ACCESS_TOKEN_SECRET'] ?? '').trim();
  let tokenSecret: Buffer;
  if (explicit.length >= 16) tokenSecret = createHash('sha256').update(`tak-access-v1:${explicit}`).digest();
  else if (secretKey) tokenSecret = createHash('sha256').update(`tak-access-v1:${secretKey}`).digest();
  else tokenSecret = randomBytes(32); // free-only mode: tokens last until restart

  return { enabled, priceInr, listPriceInr, env: cfEnv, appId, secretKey, coupons, baseUrl, tokenSecret };
}

// ───────────────────────── small helpers ─────────────────────────

const b64url = (b: Buffer): string => b.toString('base64url');
const hmac = (key: Buffer | string, data: string): Buffer => createHmac('sha256', key).update(data).digest();
function safeEqual(a: string, b: string): boolean {
  const x = createHash('sha256').update(a).digest();
  const y = createHash('sha256').update(b).digest();
  return timingSafeEqual(x, y);
}

/** Identifies the chart (not the name or the wording of the place), so a payment cannot be reused for other people. */
export function detailsHash(cfg: PaymentsConfig, p: Pick<PersonInput, 'birthDate' | 'birthTime' | 'latitude' | 'longitude' | 'timeZone'>): string {
  const canon = [p.birthDate, p.birthTime, p.latitude.toFixed(3), p.longitude.toFixed(3), p.timeZone].join('|');
  return b64url(hmac(cfg.tokenSecret, `details:${canon}`));
}

/** Compares a typed code with every configured code, without stopping at the first match. */
export function couponValid(cfg: PaymentsConfig, code: unknown): boolean {
  if (typeof code !== 'string') return false;
  const typed = code.trim().toUpperCase();
  if (!/^[A-Z0-9_-]{3,40}$/.test(typed)) return false;
  let ok = false;
  for (const c of cfg.coupons) if (safeEqual(typed, c)) ok = true;
  return ok;
}

/** Cleans a phone number for Cashfree: 10 digits, or + and 10-15 digits. Returns null when it is not usable. */
export function cleanPhone(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  let s = raw.replace(/[\s().-]/g, '');
  if (/^\+91\d{10}$/.test(s)) s = s.slice(3);
  else if (/^91\d{10}$/.test(s)) s = s.slice(2);
  else if (/^0\d{10}$/.test(s)) s = s.slice(1);
  return /^\d{10}$/.test(s) || /^\+\d{10,15}$/.test(s) ? s : null;
}

// ───────────────────────── free-access tokens ─────────────────────────

export type FreeReason = 'launch' | 'coupon';

export function issueToken(cfg: PaymentsConfig, reason: FreeReason, hash: string, now = Date.now()): string {
  const payload = b64url(Buffer.from(JSON.stringify({ v: 1, r: reason, h: hash, exp: now + TOKEN_TTL_MS })));
  return `${payload}.${b64url(hmac(cfg.tokenSecret, `token:${payload}`))}`;
}

/** Signature and expiry only (used by the return page, which does not know the birth details). `hash`, when given, must match too. */
export function tokenValid(cfg: PaymentsConfig, token: unknown, hash: string | null, now = Date.now()): boolean {
  if (typeof token !== 'string' || token.length > 400) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig || token.split('.').length !== 2) return false;
  if (!safeEqual(sig, b64url(hmac(cfg.tokenSecret, `token:${payload}`)))) return false;
  try {
    const p = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { v?: number; h?: string; exp?: number };
    return p.v === 1 && typeof p.h === 'string' && (hash === null || safeEqual(p.h, hash)) && typeof p.exp === 'number' && p.exp > now;
  } catch {
    return false;
  }
}

/** Why a token was issued ('launch' or 'coupon'). Call it only after `tokenValid` said yes. */
export function tokenReason(token: string): FreeReason | null {
  try {
    const p = JSON.parse(Buffer.from(token.split('.')[0] ?? '', 'base64url').toString('utf8')) as { r?: string };
    return p.r === 'launch' || p.r === 'coupon' ? p.r : null;
  } catch {
    return null;
  }
}

// ───────────────────────── Cashfree calls ─────────────────────────

function cashfreeHeaders(cfg: PaymentsConfig): Record<string, string> {
  return {
    'x-client-id': cfg.appId,
    'x-client-secret': cfg.secretKey,
    'x-api-version': CASHFREE_API_VERSION,
    'content-type': 'application/json',
    accept: 'application/json',
  };
}

export class PaymentError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

/** The address Cashfree sends the customer back to. Only the configured public address is used, never the request's Host header. */
export function publicBase(cfg: PaymentsConfig): string {
  if (cfg.baseUrl) return cfg.baseUrl;
  if (cfg.env === 'sandbox') return 'http://127.0.0.1:3000'; // local testing only
  throw new PaymentError(500, 'PUBLIC_BASE_URL is not set');
}

/** POST /pg/orders. Returns the order id and the payment session id; nothing else from the response is passed on. */
export async function createCashfreeOrder(
  cfg: PaymentsConfig,
  o: { hash: string; phone: string },
  fetchImpl: FetchLike,
): Promise<{ orderId: string; paymentSessionId: string }> {
  const orderId = `TAK_${randomBytes(12).toString('hex')}`;
  const base = publicBase(cfg);
  const body = {
    order_id: orderId,
    order_amount: cfg.priceInr,
    order_currency: 'INR',
    customer_details: { customer_id: `c${randomBytes(10).toString('hex')}`, customer_phone: o.phone },
    order_meta: {
      return_url: `${base}/?order_id=${orderId}`,
      ...(base.startsWith('https://') ? { notify_url: `${base}/api/cashfree-webhook` } : {}),
    },
    order_note: 'Tara Astro Kundli 2027 Panchangam report',
    order_tags: { rk: o.hash },
  };
  let res;
  try {
    res = await fetchImpl(`${BASES[cfg.env]}/orders`, { method: 'POST', headers: cashfreeHeaders(cfg), body: JSON.stringify(body), signal: AbortSignal.timeout(15_000) });
  } catch {
    throw new PaymentError(502, 'The payment service could not be reached. Please try again.');
  }
  const json = (await res.json().catch(() => ({}))) as { order_id?: unknown; payment_session_id?: unknown };
  if (!res.ok || typeof json.order_id !== 'string' || typeof json.payment_session_id !== 'string') {
    console.warn(`cashfree create-order failed: http ${res.status}`); // no request data in logs
    throw new PaymentError(502, 'The payment service refused the order. Please try again.');
  }
  return { orderId: json.order_id, paymentSessionId: json.payment_session_id };
}

export interface OrderInfo {
  status: string;
  hash: string | null;
}

/** GET /pg/orders/{id}. */
export async function fetchCashfreeOrder(cfg: PaymentsConfig, orderId: string, fetchImpl: FetchLike): Promise<OrderInfo | null> {
  if (!/^[A-Za-z0-9_-]{3,45}$/.test(orderId)) return null;
  let res;
  try {
    res = await fetchImpl(`${BASES[cfg.env]}/orders/${orderId}`, { method: 'GET', headers: cashfreeHeaders(cfg), signal: AbortSignal.timeout(15_000) });
  } catch {
    throw new PaymentError(502, 'The payment service could not be reached. Please try again.');
  }
  if (res.status === 404 || res.status === 400) return null;
  if (!res.ok) {
    console.warn(`cashfree get-order failed: http ${res.status}`);
    throw new PaymentError(502, 'The payment service could not confirm the payment. Please try again.');
  }
  const json = (await res.json().catch(() => ({}))) as { order_status?: unknown; order_tags?: { rk?: unknown } | null };
  return { status: typeof json.order_status === 'string' ? json.order_status : 'UNKNOWN', hash: typeof json.order_tags?.rk === 'string' ? json.order_tags.rk : null };
}

/** A short memory of orders already confirmed PAID, so four language downloads do not make four calls to Cashfree. */
const paidCache = new Map<string, { hash: string; until: number }>();

/** True only when Cashfree says order_status is PAID and the order was made for this person's birth details. */
export async function orderPaidFor(cfg: PaymentsConfig, orderId: string, hash: string, fetchImpl: FetchLike, now = Date.now()): Promise<boolean> {
  const cached = paidCache.get(orderId);
  if (cached && cached.until > now) return safeEqual(cached.hash, hash);
  const info = await fetchCashfreeOrder(cfg, orderId, fetchImpl);
  if (!info || info.status !== 'PAID' || !info.hash) return false;
  paidCache.set(orderId, { hash: info.hash, until: now + PAID_CACHE_MS });
  if (paidCache.size > 500) for (const [k, v] of paidCache) if (v.until < now) paidCache.delete(k);
  return safeEqual(info.hash, hash);
}

/** For the return page: is this order PAID? (It does not say anything about whose details it belongs to.) */
export async function orderStatus(cfg: PaymentsConfig, orderId: string, fetchImpl: FetchLike): Promise<{ known: boolean; status: string; paid: boolean }> {
  const info = await fetchCashfreeOrder(cfg, orderId, fetchImpl);
  if (!info || !info.hash) return { known: false, status: 'NOT_FOUND', paid: false };
  return { known: true, status: info.status, paid: info.status === 'PAID' };
}

// ───────────────────────── webhook ─────────────────────────

/** Cashfree signs timestamp + raw body with the secret key (HMAC-SHA256, base64). */
export function webhookSignatureValid(cfg: PaymentsConfig, raw: string, signature: unknown, timestamp: unknown): boolean {
  if (typeof signature !== 'string' || typeof timestamp !== 'string' || !cfg.secretKey) return false;
  const expected = createHmac('sha256', cfg.secretKey).update(timestamp + raw).digest('base64');
  return safeEqual(signature, expected);
}

/** Pulls the few fields worth logging from a payment webhook. Defensive: the shape is only used for a log line. */
export function describeWebhook(raw: string): { type: string; orderId: string; status: string; amount: string } | null {
  try {
    const j = JSON.parse(raw) as { type?: unknown; data?: { order?: { order_id?: unknown; order_amount?: unknown }; payment?: { payment_status?: unknown; payment_amount?: unknown } } };
    const s = (v: unknown): string => (typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, 60) : '?');
    return { type: s(j.type), orderId: s(j.data?.order?.order_id), status: s(j.data?.payment?.payment_status), amount: s(j.data?.payment?.payment_amount ?? j.data?.order?.order_amount) };
  } catch {
    return null;
  }
}
