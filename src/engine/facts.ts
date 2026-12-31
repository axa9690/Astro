/**
 * Turns the chart into plain statements: which planet is where, what it does to each area of life, and when.
 * Cause, effect, timing. No I/O; the sentences come from content-facts.ts (en/te/hi/ta).
 * Everything printed here is computed from the person's own chart; nothing is a fixed example.
 */
import { houseFrom, signIndexOf } from '../astro';
import { formatDate, labelsFor, monthLongName, monthName, PLANET_NAMES, SIGN_NAMES } from '../i18n';
import {
  LANGS,
  NOTE_BREAK,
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
  type SignKey,
  type TransitSegment,
  type YearFacts,
} from '../types/report';
import { AREA, JUPITER_CLASS, SATURN_CLASS, tierOf, type Class3, type Row } from './content';
import * as C from './content-facts';
import * as PM from './content-plain-months';
import * as PL from './content-plain';
import type { MonthEvents } from './calendar';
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
const classOf = (planet: 'saturn' | 'jupiter', houseFromMoon: number): Class3 =>
  (planet === 'saturn' ? SATURN_CLASS : JUPITER_CLASS)[houseFromMoon] ?? 'mixed';
const monthIso = (year: number, m0: number): string => `${year}-${String(m0 + 1).padStart(2, '0')}`;

/**
 * Rows that put a list of months next to a plural month word ("in {months} months", "Strongest months: {list}") must read in the
 * singular when the list is one month ("டிச"). Call with the filled text and the number of months the list names; no-op otherwise.
 */
const SINGLE_MONTH: Record<Lang, readonly (readonly [RegExp, string])[]> = {
  en: [[/\bmonths are\b/g, 'month is'], [/\bStrongest months:/g, 'Strongest month:']],
  te: [[/నెలల్లో/g, 'నెలలో'], [/నెలలను/g, 'నెలను'], [/నెలలు/g, 'నెల']],
  hi: [[/उन (\S+) महीनों में/g, 'उस $1 महीने में'], [/महीनों में/g, 'महीने में'], [/अनुकूल महीने:/g, 'अनुकूल महीना:'], [/स्थिर महीने (\S+) हैं/g, 'स्थिर महीना $1 है']],
  ta: [[/மாதங்களில்/g, 'மாதத்தில்'], [/மாதங்களைப்/g, 'மாதத்தைப்'], [/மாதங்கள்/g, 'மாதம்']],
};
export function singleMonth(text: string, lang: Lang, monthCount: number): string {
  return monthCount === 1 ? SINGLE_MONTH[lang].reduce((s, [re, to]) => s.replace(re, to), text) : text;
}

/**
 * When every month of the year is a good window the list is the phrase ALL_YEAR ("any month of the year"), which already means
 * "months", so the plural month word and the case endings that follow a list ("... months", "{list}ను") are rewritten:
 * Telugu "ఏ నెలనైనా", Tamil "ஆண்டின் எந்த மாதத்தையும்", Hindi "वर्ष के किसी भी महीने में". English reads fine as it is.
 */
const ALL_YEAR_FIX: Record<Lang, readonly (readonly [RegExp, string])[]> = {
  en: [],
  te: [
    [/సంవత్సరంలోని ఏ నెలైనా నెలల్లో/g, 'సంవత్సరంలోని ఏ నెలలోనైనా'],
    [/సంవత్సరంలోని ఏ నెలైనా నెలలను/g, 'సంవత్సరంలోని ఏ నెలనైనా'],
    [/సంవత్సరంలోని ఏ నెలైనాను/g, 'సంవత్సరంలోని ఏ నెలనైనా'],
  ],
  hi: [
    [/(?:उन )?वर्ष का कोई भी महीना महीनों में/g, 'वर्ष के किसी भी महीने में'],
    [/वर्ष का कोई भी महीना में/g, 'वर्ष के किसी भी महीने में'],
    [/वर्ष का कोई भी महीना को/g, 'वर्ष के किसी भी महीने को'],
  ],
  ta: [
    [/ஆண்டின் எந்த மாதமும் மாதங்களில்/g, 'ஆண்டின் எந்த மாதத்திலும்'],
    [/ஆண்டின் எந்த மாதமும் மாதங்களைப்/g, 'ஆண்டின் எந்த மாதத்தையும்'],
    [/ஆண்டின் எந்த மாதமும்-ஐ/g, 'ஆண்டின் எந்த மாதத்தையும்'],
  ],
};
export function allYearFix(text: string, lang: Lang): string {
  return ALL_YEAR_FIX[lang].reduce((s, [re, to]) => s.replace(re, to), text);
}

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
  if (hurdle.last >= 12) return all((l) => row(PL.EASE_LATER, l));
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

  // Told as a plain outcome: the date a heavier stretch lifts or a fresh phase begins. No planet, sign or house is named.
  if (best && best.g > 0 && (best.k.key === 'satMoon' || best.k.key === 'jupMoon')) {
    const segs = best.k.planet === 'saturn' ? inp.saturn : inp.jupiter;
    const seg = segs.find((s) => s.from > from && s.from <= to);
    if (seg) return all((l) => row(PL.EASE_SHIFT, l, { when: monthLongName(afterMonth + 1, l), date: dateText(seg.from, l) }));
  }
  if (best && best.g > 0 && best.k.key === 'antar') {
    const ad = inp.dasha.antardashas.find((a) => a.from > from && a.from <= to);
    if (ad) return all((l) => row(PL.EASE_PHASE, l, { when: monthLongName(afterMonth + 1, l), date: dateText(ad.from, l) }));
  }
  return all((l) => row(PL.EASE_PLAIN, l, { when: monthLongName(afterMonth + 1, l) }));
}

/** When the hardest stretch of the year eases, and why (the ingress or sub-period that lifts the score). */
export const areaRelief = (cat: OutlookCategory, inp: FactsInput): LocalizedText => reliefText(cat, inp.predictions[cat].monthly, inp);

// ── month by month (page 6) ────────────────────────────────────────
/** Sentences of one note are joined with this character; the view model can drop the optional ones when a page is tight. */
/** Per-language size limits (characters) for one month note; used by the optional personalizer. */
export const NOTE_CAP: Record<Lang, number> = { en: 760, te: 820, hi: 780, ta: 700 };
/**
 * Each month is 4 plain sentences about real-life outcomes (no planet, house, sign, star, moon, festival or dasha):
 *   1. the area that goes best this month (what flows well),  2. the next best area,
 *   3. where to focus: care for the quietest area, or a way to build it,  4. one encouraging tip.
 * A sentence (frame + area) is never printed in two months; the view model may drop sentence 2 on a tight page.
 */
export function monthNotes(inp: FactsInput): LocalizedText[] {
  /** How often each phrase of each (kind of sentence, area) pool has been printed this year; a phrase is used a second time only when nothing else is left. */
  const useCount = new Map<string, number[]>();
  const frameCursor: Record<string, number> = {};
  const na = (c: OutlookCategory): PM.NoteArea => c as PM.NoteArea;
  const counts = (kind: PM.NoteKind, c: OutlookCategory): number[] => {
    const key = `${kind}:${c}`;
    let n = useCount.get(key);
    if (!n) useCount.set(key, (n = PM.phrasePool(kind, na(c)).map(() => 0)));
    return n;
  };
  const remaining = (kind: PM.NoteKind, c: OutlookCategory): number => counts(kind, c).filter((n) => n === 0).length;
  /** Next frame (cycling, so neighbouring sentences read differently) and the first phrase of this pool not yet printed (else the least used). */
  const pick = (kind: PM.NoteKind, frames: readonly Row[], cat: OutlookCategory): { frame: Row; detail: Row } => {
    const n = counts(kind, cat);
    const idx = n.indexOf(Math.min(...n));
    n[idx] = n[idx]! + 1;
    const f = frameCursor[kind] ?? 0;
    frameCursor[kind] = f + 1;
    return { frame: frames[f % frames.length]!, detail: PM.phrasePool(kind, na(cat))[idx]! };
  };
  const areaWord = (c: OutlookCategory, l: Lang): string => row(PM.AREA_SHORT[c as PM.NoteArea], l);
  type Ranked = { c: OutlookCategory; r: number; k: number };
  const topKind = (x: Ranked): PM.NoteKind => (x.r >= 4 ? 'boost' : 'hold');
  const lowKind = (x: Ranked): PM.NoteKind => (x.r <= 2 ? 'care' : 'build');

  return Array.from({ length: 12 }, (_, m0) => {
    const ranked: Ranked[] = NOTE_CATEGORIES.map((c, i) => ({ c, r: inp.predictions[c].monthly[m0]!, k: (i + m0) % NOTE_CATEGORIES.length })).sort((a, b) => b.r - a.r || a.k - b.k);
    // Sentences 1 and 2: the two best areas. If an area has no unused phrase left (it led for most of the year), the next area steps in.
    const fresh = ranked.filter((x) => remaining(topKind(x), x.c) > 0);
    const tops = [...fresh, ...ranked.filter((x) => !fresh.includes(x))].slice(0, 2);
    // Sentence 3: the quietest of the others (ties: the one with the most unused phrases), with the same fallback.
    const others = ranked.filter((x) => !tops.includes(x)).sort((a, b) => a.r - b.r || remaining(lowKind(b), b.c) - remaining(lowKind(a), a.c) || a.k - b.k);
    const low = others.find((x) => remaining(lowKind(x), x.c) > 0) ?? others[0]!;

    const flow = (x: Ranked): ((l: Lang) => string) => {
      const kind = topKind(x);
      const { frame, detail } = pick(kind, kind === 'boost' ? PM.FRAME_GOOD : PM.FRAME_STEADY, x.c);
      return (l) => row(frame, l, { area: areaWord(x.c, l), [kind]: row(detail, l) });
    };
    const one = flow(tops[0]!);
    const two = flow(tops[1]!);
    const kind3 = lowKind(low);
    const three = ((): ((l: Lang) => string) => {
      const { frame, detail } = pick(kind3, kind3 === 'care' ? PM.FRAME_CARE : PM.FRAME_BUILD, low.c);
      return (l) => row(frame, l, { area: areaWord(low.c, l), [kind3]: row(detail, l) });
    })();
    const tip = (l: Lang): string => `<<i:${row(PM.TIPS[m0]!, l)}>>`;
    return all((l) => [one(l), two(l), three(l), tip(l)].join(NOTE_BREAK));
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
    act: all((l) => (good.length ? row(C.DEEP_ACT, l, { list: actList(l) }) : singleMonth(row(C.DEEP_ACT_NONE, l, { list: actList(l) }), l, steady.length))),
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
