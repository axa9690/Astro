/**
 * Browser checks for the four website languages: switcher, saved choice, fonts, layout at phone/tablet/desktop sizes,
 * and the language sent with the form and the PDF request. Screenshots go to $SHOTS (default ./out/i18n-shots).
 * Run: npm run check:i18n-ui (needs Chromium, see CHROMIUM_PATH).
 */
import { chromium, type Page } from 'playwright';
import { mkdir } from 'node:fs/promises';
import type { AddressInfo } from 'node:net';
import { createApp } from './index';
import { loadPaymentsConfig, type FetchLike } from './payments';

process.env['TRUST_PROXY'] = '1'; // each browser context gets its own client address, so the 10-requests-a-minute limit never mixes tests
let ctxCounter = 0;
const addr = (): Record<string, string> => ({ 'x-forwarded-for': `10.7.${Math.floor(ctxCounter / 250)}.${(ctxCounter++ % 250) + 1}` });
let failed = 0;
const check = (n: string, ok: boolean, x = ''): void => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${ok ? '' : '  ' + x}`); if (!ok) failed++; };
const SHOTS = process.env['SHOTS'] ?? 'out/i18n-shots';
await mkdir(SHOTS, { recursive: true });

const LANGS = [
  { code: 'en', label: 'English', title: /stars/i, script: null },
  { code: 'te', label: 'తెలుగు', title: /[\u0C00-\u0C7F]/, script: 'Noto Sans Telugu' },
  { code: 'hi', label: 'हिन्दी', title: /[\u0900-\u097F]/, script: 'Noto Sans Devanagari' },
  { code: 'ta', label: 'தமிழ்', title: /[\u0B80-\u0BFF]/, script: 'Noto Sans Tamil' },
] as const;
const SIZES = [{ n: 'phone', width: 360, height: 740 }, { n: 'tablet', width: 768, height: 1024 }, { n: 'desktop', width: 1280, height: 800 }];

const fake: FetchLike = async (url, init) => {
  if (init.method === 'POST') { const b = JSON.parse(init.body ?? '{}') as { order_id: string }; return { ok: true, status: 200, json: async () => ({ order_id: b.order_id, payment_session_id: `session_${b.order_id}` }) }; }
  return { ok: false, status: 404, json: async () => ({}) };
};
async function serve(env: Record<string, string>, port: number): Promise<{ base: string; close: () => void }> {
  const s = createApp({ payments: loadPaymentsConfig({ ...env, PUBLIC_BASE_URL: `http://127.0.0.1:${port}` }), fetchImpl: fake });
  await new Promise<void>((r) => s.listen(port, '127.0.0.1', r));
  return { base: `http://127.0.0.1:${(s.address() as AddressInfo).port}`, close: () => s.close() };
}
const ON = { PAYMENTS_ENABLED: 'true', CASHFREE_APP_ID: 'a', CASHFREE_SECRET_KEY: 'secret-key-test-value', CASHFREE_ENV: 'sandbox', REPORT_PRICE_INR: '99', REPORT_LIST_PRICE_INR: '199', FREE_COUPON_CODES: 'AGNIHOTRAM' };

/** What is wrong with the layout right now: sideways scroll, text that spills out of its box, or boxes pushed off the screen. */
async function layoutProblems(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const out: string[] = [];
    const de = document.documentElement;
    if (de.scrollWidth > de.clientWidth + 1) out.push(`page scrolls sideways (${de.scrollWidth} > ${de.clientWidth})`);
    const sel = '.btn, .opt, .opt .lbl, .seg-btn, .tile, .tile h3, .tile p, .tile li, .fact, .fact .v, .fact .k, .lang-btn, .q-title, .q-hint, .form label, .hint, .co-price, .co-msg, .co-free, .co-terms, .foot-links a, .foot-note, h1, h2, .lede, .reaction.show, .steps';
    for (const el of document.querySelectorAll<HTMLElement>(sel)) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      const name = `${el.tagName.toLowerCase()}.${el.className.toString().split(' ')[0]} "${(el.textContent ?? '').trim().slice(0, 28)}"`;
      if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline') out.push(`${name} text wider than its box (${el.scrollWidth} > ${el.clientWidth})`);
      if (r.right > de.clientWidth + 1 || r.left < -1) out.push(`${name} sticks out of the screen (${Math.round(r.left)}..${Math.round(r.right)})`);
      if (el.scrollHeight > el.clientHeight + 2 && ['hidden', 'clip'].includes(getComputedStyle(el).overflowY)) out.push(`${name} is clipped vertically`);
    }
    return out;
  });
}
/** Fonts for the active language: the face for its script is loaded, none failed, and a sample of the page's own text can be drawn. */
async function fontProblems(page: Page, script: string | null): Promise<string[]> {
  await page.evaluate(() => document.fonts.ready);
  return page.evaluate((fam) => {
    const out: string[] = [];
    const faces = [...document.fonts];
    if (faces.some((f) => f.status === 'error')) out.push(`a font failed to load: ${faces.filter((f) => f.status === 'error').map((f) => f.family).join(', ')}`);
    if (fam) {
      if (!faces.some((f) => f.family.replace(/"/g, '') === fam && f.status === 'loaded')) out.push(`${fam} was not loaded`);
      // text drawn in the stack must resolve to the script font, not a missing-glyph box
      const text = (document.querySelector('h1')?.textContent ?? '') + (document.querySelector('.q-title')?.textContent ?? '');
      if (!document.fonts.check(`16px ${fam}`, text)) out.push(`${fam} cannot draw the page text`);
    }
    return out;
  }, script);
}

const browser = await chromium.launch({ executablePath: process.env['CHROMIUM_PATH'], args: (process.env['CHROMIUM_ARGS'] ?? '').split(' ') });

const on = await serve(ON, 3141);
const off = await serve({ PAYMENTS_ENABLED: 'false', FREE_COUPON_CODES: 'AGNIHOTRAM' }, 3142);

async function finishQuiz(page: Page): Promise<void> {
  for (let i = 0; i < 12 && !(await page.locator('#f-name').count()); i++) {
    await page.waitForTimeout(900);
    await page.evaluate(() => (document.querySelector('.opt:not([aria-checked="true"])') as HTMLElement | null)?.click());
  }
  await page.waitForSelector('#f-name');
}
async function runQuizToDetails(page: Page): Promise<void> {
  await page.click('.welcome .btn'); await page.waitForSelector('.opt');
  await finishQuiz(page);
}
async function fillDetails(page: Page): Promise<void> {
  await page.fill('#f-name', 'Test Person'); await page.fill('#f-email', 'buyer@example.com');
  await page.click('.seg-btn[data-v="female"]');
  await page.fill('#f-date', '01031988'); await page.fill('#f-time', '06:20');
  await page.fill('#f-place', 'Hyderabad'); await page.waitForSelector('#place-list li'); await page.locator('#place-list li').first().dispatchEvent('mousedown');
}

// ── 1. default, switcher, saved choice ──
{
  const ctx = await browser.newContext({ extraHTTPHeaders: addr(), locale: 'te-IN', viewport: { width: 390, height: 800 } }); // a Telugu browser still starts in English
  const page = await ctx.newPage();
  await page.goto(on.base + '/'); await page.waitForSelector('.welcome h1');
  check('first visit is English, even in a Telugu browser', (await page.evaluate(() => document.documentElement.lang)) === 'en' && /stars/i.test(await page.textContent('.welcome h1') ?? ''));
  const buttons = await page.locator('#langbar .lang-btn').allTextContents();
  check('switcher shows English | తెలుగు | हिन्दी | தமிழ்', buttons.join('|') === 'English|తెలుగు|हिन्दी|தமிழ்', buttons.join('|'));
  check('switcher is a labelled group with pressed states', (await page.getAttribute('#langbar', 'role')) === 'group' && (await page.getAttribute('#langbar .lang-btn[data-code="en"]', 'aria-pressed')) === 'true' && (await page.getAttribute('#langbar .lang-btn[data-code="te"]', 'aria-pressed')) === 'false');
  check('each language button carries its own lang attribute', (await page.getAttribute('#langbar .lang-btn[data-code="hi"]', 'lang')) === 'hi');
  check('switcher can be used from the keyboard', await page.evaluate(() => [...document.querySelectorAll('#langbar button')].every((b) => (b as HTMLElement).tabIndex >= 0 && b.tagName === 'BUTTON')));
  await page.click('#langbar .lang-btn[data-code="ta"]'); await page.waitForTimeout(500);
  check('choosing a language changes the page at once (text, html lang, title)', (await page.evaluate(() => document.documentElement.lang)) === 'ta' && /[\u0B80-\u0BFF]/.test(await page.textContent('.welcome h1') ?? '') && /[\u0B80-\u0BFF]/.test(await page.title()));
  check('the choice is saved in localStorage', (await page.evaluate(() => localStorage.getItem('tak.lang'))) === 'ta');
  await page.reload(); await page.waitForSelector('.welcome h1');
  check('the saved language is used after a reload', (await page.evaluate(() => document.documentElement.lang)) === 'ta' && (await page.getAttribute('#langbar .lang-btn[data-code="ta"]', 'aria-pressed')) === 'true');
  await page.goto(on.base + '/terms'); await page.waitForSelector('.foot-links a');
  await page.waitForFunction(() => document.documentElement.lang === 'ta');
  check('the legal pages follow the saved language (footer translated, English note shown)', /[\u0B80-\u0BFF]/.test(await page.textContent('.foot-links a') ?? '') && /[\u0B80-\u0BFF]/.test(await page.textContent('#legalNote') ?? ''));
  check('the legal page switcher works and the note goes away in English', await (async () => { await page.click('#langbar .lang-btn[data-code="en"]'); await page.waitForTimeout(300); return (await page.locator('#legalNote').count()) === 0 && (await page.textContent('.foot-links a')) === 'Terms & Conditions'; })());
  await page.evaluate(() => localStorage.setItem('tak.lang', 'xx')); await page.goto(on.base + '/'); await page.waitForSelector('.welcome h1');
  check('a broken saved value falls back to English', (await page.evaluate(() => document.documentElement.lang)) === 'en');
  await ctx.close();
}

// ── 2. every language at every size: welcome, question, details, result with the checkout panel, footer ──
for (const lang of LANGS) {
  for (const size of SIZES) {
    const ctx = await browser.newContext({ extraHTTPHeaders: addr(), viewport: { width: size.width, height: size.height }, reducedMotion: 'reduce' }); // measured at rest, not mid-slide
    await ctx.addInitScript((c) => { try { localStorage.setItem('tak.lang', c); } catch { /* ignore */ } }, lang.code);
    const page = await ctx.newPage();
    const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.route('https://sdk.cashfree.com/**', (r) => r.fulfill({ contentType: 'text/javascript', body: 'window.Cashfree=function(){return {checkout:function(){}}};' }));
    const tag = `${lang.code}/${size.n}`;
    await page.goto(on.base + '/'); await page.waitForSelector('.welcome h1');
    check(`${tag}: welcome is in ${lang.code}`, lang.title.test(await page.textContent('.welcome h1') ?? ''));
    check(`${tag}: welcome layout`, (await layoutProblems(page)).length === 0, (await layoutProblems(page)).join(' | '));
    check(`${tag}: fonts`, (await fontProblems(page, lang.script)).length === 0, (await fontProblems(page, lang.script)).join(' | '));
    await page.screenshot({ path: `${SHOTS}/${lang.code}-${size.n}-1-welcome.png`, fullPage: true });

    await page.click('.welcome .btn'); await page.waitForSelector('.opt');
    check(`${tag}: no "prefer not to say" button on a question`, (await page.locator('.actions .btn, .skip').count()) === 0 && !/prefer not to say/i.test(await page.textContent('body') ?? ''));
    check(`${tag}: first question layout`, (await layoutProblems(page)).length === 0, (await layoutProblems(page)).join(' | '));
    check(`${tag}: question fonts`, (await fontProblems(page, lang.script)).length === 0, (await fontProblems(page, lang.script)).join(' | '));
    await page.screenshot({ path: `${SHOTS}/${lang.code}-${size.n}-2-question.png`, fullPage: true });

    // answer everything with the longest options so the widest text is on screen at least once
    for (let i = 0; i < 12 && !(await page.locator('#f-name').count()); i++) {
      await page.waitForTimeout(900);
      await page.evaluate(() => { const o = [...document.querySelectorAll<HTMLElement>('.opt')]; o.sort((a, b) => (b.textContent ?? '').length - (a.textContent ?? '').length)[0]?.click(); });
      if (i % 2 === 0) { await page.waitForTimeout(300); const p = await layoutProblems(page); if (p.length) check(`${tag}: question ${i + 1} layout`, false, p.join(' | ')); }
    }
    await page.waitForSelector('#f-name');
    await fillDetails(page);
    await page.click('details.adv > summary'); await page.waitForTimeout(150);
    const prob = await layoutProblems(page);
    check(`${tag}: details form layout`, prob.length === 0, prob.join(' | '));
    const geo = await page.evaluate(() => {
      // (no named helper functions in here: the test runner's bundler would inject a helper the page does not have)
      const lat = document.getElementById('f-lat')!.getBoundingClientRect(), lon = document.getElementById('f-lon')!.getBoundingClientRect(), tz = document.getElementById('f-tz')!.getBoundingClientRect();
      const labLat = document.querySelector('label[for="f-lat"]')!.getBoundingClientRect(), labLon = document.querySelector('label[for="f-lon"]')!.getBoundingClientRect();
      const hint = document.querySelector('.coord-hint')!.getBoundingClientRect();
      return { latTop: lat.top, lonTop: lon.top, tzTop: tz.top, latH: lat.height, lonH: lon.height, labLat: labLat.top, labLon: labLon.top, hintTop: hint.top, lowest: Math.max(lat.bottom, lon.bottom, tz.bottom), latLeft: lat.left, lonLeft: lon.left, tzLeft: tz.left, hintH: hint.height };
    });
    const wide = size.width >= 640;
    check(`${tag}: latitude and longitude inputs and labels sit on one line`, Math.abs(geo.latTop - geo.lonTop) <= 1 && Math.abs(geo.labLat - geo.labLon) <= 1 && geo.latH === geo.lonH && geo.lonLeft > geo.latLeft, JSON.stringify(geo));
    check(`${tag}: time zone ${wide ? 'is on the same line' : 'is on its own full-width line'}`, wide ? Math.abs(geo.tzTop - geo.latTop) <= 1 : geo.tzTop > geo.latTop + geo.latH, JSON.stringify(geo));
    check(`${tag}: the north/east helper is one full-width line below the inputs`, geo.hintTop >= geo.lowest, JSON.stringify(geo));
    check(`${tag}: details form labels are translated`, (lang.code === 'en') || lang.title.test(await page.textContent('.form') ?? ''));
    const segBroken = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.seg-btn')].filter((b) => { const r = document.createRange(); r.selectNodeContents(b); return r.getClientRects().length > 1; }).map((b) => b.textContent));
    check(`${tag}: the Gender button words stay on one line`, segBroken.length === 0, segBroken.join(','));
    await page.screenshot({ path: `${SHOTS}/${lang.code}-${size.n}-3-details.png`, fullPage: true });
    await page.click('button[type=submit]');
    await page.waitForSelector('.checkout', { timeout: 60000 });
    await page.waitForTimeout(400);
    const rp = await layoutProblems(page);
    check(`${tag}: result and checkout layout`, rp.length === 0, rp.join(' | '));
    const dis = await page.evaluate(() => {
      // (no named helper functions in here: the test runner's bundler would inject a helper the page does not have)
      const d = document.querySelector<HTMLElement>('.checkout .co-disclaimer'), b = document.querySelector<HTMLElement>('.checkout .actions .btn');
      if (!d || !b) return null;
      const r = d.getBoundingClientRect(), br = b.getBoundingClientRect(), cs = getComputedStyle(d), box = document.querySelector('.checkout')!.getBoundingClientRect();
      return { text: d.textContent ?? '', top: r.top, btnBottom: br.bottom, w: r.width, left: r.left, right: r.right, boxLeft: box.left, boxRight: box.right, fs: parseFloat(cs.fontSize), btnFs: parseFloat(getComputedStyle(b).fontSize), vis: cs.visibility !== 'hidden' && cs.display !== 'none' && r.height > 0, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth };
    });
    const disDict = (await (await fetch(off.base + `/i18n/${lang.code}.json`)).json()) as Record<string, string>;
    check(`${tag}: the disclaimer is shown under the main button, small and muted, inside the box`, !!dis && dis.vis && dis.text === disDict['co.disclaimer'] && dis.top >= dis.btnBottom && dis.fs < dis.btnFs && dis.left >= dis.boxLeft - 1 && dis.right <= dis.boxRight + 1 && dis.sw <= dis.cw, JSON.stringify(dis));
    check(`${tag}: the three tiles and the buttons are in ${lang.code}`, (await page.locator('.tile').count()) === 3 && (lang.code === 'en' || (lang.title.test(await page.textContent('.tiles') ?? '') && lang.title.test(await page.textContent('.checkout') ?? ''))));
    check(`${tag}: result fonts`, (await fontProblems(page, lang.script)).length === 0, (await fontProblems(page, lang.script)).join(' | '));
    await page.screenshot({ path: `${SHOTS}/${lang.code}-${size.n}-4-result.png`, fullPage: true });
    check(`${tag}: no console or page errors`, errors.length === 0, errors.slice(0, 3).join(' | '));
    await ctx.close();
  }
}

// ── 3. switching in the middle keeps answers and the typed form; the language travels with every request ──
{
  const ctx = await browser.newContext({ extraHTTPHeaders: addr(), viewport: { width: 390, height: 844 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const sent: { url: string; language?: string }[] = [];
  page.on('request', (r) => {
    if (r.method() !== 'POST' || !r.url().includes('/api/')) return;
    let language: string | undefined; try { language = (JSON.parse(r.postData() ?? '{}') as { language?: string }).language; } catch { /* not JSON */ }
    sent.push({ url: new URL(r.url()).pathname + new URL(r.url()).search, ...(language ? { language } : {}) });
  });
  await page.goto(off.base + '/'); await page.waitForSelector('.welcome h1');
  await page.click('.welcome .btn'); await page.waitForSelector('.opt');
  const titleEn = await page.textContent('.q-title');
  await page.click('#langbar .lang-btn[data-code="hi"]'); await page.waitForTimeout(700);
  check('switching on a question redraws that same question in the new language', (await page.textContent('.q-title')) !== titleEn && /[\u0900-\u097F]/.test(await page.textContent('.q-title') ?? '') && (await page.textContent('#steps'))?.includes('में से') === true);
  await page.click('.opt >> nth=0'); await page.waitForTimeout(300);
  const hiDict = (await (await fetch(off.base + '/i18n/hi.json')).json()) as Record<string, string>;
  const pop = (await page.textContent('#reaction'))?.trim() ?? '';
  check('the pop-up after an answer is the Hindi message written for that option (Career)', pop === hiDict['toast.focus.career'] && pop.split(/\s+/).length <= 5, pop);
  await page.waitForTimeout(1200);
  check('answering after the switch moves on in Hindi', /[\u0900-\u097F]/.test(await page.textContent('.q-title') ?? ''));
  await finishQuiz(page);
  await fillDetails(page);
  await page.click('#langbar .lang-btn[data-code="te"]'); await page.waitForTimeout(700);
  check('switching on the form keeps everything that was typed', (await page.inputValue('#f-name')) === 'Test Person' && (await page.inputValue('#f-date')) === '01/03/1988' && (await page.inputValue('#f-time')) === '06:20' && (await page.inputValue('#f-place')).startsWith('Hyderabad') && (await page.inputValue('#f-lat')) !== '' && (await page.getAttribute('.seg-btn[data-v="female"]', 'aria-pressed')) === 'true');
  check('the form labels changed to Telugu', /[\u0C00-\u0C7F]/.test(await page.textContent('label[for="f-name"]') ?? ''));
  check('there is no separate report-language picker any more', (await page.locator('#f-lang').count()) === 0);
  await page.click('button[type=submit]'); await page.waitForSelector('.checkout', { timeout: 60000 });
  const sum1 = sent.find((s) => s.url === '/api/report?format=summary');
  check('the form is sent with the active language (te)', sum1?.language === 'te', JSON.stringify(sent));
  check('the language switcher is gone once the form is submitted', await page.locator('#langbar').isHidden());
  check('the result is in Telugu (the language chosen on the form)', /[\u0C00-\u0C7F]/.test(await page.textContent('.tiles') ?? '') && /[\u0C00-\u0C7F]/.test(await page.textContent('.result h2') ?? ''));
  const dl = page.waitForEvent('download', { timeout: 120000 });
  await page.click('.checkout > .actions .btn');
  const file = await dl;
  const last = sent.filter((s) => s.url === '/api/create-order' || s.url === '/api/report');
  check('the download request carries the chosen language', last.at(-1)?.url === '/api/report' && last.at(-1)?.language === 'te' && last.some((s) => s.url === '/api/create-order' && s.language === 'te'), JSON.stringify(last));
  check('the file name carries the language', file.suggestedFilename() === 'Test_My2027_TaraAstroKundli_TE.pdf', file.suggestedFilename());
  await ctx.close();
}

// ── 4. coupon messages in the chosen language ──
{
  const ctx = await browser.newContext({ extraHTTPHeaders: addr(), viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('tak.lang', 'hi'); } catch { /* ignore */ } });
  const page = await ctx.newPage();
  await page.route('https://sdk.cashfree.com/**', (r) => r.fulfill({ contentType: 'text/javascript', body: 'window.Cashfree=function(){return {checkout:function(){}}};' }));
  await page.goto(on.base + '/'); await page.waitForSelector('.welcome h1');
  await runQuizToDetails(page); await fillDetails(page);
  await page.click('button[type=submit]'); await page.waitForSelector('.checkout', { timeout: 60000 });
  check('the coupon box is closed until the "Have a coupon code?" link is clicked (Hindi)', await page.locator('#co-code').isHidden() && /[\u0900-\u097F]/.test(await page.textContent('#co-coupon-toggle') ?? ''));
  await page.click('#co-coupon-toggle');
  await page.fill('#co-code', 'WRONG'); await page.click('.co-coupon .btn');
  await page.waitForSelector('.co-msg.bad'); 
  check('a wrong coupon shows the Hindi message', /[\u0900-\u097F]/.test(await page.textContent('.co-msg.bad') ?? ''), await page.textContent('.co-msg.bad') ?? '');
  await page.fill('#co-code', 'agnihotram'); await page.click('.co-coupon .btn'); await page.waitForSelector('.co-free:not([hidden])');
  check('the free-access badge is in Hindi and there is no language switcher on this screen', /[\u0900-\u097F]/.test(await page.textContent('.co-free') ?? '') && await page.locator('#langbar').isHidden());
  await page.screenshot({ path: `${SHOTS}/hi-phone-5-coupon.png`, fullPage: true });
  await ctx.close();
}

// ── 5. the contact page: the email is on one line at every width, in every saved language ──
for (const lang of LANGS) {
  for (const width of [320, 360, 390, 600, 720, 768, 900, 1024, 1280]) {
    const ctx = await browser.newContext({ extraHTTPHeaders: addr(), viewport: { width, height: 800 }, reducedMotion: 'reduce' });
    await ctx.addInitScript((c) => { try { localStorage.setItem('tak.lang', c); } catch { /* ignore */ } }, lang.code);
    const page = await ctx.newPage();
    await page.goto(on.base + '/contact'); await page.waitForSelector('.card .email'); await page.waitForFunction((c) => document.documentElement.lang === c, lang.code);
    const r = await page.evaluate(() => {
      const e = document.querySelector('.card .email') as HTMLElement; const card = e.closest('.card') as HTMLElement;
      const cs = getComputedStyle(e);
      const lineH = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.7;
      const range = document.createRange(); range.selectNodeContents(e);
      return { lines: Math.round(e.getBoundingClientRect().height / lineH), text: e.textContent, sideways: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1, font: parseFloat(cs.fontSize), cardW: card.clientWidth, textW: range.getBoundingClientRect().width };
    });
    check(`contact ${lang.code}/${width}px: the email sits on one line inside its tile`, r.lines === 1 && !r.sideways && r.textW <= r.cardW - 36, JSON.stringify(r));
    if (lang.code === 'en' || width === 360 || width === 1280) await page.screenshot({ path: `${SHOTS}/contact-${lang.code}-${width}.png`, fullPage: true });
    await ctx.close();
  }
}

// ── 6. the welcome screen: the Begin button is above the fold on common phone, laptop and desktop heights; the logo is small ──
const FOLD_SIZES = [{ n: 'iPhone SE', w: 375, h: 667 }, { n: 'small Android', w: 360, h: 640 }, { n: 'iPhone 14', w: 390, h: 844 }, { n: 'small laptop', w: 1366, h: 640 }, { n: 'laptop', w: 1366, h: 768 }, { n: 'desktop', w: 1440, h: 900 }];
for (const lang of LANGS) {
  for (const sz of FOLD_SIZES) {
    const ctx = await browser.newContext({ extraHTTPHeaders: addr(), viewport: { width: sz.w, height: sz.h }, reducedMotion: 'reduce' });
    await ctx.addInitScript((c) => { try { localStorage.setItem('tak.lang', c); } catch { /* ignore */ } }, lang.code);
    const page = await ctx.newPage();
    await page.goto(on.base); await page.waitForSelector('.welcome .btn'); await page.evaluate(() => document.fonts.ready);
    const r = await page.evaluate(() => {
      const btn = document.querySelector('.welcome .btn')!.getBoundingClientRect(); const logo = document.querySelector('.hero-logo') as HTMLImageElement; const lr = logo.getBoundingClientRect();
      return { bottom: Math.round(btn.bottom), top: Math.round(btn.top), vh: window.innerHeight, logoW: Math.round(lr.width), logoH: Math.round(lr.height), logoLeft: Math.round(lr.left), logoRight: Math.round(window.innerWidth - lr.right), loaded: logo.complete && logo.naturalWidth >= 2 * lr.width };
    });
    const tag = `welcome ${lang.code} ${sz.n} ${sz.w}x${sz.h}`;
    check(`${tag}: the Begin button is fully above the fold`, r.top >= 0 && r.bottom <= r.vh, JSON.stringify(r));
    check(`${tag}: the logo is ${sz.w < 700 ? '84-112' : '100-140'}px, square, centred and sharp`, r.logoW >= (sz.w < 700 ? 84 : 100) && r.logoW <= (sz.w < 700 ? 112 : 140) && Math.abs(r.logoW - r.logoH) <= 1 && Math.abs(r.logoLeft - r.logoRight) <= 2 && r.loaded, JSON.stringify(r));
    if (lang.code === 'en' || sz.n === 'small Android') await page.screenshot({ path: `${SHOTS}/welcome-${lang.code}-${sz.w}x${sz.h}.png` });
    await ctx.close();
  }
}

// ── 7. the email address is required before anything is requested, in every language ──
for (const lang of LANGS) {
  const ctx = await browser.newContext({ extraHTTPHeaders: addr(), viewport: { width: 390, height: 800 }, reducedMotion: 'reduce' });
  await ctx.addInitScript((c) => { try { localStorage.setItem('tak.lang', c); } catch { /* ignore */ } }, lang.code);
  const page = await ctx.newPage();
  const posts: Array<{ url: string; email?: string }> = [];
  page.on('request', (r) => { if (r.method() === 'POST' && r.url().includes('/api/')) { const b = r.postDataJSON() as { contact?: { email?: string } } | null; posts.push({ url: r.url().replace(on.base, ''), email: b?.contact?.email }); } });
  await page.goto(on.base); await page.waitForSelector('.welcome .btn');
  await runQuizToDetails(page);
  await fillDetails(page); await page.fill('#f-email', '');
  const labelOk = (await page.textContent('label[for="f-email"]') ?? '').trim().length > 0 && (await page.locator('#f-email[required]').count()) === 1;
  await page.click('form .btn[type="submit"]');
  await page.waitForSelector('.err:not([hidden])');
  const emptyMsg = (await page.textContent('.err')) ?? '';
  check(`email ${lang.code}: the field is labelled and required; an empty one shows the error and sends nothing`, labelOk && posts.length === 0 && emptyMsg.includes((await page.evaluate(async () => (await (await fetch(`/i18n/${document.documentElement.lang}.json`)).json())['err.email'] as string))), emptyMsg + JSON.stringify(posts));
  check(`email ${lang.code}: the empty field is marked invalid`, (await page.getAttribute('#f-email', 'aria-invalid')) === 'true');
  await page.fill('#f-email', 'a@example.com,b@example.com'); await page.click('form .btn[type="submit"]');
  await page.waitForSelector('.err:not([hidden])');
  check(`email ${lang.code}: a list of addresses is refused and nothing is sent`, posts.length === 0);
  await page.fill('#f-email', 'buyer@example.com'); await page.click('form .btn[type="submit"]');
  await page.waitForSelector('.result .tiles', { timeout: 30000 });
  check(`email ${lang.code}: a valid address goes to the server with the teaser request`, posts.length >= 1 && posts[0]?.url === '/api/report?format=summary' && posts[0]?.email === 'buyer@example.com', JSON.stringify(posts));
  await ctx.close();
}

// ── 8. the pop-up is the message written for the option that was picked (never a random one) ──
for (const lang of LANGS) {
  const dict = (await (await fetch(off.base + `/i18n/${lang.code}.json`)).json()) as Record<string, string>;
  const ctx = await browser.newContext({ extraHTTPHeaders: addr(), viewport: { width: 390, height: 800 }, reducedMotion: 'reduce' });
  await ctx.addInitScript((c) => { try { localStorage.setItem('tak.lang', c); } catch { /* ignore */ } }, lang.code);
  const page = await ctx.newPage();
  await page.goto(off.base + '/'); await page.waitForSelector('.welcome .btn'); await page.click('.welcome .btn');
  // [option position (1-based), expected message key]: Health, age 46-60, "Hard to keep up", "All of the above" (5th, the last), "No, but I would like to learn"
  const steps: Array<[number, string]> = [[4, 'toast.focus.health'], [4, 'toast.age.a46'], [3, 'toast.health.decision.hard'], [5, 'toast.second.all'], [4, 'toast.practice.curious']];
  const seen: string[] = [];
  for (const [i, key] of steps) {
    await page.waitForSelector('.opt'); await page.waitForTimeout(150);
    await page.click(`.opt[data-i="${i}"]`); await page.waitForTimeout(200);
    const said = ((await page.textContent('#reaction')) ?? '').trim();
    seen.push(said);
    check(`pop-up ${lang.code}: ${key}`, said === dict[key] && said !== '', `${said} != ${dict[key]}`);
    await page.waitForTimeout(1300);
  }
  await ctx.close();
  check(`pop-up ${lang.code}: five different answers gave five different messages`, new Set(seen).size === 5, seen.join(' | '));
}

await browser.close(); on.close(); off.close();
console.log(failed ? `\n${failed} check(s) failed` : '\nAll language UI checks passed.');
process.exit(failed ? 1 : 0);
