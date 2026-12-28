/**
 * Turns the chart into plain statements: which planet is where, what it does to each area of life, and when.
 * Cause, effect, timing. No I/O; the sentences come from content-facts.ts (en/te/hi/ta).
 * Everything printed here is computed from the person's own chart; nothing is a fixed example.
 */
import { houseFrom, signIndexOf, signKeyAt } from '../astro';
import { formatDate, labelsFor, monthLongName, monthName, NAKSHATRA_NAMES, PLANET_NAMES, SIGN_NAMES } from '../i18n';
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
import * as CM from './content-months';
import type { MonthEvents } from './calendar';
import { masaName } from './names';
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
  /** Mars/Venus/Mercury sign changes, Mercury's backward stretch and the new/full moons, per month. */
  events: MonthEvents[];
}

// ── small helpers ──────────────────────────────────────────────────

const fill = (tpl: string, vars: Record<string, string | number>): string =>
  tpl.replace(/\{(\w+)\}/g, (_, k: string) => (k in vars ? String(vars[k]) : `{${k}}`));
const row = (r: Row, lang: Lang, vars: Record<string, string | number> = {}): string => fill(r[LANGS.indexOf(lang)] as string, vars);
const all = (f: (lang: Lang) => string): LocalizedText => ({ en: f('en'), te: f('te'), hi: f('hi'), ta: f('ta') });
const day = (iso: string): Date => new Date(`${iso}T00:00:00Z`);
const dateText = (iso: string, lang: Lang): string => formatDate(day(iso), lang);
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

// ── per-area relief line (pages 4–5) ───────────────────────────────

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

/** When the hardest stretch of the year eases, and why (the ingress or sub-period that lifts the score). */
export const areaRelief = (cat: OutlookCategory, inp: FactsInput): LocalizedText => reliefText(cat, inp.predictions[cat].monthly, inp);

// ── month by month (page 6) ────────────────────────────────────────

/**
 * Marks a phrase in a month note as a highlight: `<<k:text>>`, where k is
 * g (good news), c (take care) or i (a date or event). The view model turns the
 * markers into styled spans (`noteParts` in view-model.ts).
 */
const hl = (kind: 'g' | 'c' | 'i', text: string): string => `<<${kind}:${text}>>`;

const REASON_AREA_KEYS: readonly ReasonKey[] = ['jupMoon', 'satMoon', 'jupHouse', 'satHouse', 'rahu', 'ketu', 'mars', 'antar', 'antarRules', 'mahaRules'];

/** One clause naming the planet behind an area's score this month, or '' when nothing stands out. */
function reasonClause(cat: OutlookCategory, m0: number, positive: boolean, inp: FactsInput, lang: Lang): string {
  const reasons = scoreAt(cat, monthSample(inp.year, m0), inp.natal, inp.dashaAt).reasons.filter((r) => REASON_AREA_KEYS.includes(r.key) && (positive ? r.delta > 0 : r.delta < 0));
  const top = [...reasons].sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))[0];
  if (!top) return '';
  const tpl = (positive ? C.REASON_UP : C.REASON_DOWN)[top.key];
  if (!tpl) return '';
  return row(tpl, lang, {
    planet: top.planet ? PLANET_NAMES[top.planet][lang] : '',
    sign: top.sign !== undefined ? sign(signKeyAt(top.sign), lang) : '',
    mh: top.house !== undefined ? moonHouse(top.house, lang) : '',
    h: top.house !== undefined ? row(C.LAGNA_HOUSE, lang, { n: top.house }) : '',
    hl: top.house !== undefined ? row(C.LAGNA_HOUSE_LOC, lang, { n: top.house }) : '',
    area: row(AREA[cat], lang),
  });
}

interface NotePiece {
  /** Lower number = kept longer when the note is too long. */
  pri: number;
  render: (lang: Lang) => string;
}

/** Per-language size limits (characters), so every note fits its box on page 6. */
export const NOTE_CAP: Record<Lang, number> = { en: 560, te: 540, hi: 560, ta: 430 };

export function monthNotes(inp: FactsInput): LocalizedText[] {
  const overall = (m0: number): Rating => {
    const avg = NOTE_CATEGORIES.reduce((s, c) => s + inp.predictions[c].monthly[m0]!, 0) / NOTE_CATEGORIES.length;
    return Math.min(5, Math.max(1, Math.round(avg))) as Rating;
  };
  const ratings = Array.from({ length: 12 }, (_, m) => overall(m));
  /** Sentences already used in an earlier month (English text as the key): a sentence is never printed twice. */
  const used = new Set<string>();
  const usedEffects = new Set<string>();
  const natalMoon = inp.natal.moonSign;
  const goodMoonHouse = (h: number): boolean => [1, 3, 6, 7, 10, 11].includes(h);
  const GOOD_FOR: Record<'sun' | 'mars' | 'venus' | 'mercury', readonly number[]> = {
    sun: [3, 6, 10, 11],
    mars: [3, 6, 11],
    venus: [1, 2, 3, 4, 5, 8, 9, 11, 12],
    mercury: [2, 4, 6, 8, 10, 11],
  };

  return Array.from({ length: 12 }, (_, m0) => {
    const mIso = monthIso(inp.year, m0);
    const mid = `${mIso}-15`;
    const prevMid = m0 > 0 ? `${monthIso(inp.year, m0 - 1)}-15` : null;
    const ev = inp.events[m0]!;
    const pieces: NotePiece[] = [];

    // Saturn and Jupiter: only when a planet changes sign this month (or, in January, where they stand at the start of the year).
    for (const planet of ['saturn', 'jupiter'] as const) {
      const segs = planet === 'saturn' ? inp.saturn : inp.jupiter;
      const seg = segmentAt(segs, mid);
      const changed = prevMid !== null && segmentAt(segs, prevMid) !== seg;
      if (!changed && m0 !== 0) continue;
      const h = houseFrom(signIndexOf(seg.sign), natalMoon);
      const cls = classOf(planet, h);
      pieces.push({
        pri: 1,
        render: (l) => {
          const state = row((planet === 'saturn' ? C.SAT_STATE : C.JUP_STATE)[cls], l, { sign: sign(seg.sign, l), mh: moonHouse(h, l), date: dateText(seg.from, l) });
          return changed ? `${hl('i', row(C.FROM_DATE, l, { date: dateText(seg.from, l) }))} ${state}` : state;
        },
      });
    }

    // Festival: the Vedic calendar day of the month.
    const fest = inp.festivals.find((f) => f.date.slice(0, 7) === mIso);
    if (fest) pieces.push({ pri: 2, render: (l) => hl('i', row(C.FESTIVAL_LINE, l, { festival: fest.label[l], date: dateText(fest.date, l) })) });

    // Sun Sankranti and what the Sun does in that house from the Moon.
    const sun = inp.sunIngress.find((s) => s.date.slice(0, 7) === mIso);
    if (sun) {
      const h = houseFrom(signIndexOf(sun.sign), natalMoon);
      const kind = GOOD_FOR.sun.includes(h) ? 'g' : [1, 2, 8, 12].includes(h) ? 'c' : null;
      pieces.push({
        pri: 3,
        render: (l) => {
          const tail = row(CM.SUN_HOUSE[h - 1]!, l);
          return row(CM.SUN_FRAME, l, { sign: sign(sun.sign, l), date: dateText(sun.date, l), mh: moonHouse(h, l), tail: kind ? hl(kind, tail) : tail });
        },
      });
    }

    // Mercury's backward stretch.
    if (ev.retro) {
      const r = ev.retro;
      const startsHere = r.from.slice(0, 7) === mIso;
      const endsHere = r.to.slice(0, 7) === mIso;
      const which = startsHere && endsHere ? 'both' : startsHere ? 'start' : endsHere ? 'end' : 'inside';
      // The year's later backward stretches use other wording, so no two months read alike.
      const nth = inp.events.filter((e) => e.retro && e.retro.from <= r.from).map((e) => e.retro?.from).filter((v, i, a) => a.indexOf(v) === i).length - 1;
      const text = (l: Lang): string => {
        const alt = which === 'start' || which === 'end' ? CM.RETRO_ALT[which][nth - 1] : undefined;
        return row(alt ?? CM.RETRO[which], l, { from: dateText(r.from, l), to: dateText(r.to, l) });
      };
      pieces.push({ pri: 4, render: text });
    }

    // Dasha: a new sub-period starts.
    const antar = inp.dasha.antardashas.find((a) => a.from.slice(0, 7) === mIso && a.from !== `${inp.year}-01-01`);
    if (antar) pieces.push({ pri: 5, render: (l) => hl('i', row(C.ANTAR_START, l, { planet: PLANET_NAMES[antar.planet][l], date: dateText(antar.from, l) })) });

    // Mars, Venus and Mercury change sign.
    ev.movers.forEach((mv, i) => {
      const h = houseFrom(signIndexOf(mv.sign), natalMoon);
      const tone = GOOD_FOR[mv.planet].includes(h) ? 'good' : 'test';
      pieces.push({
        pri: i === 0 ? 6 : 9,
        render: (l) => {
          // The effect is told once: a second entry into the same house by the same planet keeps only the facts.
          const effectText = row(CM.MOVER_EFFECT[mv.planet][tone], l, { theme: row(CM.HOUSE_THEME[h - 1]!, l) });
          const effect = usedEffects.has(`${mv.planet}:${tone}:${h}`) ? '' : hl(tone === 'good' ? 'g' : 'c', effectText);
          return row(CM.MOVER_FRAME, l, { date: dateText(mv.date, l), planet: PLANET_NAMES[mv.planet][l], sign: sign(mv.sign, l), mh: moonHouse(h, l), effect }).trim();
        },
      });
    });

    // New and full moon.
    if (ev.newMoon) {
      const nm = ev.newMoon;
      const h = houseFrom(nm.signIdx, natalMoon);
      pieces.push({
        pri: 7,
        render: (l) => row(CM.NEW_MOON[goodMoonHouse(h) ? 'good' : 'test'], l, { date: dateText(nm.date, l), sign: sign(signKeyAt(nm.signIdx), l), mh: moonHouse(h, l), masa: masaName(nm.masa)[l], theme: row(CM.HOUSE_THEME[h - 1]!, l) }),
      });
    }
    if (ev.fullMoon) {
      const fm = ev.fullMoon;
      const h = houseFrom(fm.signIdx, natalMoon);
      pieces.push({
        pri: 8,
        render: (l) => row(CM.FULL_MOON[goodMoonHouse(h) ? 'good' : 'test'], l, { date: dateText(fm.date, l), sign: sign(signKeyAt(fm.signIdx), l), mh: moonHouse(h, l), star: NAKSHATRA_NAMES[fm.star]![l], theme: row(CM.HOUSE_THEME[h - 1]!, l) }),
      });
    }

    // The area that is strongest or most delicate this month, with its planetary cause (skipped if already said in an earlier month).
    const scored = NOTE_CATEGORIES.map((c, i) => ({ c, r: inp.predictions[c].monthly[m0]!, k: (i + m0) % NOTE_CATEGORIES.length }));
    const best = [...scored].sort((a, b) => b.r - a.r || a.k - b.k)[0]!;
    const gentle = [...scored].sort((a, b) => a.r - b.r || a.k - b.k)[0]!;
    if (gentle.r <= 2) {
      const clause = (l: Lang): string => reasonClause(gentle.c, m0, false, inp, l);
      if (clause('en')) pieces.push({ pri: 10, render: (l) => hl('c', row(CM.AREA_GENTLE, l, { area: labelsFor(l)[gentle.c], reason: clause(l) })) });
    } else if (best.r >= 4) {
      const clause = (l: Lang): string => reasonClause(best.c, m0, true, inp, l);
      if (clause('en')) pieces.push({ pri: 10, render: (l) => hl('g', row(CM.AREA_STRONG, l, { area: labelsFor(l)[best.c], reason: clause(l) })) });
    }
    const next = ratings.findIndex((r, i) => i > m0 && r >= 3);
    if (ratings[m0]! <= 2 && next >= 0 && (m0 === 0 || ratings[m0 - 1]! > 2)) {
      pieces.push({ pri: 11, render: (l) => hl('g', row(C.EASIER_FROM, l, { month: monthLongName(next + 1, l) })) });
    }

    // Never repeat a sentence from an earlier month; then trim from the lowest priority until the note fits every language.
    const key = (p: NotePiece): string => p.render('en').replace(/^<<i:From [^>]*>> /, '');
    const fresh = pieces.filter((p) => !used.has(key(p))).sort((a, b) => a.pri - b.pri);
    const plain = (s: string): string => s.replace(/<<[gci]:([^>]*)>>/g, '$1');
    const size = (ps: NotePiece[], l: Lang): number => ps.reduce((n, p) => n + plain(p.render(l)).length + 1, 0);
    const kept = [...fresh];
    while (kept.length > 1 && LANGS.some((l) => size(kept, l) > NOTE_CAP[l])) kept.pop();
    kept.forEach((p) => used.add(key(p)));
    for (const mv of ev.movers) usedEffects.add(`${mv.planet}:${GOOD_FOR[mv.planet].includes(houseFrom(signIndexOf(mv.sign), natalMoon)) ? 'good' : 'test'}:${houseFrom(signIndexOf(mv.sign), natalMoon)}`);
    // Reading order: calendar events first, in the order they happen is not needed; keep priority order for a stable layout.
    return all((l) => kept.map((p) => p.render(l)).join(' '));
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
