/**
 * Checks for the feedback card and POST /api/feedback: server rules (rating, optional fields, who the mail goes to, errors that
 * never touch the report, limits, no personal data in logs) and the browser behaviour of the card (shown as soon as the report is
 * ready, stars, thank-you, one per session, four languages), plus the animated loader that stands in for the "preparing" text. A fake SMTP transport is used: no network, no real mail.
 * Run: npm run check:feedback   (needs Chromium, see CHROMIUM_PATH)
 */
import { readFile } from 'node:fs/promises';
import type { AddressInfo } from 'node:net';
import { chromium, type Browser, type BrowserContext, type Page } from 'playwright';
import { createApp } from './index';
import { loadPaymentsConfig } from './payments';
import { buildFeedbackEmail, cleanComment, createMailer, type MailMessage, type Mailer, type Transport } from '../lib/mailer';

let failed = 0;
// written straight to stdout: console.log is replaced for a while below, to capture what the server logs
const check = (n: string, ok: boolean, x = ''): void => { process.stdout.write(`${ok ? 'PASS' : 'FAIL'}  ${n}${ok ? '' : '  ' + x}\n`); if (!ok) failed++; };
process.env['TRUST_PROXY'] = '1';

const OWNER = 'owner@gmail.com';
const sent: MailMessage[] = [];
let smtpDown = false;
const transport: Transport = { sendMail: async (m) => { if (smtpDown) throw new Error('SMTP is down for owner@gmail.com'); sent.push(m); } };

async function serve(mailer: Mailer, port: number): Promise<{ base: string; close: () => void }> {
  const s = createApp({ payments: loadPaymentsConfig({ PAYMENTS_ENABLED: 'false' }), mailer });
  await new Promise<void>((r) => s.listen(port, '127.0.0.1', r));
  return { base: `http://127.0.0.1:${(s.address() as AddressInfo).port}`, close: () => s.close() };
}
let ipN = 0;
/** One POST from a fresh client address, so the per-address limit does not interfere. */
async function post(base: string, body: unknown, ip = `10.0.0.${++ipN}`): Promise<{ status: number; json: Record<string, unknown> }> {
  const res = await fetch(`${base}/api/feedback`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': ip }, body: typeof body === 'string' ? body : JSON.stringify(body) });
  return { status: res.status, json: (await res.json()) as Record<string, unknown> };
}

// ── the message builder ──
{
  const m = buildFeedbackEmail({ rating: 5, comment: 'Loved <b>it</b> & more', lang: 'hi', orderId: 'TAK_1', userEmail: 'a@example.com' });
  check('builder: subject is exactly "[TaraAstroKundli Feedback] 5/5 stars"', m.subject === '[TaraAstroKundli Feedback] 5/5 stars', m.subject);
  check('builder: text has rating, comment, language, order ID and email', ['5/5 stars', 'Loved <b>it</b> & more', 'Hindi (hi)', 'TAK_1', 'a@example.com'].every((x) => m.text.includes(x)));
  check('builder: the comment is HTML-escaped in the HTML part', !m.html.includes('<b>it</b>') && m.html.includes('&lt;b&gt;it&lt;/b&gt; &amp; more'));
  const bare = buildFeedbackEmail({ rating: 1, comment: '', lang: 'en' });
  check('builder: without optional fields it says so', bare.text.includes('Order ID: none') && bare.text.includes('User email: not given') && bare.text.includes('(no comment)'));
  check('builder: a bad email is left out, not printed', !buildFeedbackEmail({ rating: 3, comment: '', lang: 'en', userEmail: 'a@b.co\r\nBcc: x@y.zz' }).text.includes('Bcc'));
  check('builder: refuses a rating outside 1-5', [0, 6, 2.5, NaN].every((r) => { try { buildFeedbackEmail({ rating: r, comment: '', lang: 'en' }); return false; } catch { return true; } }));
  check('cleanComment: keeps line breaks, drops control characters, limits to 1000', cleanComment('a\r\nb\u0000c\u0007') === 'a\nbc' && Array.from(cleanComment('x'.repeat(1500))).length === 1000 && Array.from(cleanComment('అ'.repeat(1500))).length === 1000);
}

// ── the endpoint ──
{
  const app = await serve(createMailer({ user: OWNER, pass: 'secret' }, transport), 3141);
  const logs: string[] = [];
  const origLog = console.log, origWarn = console.warn;
  console.log = (...a: unknown[]) => { logs.push(a.join(' ')); }; console.warn = (...a: unknown[]) => { logs.push(a.join(' ')); };

  const ok = await post(app.base, { rating: 4, comment: 'Very clear.\nSecret remark', language: 'te', order_id: 'order_abc-123', user_email: 'buyer@example.com' });
  check('valid feedback answers 200 { ok: true } and sends one email', ok.status === 200 && ok.json['ok'] === true && sent.length === 1, JSON.stringify(ok));
  const m = sent[0];
  check('email goes to GMAIL_USER with the exact subject', m?.to === OWNER && m.subject === '[TaraAstroKundli Feedback] 4/5 stars', `${m?.to} ${m?.subject}`);
  check('email body: rating, comment, language, order ID, user email', !!m && ['4/5 stars', 'Very clear.\nSecret remark', 'Telugu (te)', 'order_abc-123', 'buyer@example.com'].every((x) => m.text.includes(x)));
  check('Reply-To is the visitor so we can answer, and nothing is attached', m?.replyTo === 'buyer@example.com' && m.attachments.length === 0);

  const before = sent.length;
  const min = await post(app.base, { rating: 1 });
  check('only the rating is needed (comment, order_id, user_email optional)', min.status === 200 && sent.length === before + 1 && sent[before]!.replyTo === undefined && sent[before]!.text.includes('(no comment)'));

  const mark = sent.length;
  const badRatings: unknown[] = [0, 6, -1, 3.5, '4', null, true, [4], {}, undefined];
  const results = await Promise.all(badRatings.map((r) => post(app.base, { rating: r, comment: 'x' })));
  check('a rating that is not a whole number from 1 to 5 is a 400 and sends nothing', results.every((r) => r.status === 400) && sent.length === mark, results.map((r) => r.status).join(','));
  check('a non-object or broken body is a 400', (await post(app.base, '{nope')).status === 400 && (await post(app.base, '[1]')).status === 400 && (await post(app.base, 'null')).status === 400);
  check('an unknown language is a 400', (await post(app.base, { rating: 3, language: 'fr' })).status === 400 && sent.length === mark);

  const evil = await post(app.base, { rating: 2, to: 'victim@example.com', cc: 'x@y.zz', user_email: 'a@b.co\r\nBcc: x@y.zz', order_id: 'bad id\r\nBcc: x', comment: 'Hello\r\nBcc: z@y.zz' });
  const e = sent[sent.length - 1]!;
  check('the recipient is always ours; extra fields are ignored', evil.status === 200 && e.to === OWNER && !('cc' in e) && !('bcc' in e), JSON.stringify(e.to));
  check('a bad email or order ID is dropped (no failure, no header injection)', e.replyTo === undefined && e.text.includes('Order ID: none') && e.text.includes('User email: not given') && !e.subject.includes('Bcc'));
  const long = await post(app.base, { rating: 5, comment: 'z'.repeat(5000) });
  check('a long comment is cut to 1000 characters', long.status === 200 && (sent[sent.length - 1]!.text.match(/z/g) ?? []).length === 1000);

  smtpDown = true;
  const down = await post(app.base, { rating: 4, comment: 'will fail' });
  smtpDown = false;
  check('SMTP failure: 502 with { ok: false } and a plain message (no address or detail)', down.status === 502 && down.json['ok'] === false && !JSON.stringify(down.json).includes('owner@gmail.com'), JSON.stringify(down));
  const after = await fetch(`${app.base}/health`);
  const stillUp = await post(app.base, { rating: 4 });
  check('after a failure the server keeps working', after.status === 200 && stillUp.status === 200);

  const sameIp = '10.9.9.9';
  const burst: number[] = [];
  for (let i = 0; i < 7; i++) burst.push((await post(app.base, { rating: 3 }, sameIp)).status);
  check('the same address is limited to 5 per minute (then 429)', burst.slice(0, 5).every((s) => s === 200) && burst[5] === 429 && burst[6] === 429, burst.join(','));

  console.log = origLog; console.warn = origWarn;
  const everything = logs.join('\n');
  check('logs carry no comment, email address or order ID', !/Secret remark|buyer@example\.com|order_abc|owner@gmail\.com|will fail/.test(everything), everything.slice(0, 300));
  check('logs do show the rating of a sent feedback', /feedback: sent rating=4/.test(everything));

  app.close();

  const off = await serve(createMailer(null), 3142);
  const noMail = await post(off.base, { rating: 5 });
  check('email switched off: 503 { ok: false }, nothing breaks', noMail.status === 503 && noMail.json['ok'] === false);
  check('email off: an invalid rating is still a 400', (await post(off.base, { rating: 9 })).status === 400);
  off.close();
}

// ── the card in the browser ──
const browser: Browser = await chromium.launch({ executablePath: process.env['CHROMIUM_PATH'], args: (process.env['CHROMIUM_ARGS'] ?? '').split(' ') });
const TINY_PDF = Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj 3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF');

async function context(base: string, lang: string, opts: { reducedMotion?: 'reduce'; width?: number } = {}): Promise<{ ctx: BrowserContext; page: Page; feedback: Array<Record<string, unknown>> }> {
  const ctx = await browser.newContext({ extraHTTPHeaders: { 'x-forwarded-for': `10.1.0.${++ipN}` }, viewport: { width: opts.width ?? 390, height: 780 }, acceptDownloads: true, ...(opts.reducedMotion ? { reducedMotion: opts.reducedMotion } : {}) });
  await ctx.addInitScript((l) => { try { if (!localStorage.getItem('tak.lang')) localStorage.setItem('tak.lang', l); } catch { /* ignore */ } }, lang);
  const page = await ctx.newPage();
  await page.route('**/api/report', (r) => r.fulfill({ status: 200, contentType: 'application/pdf', body: TINY_PDF })); // the PDF itself is tested elsewhere
  const feedback: Array<Record<string, unknown>> = [];
  page.on('request', (r) => { if (r.url().endsWith('/api/feedback')) feedback.push(JSON.parse(r.postData() ?? '{}') as Record<string, unknown>); });
  void base;
  return { ctx, page, feedback };
}
/** From the welcome screen through the quiz and the details form to the checkout panel (the report has not been asked for yet). */
async function toQuiz(page: Page, base: string): Promise<void> {
  await page.goto(base + '/'); await page.waitForSelector('.welcome .btn'); await page.click('.welcome .btn');
  for (let i = 0; i < 12 && !(await page.locator('#f-name').count()); i++) {
    await page.waitForTimeout(900);
    await page.evaluate(() => (document.querySelector('.opt:not([aria-checked="true"])') as HTMLElement | null)?.click());
  }
  await page.fill('#f-name', 'Test Person'); await page.fill('#f-email', 'buyer@example.com');
  await page.click('.seg-btn[data-v="male"]');
  await page.fill('#f-date', '01031988'); await page.fill('#f-time', '06:20');
  await page.fill('#f-place', 'Hyderabad'); await page.waitForSelector('#place-list li'); await page.locator('#place-list li').first().dispatchEvent('mousedown');
  await page.click('button[type=submit]');
  await page.waitForSelector('.checkout .btn', { timeout: 60000 });
}
async function toReady(page: Page, base: string): Promise<void> {
  await toQuiz(page, base);
  await page.click('.checkout .btn'); // Download Full Report (free launch): the report is made, the ready screen appears
  await page.waitForSelector('.co-ready', { timeout: 30000 });
}
const cardVisible = (page: Page): Promise<boolean> => page.locator('#fb-card').isVisible();
const dict = async (lang: string): Promise<Record<string, string>> => JSON.parse(await readFile(new URL(`../site/i18n/${lang}.json`, import.meta.url), 'utf8')) as Record<string, string>;

{
  const app = await serve(createMailer({ user: OWNER, pass: 'secret' }, transport), 3143);
  const en = await dict('en');
  const { ctx, page, feedback } = await context(app.base, 'en');
  const mailsBefore = sent.length;
  await toReady(page, app.base);

  check('ready screen: the feedback card is there at once, with no click on Download PDF or Open in new tab', await cardVisible(page));
  await page.waitForTimeout(350);
  check('ready screen: Download PDF and Open in new tab are there', (await page.locator('.checkout > .actions .btn').count()) === 2);
  const order = await page.evaluate(() => {
    // (no named helper functions in here: the test runner's bundler would inject a helper the page does not have)
    const actions = document.querySelector('.checkout > .actions')!;
    const card = document.getElementById('fb-card')!;
    return actions.nextElementSibling === card && card.nextElementSibling === document.getElementById('co-disclaimer');
  });
  check('the card sits right below the report buttons (above the disclaimer)', order);
  check('heading and field texts come from the English dictionary', (await page.textContent('#fb-title')) === en['fb.title'] && (await page.getAttribute('#fb-comment', 'placeholder')) === en['fb.commentPh'] && (await page.textContent('#fb-submit')) === en['fb.submit']);
  check('five star buttons with readable names', (await page.locator('.fb-star').count()) === 5 && (await page.getAttribute('.fb-star[data-n="3"]', 'aria-label')) === '3 of 5 stars');

  await page.click('#fb-submit');
  check('submitting without a star asks for one and sends nothing', (await page.textContent('.fb-msg')) === en['fb.pick'] && feedback.length === 0);

  await page.click('.fb-star[data-n="4"]');
  const on = (): Promise<number> => page.locator('.fb-star.on').count();
  check('clicking the 4th star lights four', (await on()) === 4);
  await page.hover('.fb-star[data-n="5"]');
  const hovered = await on();
  await page.mouse.move(5, 5);
  check('hovering the 5th star previews five, leaving goes back to four', hovered === 5 && (await on()) === 4, `${hovered}`);

  await page.fill('#fb-comment', 'Clear and kind.');
  await page.click('#fb-submit');
  await page.waitForSelector('#fb-thanks');
  check('after sending, the form is replaced by the thank-you message', (await page.textContent('#fb-thanks')) === en['fb.thanks'] && (await page.locator('#fb-submit, .fb-stars, #fb-comment').count()) === 0);
  check('one request: rating, comment, language and the typed email (no order ID on free access)', feedback.length === 1 && feedback[0]!['rating'] === 4 && feedback[0]!['comment'] === 'Clear and kind.' && feedback[0]!['language'] === 'en' && feedback[0]!['user_email'] === 'buyer@example.com' && !('order_id' in feedback[0]!), JSON.stringify(feedback));
  check('exactly one feedback email arrived with the right subject', sent.length === mailsBefore + 1 && sent[sent.length - 1]!.subject === '[TaraAstroKundli Feedback] 4/5 stars');
  check('the PDF buttons still work after feedback', (await page.locator('.checkout > .actions .btn').count()) === 2);

  // same browser tab, second report: the card shows the thank-you, never the form again
  await toReady(page, app.base);
  check('same session: the card shows only the thank-you, no second submission is possible', (await cardVisible(page)) && (await page.locator('#fb-thanks').count()) === 1 && (await page.locator('#fb-submit').count()) === 0 && feedback.length === 1);
  await ctx.close();
}

{
  // the failure path: the card says so, keeps the form, and a retry works
  const app = await serve(createMailer({ user: OWNER, pass: 'secret' }, transport), 3144);
  const en = await dict('en');
  const { ctx, page, feedback } = await context(app.base, 'en');
  await toReady(page, app.base);
  await page.route('**/api/feedback', (r) => r.fulfill({ status: 502, contentType: 'application/json', body: JSON.stringify({ ok: false, errors: ['x'] }) }));
  await page.click('.fb-star[data-n="2"]'); await page.fill('#fb-comment', 'try again');
  await page.click('#fb-submit');
  await page.waitForSelector('.fb-msg.bad');
  check('a failed send shows a clear message and keeps the form for another try', (await page.textContent('.fb-msg')) === en['fb.error'] && (await page.locator('#fb-submit').isEnabled()) && (await page.inputValue('#fb-comment')) === 'try again' && (await page.locator('.fb-star.on').count()) === 2);
  check('the report buttons are untouched by the failure', (await page.locator('.checkout > .actions .btn').count()) === 2 && (await page.locator('.co-ready').isVisible()));
  await page.unroute('**/api/feedback');
  await page.click('#fb-submit');
  await page.waitForSelector('#fb-thanks');
  check('retrying after the failure works', feedback.length === 2);
  await ctx.close();

  // reduced motion: no animation
  const rm = await context(app.base, 'en', { reducedMotion: 'reduce' });
  await toReady(rm.page, app.base);
  const rmAnim = await rm.page.evaluate(() => getComputedStyle(document.getElementById('fb-card')!).animationName);
  check('reduced motion: the card appears without animation', (await cardVisible(rm.page)) && rmAnim === 'none', rmAnim);
  await rm.ctx.close();
  app.close();
}

// ── the loader while the report is made ──
{
  const app = await serve(createMailer({ user: OWNER, pass: 'secret' }, transport), 3150);
  const en = await dict('en');
  const { ctx, page } = await context(app.base, 'en');
  let release: () => void = () => undefined;
  const gate = new Promise<void>((r) => { release = r; });
  await page.unroute('**/api/report');
  await page.route('**/api/report', async (r) => { await gate; await r.fulfill({ status: 200, contentType: 'application/pdf', body: TINY_PDF }); });
  await toQuiz(page, app.base);
  await page.click('.checkout .btn');
  await page.waitForSelector('.co-loader:not([hidden])');
  check('loader: shown under the button while the report is made', await page.locator('.co-loader').isVisible());
  check('loader: the old text box is gone (no visible message box on screen)', (await page.locator('.checkout > .co-msg:not([hidden])').count()) === 0);
  check('loader: the line under it is the new wording from the dictionary', (await page.textContent('.ld-text')) === en['co.preparing'] && en['co.preparing'] === 'Preparing your 2027 Panchangam report...', (await page.textContent('.ld-text')) ?? '');
  const motion = await page.evaluate(() => {
    // (no named helper functions in here)
    const names: Record<string, string> = {};
    for (const sel of ['.ld-ring', '.ld-ring2', '.ld-star', '.ld-glow', '.ld-text']) names[sel] = getComputedStyle(document.querySelector(sel)!).animationName;
    const props: string[] = [];
    for (const sheet of Array.from(document.styleSheets)) {
      for (const rule of Array.from(sheet.cssRules)) {
        if (rule instanceof CSSKeyframesRule && rule.name.startsWith('ld-')) {
          for (const frame of Array.from(rule.cssRules)) { const st = (frame as CSSKeyframeRule).style; for (let i = 0; i < st.length; i++) props.push(st[i]!); }
        }
      }
    }
    const art = document.querySelector('.ld-art')!.getBoundingClientRect();
    return { names, props: Array.from(new Set(props)), centre: art.left + art.width / 2, width: innerWidth, size: art.width, noImg: document.querySelectorAll('.co-loader img, .co-loader canvas').length };
  });
  check('loader: rings turn, star and glow pulse, the line fades (five CSS animations)', JSON.stringify(motion.names) === JSON.stringify({ '.ld-ring': 'ld-spin', '.ld-ring2': 'ld-spin', '.ld-star': 'ld-pulse', '.ld-glow': 'ld-glow', '.ld-text': 'ld-fade' }), JSON.stringify(motion.names));
  check('loader: only transform and opacity are animated (GPU friendly), no images or canvas', motion.props.every((x) => x === 'transform' || x === 'opacity') && motion.props.length >= 2 && motion.noImg === 0, motion.props.join(','));
  check('loader: centred on the screen and a light 96 px', Math.abs(motion.centre - motion.width / 2) <= 2 && motion.size === 96, JSON.stringify({ c: motion.centre, w: motion.width, s: motion.size }));
  check('loader: the card is not shown before the report is ready', !(await cardVisible(page)));
  release();
  await page.waitForSelector('.co-ready');
  check('loader: gone as soon as the report is ready, and the feedback card is there', (await page.locator('.co-loader').count()) === 0 && (await cardVisible(page)));
  await ctx.close();

  // a failed report: loader leaves, the error box shows, no feedback card
  const bad = await context(app.base, 'en');
  await bad.page.unroute('**/api/report');
  await bad.page.route('**/api/report', (r) => r.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ errors: ['Could not create the report. Please try again.'] }) }));
  await toQuiz(bad.page, app.base);
  await bad.page.click('.checkout .btn');
  await bad.page.waitForSelector('.checkout > .co-msg.bad');
  check('failed report: the loader is gone, the error is shown, the button works again, no feedback card', (await bad.page.locator('.co-loader:not([hidden])').count()) === 0 && (await bad.page.locator('.checkout .btn').first().isEnabled()) && (await bad.page.locator('#fb-card').count()) === 0);
  await bad.ctx.close();

  // reduced motion: the loader is drawn but does not move
  const rm = await context(app.base, 'en', { reducedMotion: 'reduce' });
  let rmRelease: () => void = () => undefined;
  const rmGate = new Promise<void>((r) => { rmRelease = r; });
  await rm.page.unroute('**/api/report');
  await rm.page.route('**/api/report', async (r) => { await rmGate; await r.fulfill({ status: 200, contentType: 'application/pdf', body: TINY_PDF }); });
  await toQuiz(rm.page, app.base);
  await rm.page.click('.checkout .btn');
  await rm.page.waitForSelector('.co-loader:not([hidden])');
  const still = await rm.page.evaluate(() => ['.ld-ring', '.ld-ring2', '.ld-star', '.ld-glow', '.ld-text'].map((s) => getComputedStyle(document.querySelector(s)!).animationName).join(','));
  check('loader, reduced motion: nothing animates but the loader is still visible', still === 'none,none,none,none,none' && (await rm.page.locator('.co-loader').isVisible()), still);
  rmRelease();
  await rm.ctx.close();
  app.close();
}

// all four languages: texts, language sent, thank-you, loader text, no sideways scroll at 360 px
for (const lang of ['en', 'te', 'hi', 'ta']) {
  const app = await serve(createMailer({ user: OWNER, pass: 'secret' }, transport), 3160 + ['en', 'te', 'hi', 'ta'].indexOf(lang));
  const d = await dict(lang);
  const { ctx, page, feedback } = await context(app.base, lang, { width: 360 });
  let free: () => void = () => undefined;
  const hold = new Promise<void>((r) => { free = r; });
  await page.unroute('**/api/report');
  await page.route('**/api/report', async (r) => { await hold; await r.fulfill({ status: 200, contentType: 'application/pdf', body: TINY_PDF }); });
  await toQuiz(page, app.base);
  await page.click('.checkout .btn');
  await page.waitForSelector('.co-loader:not([hidden])');
  const load = await page.evaluate(() => {
    const r = document.querySelector('.co-loader')!.getBoundingClientRect();
    return { text: document.querySelector('.ld-text')!.textContent, inside: r.left >= 0 && r.right <= innerWidth, over: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  });
  check(`${lang}: loader line comes from its dictionary, fits at 360 px, no sideways scroll`, load.text === d['co.preparing'] && load.inside && load.over <= 0, JSON.stringify(load));
  free();
  await page.waitForSelector('.co-ready');
  await page.waitForTimeout(350);
  await page.click('.fb-star[data-n="5"]');
  const texts = await page.evaluate(() => ({
    title: document.getElementById('fb-title')!.textContent, submit: document.getElementById('fb-submit')!.textContent, ph: document.getElementById('fb-comment')!.getAttribute('placeholder'),
    group: document.querySelector('.fb-stars')!.getAttribute('aria-label'), star: document.querySelector('.fb-star[data-n="2"]')!.getAttribute('aria-label'),
    note: document.querySelector('.fb-note')!.textContent,
    over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    box: (() => { const r = document.getElementById('fb-card')!.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; })(),
  }));
  check(`${lang}: feedback card is visible at once; heading, placeholder, button, star names and note come from its dictionary`, texts.title === d['fb.title'] && texts.submit === d['fb.submit'] && texts.ph === d['fb.commentPh'] && texts.group === d['fb.stars'] && texts.star === d['fb.star']!.replace('{n}', '2') && texts.note === d['fb.note'], JSON.stringify(texts));
  check(`${lang}: no sideways scroll and the card stays inside the screen at 360 px`, texts.over <= 0 && texts.box, JSON.stringify({ over: texts.over, box: texts.box }));
  await page.click('#fb-submit');
  await page.waitForSelector('#fb-thanks');
  check(`${lang}: thank-you is in its language and the language is sent`, (await page.textContent('#fb-thanks')) === d['fb.thanks'] && feedback[0]?.['language'] === lang, JSON.stringify(feedback));
  await ctx.close();
  app.close();
}


// ── the site-wide hourly cap (last, because it uses up the allowance for this process) ──
{
  const app = await serve(createMailer({ user: OWNER, pass: 'secret' }, transport), 3149);
  const origLog = console.log, origWarn = console.warn;
  const total = sent.length;
  let capped = false;
  console.log = () => undefined; // 100 log lines of "feedback: sent" are not interesting here
  for (let i = 0; i < 130 && !capped; i++) capped = (await post(app.base, { rating: 5 })).status === 429;
  console.log = origLog;
  check('the whole site is capped per hour so feedback cannot use up the Gmail quota', capped && sent.length - total < 100, `${sent.length - total}`);
  console.warn = origWarn;
  app.close();
}

await browser.close();
if (failed) { console.log(`\n${failed} check(s) failed`); process.exit(1); }
console.log('\nAll feedback checks passed.');
process.exit(0);
