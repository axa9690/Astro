/**
 * Checks for payments and access control, using a fake Cashfree (no network, no real keys).
 * Run: npm run check:payments   (needs CHROMIUM_PATH if Chromium is not the Playwright default, for the one PDF check)
 */
import { createHmac } from 'node:crypto';
import type { AddressInfo } from 'node:net';
import { createApp } from './index';
import {
  cleanPhone, couponValid, detailsHash, issueToken, loadPaymentsConfig, tokenValid, webhookSignatureValid, type FetchLike,
} from './payments';

let failed = 0;
const check = (name: string, ok: boolean, extra = ''): void => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `  ${extra}`}`);
  if (!ok) failed++;
};
const throws = (f: () => unknown): boolean => {
  try { f(); return false; } catch { return true; }
};
process.env['TRUST_PROXY'] = '1'; // so each test section can use its own client address

const ON = { PAYMENTS_ENABLED: 'true', CASHFREE_APP_ID: 'app-id-test', CASHFREE_SECRET_KEY: 'secret-key-test-value', CASHFREE_ENV: 'sandbox', REPORT_PRICE_INR: '99', FREE_COUPON_CODES: ' agnihotram , Second-Code ', PUBLIC_BASE_URL: 'https://example.test' };

// ── configuration ──
{
  check('default config: payments off', loadPaymentsConfig({}).enabled === false);
  check('PAYMENTS_ENABLED must be true or false', throws(() => loadPaymentsConfig({ PAYMENTS_ENABLED: 'yes' })));
  check('payments on without keys throws', throws(() => loadPaymentsConfig({ PAYMENTS_ENABLED: 'true', REPORT_PRICE_INR: '99' })));
  check('payments on with a bad price throws', throws(() => loadPaymentsConfig({ ...ON, REPORT_PRICE_INR: '0.5' })) && throws(() => loadPaymentsConfig({ ...ON, REPORT_PRICE_INR: 'abc' })));
  check('production needs an https PUBLIC_BASE_URL', throws(() => loadPaymentsConfig({ ...ON, CASHFREE_ENV: 'production', PUBLIC_BASE_URL: 'http://example.test' })) && throws(() => loadPaymentsConfig({ ...ON, CASHFREE_ENV: 'production', PUBLIC_BASE_URL: '' })));
  check('a bad CASHFREE_ENV throws', throws(() => loadPaymentsConfig({ ...ON, CASHFREE_ENV: 'live' })));
  check('a coupon with odd characters throws', throws(() => loadPaymentsConfig({ ...ON, FREE_COUPON_CODES: 'GOOD,bad code!' })));
  const cfg = loadPaymentsConfig(ON);
  // launch price 99 (set explicitly here) against the default regular price of 299
  const { REPORT_PRICE_INR: _drop, ...noPrice } = ON;
  check('price defaults to 108 (launch price) when unset', loadPaymentsConfig(noPrice).priceInr === 108);
  check('regular price defaults to 299, display only', cfg.priceInr === 99 && cfg.listPriceInr === 299 && loadPaymentsConfig(noPrice).listPriceInr === 299 && loadPaymentsConfig({ ...ON, REPORT_LIST_PRICE_INR: '249' }).listPriceInr === 249);
  check('REPORT_LIST_PRICE_INR=0 hides the regular price', loadPaymentsConfig({ ...ON, REPORT_LIST_PRICE_INR: '0' }).listPriceInr === 0);
  check('a regular price not above the real price throws', throws(() => loadPaymentsConfig({ ...ON, REPORT_LIST_PRICE_INR: '99' })) && throws(() => loadPaymentsConfig({ ...ON, REPORT_LIST_PRICE_INR: '50' })) && throws(() => loadPaymentsConfig({ ...ON, REPORT_LIST_PRICE_INR: 'abc' })));
  check('a price at or above the default regular price shows none', loadPaymentsConfig({ ...ON, REPORT_PRICE_INR: '350' }).listPriceInr === 0 && loadPaymentsConfig({ ...ON, REPORT_PRICE_INR: '299' }).listPriceInr === 0);
  check('payments off: no prices are published', loadPaymentsConfig({}).listPriceInr === 0);
  check('coupons are trimmed and upper-cased', cfg.coupons.join('|') === 'AGNIHOTRAM|SECOND-CODE');
  check('coupon check: case-insensitive and trimmed', couponValid(cfg, ' Agnihotram ') && couponValid(cfg, 'second-code'));
  check('coupon check: wrong, empty and non-string codes fail', !couponValid(cfg, 'AGNIHOTRA') && !couponValid(cfg, '') && !couponValid(cfg, undefined) && !couponValid(cfg, 12));
  const off = loadPaymentsConfig({ FREE_COUPON_CODES: 'X-1' });
  check('no coupons configured: nothing is valid', !couponValid(loadPaymentsConfig({}), 'AGNIHOTRAM') && off.coupons.length === 1);
  check('phone cleaning', cleanPhone('98765 43210') === '9876543210' && cleanPhone('+91 98765-43210') === '9876543210' && cleanPhone('+14155550123') === '+14155550123' && cleanPhone('123') === null && cleanPhone('abcdefghij') === null && cleanPhone(5) === null);

  const person = { birthDate: '1988-03-01', birthTime: '06:20', latitude: 17.385, longitude: 78.4867, timeZone: 'Asia/Kolkata' };
  const h = detailsHash(cfg, person);
  check('details hash is stable and changes with the chart', h === detailsHash(cfg, person) && h !== detailsHash(cfg, { ...person, birthTime: '06:21' }) && h !== detailsHash(cfg, { ...person, birthDate: '1988-03-02' }));
  const tok = issueToken(cfg, 'coupon', h);
  check('token: valid for the same details', tokenValid(cfg, tok, h));
  check('token: not valid for other details', !tokenValid(cfg, tok, detailsHash(cfg, { ...person, birthTime: '07:00' })));
  check('token: expires', !tokenValid(cfg, tok, h, Date.now() + 7 * 3600 * 1000));
  const [p, s] = tok.split('.');
  check('token: a changed payload or signature fails', !tokenValid(cfg, `${p}x.${s}`, h) && !tokenValid(cfg, `${p}.${s}x`, h) && !tokenValid(cfg, 'garbage', h) && !tokenValid(cfg, `${p}.${s}.extra`, h));
  const other = loadPaymentsConfig({ ...ON, CASHFREE_SECRET_KEY: 'another-secret-key-value' });
  check('token: not valid under another secret', !tokenValid(other, tok, h));
  const body = '{"type":"PAYMENT_SUCCESS_WEBHOOK"}';
  const ts = '1700000000000';
  const sig = createHmac('sha256', ON.CASHFREE_SECRET_KEY).update(ts + body).digest('base64');
  check('webhook signature: good, tampered body, wrong key, missing', webhookSignatureValid(cfg, body, sig, ts) && !webhookSignatureValid(cfg, `${body} `, sig, ts) && !webhookSignatureValid(other, body, sig, ts) && !webhookSignatureValid(cfg, body, undefined, ts));
}

// ── a fake Cashfree ──
interface FakeOrder { body: Record<string, unknown>; status: string; tags: Record<string, string> }
function fakeCashfree(): { fetch: FetchLike; orders: Map<string, FakeOrder>; calls: { method: string; url: string; headers: Record<string, string>; body?: string }[] } {
  const orders = new Map<string, FakeOrder>();
  const calls: { method: string; url: string; headers: Record<string, string>; body?: string }[] = [];
  const f: FetchLike = async (url, init) => {
    calls.push({ method: init.method, url, headers: init.headers, ...(init.body ? { body: init.body } : {}) });
    if (init.method === 'POST' && url === 'https://sandbox.cashfree.com/pg/orders') {
      const b = JSON.parse(init.body ?? '{}') as { order_id: string; order_tags: Record<string, string> };
      orders.set(b.order_id, { body: b, status: 'ACTIVE', tags: b.order_tags });
      return { ok: true, status: 200, json: async () => ({ order_id: b.order_id, payment_session_id: `session_${b.order_id}`, order_status: 'ACTIVE', cf_order_id: 1 }) };
    }
    const m = /^https:\/\/sandbox\.cashfree\.com\/pg\/orders\/([^/]+)$/.exec(url);
    if (init.method === 'GET' && m) {
      const o = orders.get(m[1]!);
      if (!o) return { ok: false, status: 404, json: async () => ({}) };
      return { ok: true, status: 200, json: async () => ({ order_id: m[1], order_status: o.status, order_tags: o.tags }) };
    }
    return { ok: false, status: 500, json: async () => ({}) };
  };
  return { fetch: f, orders, calls };
}

async function start(env: Record<string, string>, fake = fakeCashfree()): Promise<{ base: string; close: () => void; fake: ReturnType<typeof fakeCashfree> }> {
  const server = createApp({ payments: loadPaymentsConfig(env), fetchImpl: fake.fetch });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  return { base, close: () => server.close(), fake };
}

const details = { language: 'en', name: 'Test Person', gender: 'female', birthDate: '1988-03-01', birthTime: '06:20', placeName: 'Hyderabad, Telangana', latitude: 17.385, longitude: 78.4867, timeZone: 'Asia/Kolkata', contact: { email: 'buyer@example.com' } };
let ipCounter = 0;
const call = async (base: string, method: string, path: string, body?: unknown, headers: Record<string, string> = {}): Promise<{ status: number; json: Record<string, unknown>; headers: Headers; text: string }> => {
  const res = await fetch(`${base}${path}`, {
    method,
    redirect: 'manual',
    headers: { 'x-forwarded-for': `10.9.${Math.floor(ipCounter / 250)}.${(ipCounter++ % 250) + 1}`, ...(body !== undefined ? { 'content-type': 'application/json' } : {}), ...headers },
    ...(body !== undefined ? { body: typeof body === 'string' ? body : JSON.stringify(body) } : {}),
  });
  const text = await res.text();
  let json: Record<string, unknown> = {};
  try { json = JSON.parse(text) as Record<string, unknown>; } catch { /* not json */ }
  return { status: res.status, json, headers: res.headers, text };
};

// ── payments OFF (launch mode) ──
{
  const app = await start({ PAYMENTS_ENABLED: 'false', FREE_COUPON_CODES: 'AGNIHOTRAM' });
  const cfg = await call(app.base, 'GET', '/api/checkout-config');
  check('off: checkout-config says payments are off', cfg.json['paymentsEnabled'] === false && cfg.json['priceInr'] === 0);
  check('off: the coupon list is never in the config reply', !cfg.text.includes('AGNIHOTRAM'));
  const o = await call(app.base, 'POST', '/api/create-order', details);
  check('off: create-order bypasses with a token and never calls Cashfree', o.status === 200 && o.json['bypassed'] === true && typeof o.json['token'] === 'string' && app.fake.calls.length === 0, JSON.stringify(o.json));
  const j = await call(app.base, 'POST', '/api/report?format=json', details);
  check('off: the full report needs no token', j.status === 200 && typeof j.json['chart'] === 'object');
  const v = await call(app.base, 'GET', '/api/verify-order?order_id=anything');
  check('off: verify-order says unlocked', v.json['paid'] === true && v.json['status'] === 'FREE_LAUNCH');
  const hook = await call(app.base, 'POST', '/api/cashfree-webhook', '{}');
  check('off: the webhook route is closed', hook.status === 404);
  const classic = await call(app.base, 'GET', '/classic');
  check('off: /classic still serves the plain form', classic.status === 200);
  const home = await call(app.base, 'GET', '/');
  const csp = home.headers.get('content-security-policy') ?? '';
  check('off: the page CSP does not mention Cashfree', home.status === 200 && !csp.includes('cashfree'), csp);
  app.close();
}

// ── payments ON ──
{
  const app = await start(ON);
  const { base, fake } = app;
  const home = await call(base, 'GET', '/');
  const csp = home.headers.get('content-security-policy') ?? '';
  check('on: the page CSP allows the Cashfree script and pages', csp.includes('script-src \'self\' https://sdk.cashfree.com') && csp.includes('form-action \'self\' https://*.cashfree.com'), csp);
  const cfg = await call(base, 'GET', '/api/checkout-config');
  check('on: checkout-config has price and mode only', cfg.json['paymentsEnabled'] === true && cfg.json['priceInr'] === 99 && cfg.json['listPriceInr'] === 299 && cfg.json['mode'] === 'sandbox' && Object.keys(cfg.json).length === 4);
  check('on: no secret, app id or coupon is in the config reply', !/secret|app-id-test|AGNIHOTRAM|SECOND/i.test(cfg.text));
  const classic = await call(base, 'GET', '/classic');
  check('on: /classic redirects to the main site', classic.status === 302 && classic.headers.get('location') === '/');

  // coupons
  const good = await call(base, 'POST', '/api/validate-coupon', { ...details, coupon: ' agnihotram ' });
  check('coupon: a valid code returns a token', good.status === 200 && good.json['valid'] === true && typeof good.json['token'] === 'string');
  const bad = await call(base, 'POST', '/api/validate-coupon', { ...details, coupon: 'WRONGCODE' });
  check('coupon: a wrong code is not valid and gets no token', bad.json['valid'] === false && bad.json['token'] === undefined);

  // create-order
  const viaCoupon = await call(base, 'POST', '/api/create-order', { ...details, coupon: 'AGNIHOTRAM' });
  check('create-order: coupon bypasses Cashfree', viaCoupon.json['bypassed'] === true && viaCoupon.json['reason'] === 'coupon' && typeof viaCoupon.json['token'] === 'string' && fake.calls.length === 0);
  const badCoupon = await call(base, 'POST', '/api/create-order', { ...details, coupon: 'NOPE' });
  check('create-order: a wrong coupon is an error, not a charge', badCoupon.status === 400 && fake.calls.length === 0);
  const noPhone = await call(base, 'POST', '/api/create-order', details);
  check('create-order: needs a mobile number', noPhone.status === 400 && fake.calls.length === 0);
  const paid = await call(base, 'POST', '/api/create-order', { ...details, phone: '98765 43210' });
  const orderId = String(paid.json['order_id']);
  check('create-order: returns order_id and payment_session_id only', paid.status === 200 && paid.json['bypassed'] === false && orderId.startsWith('TAK_') && paid.json['payment_session_id'] === `session_${orderId}` && Object.keys(paid.json).sort().join() === 'bypassed,order_id,payment_session_id', paid.text);
  const sent = fake.calls[0]!;
  const sentBody = JSON.parse(sent.body ?? '{}') as { order_amount: number; order_currency: string; customer_details: Record<string, string>; order_meta: Record<string, string>; order_tags: Record<string, string> };
  check('create-order: POST /pg/orders with the right headers and API version', sent.method === 'POST' && sent.url === 'https://sandbox.cashfree.com/pg/orders' && sent.headers['x-api-version'] === '2025-01-01' && sent.headers['x-client-id'] === 'app-id-test' && sent.headers['x-client-secret'] === 'secret-key-test-value');
  check('create-order: INR amount from REPORT_PRICE_INR', sentBody.order_amount === 99 && sentBody.order_currency === 'INR');
  check('create-order: customer details have a phone and a random id', sentBody.customer_details['customer_phone'] === '9876543210' && /^c[0-9a-f]{20}$/.test(sentBody.customer_details['customer_id'] ?? ''));
  check('create-order: no name or birth data is sent to Cashfree', !/Test Person|1988|06:20|Hyderabad/.test(sent.body ?? ''));
  check('create-order: return_url carries the order id; notify_url is the webhook', sentBody.order_meta['return_url'] === `https://example.test/?order_id=${orderId}` && sentBody.order_meta['notify_url'] === 'https://example.test/api/cashfree-webhook');
  check('create-order: a details hash is stored as an order tag', typeof sentBody.order_tags['rk'] === 'string' && sentBody.order_tags['rk']!.length > 20);

  // verify-order
  const v1 = await call(base, 'GET', `/api/verify-order?order_id=${orderId}`);
  check('verify-order: an unpaid order is not paid', v1.json['paid'] === false && v1.json['status'] === 'ACTIVE');
  const gone = await call(base, 'GET', '/api/verify-order?order_id=TAK_doesnotexist');
  check('verify-order: an unknown order is not paid', gone.json['paid'] === false && gone.json['status'] === 'NOT_FOUND');
  const odd = await call(base, 'GET', '/api/verify-order?order_id=../../x');
  check('verify-order: a malformed id is not paid', odd.json['paid'] === false);
  const noId = await call(base, 'GET', '/api/verify-order');
  check('verify-order: needs order_id or token', noId.status === 400);
  const tv = await call(base, 'GET', `/api/verify-order?token=${encodeURIComponent(String(good.json['token']))}`);
  check('verify-order: accepts a valid free token', tv.json['paid'] === true);
  const tbad = await call(base, 'GET', '/api/verify-order?token=garbage');
  check('verify-order: rejects a bad token', tbad.json['paid'] === false);

  // the gate on the report
  const summary = await call(base, 'POST', '/api/report?format=summary', details);
  check('gate: the teaser summary stays free', summary.status === 200 && typeof summary.json['teaser'] === 'object');
  const noAuth = await call(base, 'POST', '/api/report?format=json', details);
  check('gate: the full report is refused without access (402)', noAuth.status === 402 && noAuth.json['code'] === 'payment_required');
  const noAuthPdf = await call(base, 'POST', '/api/report', details);
  check('gate: the PDF is refused without access (402)', noAuthPdf.status === 402);
  const withToken = await call(base, 'POST', '/api/report?format=json', { ...details, accessToken: viaCoupon.json['token'] });
  check('gate: a free token opens the report', withToken.status === 200);
  const otherPerson = await call(base, 'POST', '/api/report?format=json', { ...details, birthTime: '07:45', accessToken: viaCoupon.json['token'] });
  check('gate: the same token does not open another chart', otherPerson.status === 402);
  const nameChange = await call(base, 'POST', '/api/report?format=json', { ...details, name: 'Test P.', language: 'te', accessToken: viaCoupon.json['token'] });
  check('gate: a different name or language is fine for the same chart', nameChange.status === 200);
  const forged = await call(base, 'POST', '/api/report?format=json', { ...details, accessToken: 'abc.def' });
  check('gate: a forged token is refused', forged.status === 402);
  const unpaid = await call(base, 'POST', '/api/report?format=json', { ...details, orderId });
  check('gate: an order that is not PAID is refused', unpaid.status === 402);
  fake.orders.get(orderId)!.status = 'PAID';
  // cached "not paid" is never stored, so the change is seen at once
  const nowPaid = await call(base, 'POST', '/api/report?format=json', { ...details, orderId });
  check('gate: a PAID order for these details opens the report', nowPaid.status === 200);
  const wrongChart = await call(base, 'POST', '/api/report?format=json', { ...details, birthDate: '1990-01-01', orderId });
  check('gate: a PAID order does not open a different chart', wrongChart.status === 402);
  const stranger = await call(base, 'POST', '/api/report?format=json', { ...details, orderId: 'TAK_not_ours' });
  check('gate: an unknown order id is refused', stranger.status === 402);
  const v2 = await call(base, 'GET', `/api/verify-order?order_id=${orderId}`);
  check('verify-order: a PAID order says paid', v2.json['paid'] === true && v2.json['status'] === 'PAID');
  const foreign = fake.orders.set('TAK_foreign', { body: {}, status: 'PAID', tags: {} });
  const v3 = await call(base, 'GET', '/api/verify-order?order_id=TAK_foreign');
  check('verify-order: a PAID order that we did not create (no tag) is not accepted', foreign.size > 0 && v3.json['paid'] === false);

  // one real PDF through the gate
  const pdf = await fetch(`${base}/api/report`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': '10.8.8.8' }, body: JSON.stringify({ ...details, accessToken: viaCoupon.json['token'] }) });
  const buf = Buffer.from(await pdf.arrayBuffer());
  check('gate: a PDF is produced with access', pdf.status === 200 && buf.subarray(0, 4).toString() === '%PDF' && (pdf.headers.get('content-disposition') ?? '').includes('filename="Test_My2027_TaraAstroKundli_EN.pdf"'));

  // webhook
  const hookBody = JSON.stringify({ type: 'PAYMENT_SUCCESS_WEBHOOK', data: { order: { order_id: orderId, order_amount: 99 }, payment: { payment_status: 'SUCCESS', payment_amount: 99 } } });
  const stamp = String(Date.now());
  const good2 = createHmac('sha256', ON.CASHFREE_SECRET_KEY).update(stamp + hookBody).digest('base64');
  const logs: string[] = [];
  const log = console.log;
  console.log = (...a: unknown[]) => { logs.push(a.join(' ')); };
  const okHook = await call(base, 'POST', '/api/cashfree-webhook', hookBody, { 'x-webhook-signature': good2, 'x-webhook-timestamp': stamp });
  console.log = log;
  check('webhook: a signed payment notice is accepted and logged without personal data', okHook.status === 200 && logs.some((l) => l.includes(`order=${orderId}`) && l.includes('amount=99')) && !logs.join(' ').includes('9876543210'), logs.join('|'));
  const badHook = await call(base, 'POST', '/api/cashfree-webhook', hookBody, { 'x-webhook-signature': 'AAAA', 'x-webhook-timestamp': stamp });
  check('webhook: a bad signature is refused', badHook.status === 401);
  const noHeaders = await call(base, 'POST', '/api/cashfree-webhook', hookBody);
  check('webhook: missing signature headers are refused', noHeaders.status === 401);

  // Cashfree trouble
  const broken = await start(ON, (() => { const f = fakeCashfree(); f.fetch = async () => ({ ok: false, status: 500, json: async () => ({}) }); return f; })());
  const fail = await call(broken.base, 'POST', '/api/create-order', { ...details, phone: '9876543210' });
  check('cashfree error: a plain 502 message, nothing leaked', fail.status === 502 && !/secret|app-id/i.test(fail.text));
  broken.close();

  // rate limit on coupons (8 per minute per address)
  const ip = { 'x-forwarded-for': '10.7.7.7' };
  let last = 0;
  for (let i = 0; i < 9; i++) last = (await call(base, 'POST', '/api/validate-coupon', { ...details, coupon: `GUESS${i}` }, ip)).status;
  check('coupon guesses are rate limited', last === 429);
  app.close();
}

// ── no price is typed into the website: the rupee amounts come only from /api/checkout-config (REPORT_PRICE_INR / REPORT_LIST_PRICE_INR) ──
{
  const { readFile } = await import('node:fs/promises');
  const files = ['site.js', 'i18n/en.json', 'i18n/te.json', 'i18n/hi.json', 'i18n/ta.json', 'pages/terms.html', 'pages/privacy.html', 'pages/contact.html', 'pages/footer.html', 'index.html'];
  const bad: string[] = [];
  for (const f of files) {
    const txt = await readFile(new URL(`../site/${f}`, import.meta.url), 'utf8');
    // a rupee sign or INR/Rs next to a digit, or the known launch/list prices standing alone as numbers
    for (const m of txt.matchAll(/(₹|\\u20B9|\bINR\b|\bRs\.?)\s*\d|\b(99|108|199|299)\b/g)) bad.push(`${f}: ${m[0]}`);
  }
  check('the website files contain no hardcoded price (rupee amounts come from the server config only)', bad.length === 0, bad.join('; '));
}

if (failed) { console.error(`\n${failed} check(s) failed`); process.exit(1); }
console.log('\nAll payment checks passed (fake Cashfree; no live call was made).');
process.exit(0);
