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
import { northIndianChartSvg, southIndianChartSvg, type ChartInput } from './chart-svg';
import type { FontSetup } from './fonts';
import {
  fill,
  formatDate,
  formatLongDate,
  formatWeekdayShort,
  BLESSING,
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
  PLANET_KEYS,
  SIGN_KEYS,
  type ChartStyle,
  type Lang,
  type OutlookCategory,
  type PlanetKey,
  type Rating,
  type ReportData,
} from './types/report';

/** Pages in the finished report. The generator fails if the PDF has a different count. */
export const TOTAL_PAGES = 7;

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
  /** Inline SVG (constant markup, no user text): five circles, `rating` of them filled. */
  dotsSvg: string;
  ratingText: string;
  why: string[];
  control: string;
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
  labels: Labels;
  om: string;
  blessing: { gurubhyo: string; slokaLines: readonly string[] };
  glance: {
    heading: string;
    rashiLine: string;
    bars: { label: string; value: number; pct: number; tone: 'good' | 'cost' | 'honour' | 'warn' }[];
    note: string;
  };
  strip: {
    months: { name: string; key: boolean }[];
    keyNote: string;
    rows: { title: string; accent: string; cells: { n: Rating; color: string; key: boolean }[] }[];
    legend: { n: number; color: string }[];
  };
  monthNotes: { month: string; score: string; parts: NotePart[]; rating: Rating; key: boolean }[];
  /** Null when the person is under 21: the whole section is then left out. */
  love: OutlookCard | null;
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
  /** Two columns of dates, so the list is half as tall. */
  auspicious: { date: string; weekday: string; label: string }[][];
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
}

/** Whole-number score, always "N/5". */
const scoreText = (rating: number): string => `${Math.max(1, Math.min(5, Math.round(rating)))}/5`;

/** Five circles in one SVG, so the score text and the dots never mix in the PDF text layer. */
function dotsSvg(rating: number, color: string): string {
  const on = Math.max(0, Math.min(5, Math.round(rating)));
  const circles = [0, 1, 2, 3, 4]
    .map((i) => `<circle cx="${6 + i * 12}" cy="6" r="4.4" fill="${i < on ? color : 'none'}" stroke="${color}" stroke-width="1.2"/>`)
    .join('');
  return `<svg class="dots" viewBox="0 0 60 12" width="17mm" height="3.4mm" aria-hidden="true" focusable="false">${circles}</svg>`;
}

export function buildViewModel(data: ReportData, lang: Lang, opts: BuildOptions): ViewModel {
  const labels = labelsFor(lang);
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
    { label: labels.nakshatra, value: nakName(moonNak) },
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
        steps: dd.steps.map((x) => x[lang]),
      }
    : null;
  const nodesDasha = { nodes: data.facts?.nodes[lang] ?? '', dasha: data.facts?.dasha[lang] ?? '' };

  // ── Outlook cards ──
  const outlook = (key: OutlookCategory): OutlookCard => {
    const p = data.predictions[key];
    return {
      key,
      title: labels[key],
      accent: CATEGORY_ACCENT[key],
      dotsSvg: dotsSvg(p.rating, CATEGORY_ACCENT[key]),
      ratingText: `${labels.outlookRating} ${scoreText(p.rating)}`,
      why: (p.why ?? []).map((w) => w[lang]),
      control: p.control?.[lang] ?? '',
      relief: p.relief?.[lang] ?? '',
      summary: p.summary[lang],
      bestMonthsLabel: labels.bestMonths,
      months: p.monthly.flatMap((r, i) => (r >= 4 ? [monthName(i + 1, lang)] : [])),
      cautionLabel: labels.caution,
      caution: p.caution[lang],
      forYou: data.personal && (data.personal.focus === key || data.personal.second === key) ? labels.forYou : '',
    };
  };

  // ── Remedies / lucky / dates ──
  const remedies: RemedyItem[] = data.remedies.map((r) => ({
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

  const auspicious = data.auspiciousDates.map((a) => {
    const d = parseIsoDate(a.date);
    return { date: formatDate(d, lang), weekday: formatWeekdayShort(d, lang), label: a.label[lang] };
  });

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
    bars: [
      bar(labels.aadayam, rp.aadayam, 'good'),
      bar(labels.vyayam, rp.vyayam, 'cost'),
      bar(labels.rajapujyam, rp.rajapujyam, 'honour'),
      bar(labels.avamanam, rp.avamanam, 'warn'),
    ],
    note: rp.isPlaceholder ? labels.placeholderNote : '',
  };

  // ── 12-month strip and notes ──
  const showLove = isAdult(data.person.birth.date, opts.asOf ?? todayIso());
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
  // A month's overall mood is the average of the categories shown, rounded.
  const noteCategories: OutlookCategory[] = ['career', 'finances', 'health', 'relationships'];
  const monthNotes = data.monthThemes.map((theme, i) => {
    const avg = noteCategories.reduce((s, k) => s + (data.predictions[k].monthly[i] ?? 3), 0) / noteCategories.length;
    const rating = Math.max(1, Math.min(5, Math.round(avg))) as Rating;
    return { month: monthLongName(i + 1, lang), score: scoreText(rating), parts: noteParts(theme[lang]), rating, key: keyMonth === i + 1 };
  });

  return {
    lang,
    title: `${labels.reportTitle} – ${name}`,
    fontHead: opts.fonts.head,
    fontStack: opts.fonts.stack,
    lineHeight: opts.fonts.lineHeight,
    proseScale: opts.fonts.proseScale,
    totalPages: TOTAL_PAGES,
    labels,
    om: OM,
    blessing: BLESSING,
    glance,
    strip,
    monthNotes,
    love: showLove ? outlook('love') : null,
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
    auspicious: [auspicious.slice(0, Math.ceil(auspicious.length / 2)), auspicious.slice(Math.ceil(auspicious.length / 2))],
    footer: { name, sample: data.meta.isSample ? labels.sampleNote : '' },
  };
}
