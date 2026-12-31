/**
 * Data contract for the 2027 Vedic / Telugu Panchangam report.
 *
 * Design rules:
 *  - Language-neutral facts (longitudes, dates, keys) are stored once.
 *    Signs, nakshatras, padas, houses and dignities are DERIVED in `astro.ts`,
 *    so the data can never contradict itself.
 *  - Free prose is a `LocalizedText` and must contain every supported language.
 *  - Dates are ISO `YYYY-MM-DD`, times are `HH:mm` local to the birth place.
 */

export const LANGS = ['en', 'te', 'hi', 'ta'] as const;
export type Lang = (typeof LANGS)[number];

/** One string per supported language. Validated at load time. */
export type LocalizedText = Record<Lang, string>;

/** ISO calendar date, e.g. "2027-06-03". */
export type IsoDate = string;

export const PLANET_KEYS = [
  'sun',
  'moon',
  'mars',
  'mercury',
  'jupiter',
  'venus',
  'saturn',
  'rahu',
  'ketu',
] as const;
export type PlanetKey = (typeof PLANET_KEYS)[number];

/** The 12 sidereal (nirayana) signs, in zodiacal order starting at 0° Mesha. */
export const SIGN_KEYS = [
  'mesha',
  'vrishabha',
  'mithuna',
  'karka',
  'simha',
  'kanya',
  'tula',
  'vrischika',
  'dhanu',
  'makara',
  'kumbha',
  'meena',
] as const;
export type SignKey = (typeof SIGN_KEYS)[number];

export type Gender = 'male' | 'female' | 'other';
export type ChartStyle = 'south' | 'north';
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sunday

// ───────────────────────── Person & birth ─────────────────────────

export interface BirthDetails {
  date: IsoDate;
  /** Local civil time at the birth place, 24h "HH:mm". */
  time: string;
  /** Human label such as "IST (UTC+05:30)". */
  timezoneLabel: string;
  place: LocalizedText;
  latitude: number;
  longitude: number;
}

export interface Person {
  name: LocalizedText;
  gender: Gender;
  birth: BirthDetails;
}

// ───────────────────────── Natal chart ─────────────────────────

export interface PlanetPosition {
  planet: PlanetKey;
  /** Sidereal ecliptic longitude, 0 ≤ x < 360. */
  longitude: number;
  retrograde: boolean;
}

export interface NatalChart {
  /** Sidereal longitude of the ascendant (lagna). */
  lagnaLongitude: number;
  /** Exactly the nine grahas, each once. */
  planets: PlanetPosition[];
}

/** The five limbs of the Panchangam at birth, plus year/month/paksha. */
export interface BirthPanchangam {
  samvatsara: LocalizedText;
  masa: LocalizedText;
  paksha: LocalizedText;
  tithi: LocalizedText;
  vara: LocalizedText;
  yoga: LocalizedText;
  karana: LocalizedText;
}

export interface DashaPeriod {
  planet: PlanetKey;
  from: IsoDate;
  to: IsoDate;
}

/** Vimshottari dasha running during the report year. */
export interface DashaInfo {
  mahadasha: PlanetKey;
  mahadashaEnds: IsoDate;
  /** Antardashas that overlap the report year, in order. */
  antardashas: DashaPeriod[];
}

// ───────────────────────── The report year ─────────────────────────

export interface YearInfo {
  year: 2027;
  /** Telugu samvatsara that starts on Ugadi, e.g. "Plavanga". */
  samvatsara: LocalizedText;
  ugadi: IsoDate;
  /** Raja (king) of the year per the Panchangam. */
  raja: PlanetKey;
  /** One-sentence theme for the native's year. */
  theme: LocalizedText;
  /** `null` when no printed-Panchangam value is configured for this Moon sign; page 2 then omits the block. */
  rashiPhala: RashiPhala | null;
}

/** The four numbers the Ugadi Panchangam prints for each Moon sign. */
export interface RashiPhala {
  /** Aadayam: income. */
  aadayam: number;
  /** Vyayam: expenditure. */
  vyayam: number;
  /** Raja Pujyam: honour from those in authority. */
  rajapujyam: number;
  /** Avamanam: disrespect or setbacks. */
  avamanam: number;
}

export interface TransitSegment {
  from: IsoDate;
  to: IsoDate;
  sign: SignKey;
}

export interface SlowPlanetTransit {
  planet: 'saturn' | 'jupiter';
  segments: TransitSegment[];
  effect: LocalizedText;
}

export interface NodeTransit {
  rahuSign: SignKey;
  ketuSign: SignKey;
  /** The nodes hold these signs from the start of the year until this date. */
  until: IsoDate;
}

export interface Transits2027 {
  saturn: SlowPlanetTransit;
  jupiter: SlowPlanetTransit;
  nodes: NodeTransit;
}

// ───────────────────────── Predictions ─────────────────────────

/** `love` (romance and intimacy) is only rendered for adults, see `isAdult` in astro.ts. */
export type OutlookCategory = 'career' | 'finances' | 'health' | 'relationships' | 'love';

export type Rating = 1 | 2 | 3 | 4 | 5;

/** A short titled paragraph inside a category box. */
export interface PredictionPoint {
  title: LocalizedText;
  text: LocalizedText;
}

/** The reasoning behind one life area: natal foundation (technical, never printed), 2027 timing and practical guidance (plain words). */
export interface AreaInsight {
  /** Natal houses, house lords and significators for this area. */
  foundation: LocalizedText[];
  /** Saturn, Jupiter, Sun, nodes and dasha as they touch this area in 2027. */
  timing: LocalizedText[];
  /** Practical steps, shaped by the chart and (for the chosen area) the quiz answer. */
  guidance: LocalizedText[];
}

export interface Prediction {
  /** 1 (challenging) … 5 (excellent) for the whole year. */
  rating: Rating;
  summary: LocalizedText;
  /** Two or three titled paragraphs that expand the summary. */
  points: PredictionPoint[];
  caution: LocalizedText;
  /** Exactly 12 ratings, January first. Drives the month strip; months rated 4+ are the "best months". */
  monthly: Rating[];
  /** Domain reading from Vedic house, lord and transit rules; see `AreaInsight`. */
  insight?: AreaInsight;
  /** When the hardest stretch eases, and why; or a note that there is no hard stretch. */
  relief?: LocalizedText;
}

/** One stretch of 2027 during which Saturn and Jupiter keep the same signs. */
export interface PeriodFact {
  from: IsoDate;
  to: IsoDate;
  saturn: { sign: SignKey; house: number };
  jupiter: { sign: SignKey; house: number };
  /** Combined effect of the two slow planets, in general terms. */
  effect: LocalizedText;
}

/** Planet-by-planet facts that explain the ratings (Saturn, Jupiter, the nodes, the dasha). */
export interface YearFacts {
  periods: PeriodFact[];
  nodes: LocalizedText;
  dasha: LocalizedText;
}

/** A closer look at the area the person asked about. */
export interface DeepDive {
  category: OutlookCategory;
  /** The area, plus what they said is on their mind when they said it. */
  question: LocalizedText;
  answer: LocalizedText;
  act: LocalizedText;
  pause: LocalizedText;
  /** Three practical steps. */
  steps: LocalizedText[];
}

export interface Remedy {
  planet: PlanetKey;
  weekday: Weekday;
  text: LocalizedText;
}

export interface LuckyColor {
  name: LocalizedText;
  /** CSS hex colour used for the swatch, e.g. "#B5301F". */
  hex: string;
}

export interface LuckyProfile {
  weekdays: Weekday[];
  numbers: number[];
  colors: LuckyColor[];
  gemstone: LocalizedText;
  direction: LocalizedText;
}

export type MuhurthamPurpose = 'work' | 'invest' | 'travel' | 'decide';
export type MuhurthamSpecial = 'sarvarthaSiddhi' | 'guruPushya' | 'raviPushya';

/** A favourable day (muhurtham) picked from the Tithi, Nakshatra and Yoga at sunrise and the person's own Moon strength. */
export interface MuhurthamPick {
  purpose: MuhurthamPurpose;
  date: IsoDate;
  /** Paksha and tithi, e.g. "Waxing Panchami". */
  tithi: LocalizedText;
  nakshatra: LocalizedText;
  yoga: LocalizedText;
  special?: MuhurthamSpecial;
}

/** A festival or sankranti date; used inside the month notes only. */
export interface AuspiciousDate {
  date: IsoDate;
  label: LocalizedText;
}

// ───────────────────────── Root ─────────────────────────

export interface ReportMeta {
  schemaVersion: 1;
  /** True for demo data; the PDF footer says so. */
  isSample: boolean;
  chartStyle: ChartStyle;
  ayanamsa: { system: 'lahiri'; degrees: number };
}

/** What the visitor told the quiz. All optional; the report is complete without it. */
export interface Personalization {
  /** The life area they most want to know about; null for "just guide me". */
  focus: OutlookCategory | null;
  /** The other area that matters, or `all` for "All of the above" (every area other than the main one). */
  second: OutlookCategory | 'all' | null;
  /** 1–12, or null. */
  keyMonth: number | null;
  deepDive?: DeepDive;
}

export interface ReportData {
  meta: ReportMeta;
  person: Person;
  year: YearInfo;
  chart: NatalChart;
  birthPanchangam: BirthPanchangam;
  dasha: DashaInfo;
  transits: Transits2027;
  predictions: Record<OutlookCategory, Prediction>;
  /** Exactly 12 short notes, January first. */
  /** One note per month. Phrases wrapped as `<<g:text>>`, `<<c:text>>` or `<<i:text>>` are highlights (good news, take care, date or event). */
  monthThemes: LocalizedText[];
  facts?: YearFacts;
  remedies: Remedy[];
  lucky: LuckyProfile;
  /** Favourable days by purpose (page 7). */
  muhurtham: MuhurthamPick[];
  personal?: Personalization;
}

// ───────────────────────── Validation ─────────────────────────

/**
 * Fails loudly on missing translations and malformed charts, so a bad payload
 * never produces a silently broken PDF.
 */
export function validateReport(data: ReportData): void {
  const problems: string[] = [];

  const walk = (value: unknown, path: string): void => {
    if (Array.isArray(value)) {
      value.forEach((v, i) => walk(v, `${path}[${i}]`));
      return;
    }
    if (value === null || typeof value !== 'object') return;
    const obj = value as Record<string, unknown>;
    // Heuristic: any object with an "en" string is a LocalizedText.
    if (typeof obj['en'] === 'string') {
      for (const lang of LANGS) {
        const s = obj[lang];
        if (typeof s !== 'string' || s.trim() === '') {
          problems.push(`${path}.${lang} is missing or empty`);
        }
      }
      return;
    }
    for (const [k, v] of Object.entries(obj)) walk(v, path ? `${path}.${k}` : k);
  };
  walk(data, '');

  const keys = data.chart.planets.map((p) => p.planet).sort();
  const expected = [...PLANET_KEYS].sort();
  if (keys.join() !== expected.join()) {
    problems.push(`chart.planets must contain each of ${PLANET_KEYS.join(', ')} exactly once`);
  }
  const lons = [data.chart.lagnaLongitude, ...data.chart.planets.map((p) => p.longitude)];
  if (lons.some((l) => !(l >= 0 && l < 360))) problems.push('all longitudes must satisfy 0 <= x < 360');

  for (const [cat, p] of Object.entries(data.predictions)) {
    if (p.monthly.length !== 12 || p.monthly.some((r) => !Number.isInteger(r) || r < 1 || r > 5)) {
      problems.push(`predictions.${cat}.monthly must be 12 integers between 1 and 5`);
    }
    if (p.points.length === 0) problems.push(`predictions.${cat}.points must not be empty`);
  }
  if (data.monthThemes.length !== 12) problems.push('monthThemes must have exactly 12 entries');
  const rp = data.year.rashiPhala;
  if (rp) {
    for (const [k, v] of Object.entries({ aadayam: rp.aadayam, vyayam: rp.vyayam, rajapujyam: rp.rajapujyam, avamanam: rp.avamanam })) {
      if (!Number.isFinite(v) || v < 0 || v > 14) problems.push(`year.rashiPhala.${k} must be a number from 0 to 14`);
    }
  }

  const pers = data.personal;
  if (pers) {
    if (pers.keyMonth !== null && !(Number.isInteger(pers.keyMonth) && pers.keyMonth >= 1 && pers.keyMonth <= 12)) {
      problems.push('personal.keyMonth must be 1–12 or null');
    }
  }

  if (problems.length > 0) {
    throw new Error(`Invalid report data:\n - ${problems.join('\n - ')}`);
  }
}

/** Month notes hold several sentences joined by this character, so the view model can drop the optional ones on a tight page. */
export const NOTE_BREAK = '\n';
