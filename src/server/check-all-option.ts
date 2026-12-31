/**
 * "All of the above" on question 3 (what is on your mind about the area) and question 4 (what else matters).
 * Checks the question bank and the four dictionaries, the API validation and mapping, the report and PDF, and the real quiz in a browser.
 * Run: npm run check:all-option   (needs Chromium for the PDF and browser parts, see CHROMIUM_PATH)
 */
import { readFile } from 'node:fs/promises';
import type { AddressInfo } from 'node:net';
import { chromium } from 'playwright';
import { createApp } from './index';
import { loadPaymentsConfig } from './payments';
import { buildReport, validateAnswers, type PersonInput } from '../engine/build-report';
import { DEFAULT_STEP } from '../engine/content-facts';
import { labelsFor } from '../i18n';
import { expectedPageCount, renderPanchangamPdf, validateReport, type ReportData } from '../index';

process.env['TRUST_PROXY'] = '1';
let failed = 0;
const check = (n: string, ok: boolean, x = ''): void => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${ok ? '' : '  ' + x}`); if (!ok) failed++; };
const LANGS = ['en', 'te', 'hi', 'ta'] as const;
const read = async (f: string): Promise<string> => readFile(new URL(`../site/${f}`, import.meta.url), 'utf8');
const dicts = Object.fromEntries(await Promise.all(LANGS.map(async (l) => [l, JSON.parse(await read(`i18n/${l}.json`)) as Record<string, string>]))) as Record<(typeof LANGS)[number], Record<string, string>>;
const qs = JSON.parse(await read('questions.json')) as { questions: Record<string, { options: string | string[] }> };

// ── 1. the question bank and the dictionaries ──
const WITH_ALL = ['career', 'finances', 'love', 'family', 'guide'];
check('Question 3 (every area follow-up except the habits question) lists "all" just before "none", question 4 adds it in the code as its last choice', WITH_ALL.every((a) => { const o = qs.questions[`${a}.decision`]!.options as string[]; const i = o.indexOf('all'); return i >= 0 && (o.includes('none') ? o[i + 1] === 'none' : i === o.length - 1); }));
check('the health habits question (regular / on and off / hard to keep up) has no "all": those answers exclude each other', !(qs.questions['health.decision']!.options as string[]).includes('all'));
const expect: Record<(typeof LANGS)[number], string> = { en: 'All of the above', te: 'పైవన్నీ', hi: 'ऊपर के सभी', ta: 'மேலே உள்ள அனைத்தும்' };
check('"All of the above" is translated for every Question 3 and Question 4 option in all four languages', LANGS.every((l) => [...WITH_ALL.map((a) => `q.${a}.decision.opt.all`), 'q.second.opt.all'].every((k) => dicts[l][k] === expect[l])));
check('the English text is exactly "All of the above"', dicts.en['q.second.opt.all'] === 'All of the above');
check('each of them has a short pop-up in every language (toast.all for question 3, toast.second.all for question 4)', LANGS.every((l) => ['toast.all', 'toast.second.all'].every((k) => (dicts[l][k] ?? '').trim().split(/\s+/).length >= 2)));
check('the key sets of the four dictionaries are identical', LANGS.every((l) => Object.keys(dicts[l]).sort().join('|') === Object.keys(dicts.en).sort().join('|')));

// ── 2. validation and the engine ──
const person: PersonInput = { name: 'Ravi Kiran', gender: 'male', birthDate: '1992-07-12', birthTime: '06:20', placeName: 'Hyderabad, Telangana', latitude: 17.385, longitude: 78.4867, timeZone: 'Asia/Kolkata' };
check('validation accepts "all" for decision and for second', validateAnswers({ focus: 'career', age: 'a31', decision: 'all', second: 'all' }).length === 0);
check('validation still rejects an unknown second answer and a bad decision id', validateAnswers({ second: 'bogus' as never }).length === 1 && validateAnswers({ decision: 'Bad Id!' }).length === 1);
const adult = buildReport({ ...person, answers: { focus: 'career', age: 'a31', decision: 'all', second: 'all', practice: 'daily' } });
check('the report keeps second = "all" and passes validateReport', adult.personal?.second === 'all' && (() => { try { validateReport(adult); return true; } catch { return false; } })());
check('Question 3 "all": the deep dive names it generally and uses the area\'s default step (no one-concern step)', adult.personal?.deepDive?.question.en === 'Career: Everything on your mind' && adult.personal.deepDive.steps[0]?.en === DEFAULT_STEP.career[0]);
check('Question 3 "all": the area card guidance line is a general plan without a quoted question', /best windows for moving ahead/.test(adult.predictions.career.insight?.guidance[0]?.en ?? '') && !/Everything on your mind/.test(adult.predictions.career.insight?.guidance[0]?.en ?? '') && !/मन की सभी बातें/.test(adult.predictions.career.insight?.guidance[0]?.hi ?? ''));
for (const l of ['te', 'hi', 'ta'] as const) check(`Question 3 "all" in ${l}: the deep dive and card line are in ${l}`, adult.personal?.deepDive?.question[l] !== adult.personal?.deepDive?.question.en && (adult.predictions.career.insight?.guidance[0]?.[l] ?? '') !== '');
const onlyOne = buildReport({ ...person, answers: { focus: 'career', age: 'a31', decision: 'change', second: 'finances' } });
const nothing = buildReport({ ...person, answers: { focus: 'career', age: 'a31', decision: 'none', second: 'none' } });
check('a single answer and "nothing else" still behave as before', onlyOne.personal?.second === 'finances' && nothing.personal?.second === null && onlyOne.personal?.deepDive?.question.en === 'Career: Changing jobs');
const guideAll = buildReport({ ...person, answers: { focus: 'guide', age: 'a31', second: 'all' } });
check('"guide me" + second "all" is accepted and keeps the broad report', guideAll.personal?.focus === null && guideAll.personal.second === 'all' && !guideAll.personal.deepDive);

// ── 3. the PDF: the "For you" tag marks every other area for "all" ──
const forYou = labelsFor('en').forYou;
const tags = async (d: ReportData): Promise<number> => { const r = await renderPanchangamPdf(d, 'en'); if (r.warnings.length || r.pages !== expectedPageCount(d)) throw new Error(`layout: ${r.warnings.join('; ')} pages=${r.pages}`); return r.html.split(`>${forYou}<`).length - 1; };
const [tAll, tOne, tNone] = [await tags(adult), await tags(onlyOne), await tags(nothing)];
check('PDF: the "For you" tag is on the main area plus every other area for "all" (5), 2 for one extra area, 1 for none', tAll === 5 && tOne === 2 && tNone === 1, `all=${tAll} one=${tOne} none=${tNone}`);
const young = buildReport({ ...person, birthDate: '2010-03-01', answers: { focus: 'family', age: 'u21', decision: 'all', second: 'all' } }, );
check('PDF: under 21 + "all" stays tasteful: no love section, 7 pages, tags on the four areas shown', (young.personal?.second === 'all') && (await tags(young)) === 4);

// ── 4. the API ──
const server = createApp({ payments: loadPaymentsConfig({}), business: { legalName: 'Tara Astro Kundli', address: 'Hyderabad', responseTime: '48 hours', effectiveDate: 'x', supportEmail: 'help@example.com' } });
await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
const body = (answers: unknown): string => JSON.stringify({ language: 'en', ...person, contact: { email: 'a@example.com' }, answers });
const post = (q: string, answers: unknown, ip: string): Promise<Response> => fetch(`${base}/api/report?format=${q}`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': ip }, body: body(answers) });
{
  const ok = await post('json', { focus: 'finances', age: 'a46', decision: 'all', second: 'all' }, '10.9.0.1');
  const j = (await ok.json()) as ReportData;
  check('API (format=json): decision "all" and second "all" are accepted and mapped', ok.status === 200 && j.personal?.second === 'all' && j.personal.deepDive?.question.en === 'Finances: Everything on your mind');
  const bad = await post('json', { focus: 'finances', second: 'everything' }, '10.9.0.2');
  check('API: an unknown second answer is still a 400', bad.status === 400);
  const sum = await post('summary', { focus: 'love', age: 'a31', decision: 'all', second: 'all' }, '10.9.0.3');
  check('API (teaser): "all" answers are accepted', sum.status === 200);
}

// ── 5. the quiz in a browser: both questions show the option, in all four languages, and "all" travels in the payload ──
const browser = await chromium.launch({ executablePath: process.env['CHROMIUM_PATH'], args: (process.env['CHROMIUM_ARGS'] ?? '').split(' ') });
let n = 0;
for (const lang of LANGS) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, extraHTTPHeaders: { 'x-forwarded-for': `10.9.1.${++n}` } });
  const page = await ctx.newPage();
  const sent: Array<{ answers?: Record<string, string> }> = [];
  page.on('request', (r) => { if (r.method() === 'POST' && r.url().includes('format=summary')) { try { sent.push(JSON.parse(r.postData() ?? '{}') as { answers?: Record<string, string> }); } catch { /* not JSON */ } } });
  await page.addInitScript((code) => localStorage.setItem('tak.lang', code), lang);
  await page.goto(base + '/'); await page.waitForSelector('.welcome h1');
  await page.click('.welcome .btn'); await page.waitForSelector('.opt');
  const opts = async (): Promise<string[]> => page.evaluate(() => [...document.querySelectorAll('.opt .lbl')].map((e) => (e.textContent ?? '').trim()));
  const pick = async (text: string): Promise<void> => { await page.locator('.opt', { hasText: text }).first().click(); await page.waitForTimeout(1300); await page.waitForSelector('.opt, #f-name'); };
  await page.locator('.opt').nth(0).click(); await page.waitForTimeout(1300); await page.waitForSelector('.opt'); // focus: career
  await page.locator('.opt').nth(2).click(); await page.waitForTimeout(1300); await page.waitForSelector('.opt'); // age: 31-45
  const q3 = await opts();
  check(`${lang}: Question 3 shows "${expect[lang]}" (last choices, before "nothing in particular")`, q3.includes(expect[lang]) && q3.indexOf(expect[lang]) >= q3.length - 2, q3.join(' | '));
  await pick(expect[lang]);
  const q4 = await opts();
  check(`${lang}: Question 4 ends with "${expect[lang]}" and has no "nothing else" choice`, q4.indexOf(expect[lang]) === q4.length - 1 && q4.length === 5, q4.join(' | '));
  await pick(expect[lang]);
  await page.locator('.opt').nth(0).click(); await page.waitForSelector('#f-name');
  await page.fill('#f-name', 'Test Person'); await page.fill('#f-email', 'buyer@example.com');
  await page.click('.seg-btn[data-v="male"]');
  await page.fill('#f-date', '01031988'); await page.fill('#f-time', '06:20');
  await page.fill('#f-place', 'Hyderabad'); await page.waitForSelector('#place-list li'); await page.locator('#place-list li').first().dispatchEvent('mousedown');
  await page.click('button[type=submit]'); await page.waitForSelector('.checkout', { timeout: 60000 });
  const a = sent[0]?.answers;
  check(`${lang}: the teaser request carries decision "all" and second "all" and the report is produced`, a?.['decision'] === 'all' && a['second'] === 'all' && a['focus'] === 'career', JSON.stringify(a));
  const emailShown = await page.locator('#co-email').inputValue();
  check(`${lang}: the final screen shows the typed email read-only`, emailShown === 'buyer@example.com' && (await page.locator('#co-email').evaluate((e) => (e as HTMLInputElement).readOnly)));
  await ctx.close();
}
await browser.close();
server.close();
console.log(failed ? `\n${failed} check(s) failed` : '\nAll "All of the above" checks passed.');
process.exit(failed ? 1 : 0);
