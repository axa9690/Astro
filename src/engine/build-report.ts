/**
 * Person details → complete `ReportData` for 2027.
 * Chart, panchangam, dasha and transits are computed; prediction text is rule-based.
 */
import { dignityOf, houseFrom, signKeyAt, signLord } from '../astro';
import { formatDate, monthLongName, PLANET_NAMES, SIGN_NAMES, weekdayName } from '../i18n';
import {
  LANGS,
  PLANET_KEYS,
  SIGN_KEYS,
  type AuspiciousDate,
  type ChartStyle,
  type Gender,
  type Lang,
  type LocalizedText,
  type OutlookCategory,
  type Personalization,
  type PlanetKey,
  type Prediction,
  type ReportData,
  type SlowPlanetTransit,
  type TransitSegment,
  type Weekday,
} from '../types/report';
import { rashiPhalaFor } from './rashi-phala';
import {
  AREA, CAUTION, EFFECT, JUPITER_CLASS, lt, PLANET_SENTENCE, POINT_TITLES, SATURN_CLASS,
  SUMMARY, TIMING, tierOf, YEAR_THEME, type Class3,
} from './content';
import { detectChartStyle } from './chart-style';
import { dashaForYear } from './dasha';
import { areaInsight } from './area-insight';
import { monthEvents } from './calendar';
import { areaRelief, deepDive, monthNotes, monthRanges, yearFacts, type FactsInput } from './facts';
import { muhurthamFor } from './muhurtham';
import {
  lagnaLongitude, lahiriAyanamsa, positionOf, signIngresses, timezoneLabel, tzOffsetMs, zonedToUtc,
} from './ephemeris';
import { DIRECTION, FESTIVALS, GEMSTONE, LUCKY_COLOR, LUCKY_NUMBER, REMEDY, REMEDY_WEEKDAY, SANKRANTI_LABEL } from './lore';
import { birthPanchangam, masaIndexAt, sunriseNear, tithiNumber, vedicWeekday } from './panchang';
import { monthlyRatings, monthSample, scoreAt, yearRating, type DashaAt } from './predict';
import * as P from './content-personal';

export const REPORT_YEAR = 2027 as const;

/** Answers from the website quiz. Every field is optional (a field the visitor did not answer is simply left out). */
export interface QuizAnswers {
  focus?: 'career' | 'finances' | 'love' | 'health' | 'family' | 'guide';
  age?: 'u21' | 'a21' | 'a31' | 'a46' | 'a60';
  /** `all` = "All of the above": every area besides the main one. */
  second?: 'career' | 'finances' | 'love' | 'health' | 'family' | 'all' | 'none';
  practice?: 'daily' | 'festivals' | 'rarely' | 'curious';
  /** Free-form ids from the question bank (e.g. "change", "uncertain"): stored for later use, never printed. */
  situation?: string;
  /** What is on their mind about the main area; `all` = "All of the above" (a general plan for the whole area). */
  decision?: string;
  holdback?: string;
  /** 1–12. */
  keyMonth?: number;
  /** 0 (anxious) … 4 (eager). */
  mood?: number;
}
const AREA_CATEGORY: Record<string, OutlookCategory | null> = {
  career: 'career', finances: 'finances', love: 'love', health: 'health', family: 'relationships', guide: null, none: null,
};
/** The report category for the "what else matters" answer; "All of the above" stays `all`. */
function secondOf(second: QuizAnswers['second']): OutlookCategory | 'all' | null {
  return second === 'all' ? 'all' : second ? (AREA_CATEGORY[second] ?? null) : null;
}
const REMEDY_COUNT: Record<string, number> = { daily: 4, festivals: 3, curious: 4, rarely: 2 };

export function validateAnswers(a: QuizAnswers): string[] {
  const p: string[] = [];
  const oneOf = (k: string, v: unknown, ok: readonly string[]): void => {
    if (v !== undefined && !ok.includes(v as string)) p.push(`answers.${k}: not a known option`);
  };
  oneOf('focus', a.focus, ['career', 'finances', 'love', 'health', 'family', 'guide']);
  oneOf('age', a.age, ['u21', 'a21', 'a31', 'a46', 'a60']);
  oneOf('second', a.second, ['career', 'finances', 'love', 'health', 'family', 'all', 'none']);
  oneOf('practice', a.practice, ['daily', 'festivals', 'rarely', 'curious']);
  for (const k of ['situation', 'decision', 'holdback'] as const) {
    if (a[k] !== undefined && !/^[a-z_]{1,24}$/.test(a[k] as string)) p.push(`answers.${k}: not a known option`);
  }
  if (a.keyMonth !== undefined && !(Number.isInteger(a.keyMonth) && a.keyMonth >= 1 && a.keyMonth <= 12)) p.push('answers.keyMonth: 1–12');
  if (a.mood !== undefined && !(Number.isInteger(a.mood) && a.mood >= 0 && a.mood <= 4)) p.push('answers.mood: 0–4');
  return p;
}

/** What the outer layer collects. `contact` is accepted for later delivery features and is never put in the report. */
export interface PersonInput {
  name: string;
  gender: Gender;
  /** "YYYY-MM-DD". */
  birthDate: string;
  /** Local civil time "HH:mm" at the birth place. */
  birthTime: string;
  placeName: string;
  latitude: number;
  longitude: number;
  /** IANA zone, e.g. "Asia/Kolkata". */
  timeZone: string;
  chartStyle?: ChartStyle;
  /** From the website quiz; changes emphasis only, never the astrology. */
  answers?: QuizAnswers;
  contact?: { email?: string; phone?: string };
}

/** Throws an Error listing every problem, so the form can show them all at once. */
export function validatePersonInput(input: PersonInput): void {
  const p: string[] = [];
  if (!input.name || input.name.trim().length < 1 || input.name.length > 40) p.push('name: 1–40 characters required');
  if (!['male', 'female', 'other'].includes(input.gender)) p.push('gender: male, female or other');
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input.birthDate);
  if (!d) p.push('birthDate: use YYYY-MM-DD');
  else {
    const dt = new Date(Date.UTC(+d[1]!, +d[2]! - 1, +d[3]!));
    if (dt.getUTCMonth() !== +d[2]! - 1) p.push('birthDate: not a real date');
    if (+d[1]! < 1900 || dt.getTime() > Date.now()) p.push('birthDate: must be between 1900 and today');
  }
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(input.birthTime)) p.push('birthTime: use 24h HH:mm');
  if (!input.placeName || input.placeName.trim().length < 1 || input.placeName.length > 36) p.push('placeName: 1–36 characters required');
  if (!(input.latitude >= -66 && input.latitude <= 66)) p.push('latitude: between -66 and 66');
  if (!(input.longitude >= -180 && input.longitude <= 180)) p.push('longitude: between -180 and 180');
  try {
    new Intl.DateTimeFormat('en', { timeZone: input.timeZone });
  } catch {
    p.push('timeZone: not a valid IANA time zone');
  }
  if (input.answers) p.push(...validateAnswers(input.answers));
  if (p.length) throw new Error(`Invalid input:\n- ${p.join('\n- ')}`);
}

const all = (f: (lang: Lang) => string): LocalizedText => ({ en: f('en'), te: f('te'), hi: f('hi'), ta: f('ta') });
const fillText = (tpl: string, vars: Record<string, string>): string =>
  tpl.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? `{${k}}`);
const isoDay = (d: Date): string => d.toISOString().slice(0, 10);

const OBLIQUE_HI = ['', 'पहले', 'दूसरे', 'तीसरे', 'चौथे', 'पाँचवें', 'छठे', 'सातवें', 'आठवें', 'नौवें', 'दसवें', 'ग्यारहवें', 'बारहवें'];
const ordEn = (n: number): string => `${n}${['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10 < 4 ? n % 10 : 0]}`;
/** House label ready to sit inside the sentence templates (locative form where the language needs one). */
export const houseText = (n: number, lang: Lang): string =>
  lang === 'en' ? `the ${ordEn(n)} house` : lang === 'te' ? `${n}వ భావం` : lang === 'hi' ? `${OBLIQUE_HI[n]} भाव` : `${n}-ஆம் பாவத்தில்`;

const signName = (idx: number, lang: Lang): string => SIGN_NAMES[signKeyAt(idx)][lang];

/** Local calendar date (as a UTC-midnight Date) of an instant in `timeZone`. */
function localDay(at: Date, timeZone: string): Date {
  const l = new Date(at.getTime() + tzOffsetMs(at, timeZone));
  return new Date(Date.UTC(l.getUTCFullYear(), l.getUTCMonth(), l.getUTCDate()));
}

const YEAR_START = new Date(Date.UTC(REPORT_YEAR, 0, 1, 12));
const YEAR_END = new Date(Date.UTC(REPORT_YEAR, 11, 31, 12));

function slowTransit(planet: 'jupiter' | 'saturn', timeZone: string, moonSign: number): {
  segments: TransitSegment[];
  dominantSign: number;
  cls: Class3;
} {
  const ing = signIngresses(planet, new Date(Date.UTC(REPORT_YEAR, 0, 1)), new Date(Date.UTC(REPORT_YEAR, 11, 31, 23)));
  const first = Math.floor(positionOf(planet, new Date(Date.UTC(REPORT_YEAR, 0, 1, 12))).longitude / 30);
  const bounds: { from: Date; sign: number }[] = [{ from: new Date(Date.UTC(REPORT_YEAR, 0, 1)), sign: first }];
  for (const i of ing) bounds.push({ from: localDay(i.at, timeZone), sign: i.toSign });
  const lastDay = new Date(Date.UTC(REPORT_YEAR, 11, 31));
  const segments: TransitSegment[] = bounds.map((b, i) => {
    const next = bounds[i + 1];
    const to = next ? new Date(next.from.getTime() - 86400000) : lastDay;
    return { from: isoDay(b.from), to: isoDay(to), sign: signKeyAt(b.sign) };
  });
  // Sign held longest during the year.
  const days = new Map<number, number>();
  segments.forEach((s, i) => {
    const b = bounds[i]!;
    const span = (Date.parse(s.to) - Date.parse(s.from)) / 86400000 + 1;
    days.set(b.sign, (days.get(b.sign) ?? 0) + span);
  });
  const dominantSign = [...days.entries()].sort((a, b) => b[1] - a[1])[0]![0];
  const table = planet === 'jupiter' ? JUPITER_CLASS : SATURN_CLASS;
  return { segments, dominantSign, cls: table[houseFrom(dominantSign, moonSign)] ?? 'mixed' };
}

function slowEffect(planet: 'jupiter' | 'saturn', segs: TransitSegment[], cls: Class3, moonSign: number): SlowPlanetTransit['effect'] {
  return all((lang) => {
    const parts = segs.map((s) => {
      const si = SIGN_KEYS.indexOf(s.sign);
      const range = `${formatDate(new Date(`${s.from}T00:00:00Z`), lang)}–${formatDate(new Date(`${s.to}T00:00:00Z`), lang)}`;
      return `${signName(si, lang)} (${range}; ${houseText(houseFrom(si, moonSign), lang)})`;
    });
    return fillText(EFFECT[planet][cls][['en', 'te', 'hi', 'ta'].indexOf(lang)] as string, { segments: parts.join(', ') });
  });
}

function festivalDates(timeZoneRef = 'Asia/Kolkata'): AuspiciousDate[] {
  const REF = { lat: 17.385, lon: 78.4867 }; // Hyderabad: one reference place for festival dates
  const hourOf = { day: 12, evening: 19, night: 23 } as const;
  const out: AuspiciousDate[] = [];
  const found = new Set<string>();
  for (let day = 0; day < 365; day++) {
    const base = new Date(Date.UTC(REPORT_YEAR, 0, 1 + day));
    const iso = isoDay(base);
    for (const f of FESTIVALS) {
      if (found.has(f.key)) continue;
      const at =
        f.at === 'sunrise'
          ? sunriseNear(zonedToUtc(iso, '12:00', timeZoneRef), REF.lat, REF.lon)
          : zonedToUtc(iso, `${hourOf[f.at]}:${f.at === 'night' ? '30' : '00'}`, timeZoneRef);
      if (!at) continue;
      if (tithiNumber(at) === f.tithi && masaIndexAt(at) === f.masa) {
        found.add(f.key);
        out.push({ date: iso, label: lt(f.label) });
      }
    }
  }
  const sank = signIngresses('sun', new Date(Date.UTC(REPORT_YEAR, 0, 1)), new Date(Date.UTC(REPORT_YEAR, 2, 1))).find(
    (i) => i.toSign === 9,
  );
  if (sank) out.push({ date: isoDay(localDay(sank.at, timeZoneRef)), label: lt(SANKRANTI_LABEL) });
  return out.sort((a, b) => a.date.localeCompare(b.date));
}

function personalize(a: QuizAnswers, facts: FactsInput): Personalization {
  const focus = a.focus ? (AREA_CATEGORY[a.focus] ?? null) : null;
  return {
    focus,
    second: secondOf(a.second),
    keyMonth: a.keyMonth ?? null,
    ...(focus ? { deepDive: deepDive(focus, a.decision, facts) } : {}),
  };
}

export function buildReport(input: PersonInput): ReportData {
  validatePersonInput(input);
  const birth = zonedToUtc(input.birthDate, input.birthTime, input.timeZone);
  const offset = tzOffsetMs(birth, input.timeZone);

  // ── Natal chart ──
  const planets = PLANET_KEYS.map((p) => positionOf(p, birth));
  const lagna = lagnaLongitude(birth, input.latitude, input.longitude);
  const moonLon = planets.find((p) => p.planet === 'moon')!.longitude;
  const lagnaSign = Math.floor(lagna / 30);
  const moonSign = Math.floor(moonLon / 30);
  const natal = { lagnaSign, moonSign };

  // ── Panchangam & dasha ──
  const weekday = vedicWeekday(birth, input.latitude, input.longitude, offset);
  const names = (wd: number): LocalizedText => all((l) => weekdayName(wd, l));
  const panch = birthPanchangam(birth, names, weekday);
  const dasha = dashaForYear(moonLon, birth, YEAR_START, YEAR_END);
  const dashaAt: DashaAt = (date) => {
    const ad = dasha.antardashas.find((a) => date >= new Date(`${a.from}T00:00:00Z`) && date < new Date(`${a.to}T00:00:00Z`));
    return { maha: dasha.mahadasha, antar: (ad ?? dasha.antardashas[0]!).planet };
  };

  // ── Transits ──
  const sat = slowTransit('saturn', input.timeZone, moonSign);
  const jup = slowTransit('jupiter', input.timeZone, moonSign);
  const rahuNow = Math.floor(positionOf('rahu', YEAR_START).longitude / 30);
  const nodeChange = signIngresses('rahu', YEAR_START, new Date(Date.UTC(2030, 0, 1)))[0];
  const nodes = {
    rahuSign: signKeyAt(rahuNow),
    ketuSign: signKeyAt(rahuNow + 6),
    until: nodeChange ? isoDay(localDay(nodeChange.at, input.timeZone)) : '2030-01-01',
  };

  // ── Predictions ──
  // Love is always generated; the view hides it for people under 21.
  const cats: OutlookCategory[] = ['career', 'finances', 'health', 'relationships', 'love'];
  const primary: Record<OutlookCategory, 'jupiter' | 'saturn'> = {
    career: 'saturn', health: 'saturn', finances: 'jupiter', relationships: 'jupiter', love: 'jupiter',
  };
  const predictions = {} as Record<OutlookCategory, Prediction>;
  for (const cat of cats) {
    const monthly = monthlyRatings(cat, REPORT_YEAR, natal, dashaAt);
    const rating = yearRating(monthly);
    const tier = tierOf(rating);
    const src = primary[cat] === 'saturn' ? sat : jup;
    const planet: PlanetKey = primary[cat];
    const best = monthly.flatMap((r, i) => (r >= 4 ? [i + 1] : []));
    const worst = monthly.flatMap((r, i) => (r <= 2 ? [i + 1] : []));
    const monthList = (ms: number[], l: Lang): string => ms.map((m) => monthLongName(m, l)).join(', ');
    const idx = (l: Lang): number => LANGS.indexOf(l);
    const lowest = monthly.indexOf(Math.min(...monthly) as 1) + 1;

    // The planetary cause behind this person's weakest month, if there is a real dip with a negative cause.
    const dipReasons = monthly[lowest - 1]! <= 3 ? scoreAt(cat, monthSample(REPORT_YEAR, lowest - 1), natal, dashaAt).reasons.filter((r) => r.delta < 0).sort((a, b) => a.delta - b.delta) : [];
    const dip = dipReasons[0];
    const causeKey = dip && dip.key in P.CAUTION_CAUSE ? (dip.key as keyof typeof P.CAUTION_CAUSE) : null;

    predictions[cat] = {
      rating,
      summary: all((l) => {
        const base = SUMMARY[cat][tier][idx(l)] as string;
        return best.length ? `${base} ${fillText(P.SUMMARY_WINDOW[worst.length ? 'both' : 'bestOnly'][idx(l)] as string, { months: monthRanges(best, l), pause: monthRanges(worst, l) })}` : base;
      }),
      points: [
        {
          title: all((l) => POINT_TITLES.planet[idx(l)] as string),
          text: all((l) =>
            fillText(PLANET_SENTENCE[src.cls][idx(l)] as string, {
              planet: PLANET_NAMES[planet][l],
              sign: signName(src.dominantSign, l),
              house: houseText(houseFrom(src.dominantSign, moonSign), l),
              area: AREA[cat][idx(l)] as string,
            }),
          ),
        },
        {
          title: all((l) => POINT_TITLES.timing[idx(l)] as string),
          text: all((l) =>
            (best.length ? fillText(TIMING.best[idx(l)] as string, { list: monthList(best, l) }) : (TIMING.none[idx(l)] as string)) +
            (worst.length ? fillText(TIMING.slow[idx(l)] as string, { list: monthList(worst, l) }) : ''),
          ),
        },
      ],
      caution: all((l) => {
        const base = CAUTION[cat][idx(l)] as string;
        if (!causeKey) return base;
        const cause = fillText(P.CAUTION_CAUSE[causeKey][idx(l)] as string, {
          area: AREA[cat][idx(l)] as string,
          month: monthLongName(lowest, l),
          antar: dip?.planet ? PLANET_NAMES[dip.planet][l] : '',
        });
        return `${cause} ${base}`;
      }),
      monthly,
    };
  }

  const overall = yearRating(cats.flatMap((c) => predictions[c].monthly));

  // ── Planetary facts: cause, effect, timing ──
  const festivals = festivalDates();
  const factsInput: FactsInput = {
    year: REPORT_YEAR,
    natal,
    saturn: sat.segments,
    jupiter: jup.segments,
    nodes,
    dasha,
    dashaAt,
    predictions,
    festivals,
    events: monthEvents(REPORT_YEAR),
    sunIngress: signIngresses('sun', new Date(Date.UTC(REPORT_YEAR, 0, 1)), new Date(Date.UTC(REPORT_YEAR, 11, 31))).map((i) => ({
      date: isoDay(localDay(i.at, 'Asia/Kolkata')),
      sign: signKeyAt(i.toSign),
    })),
  };
  const natalSigns = Object.fromEntries(planets.map((p) => [p.planet, Math.floor(p.longitude / 30)])) as Record<PlanetKey, number>;
  const quiz = input.answers
    ? {
        focus: input.answers.focus ? (AREA_CATEGORY[input.answers.focus] ?? null) : null,
        second: secondOf(input.answers.second),
        ...(input.answers.decision ? { decision: input.answers.decision } : {}),
      }
    : undefined;
  for (const cat of cats) {
    Object.assign(predictions[cat], { insight: areaInsight(cat, factsInput, { natalSigns, ...(quiz ? { quiz } : {}) }), relief: areaRelief(cat, factsInput) });
  }
  const monthThemes: LocalizedText[] = monthNotes(factsInput);

  // ── Remedies ──
  const natalSignOf = (p: PlanetKey): number => Math.floor(planets.find((x) => x.planet === p)!.longitude / 30);
  const lagnaLord = signLord(lagnaSign);
  const moonLord = signLord(moonSign);
  const ordered: PlanetKey[] = [dasha.mahadasha, dashaAt(YEAR_START).antar];
  if (sat.cls !== 'support') ordered.push('saturn');
  for (const p of PLANET_KEYS) if (dignityOf(p, natalSignOf(p)) === 'debilitated') ordered.push(p);
  ordered.push(lagnaLord, 'jupiter');
  const remedyPlanets = [...new Set(ordered)].slice(0, REMEDY_COUNT[input.answers?.practice ?? ''] ?? 4);
  const remedies = remedyPlanets.map((planet) => ({ planet, weekday: REMEDY_WEEKDAY[planet], text: lt(REMEDY[planet]) }));

  // ── Lucky profile ──
  const luckyPlanets = [...new Set<PlanetKey>([lagnaLord, moonLord, 'jupiter', 'venus', 'mercury'])].slice(0, 3);
  const lucky = {
    weekdays: [...new Set<Weekday>(luckyPlanets.map((p) => REMEDY_WEEKDAY[p]))].sort(),
    numbers: [...new Set(luckyPlanets.map((p) => LUCKY_NUMBER[p]))].sort((a, b) => a - b),
    colors: luckyPlanets.map((p) => ({ name: lt(LUCKY_COLOR[p].name), hex: LUCKY_COLOR[p].hex })),
    gemstone: lt(GEMSTONE[lagnaLord]),
    direction: lt(DIRECTION[lagnaLord]),
  };

  // ── Year info ──
  const ugadi = festivals.find((d) => d.label.en.startsWith('Ugadi'));
  const ugadiDate = ugadi?.date ?? `${REPORT_YEAR}-04-07`;
  const rajaPlanets: PlanetKey[] = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'];
  const raja = rajaPlanets[new Date(`${ugadiDate}T12:00:00Z`).getUTCDay()] ?? 'sun';
  // From the printed-Panchangam table, or null (never a default number); see rashi-phala.ts.
  const rashiPhala = rashiPhalaFor(SIGN_KEYS[moonSign]!);

  return {
    meta: {
      schemaVersion: 1,
      isSample: false,
      chartStyle: input.chartStyle ?? detectChartStyle(input),
      ayanamsa: { system: 'lahiri', degrees: Math.round(lahiriAyanamsa(birth) * 1000) / 1000 },
    },
    person: {
      name: all(() => input.name.trim()),
      gender: input.gender,
      birth: {
        date: input.birthDate,
        time: input.birthTime,
        timezoneLabel: timezoneLabel(birth, input.timeZone),
        place: all(() => input.placeName.trim()),
        latitude: input.latitude,
        longitude: input.longitude,
      },
    },
    year: {
      year: REPORT_YEAR,
      samvatsara: birthPanchangam(new Date(`${ugadiDate}T06:00:00Z`), names, 0).samvatsara,
      ugadi: ugadiDate,
      raja,
      theme: all((l) => YEAR_THEME[tierOf(overall)][LANGS.indexOf(l)] as string),
      rashiPhala,
    },
    chart: { lagnaLongitude: lagna, planets },
    birthPanchangam: panch,
    dasha,
    transits: {
      saturn: { planet: 'saturn', segments: sat.segments, effect: slowEffect('saturn', sat.segments, sat.cls, moonSign) },
      jupiter: { planet: 'jupiter', segments: jup.segments, effect: slowEffect('jupiter', jup.segments, jup.cls, moonSign) },
      nodes,
    },
    predictions,
    monthThemes,
    remedies,
    lucky,
    muhurtham: muhurthamFor({
      year: REPORT_YEAR,
      timeZone: input.timeZone,
      latitude: input.latitude,
      longitude: input.longitude,
      moonLongitude: moonLon,
      monthly: Object.fromEntries(cats.map((c) => [c, predictions[c].monthly])) as Record<OutlookCategory, (1 | 2 | 3 | 4 | 5)[]>,
    }),
    facts: yearFacts(factsInput),
    ...(input.answers ? { personal: personalize(input.answers, factsInput) } : {}),
  };
}
