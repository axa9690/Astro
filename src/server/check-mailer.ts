/**
 * Checks for the emailed report: the mailer helper, the one-email-per-order guard, and the server wiring (PAID order, coupon, free
 * launch). A fake SMTP transport and a fake Cashfree are used: no network, no real keys, no real mail.
 * Run: npm run check:mailer   (needs Chromium for the PDFs, see CHROMIUM_PATH)
 */
import type { AddressInfo } from 'node:net';
import { createApp } from './index';
import { loadPaymentsConfig, type FetchLike } from './payments';
import {
  attachmentName, EMAIL_CLOSING, EMAIL_SUBJECT, buildReportEmail, createMailer, createSentGuard, esc, loadMailerConfig, validEmail,
  type MailMessage, type Transport,
} from '../lib/mailer';

let failed = 0;
const check = (name: string, ok: boolean, extra = ''): void => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `  ${extra}`}`);
  if (!ok) failed++;
};
const throws = (f: () => unknown): boolean => { try { f(); return false; } catch { return true; } };
const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
process.env['TRUST_PROXY'] = '1';

// ── configuration ──
{
  check('no credentials: email delivery is off', loadMailerConfig({}) === null && loadMailerConfig({ GMAIL_USER: ' ', GMAIL_APP_PASSWORD: '' }) === null);
  const c = loadMailerConfig({ GMAIL_USER: ' shop@gmail.com ', GMAIL_APP_PASSWORD: 'abcd efgh ijkl mnop' });
  check('credentials are trimmed and the app password loses its spaces', c?.user === 'shop@gmail.com' && c.pass === 'abcdefghijklmnop');
  check('only one of the two is a mistake', throws(() => loadMailerConfig({ GMAIL_USER: 'shop@gmail.com' })) && throws(() => loadMailerConfig({ GMAIL_APP_PASSWORD: 'abcdefghijklmnop' })));
  check('GMAIL_USER must look like an address', throws(() => loadMailerConfig({ GMAIL_USER: 'not an address', GMAIL_APP_PASSWORD: 'x' })));
  check('a disabled mailer sends nothing and does not fail', await (async () => { const m = createMailer(null); await m.sendReport({ to: 'a@b.co', name: 'N', lang: 'en', access: { kind: 'launch' }, pdf: Buffer.from('x') }); return !m.enabled; })());
}

// ── address rules: exactly one plain address ──
{
  const good = ['name@example.com', 'a.b+tag@mail.example.co.in', "o'neil@example.org"];
  const bad = ['', 'name', 'name@', '@example.com', 'a b@example.com', 'a@b', 'a@b.c d', 'a@example.com,b@example.com', 'a@example.com;b@example.com', '<a@example.com>', '"a"@example.com', 'a@example.com\r\nBcc: x@y.zz', 'a@@example.com', `${'x'.repeat(70)}@example.com`];
  check('valid addresses are accepted', good.every(validEmail));
  check('invalid addresses, lists and header-injection attempts are refused', bad.every((b) => !validEmail(b)), bad.filter(validEmail).join(' | '));
  check('non-strings are refused', !validEmail(undefined) && !validEmail(12) && !validEmail(null));
}

// ── the message ──
{
  const mail = buildReportEmail({ name: 'Asha <script>alert(1)</script> & "Co"', lang: 'te', access: { kind: 'order', orderId: 'TAK_abc123' }, supportEmail: 'help@example.com' });
  check('subject is exactly the requested one', mail.subject === 'Your 2027 Panchangam Report is Ready — TaraAstroKundli' && mail.subject === EMAIL_SUBJECT);
  check('the visitor-typed name is HTML-escaped', !mail.html.includes('<script>') && mail.html.includes('&lt;script&gt;') && mail.html.includes('&amp;') && !mail.html.includes('"Co"'));
  check('greeting with the name, order ID, language, support link and closing line', mail.html.includes('Namaste Asha') && mail.html.includes('TAK_abc123') && mail.html.includes('(Telugu)') && mail.html.includes('mailto:help@example.com') && mail.html.includes(EMAIL_CLOSING) && EMAIL_CLOSING === 'Sarve jana Sukhino bavanthu');
  check('a plain-text version exists with the same facts', mail.text.includes('Namaste Asha') && mail.text.includes('TAK_abc123') && mail.text.includes('help@example.com') && mail.text.includes('Sarve jana Sukhino bavanthu') && !/<[a-z]/i.test(mail.text.replace(/<script>.*<\/script>/, '')));
  const free = buildReportEmail({ name: 'Ravi', lang: 'en', access: { kind: 'coupon' } });
  const launch = buildReportEmail({ name: '  ', lang: 'hi', access: { kind: 'launch' }, supportEmail: 'not valid' });
  check('coupon and free-launch confirmations; no support link without a valid support address', free.html.includes('coupon') && launch.html.includes('Free launch access') && !free.html.includes('mailto:') && !launch.html.includes('mailto:') && launch.html.includes('Namaste friend'));
  check('esc covers the five special characters', esc(`<>&"'`) === '&lt;&gt;&amp;&quot;&#39;');
}

// ── sending through a fake transport ──
const pdfBytes = Buffer.from('%PDF-1.4 fake');
{
  const sent: MailMessage[] = [];
  const t: Transport = { sendMail: async (m) => { sent.push(m); } };
  const m = createMailer({ user: 'shop@gmail.com', pass: 'secret' }, t);
  await m.sendReport({ to: 'buyer@example.com', name: 'Ravi', lang: 'en', access: { kind: 'order', orderId: 'TAK_1' }, pdf: pdfBytes, supportEmail: 'help@example.com' });
  const one = sent[0];
  check('one message: from the Gmail account, to the buyer, reply-to support', sent.length === 1 && one?.from === '"Tara Astro Kundli" <shop@gmail.com>' && one.to === 'buyer@example.com' && one.replyTo === 'help@example.com');
  check('the PDF is attached as Ravi_My2027_TaraAstroKundli_EN.pdf', one?.attachments.length === 1 && one.attachments[0]?.filename === 'Ravi_My2027_TaraAstroKundli_EN.pdf' && attachmentName('Ravi', 'en') === 'Ravi_My2027_TaraAstroKundli_EN.pdf' && one.attachments[0].contentType === 'application/pdf' && one.attachments[0].content === pdfBytes);
  check('the app password is not in the message', !JSON.stringify(one).includes('secret'));
  check('a bad recipient is refused before anything is sent', await m.sendReport({ to: 'a@b.co,c@d.co', name: 'X', lang: 'en', access: { kind: 'launch' }, pdf: pdfBytes }).then(() => false, () => true) && sent.length === 1);
}

// ── the one-email-per-order guard ──
{
  let now = 1_000_000;
  const g = createSentGuard({ ttlMs: 1000, perBase: 2, now: () => now });
  check('first claim wins, the same claim again is refused', g.claim('order:1', 'a@x.co|en') && !g.claim('order:1', 'a@x.co|en'));
  check('another address on the same order is allowed up to the allowance', g.claim('order:1', 'b@x.co|en') && !g.claim('order:1', 'c@x.co|en'));
  check('another order is independent', g.claim('order:2', 'a@x.co|en'));
  g.release('order:2', 'a@x.co|en');
  check('a released claim can be taken again (failed send)', g.claim('order:2', 'a@x.co|en'));
  now += 1500;
  check('claims are forgotten after the time limit', g.claim('order:1', 'a@x.co|en'));
}

// ── the server: PAID order, coupon, free launch ──
const sentMail: MailMessage[] = [];
let slowMs = 0;
let failNext = 0;
const transport: Transport = {
  sendMail: async (m) => {
    if (slowMs) await sleep(slowMs);
    if (failNext > 0) { failNext--; throw new Error('SMTP 421 try later buyer@example.com'); }
    sentMail.push(m);
  },
};
const mailer = createMailer({ user: 'shop@gmail.com', pass: 'secret' }, transport);

const orders = new Map<string, { status: string; tags: Record<string, string> }>();
const fakeFetch: FetchLike = async (url, init) => {
  if (init.method === 'POST' && url.endsWith('/pg/orders')) {
    const b = JSON.parse(init.body ?? '{}') as { order_id: string; order_tags: Record<string, string> };
    orders.set(b.order_id, { status: 'ACTIVE', tags: b.order_tags });
    return { ok: true, status: 200, json: async () => ({ order_id: b.order_id, payment_session_id: `session_${b.order_id}` }) };
  }
  const m = /\/pg\/orders\/([^/]+)$/.exec(url);
  const o = m ? orders.get(m[1]!) : undefined;
  if (init.method === 'GET' && o) return { ok: true, status: 200, json: async () => ({ order_id: m![1], order_status: o.status, order_tags: o.tags }) };
  return { ok: false, status: 404, json: async () => ({}) };
};
const ON = { PAYMENTS_ENABLED: 'true', CASHFREE_APP_ID: 'a', CASHFREE_SECRET_KEY: 'secret-key-test-value', CASHFREE_ENV: 'sandbox', REPORT_PRICE_INR: '99', FREE_COUPON_CODES: 'AGNIHOTRAM', PUBLIC_BASE_URL: 'https://example.test' };
async function start(env: Record<string, string>): Promise<{ base: string; close: () => void }> {
  const server = createApp({ payments: loadPaymentsConfig(env), fetchImpl: fakeFetch, mailer, business: { legalName: 'Tara Astro Kundli', address: 'Hyderabad', responseTime: '48 hours', effectiveDate: 'x', supportEmail: 'help@example.com' } });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  return { base: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, close: () => server.close() };
}
let ip = 0;
const post = async (base: string, path: string, body: unknown): Promise<{ status: number; json: Record<string, unknown>; buf: Buffer }> => {
  const res = await fetch(`${base}${path}`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': `10.4.0.${++ip}` }, body: JSON.stringify(body) });
  const buf = Buffer.from(await res.arrayBuffer());
  let json: Record<string, unknown> = {};
  try { json = JSON.parse(buf.toString('utf8')) as Record<string, unknown>; } catch { /* a PDF */ }
  return { status: res.status, json, buf };
};
const person = { language: 'en', name: 'Test Person', gender: 'female', birthDate: '1988-03-01', birthTime: '06:20', placeName: 'Hyderabad, Telangana', latitude: 17.385, longitude: 78.4867, timeZone: 'Asia/Kolkata' };
const withMail = (email?: string): Record<string, unknown> => ({ ...person, ...(email ? { contact: { email } } : {}) });
const waitFor = async (f: () => boolean, ms = 3000): Promise<boolean> => { for (let i = 0; i < ms / 25; i++) { if (f()) return true; await sleep(25); } return f(); };

// free launch (payments off)
{
  const app = await start({});
  const noMail = await post(app.base, '/api/report', withMail());
  check('launch: the PDF needs an email address (400)', noMail.status === 400 && JSON.stringify(noMail.json).includes('email'), JSON.stringify(noMail.json));
  const badMail = await post(app.base, '/api/report', withMail('a@b.co,c@d.co'));
  check('launch: a list of addresses is refused (400)', badMail.status === 400);
  const teaser = await post(app.base, '/api/report?format=summary', withMail());
  check('launch: the free teaser does not need an email', teaser.status === 200);
  check('launch: nothing was mailed by the refused requests', sentMail.length === 0);

  slowMs = 600; // a slow SMTP server must not delay the download
  const t0 = Date.now();
  const first = await post(app.base, '/api/report', withMail('Buyer@Example.com'));
  const took = Date.now() - t0;
  check('launch: the PDF comes back (200) and is a PDF', first.status === 200 && first.buf.subarray(0, 4).toString() === '%PDF');
  check('launch: the response does not wait for SMTP (non-blocking)', sentMail.length === 0, `mail already sent after ${took} ms`);
  check('launch: the email arrives afterwards with the same PDF attached', await waitFor(() => sentMail.length === 1));
  slowMs = 0;
  const m = sentMail[0];
  check('launch: subject, recipient, attachment and confirmation', m?.subject === EMAIL_SUBJECT && m.to === 'Buyer@Example.com' && m.attachments[0]?.filename === 'Test_My2027_TaraAstroKundli_EN.pdf' && Buffer.compare(Buffer.from(m.attachments[0]!.content), first.buf) === 0 && m.html.includes('Free launch access') && m.html.includes('Namaste Test Person') && m.replyTo === 'help@example.com');
  const again = await post(app.base, '/api/report', withMail('buyer@example.com'));
  await sleep(300);
  check('launch: asking again (page refresh) does not send a second email', again.status === 200 && sentMail.length === 1);

  // a failing SMTP server: the download still works, and a later try can send
  failNext = 1;
  const other = { ...withMail('second@example.com') };
  const ok = await post(app.base, '/api/report', other);
  await sleep(300);
  check('SMTP failure: the PDF is still delivered on screen (200)', ok.status === 200 && ok.buf.subarray(0, 4).toString() === '%PDF' && sentMail.length === 1);
  const retry = await post(app.base, '/api/report', other);
  check('SMTP failure: a later request sends the email (the claim was released)', retry.status === 200 && (await waitFor(() => sentMail.length === 2)) && sentMail[1]?.to === 'second@example.com');
  app.close();
}

// payments ON: coupon, PAID order, unpaid order
{
  const app = await start(ON);
  const before = sentMail.length;
  const noMailCoupon = await post(app.base, '/api/validate-coupon', { ...withMail(), coupon: 'AGNIHOTRAM' });
  const noMailOrder = await post(app.base, '/api/create-order', { ...withMail(), coupon: 'AGNIHOTRAM' });
  check('on: coupon check and order creation need an email (400)', noMailCoupon.status === 400 && noMailOrder.status === 400);
  const refused = await post(app.base, '/api/report', withMail('buyer@example.com'));
  check('on: no proof of access -> 402 and nothing mailed', refused.status === 402 && sentMail.length === before);

  const tok = await post(app.base, '/api/validate-coupon', { ...withMail('coupon@example.com'), coupon: 'agnihotram' });
  check('on: the coupon is accepted with an email', tok.status === 200 && tok.json['valid'] === true);
  const viaCoupon = await post(app.base, '/api/report', { ...withMail('coupon@example.com'), accessToken: tok.json['token'] });
  check('on: coupon -> PDF and one email that says a coupon was applied', viaCoupon.status === 200 && (await waitFor(() => sentMail.length === before + 1)) && sentMail.at(-1)?.to === 'coupon@example.com' && sentMail.at(-1)!.html.includes('coupon'));
  await post(app.base, '/api/report', { ...withMail('coupon@example.com'), accessToken: tok.json['token'] });
  await sleep(300);
  check('on: the same coupon download again sends nothing new', sentMail.length === before + 1);

  const created = await post(app.base, '/api/create-order', { ...withMail('paid@example.com'), phone: '9876543210' });
  const orderId = String(created.json['order_id']);
  check('on: a Cashfree order is created', created.status === 200 && orderId.startsWith('TAK_'));
  const unpaid = await post(app.base, '/api/report', { ...withMail('paid@example.com'), orderId });
  await sleep(200);
  check('on: an unpaid order gets no PDF and no email', unpaid.status === 402 && sentMail.length === before + 1);
  orders.get(orderId)!.status = 'PAID';
  const paid = await post(app.base, '/api/report', { ...withMail('paid@example.com'), orderId });
  check('on: PAID order -> PDF and an email with the order ID', paid.status === 200 && (await waitFor(() => sentMail.length === before + 2)) && sentMail.at(-1)?.to === 'paid@example.com' && sentMail.at(-1)!.html.includes(orderId) && sentMail.at(-1)!.html.includes('Payment received'));
  await post(app.base, '/api/report', { ...withMail('paid@example.com'), orderId });
  await sleep(300);
  check('on: refreshing the success page (same order) does not mail again', sentMail.length === before + 2);
  app.close();
}

// the log never contains the address or the name
{
  const logs: string[] = [];
  const keep = { log: console.log, warn: console.warn };
  console.log = (...a: unknown[]): void => { logs.push(a.join(' ')); };
  console.warn = (...a: unknown[]): void => { logs.push(a.join(' ')); };
  const app = await start({});
  failNext = 1;
  await post(app.base, '/api/report', withMail('private.person@example.com'));
  await sleep(400);
  await post(app.base, '/api/report', withMail('private.person@example.com'));
  await sleep(400);
  console.log = keep.log; console.warn = keep.warn;
  app.close();
  const text = logs.join('\n');
  check('logs mention the email result but never the address or the name', /email: failed/.test(text) && /email: sent/.test(text) && !/private\.person|example\.com|Test Person/.test(text), text);
}

console.log(failed ? `\n${failed} check(s) failed` : '\nAll mailer checks passed (fake SMTP; no real email was sent).');
process.exit(failed ? 1 : 0);
