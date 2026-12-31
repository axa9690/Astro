/**
 * Regression checks for the December 2026 report fixes (no browser, no network):
 *   1. month notes (page 7 of 8): no advice phrase or sentence repeats within a year, 8 phrases per pool in all four languages
 *   2. page 8 disclaimer: Telugu, Hindi and Tamil carry the same four sentences as English (and as the checkout copy)
 *   3. muhurtham: 12 distinct dates (3 per purpose) in every language
 *   4. Tamil: heading above the dates table, varied "even year" sentence, singular month grammar
 *   5. English deep dive: no two steps give the same advice; Hindi: no quoted "everything on your mind"
 *   6. file name: <FirstName>_My2027_TaraAstroKundli_<LANG>.pdf (TypeScript and site.js agree)
 */
import { readFileSync } from 'node:fs';
import { buildReport } from './build-report';
import { renderHtml } from '../generate-pdf';
import { DISCLAIMER_BODY, DISCLAIMER_EN, labelsFor } from '../i18n';
import { reportFileName } from '../lib/filename';
import { monthName } from '../i18n';
import { phrasePool, type NoteArea, type NoteKind } from './content-plain-months';
import { allYearFix, singleMonth } from './facts';
import { BEST_ACTION } from './content-plain';
import { GUIDE_FOCUS, GUIDE_GENERAL } from './content-area';
import { ALL_YEAR } from './content-personal';
import { YEAR_SHAPE, YEAR_SHAPE_VARIANT } from './content-plain';
import type { Row } from './content';
import { LANGS, NOTE_BREAK, type Lang, type ReportData } from '../types/report';

let failed = 0;
const check = (name: string, ok: boolean, detail = ''): void => {
  process.stdout.write(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `  ${detail}`}\n`);
  if (!ok) failed++;
};
const mk = (birth: string, time: string, gender: 'male' | 'female', answers?: Record<string, string>): ReportData =>
  buildReport({
    name: 'Test', gender, birthDate: birth, birthTime: time, placeName: 'Hyderabad, Telangana', latitude: 17.385, longitude: 78.4867, timeZone: 'Asia/Kolkata',
    ...(answers ? { answers } : {}),
  });

const people: ReportData[] = [
  mk('1992-07-12', '06:20', 'male', { focus: 'health', second: 'all', decision: 'steady' }),
  mk('1985-02-03', '13:45', 'female', { focus: 'career', second: 'finances', decision: 'all' }),
  mk('1969-05-21', '22:10', 'male'),
  mk('2001-09-09', '03:05', 'female', { focus: 'health', second: 'family' }),
  mk('1978-11-30', '17:40', 'female', { focus: 'finances', second: 'all', decision: 'all' }),
  mk('1996-01-05', '09:15', 'male', { focus: 'career', second: 'health', decision: 'change' }),
];

// ── 1. month notes ──
{
  const kinds: NoteKind[] = ['boost', 'hold', 'care', 'build'];
  const areas: NoteArea[] = ['career', 'finances', 'health', 'relationships'];
  const small = kinds.flatMap((k) => areas.filter((a) => phrasePool(k, a).length < 6).map((a) => `${k}/${a}`));
  check('every pool has at least 6 phrases (8 built in)', small.length === 0 && kinds.every((k) => areas.every((a) => phrasePool(k, a).length === 8)), small.join(','));
  // the 160 phrases of one language are all different from each other
  const dupPool: string[] = [];
  for (const [i, l] of LANGS.entries()) {
    const seen = new Set<string>();
    for (const k of kinds) for (const a of areas) for (const row of phrasePool(k, a)) { const s = row[i]!; if (seen.has(s)) dupPool.push(`${l}:${s}`); seen.add(s); }
  }
  check('no phrase appears in two pools of one language', dupPool.length === 0, dupPool.slice(0, 3).join(' | '));
  let repeatedPhrase = '';
  let repeatedSentence = '';
  let notes = 0;
  for (const data of people) {
    for (const l of LANGS) {
      const sentences = data.monthThemes.flatMap((m) => m[l].split(NOTE_BREAK)).filter((s) => !s.startsWith('<<i:'));
      notes += sentences.length;
      const phrases = new Set<string>();
      const all = new Set<string>();
      for (const s of sentences) {
        const adv = s.slice(s.lastIndexOf(': ') + 2);
        if (phrases.has(adv)) repeatedPhrase ||= `${l}: ${adv}`;
        if (all.has(s)) repeatedSentence ||= `${l}: ${s}`;
        phrases.add(adv); all.add(s);
      }
    }
  }
  check(`no advice phrase repeats within a year (${people.length} charts x 4 languages, ${notes} sentences)`, repeatedPhrase === '', repeatedPhrase);
  check('no month sentence repeats within a year', repeatedSentence === '', repeatedSentence);
}

// ── 2. disclaimer ──
{
  const sentenceCount = (s: string): number => s.split(/(?<=[.।])\s+/).filter(Boolean).length;
  const en = DISCLAIMER_EN.replace(/^Disclaimer:\s*/, '');
  check('English body has 4 sentences', sentenceCount(en) === 4);
  for (const l of ['te', 'hi', 'ta'] as const) {
    const body = DISCLAIMER_BODY[l];
    check(`${l}: PDF disclaimer has 4 sentences + the intro, and includes the health/medical sentence`, sentenceCount(body) === 4 && labelsFor(l).disclaimer.includes(body) && sentenceCount(labelsFor(l).disclaimer) === 5);
    const site = JSON.parse(readFileSync(new URL(`../site/i18n/${l}.json`, import.meta.url), 'utf8')) as Record<string, string>;
    check(`${l}: same wording as under the checkout button`, (site['co.disclaimer'] ?? '').replace(/^[^:]*:\s*/, '') === body);
  }
  check('en: PDF disclaimer is the exact text', labelsFor('en').disclaimer.endsWith(en));
}

// ── 3 and 4. rendered pages ──
const strip = (html: string): string => html.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
{
  for (const l of LANGS) {
    const html = await renderHtml(people[0]!, l);
    const grid = html.match(/<div class="mu-grid">([\s\S]*?)<\/div>\s*<p class="note">/)?.[1] ?? '';
    const rows = (grid.match(/class="mu-row"/g) ?? []).length;
    check(`${l}: 12 muhurtham dates printed (3 per purpose)`, rows === 12 && people[0]!.muhurtham.length === 12, `rows=${rows}`);
    const dates = new Set(people[0]!.muhurtham.map((m) => m.date));
    check(`${l}: the 12 dates are all different`, dates.size === 12);
    check(`${l}: the dates heading comes before the table`, html.indexOf(labelsFor(l).auspiciousDates) > 0 && html.indexOf(labelsFor(l).auspiciousDates) < html.indexOf('<div class="mu-grid">'));
    check(`${l}: no page-count surprise (8 pages for an adult)`, (html.match(/<section class="page /g) ?? []).length === 8);
  }
  for (const data of people) check('muhurtham: 12 dates for every chart', data.muhurtham.length === 12 && new Set(data.muhurtham.map((m) => m.date)).size === 12);

  // Tamil: the same "even year" sentence must not be printed for several areas
  const filler = /ஆண்டு முழுவதும் கிட்டத்தட்ட சமமாக இருக்கும்/g;
  let worst = 0;
  for (const data of people) worst = Math.max(worst, (strip(await renderHtml(data, 'ta')).match(filler) ?? []).length);
  check('ta: the "almost even all year" sentence appears at most once in a report', worst <= 1, `worst=${worst}`);
  // every language: the three wordings of each year-shape sentence differ, and neighbouring cards use different ones
  for (const [i, l] of LANGS.entries()) {
    const distinct = (Object.values(YEAR_SHAPE) as Row[][]).every((v) => v.length === 3 && new Set(v.map((r) => r[i])).size === 3);
    const V = YEAR_SHAPE_VARIANT;
    check(`${l}: three different year-shape wordings per kind, different on neighbouring cards`, distinct && V.career !== V.finances && V.health !== V.relationships && V.love !== V.relationships);
  }
}
{
  // singular month grammar
  check('ta: one month reads மாதத்தில், not மாதங்களில்', singleMonth('டிச மாதங்களில் முடிவு', 'ta', 1) === 'டிச மாதத்தில் முடிவு' && singleMonth('ஜன–மார் மாதங்களில் முடிவு', 'ta', 3).includes('மாதங்களில்'));
  // A list of one month ("டிச") must be followed by மாதத்தில், never மாதங்களில். A list of two or more keeps the plural.
  let wrong = 0; let singles = 0; let plurals = 0;
  const names = Array.from({ length: 12 }, (_, i) => monthName(i + 1, 'ta'));
  for (const data of people) {
    for (const cat of ['career', 'finances', 'health', 'relationships'] as const) {
      const ins = data.predictions[cat].insight;
      if (!ins) continue;
      const text = ins.guidance.map((g) => g.ta).join(' ');
      for (const m of text.matchAll(/(\S+) (மாதங்களில்|மாதங்களைப்|மாதத்தில்|மாதத்தைப்)/g)) {
        const before = text.slice(0, m.index ?? 0);
        const word = m[1] ?? '';
        const isList = word.includes('–') || before.endsWith(', ') || before.endsWith(',');
        const isMonth = names.some((n) => word.endsWith(n));
        if (!isMonth) continue;
        const pluralForm = m[2]!.startsWith('மாதங்');
        if (isList) plurals++; else singles++;
        if (!isList && pluralForm) wrong++;
        if (isList && !pluralForm) wrong++;
      }
    }
  }
  check(`ta: one month is singular, several are plural (${singles} single, ${plurals} multi-month lists seen)`, wrong === 0 && singles > 0, `wrong=${wrong}`);
}

// ── 4b. all twelve months strong, and single months in Telugu / Hindi ──
{
  const fill = (s: string, v: Record<string, string>): string => s.replace(/\{(\w+)\}/g, (_, k: string) => v[k] ?? `{${k}}`);
  const bad: string[] = [];
  for (const [i, l] of LANGS.entries()) {
    const y = ALL_YEAR[i]!;
    const lines = [
      ...(['career', 'finances', 'health', 'relationships', 'love'] as const).map((c) => fill(BEST_ACTION[c][i]!, { months: y })),
      fill(GUIDE_FOCUS[i]!, { label: 'X', act: y, pause: 'P' }),
      fill(GUIDE_GENERAL[i]!, { act: y, pause: 'P' }),
    ].map((s) => allYearFix(s, l));
    for (const s of lines) {
      // the word for "month" must not be said twice, and no ending may be glued onto the phrase
      if (l === 'te' && /నెలైనా|నెలలను|నెలల్లో/.test(s)) bad.push(s.slice(0, 60));
      if (l === 'ta' && /மாதமும் மாதங்|மாதமும்-ஐ/.test(s)) bad.push(s.slice(0, 60));
      if (l === 'hi' && /महीना (में|को)|महीना महीनों/.test(s)) bad.push(s.slice(0, 60));
    }
  }
  check('te/ta/hi: "every month of the year" never doubles the word for month', bad.length === 0, bad.join(' | '));
  const te = allYearFix(fill(BEST_ACTION.finances[1]!, { months: ALL_YEAR[1]! }), 'te');
  const ta = allYearFix(fill(BEST_ACTION.finances[3]!, { months: ALL_YEAR[3]! }), 'ta');
  check('te: సంవత్సరంలోని ఏ నెలనైనా', te.includes('సంవత్సరంలోని ఏ నెలనైనా'), te.slice(0, 50));
  check('ta: ஆண்டின் எந்த மாதத்தையும்', ta.includes('ஆண்டின் எந்த மாதத்தையும்'), ta.slice(0, 50));
  check('te: one month reads నెలలో, not నెలల్లో', singleMonth('అక్టో నెలల్లో పని', 'te', 1) === 'అక్టో నెలలో పని' && singleMonth('జూన్–ఆగ నెలల్లో పని', 'te', 3).includes('నెలల్లో'));
  check('ta: one month reads மாதத்தில், not மாதங்களில்', singleMonth('அக் மாதங்களில் பணி', 'ta', 1) === 'அக் மாதத்தில் பணி');
  // rendered pages 4-5, all charts: a single Telugu month never takes the plural ending
  const names = Array.from({ length: 12 }, (_, i) => monthName(i + 1, 'te'));
  let wrong = 0; let seen = 0;
  for (const data of people) {
    for (const cat of ['career', 'finances', 'health', 'relationships'] as const) {
      const text = (data.predictions[cat].insight?.guidance ?? []).map((g) => g.te).join(' ');
      for (const m of text.matchAll(/(\S+) (నెలల్లో|నెలలో|నెలలను|నెలను)/g)) {
        const word = m[1] ?? '';
        if (!names.some((n) => word.endsWith(n))) continue;
        const before = text.slice(0, m.index ?? 0);
        const list = word.includes('–') || before.trimEnd().endsWith(',');
        seen++;
        const plural = m[2] === 'నెలల్లో' || m[2] === 'నెలలను';
        if (!list && plural) wrong++;
        if (list && !plural) wrong++;
      }
    }
  }
  check(`te: pages 4-5 single months are singular, lists plural (${seen} seen)`, wrong === 0, `wrong=${wrong}`);
}

// ── 5. deep dive and Hindi label ──
{
  const norm = (s: string): Set<string> => new Set(s.toLowerCase().replace(/[^a-z ]/g, '').split(/\s+/).filter((w) => w.length > 3));
  const overlap = (a: string, b: string): number => { const x = norm(a); const y = norm(b); let n = 0; for (const w of x) if (y.has(w)) n++; return n / Math.max(1, Math.min(x.size, y.size)); };
  let worst = 0; let where = '';
  for (const data of people) {
    const dd = data.personal?.deepDive;
    if (!dd) continue;
    const s = dd.steps.map((x) => x.en);
    for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) { const o = overlap(s[i]!, s[j]!); if (o > worst) { worst = o; where = `${dd.category}: ${s[i]} / ${s[j]}`; } }
  }
  check('en: deep dive steps give different advice (word overlap under 40%)', worst < 0.4, `${Math.round(worst * 100)}% ${where}`);
  const health = people[0]!.personal?.deepDive;
  check('en: health deep dive step 1 and step 3 differ', !!health && health.category === 'health' && health.steps[0]!.en !== health.steps[2]!.en && !/checkup/i.test(health.steps[2]!.en));
  // Hindi, "everything on your mind": no quoted sub-question on page 4
  const hindi = strip(await renderHtml(people[1]!, 'hi'));
  check('hi: no "आपके मन की सभी बातें" in quotes on the career card', !/[“"]आपके मन की सभी बातें[”"]/.test(hindi) && !hindi.includes('मन की सभी बातें” पर विचार'));
  const english = strip(await renderHtml(people[1]!, 'en'));
  check('en: no quoted "Everything on your mind" sentence either', !/weighing\s+["“]Everything on your mind/.test(english));
}

// ── 6. file name ──
{
  const cases: [string | undefined | null, Lang, string][] = [
    ['anand manohar', 'en', 'Anand_My2027_TaraAstroKundli_EN.pdf'],
    ['  RAVI  kiran ', 'te', 'Ravi_My2027_TaraAstroKundli_TE.pdf'],
    ['Mary-Ann Smith', 'hi', 'Maryann_My2027_TaraAstroKundli_HI.pdf'],
    ["O'Neil", 'ta', 'Oneil_My2027_TaraAstroKundli_TA.pdf'],
    ['José Luis', 'en', 'Jose_My2027_TaraAstroKundli_EN.pdf'],
    ['', 'en', 'My2027_TaraAstroKundli_EN.pdf'],
    ['   ', 'te', 'My2027_TaraAstroKundli_TE.pdf'],
    ['@@@ Ravi', 'hi', 'My2027_TaraAstroKundli_HI.pdf'],
    ['రవి కిరణ్', 'te', 'My2027_TaraAstroKundli_TE.pdf'],
    ['a/b\\c..%00', 'ta', 'Abc00_My2027_TaraAstroKundli_TA.pdf'],
    ['"; evil.exe', 'en', 'My2027_TaraAstroKundli_EN.pdf'],
    [undefined, 'ta', 'My2027_TaraAstroKundli_TA.pdf'],
    [null, 'hi', 'My2027_TaraAstroKundli_HI.pdf'],
  ];
  for (const [name, lang, want] of cases) check(`filename ${JSON.stringify(name)} (${lang})`, reportFileName(name, lang) === want, reportFileName(name, lang));
  check('filename is plain ASCII, safe in a header', cases.every(([n, l]) => /^[A-Za-z0-9_.]+$/.test(reportFileName(n, l))));
  // site.js repeats the same rules: load that one function and compare
  const src = readFileSync(new URL('../site/site.js', import.meta.url), 'utf8');
  const m = src.match(/function reportFileName\(name, language\) \{[\s\S]*?\n\}\n/);
  check('site.js has reportFileName', !!m);
  if (m) {
    const fn = new Function(`${m[0]}; return reportFileName;`)() as (n: unknown, l: string) => string;
    const bad = cases.filter(([n, l]) => fn(n, l) !== reportFileName(n, l)).map(([n]) => JSON.stringify(n));
    check('site.js and the server build identical file names', bad.length === 0, bad.join(','));
  }
  const idx = readFileSync(new URL('../server/index.ts', import.meta.url), 'utf8');
  check('the server header uses reportFileName', idx.includes('reportFileName(person.name, lang)') && !idx.includes('Tara-Astro-Kundli-2027'));
  check('the old file names are gone from the site and the mailer', !/Tara-Astro-Kundli-2027|2027-Panchangam-Report/.test(`${src}${readFileSync(new URL('../lib/mailer.ts', import.meta.url), 'utf8')}`));
}

if (failed) { process.stdout.write(`\n${failed} check(s) failed\n`); process.exit(1); }
process.stdout.write('\nall checks passed\n');
