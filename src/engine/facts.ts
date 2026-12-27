/**
 * Turns the chart into plain statements: which planet is where, what it does to each area of life, and when.
 * Cause, effect, timing. No I/O; the sentences come from content-facts.ts (en/te/hi/ta).
 * Everything printed here is computed from the person's own chart; nothing is a fixed example.
 */
import { houseFrom, signIndexOf, signKeyAt } from '../astro';
import { formatDate, labelsFor, monthLongName, monthName, PLANET_NAMES, SIGN_NAMES } from '../i18n';
import {
  LANGS,
  type AuspiciousDate,
  type DashaInfo,
  type DeepDive,
  type Lang,
  type LocalizedText,
  type NodeTransit,
  type OutlookCategory,
  type PeriodFact,
  type PlanetKey,
  type Prediction,
  type Rating,
  type SignKey,
  type TransitSegment,
  type YearFacts,
} from '../types/report';
import { AREA, JUPITER_CLASS, SATURN_CLASS, tierOf, type Class3, type Row } from './content';
import * as C from './content-facts';
import { scoreAt, monthSample, type DashaAt, type NatalFacts, type Reason, type ReasonKey } from './predict';

const OUTLOOK_CATEGORIES: readonly OutlookCategory[] = ['career', 'finances', 'health', 'relationships', 'love'];
/** The month notes never name love: they are shared by every reader, whatever their age. */
const NOTE_CATEGORIES: readonly OutlookCategory[] = ['career', 'finances', 'health', 'relationships'];

export interface FactsInput {
  year: number;
  natal: NatalFacts;
  saturn: TransitSegment[];
  jupiter: TransitSegment[];
  nodes: NodeTransit;
  dasha: DashaInfo;
  dashaAt: DashaAt;
  predictions: Record<OutlookCategory, Prediction>;
  festivals: AuspiciousDate[];
  /** Sun's monthly sign changes (Sankranti), local date and the sign entered. */
  sunIngress: { date: string; sign: SignKey }[];
}

// ── small helpers ──────────────────────────────────────────────────

const fill = (tpl: string, vars: Record<string, string | number>): string =>
  tpl.replace(/\{(\w+)\}/g, (_, k: string) => (k in vars ? String(vars[k]) : `{${k}}`));
const row = (r: Row, lang: Lang, vars: Record<string, string | number> = {}): string => fill(r[LANGS.indexOf(lang)] as string, vars);
const all = (f: (lang: Lang) => string): LocalizedText => ({ en: f('en'), te: f('te'), hi: f('hi'), ta: f('ta') });
const day = (iso: string): Date => new Date(`${iso}T00:00:00Z`);
const dateText = (iso: string, lang: Lang): string => formatDate(day(iso), lang);
const rangeText = (from: string, to: string, lang: Lang): string => `${dateText(from, lang)}–${dateText(to, lang)}`;
const sign = (key: SignKey, lang: Lang): string => SIGN_NAMES[key][lang];
const moonHouse = (n: number, lang: Lang): string => row(C.MOON_HOUSE, lang, { n });
const classOf = (planet: 'saturn' | 'jupiter', houseFromMoon: number): Class3 =>
  (planet === 'saturn' ? SATURN_CLASS : JUPITER_CLASS)[houseFromMoon] ?? 'mixed';
const monthIso = (year: number, m0: number): string => `${year}-${String(m0 + 1).padStart(2, '0')}`;

/** "Jan–Mar, Jun, Dec" from month numbers 1–12. */
export function monthRanges(months: readonly number[], lang: Lang): string {
  const out: string[] = [];
  let i = 0;
  while (i < months.length) {
    let j = i;
    while (j + 1 < months.length && months[j + 1] === months[j]! + 1) j++;
    out.push(j > i ? `${monthName(months[i]!, lang)}–${monthName(months[j]!, lang)}` : monthName(months[i]!, lang));
    i = j + 1;
  }
  return out.join(', ');
}

const segmentAt = (segs: readonly TransitSegment[], iso: string): TransitSegment =>
  segs.find((s) => s.from <= iso && iso <= s.to) ?? segs[segs.length - 1]!;
const isoOf = (d: Date): string => d.toISOString().slice(0, 10);

// ── Saturn + Jupiter timeline (page 3) ─────────────────────────────

export function buildPeriods(inp: FactsInput): PeriodFact[] {
  const starts = [...new Set([...inp.saturn, ...inp.jupiter].map((s) => s.from))].sort();
  const lastDay = `${inp.year}-12-31`;
  return starts.map((from, i) => {
    const to = i + 1 < starts.length ? isoOf(new Date(day(starts[i + 1]!).getTime() - 86400000)) : lastDay;
    const sat = segmentAt(inp.saturn, from);
    const jup = segmentAt(inp.jupiter, from);
    const sh = houseFrom(signIndexOf(sat.sign), inp.natal.moonSign);
    const jh = houseFrom(signIndexOf(jup.sign), inp.natal.moonSign);
    const combo = C.comboOf(classOf('saturn', sh), classOf('jupiter', jh));
    return {
      from,
      to,
      saturn: { sign: sat.sign, house: sh },
      jupiter: { sign: jup.sign, house: jh },
      effect: all((l) => row(C.COMBO[combo], l, { area: row(C.GENERAL_AREA, l) })),
    };
  });
}

function nodesText(inp: FactsInput): LocalizedText {
  const lagna = inp.natal.lagnaSign;
  const rh = houseFrom(signIndexOf(inp.nodes.rahuSign), lagna);
  const kh = houseFrom(signIndexOf(inp.nodes.ketuSign), lagna);
  return all((l) =>
    row(C.NODES_FACT, l, {
      rahu: sign(inp.nodes.rahuSign, l),
      ketu: sign(inp.nodes.ketuSign, l),
      until: formatDate(day(inp.nodes.until), l, true),
      rh: row(C.LAGNA_HOUSE, l, { n: rh }),
      kh: row(C.LAGNA_HOUSE, l, { n: kh }),
    }),
  );
}

const BENEFIC: readonly PlanetKey[] = ['jupiter', 'venus', 'mercury', 'moon'];

function dashaText(inp: FactsInput): LocalizedText {
  const d = inp.dasha;
  const benefic = d.antardashas.some((a) => BENEFIC.includes(a.planet));
  return all((l) => {
    const list = d.antardashas.map((a) => `${PLANET_NAMES[a.planet][l]} (${formatDate(day(a.from), l, true)}–${formatDate(day(a.to), l, true)})`).join(', ');
    return row(C.DASHA_FACT, l, {
      maha: PLANET_NAMES[d.mahadasha][l],
      antars: row(C.ANTARS_LIST, l, { list }),
      tone: row(C.DASHA_TONE[benefic ? 'benefic' : 'malefic'], l),
    });
  });
}

export function yearFacts(inp: FactsInput): YearFacts {
  return { periods: buildPeriods(inp), nodes: nodesText(inp), dasha: dashaText(inp) };
}

// ── per-area narrative (pages 4–6) ─────────────────────────────────

/** Reasons that depend on the area itself (its houses), grouped into runs of months. */
const AREA_KEYS: readonly ReasonKey[] = ['jupHouse', 'satHouse', 'rahu', 'ketu', 'mars', 'antarRules', 'mahaRules'];

interface Run {
  reason: Reason;
  first: number; // month 1-12
  last: number;
  weight: number;
}

function areaRuns(cat: OutlookCategory, inp: FactsInput): Run[] {
  const perMonth: Reason[][] = Array.from({ length: 12 }, (_, m) => scoreAt(cat, monthSample(inp.year, m), inp.natal, inp.dashaAt).reasons);
  const runs: Run[] = [];
  const open = new Map<string, Run>();
  for (let m = 0; m < 12; m++) {
    const seen = new Set<string>();
    for (const r of perMonth[m]!) {
      if (!AREA_KEYS.includes(r.key)) continue;
      const k = `${r.key}:${r.planet}:${r.house}`;
      seen.add(k);
      const cur = open.get(k);
      if (cur && cur.last === m) {
        cur.last = m + 1;
        cur.weight += Math.abs(r.delta);
      } else {
        const run: Run = { reason: r, first: m + 1, last: m + 1, weight: Math.abs(r.delta) };
        open.set(k, run);
        runs.push(run);
      }
    }
  }
  return runs;
}

function reasonText(r: Reason, cat: OutlookCategory, lang: Lang): string {
  const table = r.delta >= 0 ? C.REASON_UP : C.REASON_DOWN;
  const tpl = table[r.key];
  if (!tpl) return '';
  return row(tpl, lang, {
    planet: r.planet ? PLANET_NAMES[r.planet][lang] : '',
    sign: r.sign !== undefined ? sign(SIGN_KEYS_BY_INDEX(r.sign), lang) : '',
    mh: r.house !== undefined ? moonHouse(r.house, lang) : '',
    h: r.house !== undefined ? row(C.LAGNA_HOUSE, lang, { n: r.house }) : '',
    hl: r.house !== undefined ? row(C.LAGNA_HOUSE_LOC, lang, { n: r.house }) : '',
    area: row(AREA[cat], lang),
  });
}

const SIGN_KEYS_BY_INDEX = (i: number): SignKey => signKeyAt(i);

/** Longest run of months rated 2 or lower; null if there is none. */
function hurdleRun(monthly: readonly number[]): { first: number; last: number } | null {
  let best: { first: number; last: number } | null = null;
  let i = 0;
  while (i < 12) {
    if (monthly[i]! <= 2) {
      let j = i;
      while (j + 1 < 12 && monthly[j + 1]! <= 2) j++;
      if (!best || j - i > best.last - best.first) best = { first: i + 1, last: j + 1 };
      i = j + 1;
    } else i++;
  }
  return best;
}

/** Why it eases: the biggest improvement between the last hard month and the first easier one. */
function reliefText(cat: OutlookCategory, monthly: readonly number[], inp: FactsInput): LocalizedText {
  const hurdle = hurdleRun(monthly);
  if (!hurdle) return all((l) => row(C.RELIEF_NONE, l));
  if (hurdle.last >= 12) return all((l) => row(C.RELIEF_LATER, l));
  const before = scoreAt(cat, monthSample(inp.year, hurdle.last - 1), inp.natal, inp.dashaAt);
  const afterMonth = hurdle.last; // 0-based index of the following month
  const after = scoreAt(cat, monthSample(inp.year, afterMonth), inp.natal, inp.dashaAt);
  const sum = (rs: Reason[], key: ReasonKey, planet?: PlanetKey): number =>
    rs.filter((r) => r.key === key && r.planet === planet).reduce((s, r) => s + r.delta, 0);
  const keys: { key: ReasonKey; planet?: PlanetKey }[] = [
    { key: 'satMoon', planet: 'saturn' },
    { key: 'jupMoon', planet: 'jupiter' },
    { key: 'antar' },
  ];
  // antar's planet changes between months, so compare it by total delta regardless of planet
  const gain = (k: { key: ReasonKey; planet?: PlanetKey }): number =>
    k.key === 'antar'
      ? after.reasons.filter((r) => r.key === 'antar').reduce((s, r) => s + r.delta, 0) -
        before.reasons.filter((r) => r.key === 'antar').reduce((s, r) => s + r.delta, 0)
      : sum(after.reasons, k.key, k.planet) - sum(before.reasons, k.key, k.planet);
  const best = keys.map((k) => ({ k, g: gain(k) })).sort((a, b) => b.g - a.g)[0];
  // The change happens between the two sample days (the 15th of the last hard month and of the easier month).
  const from = `${monthIso(inp.year, hurdle.last - 1)}-15`;
  const to = `${monthIso(inp.year, afterMonth)}-15`;

  if (best && best.g > 0 && (best.k.key === 'satMoon' || best.k.key === 'jupMoon')) {
    const segs = best.k.planet === 'saturn' ? inp.saturn : inp.jupiter;
    const seg = segs.find((s) => s.from > from && s.from <= to);
    if (seg) {
      const h = houseFrom(signIndexOf(seg.sign), inp.natal.moonSign);
      return all((l) =>
        row(C.RELIEF, l, {
          when: monthLongName(afterMonth + 1, l),
          cause: row(C.INGRESS_CAUSE, l, { planet: PLANET_NAMES[best.k.planet!][l], sign: sign(seg.sign, l), date: dateText(seg.from, l), mh: moonHouse(h, l) }),
        }),
      );
    }
  }
  if (best && best.g > 0 && best.k.key === 'antar') {
    const ad = inp.dasha.antardashas.find((a) => a.from > from && a.from <= to);
    if (ad) {
      return all((l) =>
        row(C.RELIEF, l, {
          when: monthLongName(afterMonth + 1, l),
          cause: row(C.ANTAR_CAUSE, l, { planet: PLANET_NAMES[ad.planet][l], date: dateText(ad.from, l) }),
        }),
      );
    }
  }
  return all((l) => row(C.RELIEF_NO_CAUSE, l, { when: monthLongName(afterMonth + 1, l) }));
}

export interface AreaNarrative {
  why: LocalizedText[];
  control: LocalizedText;
  relief: LocalizedText;
}

export function areaNarrative(cat: OutlookCategory, inp: FactsInput): AreaNarrative {
  const monthly = inp.predictions[cat].monthly;
  const periods = buildPeriods(inp);

  // Up to three periods: the first, the best month's and the hardest month's.
  const periodOfMonth = (m1: number): PeriodFact | undefined => {
    const iso = `${monthIso(inp.year, m1 - 1)}-15`;
    return periods.find((p) => p.from <= iso && iso <= p.to);
  };
  const lo = monthly.indexOf(Math.min(...monthly) as Rating) + 1;
  const hi = monthly.indexOf(Math.max(...monthly) as Rating) + 1;
  // One period line only: the stretch that explains the lowest month (or the first stretch if the year is even).
  const chosen = [lo === hi ? periods[0] : periodOfMonth(lo)].filter((p): p is PeriodFact => !!p);

  const periodLines = chosen.map((p) => {
    const combo = C.comboOf(classOf('saturn', p.saturn.house), classOf('jupiter', p.jupiter.house));
    return all((l) => {
      const sat = row(C.PLANET_IN_SIGN, l, { planet: PLANET_NAMES.saturn[l], sign: sign(p.saturn.sign, l) });
      const jup = row(C.PLANET_IN_SIGN, l, { planet: PLANET_NAMES.jupiter[l], sign: sign(p.jupiter.sign, l) });
      return `${rangeText(p.from, p.to, l)}: ${sat} (${moonHouse(p.saturn.house, l)}), ${jup} (${moonHouse(p.jupiter.house, l)}). ${row(C.COMBO[combo], l, { area: row(AREA[cat], l) })}`;
    });
  });

  // One or two causes that belong to this area's own houses or to the dasha.
  const runs = areaRuns(cat, inp)
    .filter((r) => {
      // Keep only causes that agree with how those months are rated, so the text never contradicts the score.
      const slice = monthly.slice(r.first - 1, r.last);
      const avg = slice.reduce((x, y) => x + y, 0) / slice.length;
      return r.reason.delta >= 0 ? avg >= 3 : avg <= 3;
    })
    .sort((a, b) => b.weight - a.weight || a.first - b.first)
    .slice(0, 1);
  const runLines = runs
    .map((r) =>
      all((l) => {
        const t = reasonText(r.reason, cat, l);
        return t ? `${monthRanges(Array.from({ length: r.last - r.first + 1 }, (_, i) => r.first + i), l)}: ${t}.` : '';
      }),
    )
    .filter((t) => t.en);

  // If no cause tied to this area's own houses applies, a second period line (the best stretch) fills the space.
  const extra = runLines.length === 0 && lo !== hi ? [periodOfMonth(hi)].filter((p): p is PeriodFact => !!p && !chosen.includes(p)) : [];
  const extraLines = extra.map((p) => {
    const combo = C.comboOf(classOf('saturn', p.saturn.house), classOf('jupiter', p.jupiter.house));
    return all((l) => {
      const sat = row(C.PLANET_IN_SIGN, l, { planet: PLANET_NAMES.saturn[l], sign: sign(p.saturn.sign, l) });
      const jup = row(C.PLANET_IN_SIGN, l, { planet: PLANET_NAMES.jupiter[l], sign: sign(p.jupiter.sign, l) });
      return `${rangeText(p.from, p.to, l)}: ${sat} (${moonHouse(p.saturn.house, l)}), ${jup} (${moonHouse(p.jupiter.house, l)}). ${row(C.COMBO[combo], l, { area: row(AREA[cat], l) })}`;
    });
  });
  return {
    why: [...periodLines, ...runLines, ...extraLines],
    control: all((l) => row(C.CONTROL[cat], l)),
    relief: reliefText(cat, monthly, inp),
  };
}

// ── month by month (page 6) ────────────────────────────────────────

/**
 * Marks a phrase in a month note as a highlight: `<<k:text>>`, where k is
 * g (good news), c (take care) or i (a date or event). The view model turns the
 * markers into styled spans (`noteParts` in view-model.ts).
 */
const hl = (kind: 'g' | 'c' | 'i', text: string): string => `<<${kind}:${text}>>`;

export function monthNotes(inp: FactsInput): LocalizedText[] {
  const overall = (m0: number): Rating => {
    const avg = NOTE_CATEGORIES.reduce((s, c) => s + inp.predictions[c].monthly[m0]!, 0) / NOTE_CATEGORIES.length;
    return Math.min(5, Math.max(1, Math.round(avg))) as Rating;
  };
  const ratings = Array.from({ length: 12 }, (_, m) => overall(m));

  return Array.from({ length: 12 }, (_, m0) => {
    const mIso = monthIso(inp.year, m0);
    const mid = `${mIso}-15`;
    const prevMid = m0 > 0 ? `${monthIso(inp.year, m0 - 1)}-15` : null;
    const rating = ratings[m0]!;

    const slow = (planet: 'saturn' | 'jupiter', lang: Lang): string => {
      const segs = planet === 'saturn' ? inp.saturn : inp.jupiter;
      const seg = segmentAt(segs, mid);
      const h = houseFrom(signIndexOf(seg.sign), inp.natal.moonSign);
      const cls = classOf(planet, h);
      const sameAsBefore = prevMid !== null && segmentAt(segs, prevMid) === seg;
      const startsThisMonth = prevMid !== null && seg.from > prevMid;
      const vars = { sign: sign(seg.sign, lang), mh: moonHouse(h, lang), date: dateText(seg.from, lang) };
      if (sameAsBefore) {
        return row(C.CONTINUES, lang, {
          planet: PLANET_NAMES[planet][lang],
          sign: sign(seg.sign, lang),
          date: dateText(seg.to, lang),
          tail: row(C.CONTINUES_TAIL[cls], lang),
        });
      }
      const state = row((planet === 'saturn' ? C.SAT_STATE : C.JUP_STATE)[cls], lang, vars);
      return startsThisMonth ? `${hl('i', row(C.FROM_DATE, lang, { date: dateText(seg.from, lang) }))} ${state}` : state;
    };

    const changedThisMonth = (segs: readonly TransitSegment[]): boolean => m0 > 0 && segmentAt(segs, mid) !== segmentAt(segs, prevMid!);
    const antar = inp.dasha.antardashas.find((a) => a.from.slice(0, 7) === mIso && a.from !== `${inp.year}-01-01`);
    const scored = NOTE_CATEGORIES.map((c) => ({ c, r: inp.predictions[c].monthly[m0]! }));
    // Ties rotate with the month, so neighbouring months do not all point at the same area.
    const spin = (i: number): number => (i + m0) % NOTE_CATEGORIES.length;
    const order = scored.map((x, i) => ({ ...x, k: spin(i) }));
    const best = [...order].sort((a, b) => b.r - a.r || a.k - b.k)[0]!;
    const gentle = [...order].sort((a, b) => a.r - b.r || a.k - b.k)[0]!;
    const next = ratings.findIndex((r, i) => i > m0 && r >= 3);
    const sun = inp.sunIngress.find((s) => s.date.slice(0, 7) === mIso);
    const fest = inp.festivals.find((f) => f.date.slice(0, 7) === mIso);

    return all((l) => {
      const sat = slow('saturn', l);
      const jup = slow('jupiter', l);
      const satNew = changedThisMonth(inp.saturn);
      const jupNew = changedThisMonth(inp.jupiter);
      const pick = jupNew && !satNew ? jup : satNew && !jupNew ? sat : m0 % 2 === 0 ? sat : jup;
      const parts: string[] = [pick];
      if (satNew && jupNew) parts.push(pick === sat ? jup : sat);
      if (antar) parts.push(hl('i', row(C.ANTAR_START, l, { planet: PLANET_NAMES[antar.planet][l], date: dateText(antar.from, l) })));
      if (gentle.r <= 2) {
        parts.push(hl('c', row(C.GENTLE_AREA, l, { area: labelsFor(l)[gentle.c] })));
      } else if (best.r >= 4) {
        parts.push(hl('g', row(C.BEST_AREA, l, { area: labelsFor(l)[best.c] })));
      }
      if (sun) {
        const h = houseFrom(signIndexOf(sun.sign), inp.natal.moonSign);
        const tone = [3, 6, 10, 11].includes(h) ? 'good' : [8, 12].includes(h) ? 'test' : 'even';
        parts.push(row(C.SUN_TONE[tone], l, { sign: sign(sun.sign, l), date: dateText(sun.date, l), mh: moonHouse(h, l) }));
      }
      if (rating <= 2 && next >= 0 && (m0 === 0 || ratings[m0 - 1]! > 2)) parts.push(hl('g', row(C.EASIER_FROM, l, { month: monthLongName(next + 1, l) })));
      if (fest) parts.push(hl('i', row(C.FESTIVAL_LINE, l, { festival: fest.label[l], date: dateText(fest.date, l) })));
      return parts.join(' ');
    });
  });
}

// ── the deep dive ──────────────────────────────────────────────────

export function deepDive(cat: OutlookCategory, decision: string | undefined, inp: FactsInput): DeepDive {
  const pred = inp.predictions[cat];
  const monthly = pred.monthly;
  const good = monthly.flatMap((r, i) => (r >= 4 ? [i + 1] : []));
  const top = Math.max(...monthly);
  const steady = monthly.flatMap((r, i) => (r === top ? [i + 1] : []));
  const low = monthly.flatMap((r, i) => (r <= 2 ? [i + 1] : []));
  const label = decision ? C.DECISION_LABEL[cat]?.[decision] : undefined;
  const step = (decision ? C.DECISION_STEP[cat]?.[decision] : undefined) ?? C.DEFAULT_STEP[cat];
  const tier = tierOf(pred.rating);

  const actList = (l: Lang): string => monthRanges(good.length ? good : steady, l);
  return {
    category: cat,
    question: all((l) => (label ? `${labelsFor(l)[cat]}: ${label[LANGS.indexOf(l)]}` : labelsFor(l)[cat])),
    answer: all((l) => row(C.DEEP_VERDICT[tier], l, { area: row(AREA[cat], l) })),
    act: all((l) => row(good.length ? C.DEEP_ACT : C.DEEP_ACT_NONE, l, { list: actList(l) })),
    pause: all((l) => (low.length ? row(C.DEEP_PAUSE, l, { list: monthRanges(low, l) }) : row(C.DEEP_PAUSE_NONE, l))),
    steps: [
      all((l) => row(step, l)),
      all((l) =>
        row(C.DEEP_TIMING_STEP, l, {
          act: actList(l),
          pause: low.length ? monthRanges(low, l) : row(C.PAUSE_FALLBACK, l),
        }),
      ),
      all((l) => row(C.CONTROL[cat], l)),
    ],
  };
}

export { OUTLOOK_CATEGORIES };
