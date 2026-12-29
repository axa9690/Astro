/**
 * Checks for the website languages (en, te, hi, ta): same keys everywhere, same {placeholders}, the right script, every key the code uses,
 * every quiz option has a label, and the teaser reads well in each language. No browser and no network.
 * Run: npm run check:i18n
 */
import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { buildReport } from '../engine/build-report';
import { summarize } from '../engine/summary';
import { LANGS, type Lang } from '../types/report';

let failed = 0;
const check = (n: string, ok: boolean, x = ''): void => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${ok ? '' : '  ' + x}`); if (!ok) failed++; };

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../site');
const read = (f: string): Promise<string> => readFile(path.join(SITE, f), 'utf8');
type Dict = Record<string, string>;
const dicts = Object.fromEntries(await Promise.all(LANGS.map(async (l) => [l, JSON.parse(await read(`i18n/${l}.json`)) as Dict]))) as Record<Lang, Dict>;
const en = dicts.en;
const keys = Object.keys(en);

const SCRIPT: Record<Exclude<Lang, 'en'>, RegExp> = { te: /[\u0C00-\u0C7F]/, hi: /[\u0900-\u097F]/, ta: /[\u0B80-\u0BFF]/ };
const OTHER_SCRIPTS = /[\u0900-\u0DFF]/; // any Indian script, used to catch a language pasted into the wrong file
const placeholders = (s: string): string => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
const LATIN_OK = new Set(['hero.logoAlt', 'f.dobPh']); // brand name and a format string stay Latin everywhere

for (const lang of LANGS) {
  const d = dicts[lang];
  check(`${lang}: same keys as English`, JSON.stringify(Object.keys(d)) === JSON.stringify(keys),
    `missing ${keys.filter((k) => !(k in d)).join(', ')} extra ${Object.keys(d).filter((k) => !(k in en)).join(', ')}`);
  check(`${lang}: no empty values`, keys.every((k) => typeof d[k] === 'string' && d[k]!.trim() !== ''), keys.filter((k) => !d[k]?.trim()).join(', '));
  check(`${lang}: same {placeholders} as English`, keys.every((k) => placeholders(d[k] ?? '') === placeholders(en[k]!)), keys.filter((k) => placeholders(d[k] ?? '') !== placeholders(en[k]!)).join(', '));
  check(`${lang}: Latin digits only, no X/5 scores, no symbol glyphs`,
    keys.every((k) => !/[\u0966-\u096F\u0C66-\u0C6F\u0BE6-\u0BEF]/.test(d[k]!) && !/\d\s*\/\s*5\b/.test(d[k]!) && !/[\u25CF\u2192\u2726\u2605\u{1F300}-\u{1FAFF}]/u.test(d[k]!)));
  if (lang !== 'en') {
    const bad = keys.filter((k) => !LATIN_OK.has(k) && !SCRIPT[lang].test(d[k]!));
    check(`${lang}: every string is written in its own script`, bad.length === 0, bad.join(', '));
    const wrong = keys.filter((k) => Object.entries(SCRIPT).some(([l2, re]) => l2 !== lang && re.test(d[k]!)) && !(k === 'foot.bless' && false));
    check(`${lang}: no other Indian script mixed in`, wrong.length === 0, wrong.join(', '));
    const same = keys.filter((k) => !LATIN_OK.has(k) && d[k] === en[k]);
    check(`${lang}: nothing left as the English text`, same.length === 0, same.join(', '));
  } else {
    check('en: no Indian script', keys.every((k) => !OTHER_SCRIPTS.test(d[k]!)));
  }
}
check('the brand stays Latin in every title', LANGS.every((l) => dicts[l]['meta.title']!.includes('Tara Astro Kundli') && dicts[l]['hero.logoAlt'] === 'Tara Astro Kundli'));
check('the footer blessing is in native script for te/hi/ta (Latin for en)', dicts.en['foot.bless'] === 'Sarve jana Sukhino bavanthu' && (['te', 'hi', 'ta'] as const).every((l) => SCRIPT[l].test(dicts[l]['foot.bless']!)));

// ── every key the code asks for exists ──
const used = new Set<string>();
for (const f of ['site.js', 'i18n.js', 'legal.js']) for (const m of (await read(f)).matchAll(/\b(?:t|tNodes|has|noticeBtn)\('([a-z][\w.]*)'/g)) used.add(m[1]!);
for (const f of await readdir(path.join(SITE, 'pages'))) for (const m of (await read(`pages/${f}`)).matchAll(/data-i18n(?:-aria)?="([\w.]+)"/g)) used.add(m[1]!);
for (const m of (await read('index.html')).matchAll(/data-i18n(?:-aria)?="([\w.]+)"/g)) used.add(m[1]!);
const missing = [...used].filter((k) => !(k in en));
check(`all ${used.size} keys used by the pages and scripts exist`, missing.length === 0, missing.join(', '));
for (const m of (await read('site.js')).matchAll(/notice\('(pay\.[a-zA-Z]+)'/g)) used.add(`${m[1]}.title`).add(`${m[1]}.text`);
check('every notice has a title and a text', [...used].filter((k) => /^pay\.\w+\.(title|text)$/.test(k)).every((k) => k in en));
const unused = keys.filter((k) => !used.has(k) && !/^(q\.|area\.|short\.|load\.\d|toast\.\d|pay\.\w+\.(title|text))/.test(k));
check('no unused UI keys', unused.length === 0, unused.join(', '));

// ── quiz structure: each id has its words ──
const qs = JSON.parse(await read('questions.json')) as { focusAreas: Record<string, unknown>; questions: Record<string, { hint?: boolean; options: string | string[] }> };
const need: string[] = Object.keys(qs.focusAreas).map((a) => `area.${a}`);
for (const [id, q] of Object.entries(qs.questions)) {
  need.push(`q.${id}.title`);
  if (q.hint) need.push(`q.${id}.hint`);
  if (Array.isArray(q.options)) for (const o of q.options) need.push(`q.${id}.opt.${o}`);
}
check('every question, hint, option and life area has text', need.every((k) => k in en), need.filter((k) => !(k in en)).join(', '));
check('questions.json holds no display text', !/"(title|label|reaction|loadingLines)"/.test(await read('questions.json')));
check('no "prefer not to say" option or text anywhere', keys.every((k) => !/skip/i.test(k)) && LANGS.every((l) => !/prefer not to say/i.test(JSON.stringify(dicts[l]))) && !/skip/i.test(await read('questions.json')));
check('the 6 pop-up phrases exist in every language and are 2 to 5 words each', LANGS.every((l) => [0, 1, 2, 3, 4, 5].every((i) => { const w = (dicts[l][`toast.${i}`] ?? '').trim().split(/\s+/).filter(Boolean).length; return w >= 2 && w <= 5; })) && !('toast.6' in en),
  LANGS.map((l) => [0, 1, 2, 3, 4, 5].map((i) => `${l}${i}:${(dicts[l][`toast.${i}`] ?? '').trim().split(/\s+/).length}`).join(' ')).join(' | '));
check('the English pop-ups are the upbeat ones asked for', en['toast.0'] === "Great! Let's see about it." && en['toast.1'] === 'Yeah! Of course.' && en['toast.2'] === 'Lovely, noted!' && en['toast.3'] === 'Got it! Moving ahead.');
check('5 loading lines', [0, 1, 2, 3, 4].every((i) => `load.${i}` in en));

// ── the teaser in each language ──
const person = { name: 'Ravi Kiran Sharma', gender: 'male' as const, birthDate: '1992-07-12', birthTime: '06:20', placeName: 'Hyderabad, Telangana', latitude: 17.385, longitude: 78.4867, timeZone: 'Asia/Kolkata' };
const samples = [
  buildReport({ ...person, answers: { focus: 'career', age: 'a31' } as never }),
  buildReport({ ...person, birthDate: '1985-01-30', birthTime: '23:10', answers: { focus: 'finances', age: 'a31' } as never }),
  buildReport({ ...person, birthDate: '1960-11-02', birthTime: '12:00' }),
];
const asText = (v: unknown): string => JSON.stringify(v);
for (const lang of LANGS) {
  const outs = samples.map((d) => summarize(d, lang));
  const text = outs.map(asText).join(' ');
  check(`teaser ${lang}: no undefined, NaN or leftover {placeholders}`, !/undefined|NaN|\{\w+\}|\[object/.test(text));
  check(`teaser ${lang}: the three tiles and the facts are filled`, outs.every((o) => o.lagna && o.moonSign && o.nakshatra && o.teaser.strongest.headline && o.teaser.opportunity.text && o.teaser.inside.items.length === 4));
  if (lang !== 'en') {
    check(`teaser ${lang}: tiles are in the language's script`, outs.every((o) => [o.teaser.strongest.tag, o.teaser.strongest.headline, o.teaser.strongest.text, o.teaser.opportunity.tag, o.teaser.opportunity.headline, o.teaser.opportunity.text, o.teaser.inside.headline, ...o.teaser.inside.items].every((s) => SCRIPT[lang].test(s))));
    check(`teaser ${lang}: no English words left in the tiles`, !/\b(Your|Jupiter|Saturn|Mahadasha|window|stretch)\b/.test(outs.map((o) => asText(o.teaser)).join(' ')));
  }
}
for (const lang of LANGS) {
  const longest = Math.max(...samples.flatMap((d) => { const t = summarize(d, lang).teaser; return [t.strongest.text, t.opportunity.text, ...t.inside.items].map((x) => x.length); }));
  check(`teaser ${lang}: the locked detail sentences are short (longest ${longest} characters, limit 135)`, longest <= 135, String(longest));
}
const base = summarize(samples[0]!, 'en');
check('teaser en: unchanged wording', /^Your strongest career and work window opens in /.test(base.teaser.strongest.headline) && base.teaser.inside.headline === 'Inside your full 7-page report');

console.log(failed ? `\n${failed} check(s) failed` : '\nAll language checks passed.');
process.exit(failed ? 1 : 0);
