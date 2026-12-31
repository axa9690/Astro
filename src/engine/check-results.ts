/** Checks for the results-first report text: lucky indicators, life-phase lines, cautions, muhurtham dates. No browser. (Plain-language rules for pages 4-6: see check-plain.ts.) */
import { buildReport } from './build-report';
import { validateReport, LANGS, type OutlookCategory, type PlanetKey } from '../types/report';
import { DASHA_AREA, RESULT } from './content-results';

let failed = 0;
const check = (name: string, ok: boolean, detail = ''): void => {
  process.stdout.write(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `  ${detail}`}\n`);
  if (!ok) failed++;
};
const CATS: OutlookCategory[] = ['career', 'finances', 'health', 'relationships', 'love'];
const PLANETS: PlanetKey[] = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu'];

// ── tables: complete, four languages, no stray placeholders ──
const rows: [string, readonly string[]][] = [];
for (const c of CATS) {
  for (const p of PLANETS) rows.push([`DASHA_AREA.${c}.${p}`, DASHA_AREA[c][p]]);
  for (const r of [1, 2, 3, 4, 5] as const) rows.push([`RESULT.${c}.${r}`, RESULT[c][r]]);
}
check('every row has four non-empty languages', rows.every(([, r]) => r.length === 4 && r.every((x) => x.trim().length > 10)));
const bad = rows.flatMap(([n, r]) => r.flatMap((x) => [...x.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!).filter((k) => !['maha', 'area', 'month', 'antar'].includes(k)).map((k) => `${n}:${k}`)));
check('rows use only known placeholders', bad.length === 0, bad.join(','));
check('Mercury never mentions paperwork in Health or Love', (['health', 'love'] as const).every((c) => !/paperwork|documents?\b/i.test(DASHA_AREA[c].mercury[0])));
check('no two areas share a Mahadasha sentence', PLANETS.every((p) => new Set(CATS.map((c) => DASHA_AREA[c][p][0])).size === CATS.length));
check('the old generic Mahadasha line is gone', !rows.some(([, r]) => /favours learning, talking and paperwork/.test(r[0]!)));

// ── charts: many births, so the checks do not depend on one sample ──
const births = ['1985-02-03', '1990-11-23', '1992-07-12', '1996-04-30', '2001-09-09', '1978-12-17', '1969-05-21', '2005-01-14'];
const times = ['06:20', '13:45', '22:10', '03:05'];
const lucky = new Set<string>();
let allDistinctDates = true;
let cautionsDistinct = true;
let resultsLong = true;
for (const [i, d] of births.entries()) {
  const r = buildReport({
    name: 'Test', gender: i % 2 ? 'female' : 'male', birthDate: d, birthTime: times[i % times.length]!,
    placeName: 'Hyderabad, Telangana', latitude: 17.385, longitude: 78.4867, timeZone: 'Asia/Kolkata',
  });
  validateReport(r);
  lucky.add(`${r.lucky.numbers.join('')}|${r.lucky.colors.map((c) => c.name.en).join('')}|${r.lucky.weekdays.join('')}|${r.lucky.gemstone.en}`);
  const dates = r.muhurtham.map((m) => m.date);
  if (new Set(dates).size !== dates.length) allDistinctDates = false;
  for (const lang of LANGS) {
    const cautions = CATS.map((c) => r.predictions[c].caution[lang]);
    if (new Set(cautions).size !== cautions.length) cautionsDistinct = false;
    for (const c of CATS) {
      if (r.predictions[c].summary[lang].length < 90) resultsLong = false;
    }
  }
}
check('lucky indicators differ between charts', lucky.size >= 6, `${lucky.size} distinct of ${births.length}`);
check('muhurtham dates are not repeated across purposes', allDistinctDates);
check('the five Watch out lines of a chart are all different (4 languages)', cautionsDistinct);
check('every lead paragraph is a full, results-first paragraph', resultsLong);

if (failed) {
  process.stdout.write(`\n${failed} check(s) failed\n`);
  process.exit(1);
}
process.stdout.write('\nall checks passed\n');
