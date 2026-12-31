/**
 * Turns `ReportData` + a language into a flat, ready-to-print view model.
 * All formatting, translation, derivation and SVG generation happens here,
 * so `report.html` only has to loop and print strings.
 */
import {
  degreeInSign,
  dignityOf,
  houseFrom,
  isAdult,
  nakshatraIndex,
  nakshatraLord,
  padaOf,
  parseIsoDate,
  signIndex,
  type Dignity,
} from './astro';
import type { LocalizedText } from './types/report';
import { northIndianChartSvg, southIndianChartSvg, type ChartInput } from './chart-svg';
import type { FontSetup } from './fonts';
import {
  fill,
  formatDate,
  formatLongDate,
  formatWeekdayShort,
  BLESSING,
  BRAND,
  labelsFor,
  LAGNA_ABBR,
  monthLongName,
  monthName,
  OM,
  NAKSHATRA_NAMES,
  PLANET_ABBR,
  PLANET_COLORS,
  planetName,
  signLabel,
  SIGN_NAMES,
  weekdayName,
  type Labels,
} from './i18n';
import {
  NOTE_BREAK,
  PLANET_KEYS,
  SIGN_KEYS,
  type ChartStyle,
  type Lang,
  type OutlookCategory,
  type PlanetKey,
  type Rating,
  type ReportData,
} from './types/report';

/** Most pages a report can have: 8 for readers aged 21 and over (love gets its own page), 7 under 21. */
export const TOTAL_PAGES = 8;
/** Pages in a finished report. The generator fails if the PDF has a different count. */
export const pageCountFor = (adult: boolean): number => (adult ? TOTAL_PAGES : TOTAL_PAGES - 1);
/** Page numbers of the movable pages: 4 work, 5 health + relationships, 6 love + at-a-glance (adults only), then months and the closing page. */
export interface PageMap {
  work: number;
  life: number;
  love: number | null;
  months: number;
  last: number;
  total: number;
}
/** Pages this reader's report will have (love has its own page from age 21). */
export const expectedPageCount = (data: ReportData, asOf?: string): number => pageCountFor(isAdult(data.person.birth.date, asOf ?? todayIso()));
export const pagesFor = (adult: boolean): PageMap => ({ work: 4, life: 5, love: adult ? 6 : null, months: adult ? 7 : 6, last: adult ? 8 : 7, total: pageCountFor(adult) });

// ───────────────────────── View-model types ─────────────────────────

export interface KeyValue {
  label: string;
  value: string;
}

export interface PositionRow {
  chip: string;
  color: string;
  name: string;
  sign: string;
  degree: string;
  nakshatra: string;
  house: string;
  status: string;
}

/** A piece of a month note. `kind` is empty for plain text, else g (good), c (care) or i (date or event). */
export interface NotePart {
  text: string;
  kind: '' | 'g' | 'c' | 'i';
}

/** Splits `<<k:text>>` highlight markers into parts. Text is never treated as markup. */
export function noteParts(raw: string): NotePart[] {
  const out: NotePart[] = [];
  const re = /<<([gci]):([^>]*)>>/g;
  let last = 0;
  for (let m = re.exec(raw); m; m = re.exec(raw)) {
    if (m.index > last) out.push({ text: raw.slice(last, m.index), kind: '' });
    out.push({ text: m[2] ?? '', kind: m[1] as 'g' | 'c' | 'i' });
    last = m.index + m[0].length;
  }
  if (last < raw.length) out.push({ text: raw.slice(last), kind: '' });
  return out;
}

export interface DeepDiveView {
  category: string;
  question: string;
  answer: string;
  act: string;
  pause: string;
  /** Show the two "best time / pause" boxes. Dropped first on a tight closing page: the second step repeats the same months. */
  showWhen: boolean;
  steps: string[];
}

export interface TimelineRow {
  period: string;
  saturn: string;
  jupiter: string;
  effect: string;
}

export interface OutlookCard {
  key: OutlookCategory;
  title: string;
  accent: string;
  /** 2027 timing and practical guidance (3-5 action bullets), in plain words. */
  timing: string[];
  guidance: string[];
  relief: string;
  summary: string;
  bestMonthsLabel: string;
  months: string[];
  cautionLabel: string;
  caution: string;
  /** "For you" tag when this is the visitor's chosen area, else empty. */
  forYou: string;
}

export interface RemedyItem {
  chip: string;
  color: string;
  planet: string;
  day: string;
  text: string;
}

export interface ViewModel {
  lang: Lang;
  title: string;
  fontHead: string;
  fontStack: string;
  lineHeight: number;
  proseScale: number;
  totalPages: number;
  /** Page numbers of the movable pages (love and the month notes shift by one for readers under 21). */
  pg: PageMap;
  labels: Labels;
  om: string;
  blessing: { gurubhyo: string; slokaLines: readonly string[] };
  glance: {
    heading: string;
    rashiLine: string;
    bars: { label: string; value: number; pct: number; tone: 'good' | 'cost' | 'honour' | 'warn' }[];
  };
  strip: {
    months: { name: string; key: boolean }[];
    keyNote: string;
    rows: { title: string; accent: string; cells: { n: Rating; color: string; key: boolean }[] }[];
    legend: { n: number; color: string }[];
  };
  monthNotes: { month: string; parts: NotePart[]; key: boolean }[];
  /** Null when the person is under 21: the whole section is then left out. */
  love: OutlookCard | null;
  /** Page 6 (adults): the best months of every area on one card. */
  atGlance: { title: string; note: string; rows: { title: string; accent: string; months: string[]; none: string }[] } | null;
  cover: {
    banner: string;
    title: string;
    subtitle: string;
    preparedFor: string;
    name: string;
    rajaLine: string;
    themeLabel: string;
    theme: string;
  };
  profile: KeyValue[];
  chart: { svg: string; caption: string };
  panchangam: KeyValue[];
  positions: PositionRow[];
  timeline: TimelineRow[];
  deep: DeepDiveView | null;
  nodesDasha: { nodes: string; dasha: string };
  outlookWork: OutlookCard[];
  outlookLife: OutlookCard[];
  remedies: RemedyItem[];
  lucky: {
    weekdays: string[];
    numbers: string[];
    colors: { name: string; hex: string }[];
    gemstone: string;
    direction: string;
  };
  /** Favourable days (muhurtham), grouped by purpose. */
  muhurtham: { title: string; rows: { date: string; weekday: string; detail: string; special: string }[] }[];
  muhurthamNote: string;
  closing: string;
  /** Product name for the running head and footers. */
  brand: string;
  footer: { name: string; sample: string };
}

// ───────────────────────── Small formatters ─────────────────────────

/** 23.753 → "23°45'" */
export function formatDms(deg: number): string {
  let d = Math.floor(deg);
  let m = Math.round((deg - d) * 60);
  if (m === 60) {
    d += 1;
    m = 0;
  }
  return `${d}°${String(m).padStart(2, '0')}'`;
}

const formatCoords = (lat: number, lon: number): string =>
  `${Math.abs(lat).toFixed(3)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(3)}° ${lon >= 0 ? 'E' : 'W'}`;

const CATEGORY_ACCENT: Record<OutlookCategory, string> = {
  career: '#2B2371',
  finances: '#B8860B',
  health: '#2E8B57',
  relationships: '#B5301F',
  love: '#B8467F',
};

/** Heat colours for the month strip, index = rating - 1. Each step is also readable as a printed number. */
const HEAT: readonly string[] = ['#E8A99F', '#F3CFA6', '#F6E7C1', '#BFE0C2', '#6DB584'];
const heat = (n: Rating): string => HEAT[n - 1] ?? '#F6E7C1';
const RASHI_BAR_MAX = 14;

const todayIso = (): string => new Date().toISOString().slice(0, 10);

const NEUTRAL_DIGNITY: Dignity = 'none';

// ───────────────────────── Builder ─────────────────────────

export interface BuildOptions {
  fonts: FontSetup;
  /** Overrides `data.meta.chartStyle`. */
  chartStyle?: ChartStyle;
  /** Date used for the 21+ check, "YYYY-MM-DD". Defaults to today. */
  asOf?: string;
  /** Per page number: 0 = full text; higher levels print fewer lines, used when that page would overflow. */
  compact?: Readonly<Record<number, number>>;
}

export function buildViewModel(data: ReportData, lang: Lang, opts: BuildOptions): ViewModel {
  const labels = labelsFor(lang);
  const showLove = isAdult(data.person.birth.date, opts.asOf ?? todayIso());
  const pg = pagesFor(showLove);
  const name = data.person.name[lang];

  const lagnaIdx = signIndex(data.chart.lagnaLongitude);
  const moon = data.chart.planets.find((p) => p.planet === 'moon');
  if (!moon) throw new Error('chart.planets is missing the Moon');
  const moonIdx = signIndex(moon.longitude);
  const moonNak = nakshatraIndex(moon.longitude);
  const nakName = (idx: number): string => NAKSHATRA_NAMES[idx]?.[lang] ?? '';

  const planetByKey = new Map(data.chart.planets.map((p) => [p.planet, p] as const));
  const abbr = (p: PlanetKey): string => PLANET_ABBR[p][lang];

  // ── Cover ──
  const birthDate = parseIsoDate(data.person.birth.date);
  const cover = {
    banner: `${data.year.samvatsara[lang]} ${labels.samvatsaraSuffix} · ${labels.ugadi} ${formatLongDate(parseIsoDate(data.year.ugadi), lang)}`,
    title: labels.reportTitle,
    subtitle: labels.reportSubtitle,
    preparedFor: labels.preparedFor,
    name,
    rajaLine: fill(labels.rajaLine, { planet: planetName(data.year.raja, lang) }),
    themeLabel: labels.yearTheme,
    theme: data.year.theme[lang],
  };

  // ── Profile card ──
  const genderLabel =
    data.person.gender === 'male' ? labels.genderMale : data.person.gender === 'female' ? labels.genderFemale : labels.genderOther;

  const firstAd = data.dasha.antardashas[0];
  const secondAd = data.dasha.antardashas[1];
  const mdName = planetName(data.dasha.mahadasha, lang);
  const dashaText =
    firstAd && secondAd
      ? fill(labels.dashaLine, {
          md: mdName,
          ad1: planetName(firstAd.planet, lang),
          date: formatDate(parseIsoDate(firstAd.to), lang, true),
          ad2: planetName(secondAd.planet, lang),
        })
      : fill(labels.dashaLineSingle, { md: mdName, ad1: firstAd ? planetName(firstAd.planet, lang) : '' });

  const profile: KeyValue[] = [
    { label: labels.gender, value: genderLabel },
    { label: labels.dob, value: formatLongDate(birthDate, lang) },
    { label: labels.tob, value: `${data.person.birth.time} · ${data.person.birth.timezoneLabel}` },
    { label: labels.pob, value: data.person.birth.place[lang] },
    { label: labels.coordinates, value: formatCoords(data.person.birth.latitude, data.person.birth.longitude) },
    {
      label: labels.lagna,
      value: `${signLabel(SIGN_KEYS[lagnaIdx] ?? 'mesha', lang, true)} · ${formatDms(degreeInSign(data.chart.lagnaLongitude))}`,
    },
    { label: labels.rashi, value: signLabel(SIGN_KEYS[moonIdx] ?? 'mesha', lang, true) },
    { label: labels.nakshatra, value: `${nakName(moonNak)} · ${labels.pada} ${padaOf(moon.longitude)}` },
    { label: labels.starLord, value: planetName(nakshatraLord(moonNak), lang) },
    { label: labels.ayanamsa, value: `${labels.lahiri} · ${formatDms(data.meta.ayanamsa.degrees)}` },
    { label: labels.runningDasha, value: dashaText },
  ];

  // ── Panchangam grid (birth) ──
  const bp = data.birthPanchangam;
  const panchangam: KeyValue[] = [
    { label: labels.samvatsara, value: bp.samvatsara[lang] },
    { label: labels.masa, value: bp.masa[lang] },
    { label: labels.paksha, value: bp.paksha[lang] },
    { label: labels.tithi, value: bp.tithi[lang] },
    { label: labels.vara, value: bp.vara[lang] },
    { label: labels.birthStar, value: nakName(moonNak) },
    { label: labels.yoga, value: bp.yoga[lang] },
    { label: labels.karana, value: bp.karana[lang] },
  ];

  // ── Chart ──
  const style = opts.chartStyle ?? data.meta.chartStyle;
  const chartInput: ChartInput = {
    lagnaSignIdx: lagnaIdx,
    placements: data.chart.planets.map((p) => ({
      planet: p.planet,
      signIdx: signIndex(p.longitude),
      retrograde: p.retrograde,
    })),
    abbr,
    lagnaLabel: LAGNA_ABBR[lang],
    color: (p) => PLANET_COLORS[p],
    signName: (idx) => SIGN_NAMES[SIGN_KEYS[idx] ?? 'mesha'][lang],
    centerTitle: labels.chartCenter,
    centerSub: formatDate(birthDate, lang, true),
  };
  const chart = {
    svg: style === 'south' ? southIndianChartSvg(chartInput) : northIndianChartSvg(chartInput),
    caption: `${labels.birthChart} · ${style === 'south' ? labels.southStyle : labels.northStyle}`,
  };

  // ── Positions table ──
  const dignityLabel = (d: Dignity): string =>
    d === 'exalted' ? labels.exalted : d === 'own' ? labels.own : d === 'debilitated' ? labels.debilitated : '';

  const positions: PositionRow[] = [
    {
      chip: LAGNA_ABBR[lang],
      color: '#17133F',
      name: labels.lagnaShort,
      sign: signLabel(SIGN_KEYS[lagnaIdx] ?? 'mesha', lang),
      degree: formatDms(degreeInSign(data.chart.lagnaLongitude)),
      nakshatra: `${nakName(nakshatraIndex(data.chart.lagnaLongitude))} · ${padaOf(data.chart.lagnaLongitude)}`,
      house: '1',
      status: '',
    },
    ...PLANET_KEYS.map((key): PositionRow => {
      const p = planetByKey.get(key);
      if (!p) throw new Error(`Missing planet ${key}`);
      const idx = signIndex(p.longitude);
      const status = [p.retrograde ? labels.retro : '', dignityLabel(key === 'rahu' || key === 'ketu' ? NEUTRAL_DIGNITY : dignityOf(key, idx))]
        .filter(Boolean)
        .join(', ');
      return {
        chip: abbr(key),
        color: PLANET_COLORS[key],
        name: planetName(key, lang),
        sign: signLabel(SIGN_KEYS[idx] ?? 'mesha', lang),
        degree: formatDms(degreeInSign(p.longitude)),
        nakshatra: `${nakName(nakshatraIndex(p.longitude))} · ${padaOf(p.longitude)}`,
        house: String(houseFrom(idx, lagnaIdx)),
        status,
      };
    }),
  ];

  // ── Transits ──
  const timeline: TimelineRow[] = (data.facts?.periods ?? []).map((p) => ({
    period: `${formatDate(parseIsoDate(p.from), lang)} – ${formatDate(parseIsoDate(p.to), lang)}`,
    saturn: `${signLabel(p.saturn.sign, lang)} (${p.saturn.house})`,
    jupiter: `${signLabel(p.jupiter.sign, lang)} (${p.jupiter.house})`,
    effect: p.effect[lang],
  }));
  // Under 21 the love section is left out everywhere, including the deep dive.
  const dd = data.personal?.deepDive && (data.personal.deepDive.category !== 'love' || isAdult(data.person.birth.date, opts.asOf ?? todayIso())) ? data.personal.deepDive : undefined;
  const deep: DeepDiveView | null = dd
    ? {
        category: labels[dd.category],
        question: dd.question[lang],
        answer: dd.answer[lang],
        act: dd.act[lang],
        pause: dd.pause[lang],
        showWhen: (opts.compact?.[pg.last] ?? 0) < 1,
        steps: dd.steps.map((x) => x[lang]),
      }
    : null;
  const nodesDasha = { nodes: data.facts?.nodes[lang] ?? '', dasha: data.facts?.dasha[lang] ?? '' };

  // ── Outlook cards ──
  // Each card keeps up to 4 timing lines and 5 action bullets (3 and 4 in Telugu and Tamil, which run longer at the same size).
  // The generator raises `compact` one step at a time while a page would clip; each step removes a line or two,
  // never below 1 timing line and 3 action bullets.
  const tight = lang === 'te' || lang === 'ta';
  const outlook = (key: OutlookCategory): OutlookCard => {
    const page = key === 'career' || key === 'finances' ? pg.work : key === 'love' ? pg.love ?? pg.life : pg.life;
    const level = opts.compact?.[page] ?? 0;
    const p = data.predictions[key];
    const base = { timing: tight ? 3 : 4, guidance: tight ? 4 : 5 };
    const steps: readonly (readonly [number, number])[] = [[0, 1], [1, 1], [1, 2], [2, 2], [2, 2], [2, 2]]; // cumulative removals [timing, guidance]
    const removed = steps[Math.min(level, steps.length) - 1] ?? [0, 0];
    const lines = (list: readonly LocalizedText[] | undefined, n: number): string[] => (list ?? []).slice(0, n).map((x) => x[lang]);
    return {
      key,
      title: labels[key],
      accent: CATEGORY_ACCENT[key],
      timing: lines(p.insight?.timing, Math.max(1, base.timing - removed[0])),
      guidance: lines(p.insight?.guidance, Math.max(3, base.guidance - removed[1])),
      relief: level >= 5 ? '' : p.relief?.[lang] ?? '',
      summary: p.summary[lang],
      bestMonthsLabel: labels.bestMonths,
      months: p.monthly.flatMap((r, i) => (r >= 4 ? [monthName(i + 1, lang)] : [])),
      cautionLabel: labels.caution,
      caution: p.caution[lang],
      forYou: data.personal && (data.personal.focus === key || data.personal.second === key || (data.personal.second === 'all' && data.personal.focus !== key)) ? labels.forYou : '',
    };
  };
  /** Page 6 (adults): the strongest months of every area, from the same ratings that drive the cards. */
  const atGlance = showLove
    ? {
        title: labels.glanceTitle,
        note: labels.glanceNote,
        rows: (['career', 'finances', 'health', 'relationships', 'love'] as const).map((key) => ({
          title: labels[key],
          accent: CATEGORY_ACCENT[key],
          months: data.predictions[key].monthly.flatMap((r, i) => (r >= 4 ? [monthName(i + 1, lang)] : [])),
          none: labels.glanceNone,
        })),
      }
    : null;

  // ── Remedies / lucky / dates ──
  // Closing page, tight: level 1 drops the deep dive's two timing boxes, level 2 keeps the two most important remedies. Dates and the disclaimer are never cut.
  const remedies: RemedyItem[] = data.remedies.slice(0, (opts.compact?.[pg.last] ?? 0) >= 2 ? 2 : undefined).map((r) => ({
    chip: abbr(r.planet),
    color: PLANET_COLORS[r.planet],
    planet: planetName(r.planet, lang),
    day: weekdayName(r.weekday, lang),
    text: r.text[lang],
  }));

  const lucky = {
    weekdays: data.lucky.weekdays.map((w) => weekdayName(w, lang)),
    numbers: data.lucky.numbers.map(String),
    colors: data.lucky.colors.map((c) => ({ name: c.name[lang], hex: c.hex })),
    gemstone: data.lucky.gemstone[lang],
    direction: data.lucky.direction[lang],
  };

  const purposes = [
    ['work', labels.muhurthamWork],
    ['invest', labels.muhurthamInvest],
    ['travel', labels.muhurthamTravel],
    ['decide', labels.muhurthamDecide],
  ] as const;
  const specialLabel = { sarvarthaSiddhi: labels.specialSarvartha, guruPushya: labels.specialGuruPushya, raviPushya: labels.specialRaviPushya } as const;
  const muhurtham = purposes.map(([purpose, title]) => ({
    title,
    rows: data.muhurtham
      .filter((m) => m.purpose === purpose)
      .slice(0, 3) // always 3 per purpose (12 dates): the website promises 12, so a tight page trims other text, never dates
      .map((m) => {
        const d = parseIsoDate(m.date);
        return {
          date: formatDate(d, lang),
          weekday: formatWeekdayShort(d, lang),
          detail: `${m.tithi[lang]}, ${m.nakshatra[lang]}, ${m.yoga[lang]}`,
          special: m.special ? specialLabel[m.special] : '',
        };
      }),
  }));

  // ── Rashi phala (Aadayam / Vyayam / Raja Pujyam / Avamanam) ──
  const rp = data.year.rashiPhala;
  const bar = (label: string, value: number, tone: 'good' | 'cost' | 'honour' | 'warn') => ({
    label,
    value,
    pct: Math.round((Math.min(value, RASHI_BAR_MAX) / RASHI_BAR_MAX) * 100),
    tone,
  });
  const glance = {
    heading: labels.yearAtGlance,
    rashiLine: fill(labels.rashiLine, { rashi: signLabel(SIGN_KEYS[moonIdx] ?? 'mesha', lang) }),
    // Empty when no printed-Panchangam value is configured for this Moon sign; the template then drops the card.
    bars: rp
      ? [
          bar(labels.aadayam, rp.aadayam, 'good'),
          bar(labels.vyayam, rp.vyayam, 'cost'),
          bar(labels.rajapujyam, rp.rajapujyam, 'honour'),
          bar(labels.avamanam, rp.avamanam, 'warn'),
        ]
      : [],
  };

  // ── 12-month strip and notes ──
  const stripCategories: OutlookCategory[] = ['career', 'finances', 'health', 'relationships', ...(showLove ? (['love'] as const) : [])];
  const keyMonth = data.personal?.keyMonth ?? null;
  const strip = {
    months: Array.from({ length: 12 }, (_, i) => ({ name: monthName(i + 1, lang), key: keyMonth === i + 1 })),
    keyNote: keyMonth ? labels.keyMonthNote : '',
    rows: stripCategories.map((key) => ({
      title: labels[key],
      accent: CATEGORY_ACCENT[key],
      cells: data.predictions[key].monthly.map((n, i) => ({ n, color: heat(n), key: keyMonth === i + 1 })),
    })),
    legend: ([1, 2, 3, 4, 5] as const).map((n) => ({ n, color: heat(n) })),
  };
  // Each month is 4 sentences. On a tight page (Telugu and Tamil run longest) the second area sentence goes first, then the
  // detail after the colon of the first sentence; a month always keeps at least 3 sentences.
  const noteLevel = opts.compact?.[pg.months] ?? 0;
  const monthNotes = data.monthThemes.map((theme, i) => {
    let sentences = theme[lang].split(NOTE_BREAK);
    if (noteLevel >= 1 && sentences.length > 3) sentences = sentences.filter((_, k) => k !== 1);
    if (noteLevel >= 2 && sentences[0]) sentences = [sentences[0].replace(/:\s.*$/, '.'), ...sentences.slice(1)];
    return { month: monthLongName(i + 1, lang), parts: noteParts(sentences.join(' ')), key: keyMonth === i + 1 };
  });

  return {
    lang,
    title: `${BRAND} – ${labels.reportTitle} – ${name}`,
    fontHead: opts.fonts.head,
    fontStack: opts.fonts.stack,
    lineHeight: opts.fonts.lineHeight,
    proseScale: opts.fonts.proseScale,
    totalPages: pg.total,
    pg,
    labels,
    om: OM,
    blessing: BLESSING,
    glance,
    strip,
    monthNotes,
    love: showLove ? outlook('love') : null,
    atGlance,
    cover,
    profile,
    chart,
    panchangam,
    positions,
    timeline,
    nodesDasha,
    deep,
    outlookWork: [outlook('career'), outlook('finances')],
    outlookLife: [outlook('health'), outlook('relationships')],
    remedies,
    lucky,
    muhurtham,
    muhurthamNote: labels.muhurthamNote,
    closing: labels.closingBlessing,
    brand: BRAND,
    footer: { name, sample: data.meta.isSample ? labels.sampleNote : '' },
  };
}
