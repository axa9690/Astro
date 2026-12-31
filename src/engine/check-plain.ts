/**
 * Plain-language rules for pages 4-6 (career/finances, health/relationships, love + at a glance) and the month notes:
 * no planet, house, sign, star, dasha or festival words in any of the four languages, no "Chart basis" line, 3-5 action bullets
 * per card, 3-4 sentences per month with no sentence repeated, and 8 pages for readers 21+ (7 under 21).
 * Reads the rendered HTML of the real template, so it checks exactly what is printed. No browser.
 */
import { buildReport } from './build-report';
import { renderHtml } from '../generate-pdf';
import { expectedPageCount } from '../view-model';
import { NAKSHATRA_NAMES, PLANET_NAMES, SIGN_NAMES } from '../i18n';
import { LANGS, NOTE_BREAK, validateReport, type Lang, type ReportData } from '../types/report';

let failed = 0;
const check = (name: string, ok: boolean, detail = ''): void => {
  process.stdout.write(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `  ${detail}`}\n`);
  if (!ok) failed++;
};

const EN_WORDS =
  /\b(sun|moon|mars|mercury|jupiter|venus|saturn|rahu|ketu|house|houses|dasha|mahadasha|antardasha|nakshatra|rashi|lagna|zodiac|retrograde|transit|ingress|sankranti|ugadi|shivaratri|pournami|purnima|chavithi|dasara|dussehra|ekadashi|akshaya|festival|chart basis|new moon|full moon)\b/i;
/** Names in the reader's own language (planets, signs, stars). Short or ambiguous names are matched as whole tokens. */
const namesFor = (lang: Lang): string[] => [...Object.values(PLANET_NAMES).map((n) => n[lang]), ...Object.values(SIGN_NAMES).map((n) => n[lang])];
/** Star names are matched as whole words only: some are everyday words too (Tamil "மூலம்" means "by means of", Hindi "हस्त" starts "हस्ताक्षर"). */
const STAR_EVERYDAY = new Set(['மூலம்']);
const starsFor = (lang: Lang): string[] => NAKSHATRA_NAMES.map((n) => n[lang]).filter((n) => !STAR_EVERYDAY.has(n));
const FORBIDDEN_NATIVE: Record<Lang, string[]> = {
  en: [],
  te: ['సంక్రాంతి', 'శివరాత్రి', 'ఉగాది', 'అక్షయ తృతీయ', 'గురు పౌర్ణమి', 'వినాయక', 'దసరా', 'కార్తీక', 'వైకుంఠ', 'మహాదశ', 'అంతర్దశ', 'అమావాస్య', 'పౌర్ణమి', 'వక్రీ'],
  hi: ['संक्रांति', 'शिवरात्रि', 'उगादी', 'अक्षय तृतीया', 'गुरु पूर्णिमा', 'गणेश चतुर्थी', 'दशहरा', 'कार्तिक', 'वैकुंठ', 'महादशा', 'अंतर्दशा', 'अमावस्या', 'पूर्णिमा', 'वक्री'],
  ta: ['சங்கராந்தி', 'சிவராத்திரி', 'உகாதி', 'அட்சய', 'குரு பூர்ணிமா', 'விநாயகர் சதுர்த்தி', 'தசரா', 'கார்த்திகை', 'வைகுண்ட', 'மகாதசை', 'அந்தர்தசை', 'அமாவாசை', 'பௌர்ணமி', 'வக்ர'],
};

const strip = (html: string): string => html.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
const section = (html: string, cls: string): string | null => {
  const m = html.match(new RegExp(`<section class="page ${cls}">([\\s\\S]*?)</section>\\s*(?=<!--|</body>|<section class="page )`));
  return m ? m[1]! : null;
};
const sentences = (text: string): string[] => text.split(/(?<=[.!?।])\s+/).map((x) => x.trim()).filter((x) => x.length > 25);

const people: { birth: string; time: string; gender: 'male' | 'female'; answers?: Record<string, string> }[] = [
  { birth: '1992-07-12', time: '06:20', gender: 'male', answers: { focus: 'career', second: 'finances', decision: 'change' } },
  { birth: '1985-02-03', time: '13:45', gender: 'female', answers: { focus: 'love', second: 'all', decision: 'commit' } },
  { birth: '1969-05-21', time: '22:10', gender: 'male' },
  { birth: '2001-09-09', time: '03:05', gender: 'female', answers: { focus: 'health', second: 'family' } },
  { birth: '2012-03-03', time: '08:30', gender: 'male', answers: { focus: 'career', second: 'all' } }, // under 21
];

let hits: string[] = [];
let badBullets: string[] = [];
let badMonths: string[] = [];
let repeats: string[] = [];
let badPages: string[] = [];
let basisLeft = false;
let tooShort: string[] = [];

for (const [i, p] of people.entries()) {
  const data: ReportData = buildReport({
    name: 'Test', gender: p.gender, birthDate: p.birth, birthTime: p.time,
    placeName: 'Hyderabad, Telangana', latitude: 17.385, longitude: 78.4867, timeZone: 'Asia/Kolkata',
    ...(p.answers ? { answers: p.answers } : {}),
  } as never);
  validateReport(data);
  const asOf = '2027-01-15';
  const adult = expectedPageCount(data, asOf) === 8;
  check(`person ${i + 1} (${p.birth}): ${adult ? '8 pages for 21+' : '7 pages under 21'}`, adult === (2027 - Number(p.birth.slice(0, 4)) >= 21));

  for (const lang of LANGS) {
    const html = await renderHtml(data, lang, { asOf });
    const pageClasses = ['page-4', 'page-5', ...(adult ? ['page-love'] : []), 'page-months'];
    const printed: string[] = [];
    for (const cls of pageClasses) {
      const sec = section(html, cls);
      if (!sec) { badPages.push(`${p.birth} ${lang} missing ${cls}`); continue; }
      printed.push(sec);
    }
    if (!adult && html.includes('page-love')) badPages.push(`${p.birth} ${lang}: love page present under 21`);
    const text = strip(printed.join(' '));
    // jargon
    if (lang === 'en') {
      const m = text.match(EN_WORDS);
      if (m) hits.push(`${p.birth} en: "${m[0]}" in …${text.slice(Math.max(0, (m.index ?? 0) - 40), (m.index ?? 0) + 40)}…`);
    }
    // A name counts when a word of the text starts with it (case endings follow the name); a match inside a longer word does not.
    const words = text.split(/[\s,.;:!?()"“”–\-।]+/).filter(Boolean);
    for (const n of starsFor(lang)) if (n.length >= 3 && !n.includes(' ') && words.includes(n)) hits.push(`${p.birth} ${lang}: star name "${n}"`);
    for (const n of [...namesFor(lang), ...FORBIDDEN_NATIVE[lang]]) {
      if (n.length < 3) continue;
      const first = n.split(' ')[0]!;
      const at = words.findIndex((w, k) => w.startsWith(first) && (n === first || words.slice(k, k + n.split(' ').length).join(' ').startsWith(n)));
      if (at >= 0) hits.push(`${p.birth} ${lang}: "${n}" in …${words.slice(Math.max(0, at - 4), at + 5).join(' ')}…`);
    }
    if (/chart basis|class="basis"|houses counted from/i.test(printed.join(' '))) basisLeft = true;
    if (/\bhouse \d|\d+(st|nd|rd|th) house|\d\/5/i.test(text)) hits.push(`${p.birth} ${lang}: house number or X/5`);

    // bullets: cards of pages 4, 5 (and love): 2nd .blk list is the action list
    const cards = printed.slice(0, adult ? 3 : 2).join('\n').split('<article class="card outlook').slice(1);
    for (const c of cards) {
      const blks = c.split('<div class="blk">').slice(1);
      const act = (blks[1]?.match(/<li>/g) ?? []).length;
      const tim = (blks[0]?.match(/<li>/g) ?? []).length;
      if (act < 3 || act > 5) badBullets.push(`${p.birth} ${lang}: ${act} action bullets`);
      if (tim < 1) badBullets.push(`${p.birth} ${lang}: no timing lines`);
      const summary = strip(c.match(/<p class="summary">([\s\S]*?)<\/p>/)?.[1] ?? '');
      if (summary.length < 180) tooShort.push(`${p.birth} ${lang}: summary ${summary.length} chars`);
    }
    // month notes: 3-4 sentences, never the same sentence twice in the year
    const notes = [...(section(html, 'page-months') ?? '').matchAll(/<div class="mnote[^"]*"><h5>[^<]*<\/h5><p>([\s\S]*?)<\/p><\/div>/g)].map((m) => strip(m[1]!));
    if (notes.length !== 12) badMonths.push(`${p.birth} ${lang}: ${notes.length} month notes`);
    const seen = new Set<string>();
    for (const n of notes) {
      const ss = sentences(n);
      if (ss.length < 3) badMonths.push(`${p.birth} ${lang}: month with ${ss.length} sentences`);
      for (const s of ss) {
        if (seen.has(s)) repeats.push(`${p.birth} ${lang}: ${s.slice(0, 60)}`);
        seen.add(s);
      }
    }
    // the raw note data also carries the break marker, and the sentences are in the 4-sentence form
    if (lang === 'en' && !data.monthThemes.every((m) => m.en.split(NOTE_BREAK).length === 4)) badMonths.push('data: monthThemes need 4 sentences');
  }
}
check('no planet, house, sign, star, dasha or festival words on pages 4-6 and the month notes (4 languages)', hits.length === 0, hits.slice(0, 6).join(' | '));
check('no "Chart basis" line and no "(houses counted from your Moon sign)" subtitle', !basisLeft);
check('every card has 3-5 action bullets and at least one timing line', badBullets.length === 0, badBullets.slice(0, 5).join(' | '));
check('every card summary is a full paragraph (180+ characters)', tooShort.length === 0, tooShort.slice(0, 5).join(' | '));
check('every month has 3-4 sentences', badMonths.length === 0, badMonths.slice(0, 5).join(' | '));
check('no month sentence repeats within a report', repeats.length === 0, repeats.slice(0, 4).join(' | '));
check('page structure is right for adults and readers under 21', badPages.length === 0, badPages.slice(0, 4).join(' | '));

if (failed) {
  process.stdout.write(`\n${failed} check(s) failed\n`);
  process.exit(1);
}
process.stdout.write('\nall checks passed\n');
