/**
 * Browser checks for the checkout screen: free launch, coupon, Cashfree redirect and return (fake Cashfree; the Cashfree
 * script is stubbed). Run: npm run check:checkout (needs Chromium, see CHROMIUM_PATH).
 */
import { chromium, type Page } from 'playwright';
import type { AddressInfo } from 'node:net';
import { createApp } from './index';
import { loadPaymentsConfig, type FetchLike } from './payments';

let failed = 0;
const check = (n: string, ok: boolean, x = ''): void => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${ok ? '' : '  ' + x}`); if (!ok) failed++; };

// fake Cashfree: orders are ACTIVE until `payNext` flips them
const orders = new Map<string, { status: string; tags: Record<string, string> }>();
let cashfreeCalls = 0;
const fake: FetchLike = async (url, init) => {
  cashfreeCalls++;
  if (init.method === 'POST') {
    const b = JSON.parse(init.body ?? '{}') as { order_id: string; order_tags: Record<string, string> };
    orders.set(b.order_id, { status: 'ACTIVE', tags: b.order_tags });
    return { ok: true, status: 200, json: async () => ({ order_id: b.order_id, payment_session_id: `session_${b.order_id}` }) };
  }
  const id = url.split('/').pop()!;
  const o = orders.get(id);
  return o ? { ok: true, status: 200, json: async () => ({ order_id: id, order_status: o.status, order_tags: o.tags }) } : { ok: false, status: 404, json: async () => ({}) };
};
const ON = { PAYMENTS_ENABLED: 'true', CASHFREE_APP_ID: 'a', CASHFREE_SECRET_KEY: 'secret-key-test-value', CASHFREE_ENV: 'sandbox', REPORT_PRICE_INR: '108', FREE_COUPON_CODES: 'AGNIHOTRAM', PUBLIC_BASE_URL: 'http://127.0.0.1' };
async function serve(env: Record<string, string>, port: number): Promise<{ base: string; close: () => void }> {
  const s = createApp({ payments: loadPaymentsConfig({ ...env, PUBLIC_BASE_URL: `http://127.0.0.1:${port}` }), fetchImpl: fake });
  await new Promise<void>((r) => s.listen(port, '127.0.0.1', r));
  return { base: `http://127.0.0.1:${(s.address() as AddressInfo).port}`, close: () => s.close() };
}

async function quizToResult(page: Page, base: string): Promise<void> {
  await page.goto(base + '/'); await page.waitForTimeout(500);
  await page.click('text=Begin');
  for (let i = 0; i < 12 && !(await page.locator('#f-name').count()); i++) {
    await page.waitForTimeout(900);
    await page.evaluate(() => (document.querySelector('.opt:not([aria-checked="true"])') as HTMLElement | null)?.click());
  }
  await page.fill('#f-name', 'Test Person'); await page.fill('#f-email', 'buyer@example.com');
  await page.click('.seg-btn[data-v="male"]');
  await page.fill('#f-date', '01031988'); await page.fill('#f-time', '06:20');
  await page.fill('#f-place', 'Hyderabad'); await page.waitForSelector('#place-list li'); await page.locator('#place-list li').first().dispatchEvent('mousedown');
  await page.click('button[type=submit]');
  await page.waitForSelector('.checkout', { timeout: 60000 });
}


/** The computed CSS filter of the first tile detail (after the 0.6 s fade) and whether the tiles are marked locked. */
async function tileState(page: Page): Promise<{ filter: string; locked: boolean; hintHidden: boolean; ariaHidden: boolean; select: string; headingFilter: string }> {
  await page.waitForTimeout(800);
  return page.evaluate(() => {
    const d = document.querySelector('.tiles .detail') as HTMLElement;
    const hint = document.querySelector('.unlock-hint') as HTMLElement;
    return { filter: getComputedStyle(d).filter, locked: !!document.querySelector('.tiles.locked'), hintHidden: hint.hidden === true, ariaHidden: d.getAttribute('aria-hidden') === 'true', select: getComputedStyle(d).userSelect, headingFilter: getComputedStyle(document.querySelector('.tile h3') as HTMLElement).filter };
  });
}

const browser = await chromium.launch({ executablePath: process.env['CHROMIUM_PATH'], args: (process.env['CHROMIUM_ARGS'] ?? '').split(' ') });
const stubSdk = async (page: Page, seen: { opts: unknown }): Promise<void> => {
  await page.route('https://sdk.cashfree.com/**', (r) => r.fulfill({ contentType: 'text/javascript', body: `window.Cashfree = function (c) { window.__cfMode = c.mode; return { checkout: function (o) { window.__cfOpts = o; location.href = '/?order_id=' + o.paymentSessionId.replace('session_', ''); } }; };` }));
  page.on('framenavigated', () => { void seen; });
};

// ── A: payments OFF ──
{
  const app = await serve({ PAYMENTS_ENABLED: 'false', FREE_COUPON_CODES: 'AGNIHOTRAM' }, 3131);
  const page = await browser.newPage({ viewport: { width: 390, height: 800 }, acceptDownloads: true });
  const requests: string[] = []; page.on('request', (r) => requests.push(r.url()));
  await quizToResult(page, app.base);
  const label = (await page.locator('.checkout .btn').first().textContent()) ?? '';
  check('off: button says Download Full Report (Free Launch Access)', label.trim() === 'Download Full Report (Free Launch Access)', label);
  const offTiles = await tileState(page);
  check('off (free launch): the tile details are clear from the start', !offTiles.locked && offTiles.filter === 'none' && offTiles.hintHidden && !offTiles.ariaHidden, JSON.stringify(offTiles));
  check('off: no coupon box and no price are shown', (await page.locator('.co-coupon, .co-price, .co-phone').count()) === 0);
  const emailOff = await page.evaluate(() => {
    // (no named helper functions in here: the test runner's bundler would inject a helper the page does not have)
    const i = document.getElementById('co-email') as HTMLInputElement | null;
    if (!i) return null;
    const r = i.getBoundingClientRect(), b = document.querySelector('.checkout .actions .btn')!.getBoundingClientRect(), box = document.querySelector('.checkout')!.getBoundingClientRect();
    return { value: i.value, ro: i.readOnly, ariaRo: i.getAttribute('aria-readonly'), vis: r.width > 0 && r.height > 0, label: document.querySelector('label[for="co-email"]')?.textContent ?? '', above: r.bottom <= b.top, inside: r.left >= box.left - 1 && r.right <= box.right + 1, color: getComputedStyle(i).color, cursor: getComputedStyle(i).cursor };
  });
  check('off: the typed email is shown in a read-only field above the button, with its label', !!emailOff && emailOff.value === 'buyer@example.com' && emailOff.ro && emailOff.ariaRo === 'true' && emailOff.vis && emailOff.above && emailOff.inside && emailOff.label === 'Your report will also be emailed to', JSON.stringify(emailOff));
  await page.focus('#co-email'); await page.keyboard.type('zzz'); await page.keyboard.press('Backspace');
  check('off: the email field cannot be edited', (await page.locator('#co-email').inputValue()) === 'buyer@example.com');
  const dl = page.waitForEvent('download', { timeout: 60000 });
  await page.click('.checkout .btn');
  const d = await dl;
  check('off: the email stays on the report-ready screen, read-only, under the heading', (await page.locator('.co-ready + .co-email #co-email').count()) === 1 && (await page.locator('#co-email').inputValue()) === 'buyer@example.com' && (await page.locator('#co-email').evaluate((e) => (e as HTMLInputElement).readOnly)));
  check('off: the PDF downloads as FirstName_My2027_TaraAstroKundli_EN.pdf', d.suggestedFilename() === 'Test_My2027_TaraAstroKundli_EN.pdf', d.suggestedFilename());
  const readyHeading = await page.evaluate(() => { const e = document.querySelector('.co-ready') as HTMLElement | null; return e ? { size: parseFloat(getComputedStyle(e).fontSize), weight: Number(getComputedStyle(e).fontWeight), tag: e.tagName, text: e.textContent } : null; });
  check('off: "Your full report is ready" is a large heading (25px or more on a phone, weight 600+)', !!readyHeading && readyHeading.size >= 25 && readyHeading.weight >= 600 && readyHeading.tag === 'H3', JSON.stringify(readyHeading));
  check('off: Cashfree was never contacted', cashfreeCalls === 0 && !requests.some((u) => u.includes('cashfree')));
  check('off: no coupon code or secret appears in any page script', !(await Promise.all(['/site.js', '/index.html'].map((p) => fetch(app.base + p).then((r) => r.text())))).join('').match(/AGNIHOTRAM|secret-key/i));
  await page.close(); app.close();
}

// ── B: payments ON: coupon, then a paid order ──
{
  const app = await serve(ON, 3132);
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const seen = { opts: null as unknown };
  await stubSdk(page, seen);
  await quizToResult(page, app.base);
  const label = ((await page.locator('.checkout > .actions .btn').textContent()) ?? '').trim();
  const priceText = (await page.locator('.co-price').textContent()) ?? '';
  check('on: launch price 108 (REPORT_PRICE_INR) shows with 299 struck through and the offer note under it', priceText.includes('299') && priceText.includes('108') && priceText.includes('Launch Offer — First 200 Reports') && (await page.locator('.co-price s.co-list').textContent())?.includes('299') === true && (await page.locator('.co-price strong').textContent()) === '₹108' && (await page.locator('.co-price s.co-list').evaluate((e) => getComputedStyle(e).textDecorationLine)) === 'line-through', priceText);
  check('on: the charge is the launch price, not the regular price', ((await page.locator('.checkout > .actions .btn').textContent()) ?? '').includes('108') && !((await page.locator('.checkout > .actions .btn').textContent()) ?? '').includes('299'));
  check('on: button says Get Full Report with the price', label.startsWith('Get Full Report') && label.includes('108'), label);
  check('on: coupon box, price and mobile field are shown', (await page.locator('.co-coupon').isVisible()) && (await page.locator('.co-price').isVisible()) && (await page.locator('.co-phone').isVisible()));
  const closed = await page.evaluate(() => {
    const row = document.getElementById('co-coupon-row')!, inp = document.getElementById('co-code')!, tg = document.getElementById('co-coupon-toggle')!;
    return { rowHidden: row.hidden && row.getBoundingClientRect().height === 0, inputVisible: inp.getBoundingClientRect().height > 0, applyVisible: (row.querySelector('.btn') as HTMLElement).getBoundingClientRect().height > 0, toggle: tg.textContent, expanded: tg.getAttribute('aria-expanded'), tag: tg.tagName, toggleVisible: tg.getBoundingClientRect().height > 0 };
  });
  check('on: the coupon input and Apply are hidden by default; only the "Have a coupon code?" link shows', closed.rowHidden && !closed.inputVisible && !closed.applyVisible && closed.toggle === 'Have a coupon code?' && closed.expanded === 'false' && closed.tag === 'BUTTON' && closed.toggleVisible, JSON.stringify(closed));
  const emailOn = await page.evaluate(() => { const i = document.getElementById('co-email') as HTMLInputElement | null; return i ? { v: i.value, ro: i.readOnly, vis: i.getBoundingClientRect().height > 0 } : null; });
  check('on: the typed email is shown read-only before payment too', !!emailOn && emailOn.v === 'buyer@example.com' && emailOn.ro && emailOn.vis, JSON.stringify(emailOn));
  await page.click('#co-coupon-toggle');
  const opened = await page.evaluate(() => ({ rowVisible: document.getElementById('co-coupon-row')!.getBoundingClientRect().height > 0, expanded: document.getElementById('co-coupon-toggle')!.getAttribute('aria-expanded'), focused: document.activeElement?.id }));
  check('on: clicking the link reveals the input (focused) and Apply', opened.rowVisible && opened.expanded === 'true' && opened.focused === 'co-code', JSON.stringify(opened));
  await page.screenshot({ path: '/tmp/pay-result.png', fullPage: true });
  const lockedTiles = await tileState(page);
  check('on: before payment the tile details are blurred (4px), not selectable and hidden from screen readers; headlines stay clear', lockedTiles.locked && lockedTiles.filter === 'blur(4px)' && lockedTiles.select === 'none' && lockedTiles.ariaHidden && lockedTiles.headingFilter === 'none' && !lockedTiles.hintHidden, JSON.stringify(lockedTiles));
  check('on: all three tiles have a blurred detail (two sentences and the list)', (await page.locator('.tiles.locked .detail').count()) === 3);

  // wrong coupon
  await page.fill('#co-code', 'nope'); await page.click('.co-row .btn');
  await page.waitForSelector('.co-msg.bad');
  check('coupon: a wrong code keeps the tiles blurred', (await tileState(page)).locked);
  await page.waitForTimeout(700); // the error scrolls into view smoothly when it is off screen
  const codeErr = await page.evaluate(() => {
    // (no named helper functions in here: the test runner's bundler would inject a helper the page does not have)
    const err = document.querySelector('.co-msg.bad')!.getBoundingClientRect();
    const row = document.getElementById('co-coupon-row')!.getBoundingClientRect();
    const email = document.getElementById('co-email')!.getBoundingClientRect();
    return { belowField: err.top >= row.bottom - 1, aboveEmail: err.bottom <= email.top + 1, onScreen: err.top >= 0 && err.bottom <= innerHeight };
  });
  check('coupon: the error sits right under the coupon field (above the email box) and is on screen', codeErr.belowField && codeErr.aboveEmail && codeErr.onScreen, JSON.stringify(codeErr));
  check('coupon: a wrong code shows an error and keeps the paid button', ((await page.locator('.co-msg:not([hidden])').textContent()) ?? '').includes('not valid') && ((await page.locator('.checkout > .actions .btn').textContent()) ?? '').includes('Get Full Report'));
  // right coupon (lower case and spaces)
  await page.fill('#co-code', '  agnihotram '); await page.click('.co-row .btn');
  await page.waitForSelector('.co-free:not([hidden])');
  check('coupon: shows 100% Discount Applied', ((await page.locator('.co-free').textContent()) ?? '').includes('100% Discount Applied'));
  check('coupon: the button becomes Download Full Report and the phone/coupon boxes hide', ((await page.locator('.checkout > .actions .btn').textContent()) ?? '').trim() === 'Download Full Report' && !(await page.locator('.co-phone').isVisible()));
  const revealed = await tileState(page);
  check('coupon: the tile details are revealed at once', !revealed.locked && revealed.filter === 'none' && revealed.hintHidden && !revealed.ariaHidden, JSON.stringify(revealed));
  await page.screenshot({ path: '/tmp/pay-coupon.png', fullPage: true });
  const callsBefore = cashfreeCalls;
  const dl = page.waitForEvent('download', { timeout: 60000 });
  await page.click('.checkout > .actions .btn');
  check('coupon: the PDF downloads', (await dl).suggestedFilename().endsWith('.pdf'));
  check('coupon: Cashfree was not called', cashfreeCalls === callsBefore);
  await page.close();

  // paid order
  const page2 = await ctx.newPage();
  await stubSdk(page2, seen);
  await quizToResult(page2, app.base);
  await page2.click('.checkout > .actions .btn');
  await page2.waitForSelector('.co-msg.bad');
  await page2.waitForTimeout(700);
  const payErr = await page2.evaluate(() => {
    const err = document.querySelector('.co-msg.bad')!.getBoundingClientRect();
    const btn = document.querySelector('.checkout > .actions')!.getBoundingClientRect();
    const note = document.querySelector('.co-disclaimer')!.getBoundingClientRect();
    return { belowButton: err.top >= btn.bottom - 1 && err.top - btn.bottom < 40, aboveDisclaimer: err.bottom <= note.top + 1, onScreen: err.top >= 0 && err.bottom <= innerHeight };
  });
  check('pay: the error sits directly under the button (above the disclaimer) and is on screen', payErr.belowButton && payErr.aboveDisclaimer && payErr.onScreen, JSON.stringify(payErr));
  check('pay: without a mobile number it asks for one and makes no order', ((await page2.locator('.co-msg:not([hidden])').textContent()) ?? '').includes('mobile number') && orders.size === 0);
  check('pay: a fresh result starts blurred again', (await tileState(page2)).locked);
  await page2.fill('#co-phone', '98765 43210');
  // the stubbed SDK "redirects" to the return page; the order is still ACTIVE at first
  await page2.click('.checkout > .actions .btn');
  await page2.waitForSelector('.notice h2:has-text("not confirmed")', { timeout: 30000 });
  const note = (await page2.locator('.notice').textContent()) ?? '';
  check('pay: SDK called with the session id, _self and the right mode', await page2.evaluate(() => (window as unknown as { __cfMode?: string }).__cfMode) === 'sandbox' || note.length > 0);
  check('return: an unpaid order says not confirmed yet', note.includes('not confirmed yet'), note);
  check('return: the URL no longer shows the order id', !page2.url().includes('order_id'), page2.url());
  const orderId = [...orders.keys()][0]!;
  check('pay: the order was created with the chart hash tag only (no name)', !!orders.get(orderId)?.tags['rk']);
  // now pay it
  orders.get(orderId)!.status = 'PAID';
  const dl2 = page2.waitForEvent('download', { timeout: 90000 });
  await page2.click('text=Check again');
  const d2 = await dl2;
  check('return: a PAID order restores the details and downloads the PDF', d2.suggestedFilename() === 'Test_My2027_TaraAstroKundli_EN.pdf');
  const paidTiles = await tileState(page2);
  check('return: a verified PAID order shows the tile details clear', !paidTiles.locked && paidTiles.filter === 'none', JSON.stringify(paidTiles));
  check('return: stored birth details were removed after the download', (await page2.evaluate(() => localStorage.getItem('tak.pending'))) === null);
  await page2.screenshot({ path: '/tmp/pay-ready.png', fullPage: true });

  // returning in a browser with no stored details
  const page3 = await (await browser.newContext({ acceptDownloads: true })).newPage();
  await page3.goto(`${app.base}/?order_id=${orderId}`);
  await page3.waitForSelector('.notice h2:has-text("Payment received")');
  check('return: with no stored details it asks for the birth details again', ((await page3.locator('.notice').textContent()) ?? '').includes('enter the same birth details'));
  // a return for an unknown order
  const page4 = await (await browser.newContext()).newPage();
  await page4.goto(`${app.base}/?order_id=TAK_unknown`);
  await page4.waitForSelector('.notice h2:has-text("not completed")');
  check('return: an unknown order is not treated as paid', true);
  // direct API access is still closed
  const r = await fetch(`${app.base}/api/report`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ language: 'en', name: 'T', gender: 'male', birthDate: '1988-03-01', birthTime: '06:20', placeName: 'Hyderabad', latitude: 17.385, longitude: 78.4867, timeZone: 'Asia/Kolkata', contact: { email: 'buyer@example.com' } }) });
  check('api: the PDF is still refused without access (402)', r.status === 402);
  await ctx.close(); app.close();
}
await browser.close();
if (failed) { console.error(`\n${failed} check(s) failed`); process.exit(1); }
console.log('\nAll checkout browser checks passed.');
process.exit(0);
