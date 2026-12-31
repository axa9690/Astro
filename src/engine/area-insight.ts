/**
 * Domain reading for each life area (pages 4 and 5), from classical Vedic rules and the person's own chart.
 *
 *   career        house 10 and its lord · Saturn and Sun as significators · Saturn/Jupiter on or aimed at house 10 · Sun through house 10
 *   finances      houses 2 and 11 and their lords · Jupiter as significator · Jupiter/Saturn on or aimed at houses 2 and 11
 *   health        house 1 (the lagna and its lord) and house 6 · Sun as significator · Saturn/Jupiter on or aimed at houses 1 and 6
 *   relationships house 7 and its lord · Venus and Jupiter · Saturn/Jupiter on or aimed at house 7 · Rahu/Ketu on the 1-7 axis
 *   love          house 5 and its lord · Venus · Jupiter/Saturn on or aimed at house 5
 *
 * Houses are counted from the lagna (the Zodiac sign) for the natal reading and for slow-planet transits over a house.
 * Pure functions. The natal `foundation` (house and planet words) is computed for the optional personalizer but never printed;
 * the printed `timing` and `guidance` come from content-plain.ts and name no planet, house, sign, star or dasha.
 */
import { dignityOf, houseFrom, signIndexOf, signKeyAt, signLord } from '../astro';
import { formatDate, PLANET_NAMES, SIGN_NAMES } from '../i18n';
import { LANGS, type AreaInsight, type Lang, type LocalizedText, type OutlookCategory, type PlanetKey, type SignKey, type TransitSegment } from '../types/report';
import { AREA, type Row } from './content';
import * as A from './content-area';
import * as C from './content-facts';
import * as R from './content-results';
import * as P from './content-personal';
import * as PL from './content-plain';
import { allYearFix, monthRanges as monthRangesText, singleMonth, type FactsInput } from './facts';

/** Houses (from the lagna) and natural significators each area is read through. */
const SPEC: Record<OutlookCategory, { houses: readonly number[]; karakas: readonly PlanetKey[] }> = {
  career: { houses: [10], karakas: ['saturn', 'sun'] },
  finances: { houses: [2, 11], karakas: ['jupiter'] },
  health: { houses: [1, 6], karakas: ['sun'] },
  relationships: { houses: [7], karakas: ['venus', 'jupiter'] },
  love: { houses: [5], karakas: ['venus'] },
};

const BENEFIC: readonly PlanetKey[] = ['jupiter', 'venus', 'mercury', 'moon'];
/** Houses a planet looks at, counted from its own house (full aspects). */
const ASPECT_OFFSETS: Partial<Record<PlanetKey, readonly number[]>> = {
  jupiter: [5, 7, 9],
  saturn: [3, 7, 10],
  mars: [4, 7, 8],
  sun: [7],
  moon: [7],
  mercury: [7],
  venus: [7],
};

const SIGN_KEYS_AT = (i: number): SignKey => signKeyAt(i);
const fill = (tpl: string, vars: Record<string, string | number>): string =>
  tpl.replace(/\{(\w+)\}/g, (_, k: string) => (k in vars ? String(vars[k]) : `{${k}}`));
const row = (r: Row, lang: Lang, vars: Record<string, string | number> = {}): string => fill(r[LANGS.indexOf(lang)] as string, vars);
const all = (f: (lang: Lang) => string): LocalizedText => ({ en: f('en'), te: f('te'), hi: f('hi'), ta: f('ta') });
const cap = (s: string): string => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const day = (iso: string): Date => new Date(`${iso}T00:00:00Z`);
const dateText = (iso: string, lang: Lang): string => formatDate(day(iso), lang);
const rangeText = (from: string, to: string, lang: Lang): string => `${dateText(from, lang)}–${dateText(to, lang)}`;

type Tone = 'strong' | 'mid' | 'hard';
const toneOfHouse = (h: number): Tone => ([6, 8, 12].includes(h) ? 'hard' : [2, 3].includes(h) ? 'mid' : 'strong');

export interface InsightContext {
  natalSigns: Record<PlanetKey, number>;
  quiz?: { focus: OutlookCategory | null; second: OutlookCategory | 'all' | null; decision?: string };
}

export function areaInsight(cat: OutlookCategory, inp: FactsInput, ctx: InsightContext): AreaInsight {
  const lagna = inp.natal.lagnaSign;
  const spec = SPEC[cat];
  const planetHouse = (p: PlanetKey): number => houseFrom(ctx.natalSigns[p], lagna);
  const lordOf = (h: number): PlanetKey => signLord((lagna + h - 1) % 12);
  const signAt = (h: number): SignKey => SIGN_KEYS_AT((lagna + h - 1) % 12);

  const houseVars = (h: number, lang: Lang): Record<string, string> => ({
    house: row(C.LAGNA_HOUSE, lang, { n: h }),
    houseLoc: row(C.LAGNA_HOUSE_LOC, lang, { n: h }),
    // Only the houses the engine reads for an area have a topic phrase; the lord's own house may be any house.
    topic: A.HOUSE_TOPIC[h] ? row(A.HOUSE_TOPIC[h], lang) : '',
  });

  // ── foundation ──
  const keyHouseLine = (h: number): LocalizedText =>
    all((l) => {
      const lord = lordOf(h);
      const lh = planetHouse(lord);
      const dig = dignityOf(lord, ctx.natalSigns[lord]);
      const common = {
        ...houseVars(h, l),
        sign: SIGN_NAMES[signAt(h)][l],
        lord: PLANET_NAMES[lord][l],
        lordHouse: row(C.LAGNA_HOUSE_LOC, l, { n: lh }),
        lordSign: SIGN_NAMES[SIGN_KEYS_AT(ctx.natalSigns[lord])][l],
      };
      if (h === 6) return row(A.KEY_HOUSE_SIXTH, l, { ...common, tone: row(A.TONE_SIXTH[[6, 8, 12].includes(lh) ? 'good' : 'plain'], l) });
      const tone = row(A.LORD_TONE[toneOfHouse(lh)], l, { topic: row(A.HOUSE_TOPIC[h]!, l) });
      return row(A.KEY_HOUSE, l, { ...common, tone, dig: dig === 'none' ? '' : row(A.DIGNITY_SENTENCE[dig], l) });
    });

  const occupancyLine = (h: number): LocalizedText | null => {
    const sitting = (Object.keys(ctx.natalSigns) as PlanetKey[]).filter((p) => planetHouse(p) === h);
    const looking = (Object.keys(ctx.natalSigns) as PlanetKey[]).filter((p) => {
      if (sitting.includes(p)) return false;
      const off = ((h - planetHouse(p) + 12) % 12) + 1;
      return (ASPECT_OFFSETS[p] ?? []).includes(off);
    });
    // The house lord alone in its own house was already told in the key-house line.
    const lordAlone = sitting.length === 1 && sitting[0] === lordOf(h);
    if (lordAlone && looking.length === 0) return null;
    return all((l) => {
      const names = (ps: PlanetKey[]): string => ps.map((p) => PLANET_NAMES[p][l]).join(', ');
      if (lordAlone) return row(A.ONLY_ASPECTED, l, { ...houseVars(h, l), list: names(looking) });
      const mix = sitting.every((p) => BENEFIC.includes(p)) ? 'benefic' : sitting.every((p) => !BENEFIC.includes(p)) ? 'malefic' : 'mixed';
      const base = sitting.length
        ? row(A.OCCUPIED, l, { houseLoc: row(C.LAGNA_HOUSE_LOC, l, { n: h }), list: names(sitting), mix: row(A.OCCUPANT_MIX[mix], l) })
        : row(A.EMPTY_HOUSE, l, { houseLoc: row(C.LAGNA_HOUSE_LOC, l, { n: h }), lord: PLANET_NAMES[lordOf(h)][l] });
      return cap(base) + (looking.length ? row(A.ASPECTED, l, { list: names(looking) }) : '');
    });
  };

  const karakaLine = (): LocalizedText =>
    all((l) => {
      const parts = spec.karakas.map((p) => {
        const dig = dignityOf(p, ctx.natalSigns[p]);
        const detail = [row(C.LAGNA_HOUSE, l, { n: planetHouse(p) }), dig === 'none' ? '' : row(A.DIGNITY_WORD[dig], l)].filter(Boolean).join(', ');
        return row(A.KARAKA, l, {
          planet: PLANET_NAMES[p][l],
          role: row(A.ROLE[`${cat}.${p}`]!, l),
          sign: SIGN_NAMES[SIGN_KEYS_AT(ctx.natalSigns[p])][l],
          detail,
        });
      });
      return `${cap(parts.join('; '))}.`;
    });

  const foundationAll: LocalizedText[] =
    spec.houses.length === 2
      ? [keyHouseLine(spec.houses[0]!), keyHouseLine(spec.houses[1]!), karakaLine()]
      : [keyHouseLine(spec.houses[0]!), occupancyLine(spec.houses[0]!), karakaLine()].filter((x): x is LocalizedText => x !== null);

  // ── timing: when slow-moving influences touch this area, told only as outcomes (no planet, house or sign is named) ──
  const addDay = (iso: string): string => new Date(day(iso).getTime() + 86400000).toISOString().slice(0, 10);
  /** Date ranges during which a slow planet sits in or looks at one of this area's houses; touching ranges are merged. */
  const slowRanges = (planet: 'saturn' | 'jupiter', segs: readonly TransitSegment[]): [string, string][] => {
    const out: [string, string][] = [];
    for (const seg of segs) {
      const ph = houseFrom(signIndexOf(seg.sign), lagna);
      const hit = spec.houses.some((h) => h === ph || (ASPECT_OFFSETS[planet] ?? []).includes(((h - ph + 12) % 12) + 1));
      if (!hit) continue;
      const last = out[out.length - 1];
      if (last && addDay(last[1]) >= seg.from) last[1] = seg.to > last[1] ? seg.to : last[1];
      else out.push([seg.from, seg.to]);
    }
    return out.slice(0, 2);
  };
  const windowLine = (ranges: [string, string][], bank: Record<OutlookCategory, Row>): LocalizedText | null =>
    ranges.length ? all((l) => row(PL.DURING, l, { range: ranges.map(([f, t]) => rangeText(f, t, l)).join(', ') }) + row(bank[cat], l)) : null;
  const satLine = windowLine(slowRanges('saturn', inp.saturn), PL.WINDOW_STEADY);
  const jupLine = windowLine(slowRanges('jupiter', inp.jupiter), PL.WINDOW_GROWTH);

  /** Career: the stretch when work is most visible; other areas: a long background theme that runs to a stated date. */
  const extraLine = (): LocalizedText | null => {
    if (cat === 'career') {
      const tenth = (lagna + 9) % 12;
      const ing = inp.sunIngress;
      const idx = ing.findIndex((s) => signIndexOf(s.sign) === tenth);
      const startsBefore = ing.length > 0 && (signIndexOf(ing[0]!.sign) + 11) % 12 === tenth;
      const from = idx >= 0 ? ing[idx]!.date : startsBefore ? `${inp.year}-01-01` : null;
      if (!from) return null;
      const next = idx >= 0 ? ing[idx + 1] : ing[0];
      const to = next ? new Date(day(next.date).getTime() - 86400000).toISOString().slice(0, 10) : `${inp.year}-12-31`;
      return all((l) => row(PL.SPOTLIGHT, l, { from: dateText(from, l), to: dateText(to, l) }));
    }
    const nodeHouse = (sign: SignKey): number => houseFrom(signIndexOf(sign), lagna);
    const hit = [inp.nodes.rahuSign, inp.nodes.ketuSign].some((sg) => spec.houses.includes(nodeHouse(sg)));
    return hit ? all((l) => row(PL.THEME_UNTIL[cat], l, { until: formatDate(day(inp.nodes.until), l, true) })) : null;
  };

  const monthly = inp.predictions[cat].monthly;
  /** The shape of the year: which half is stronger, or even. */
  const yearShape = (): LocalizedText => {
    const half = (from: number): number => monthly.slice(from, from + 6).reduce((a, b) => a + b, 0);
    const diff = half(0) - half(6);
    const kind = diff >= 3 ? 'first' : diff <= -3 ? 'second' : 'even';
    return all((l) => row(PL.YEAR_SHAPE[kind][PL.YEAR_SHAPE_VARIANT[cat]]!, l, { area: row(AREA[cat], l) }));
  };
  const extra = extraLine();
  const windows = [satLine, jupLine, extra].filter((x): x is LocalizedText => x !== null);
  const timingAll: LocalizedText[] = [...(windows.length ? windows : [all((l) => row(PL.NO_STRETCH, l, { area: row(AREA[cat], l) }))]), yearShape()];

  // ── guidance: 3-5 actions, shaped by this person's strongest and quietest months, running life phase and quiz answer ──
  const lord0 = lordOf(spec.houses[0]!);
  // 'tested' = lord in a hard house or debilitated; 'strong' = own or exalted, or in a supportive house; otherwise 'steady'.
  const lordDignity = dignityOf(lord0, ctx.natalSigns[lord0]);
  const lordTone = toneOfHouse(planetHouse(lord0));
  const lordClass: 'strong' | 'steady' | 'tested' =
    lordDignity === 'debilitated' || lordTone === 'hard' ? 'tested' : lordDignity === 'exalted' || lordDignity === 'own' || lordTone === 'strong' ? 'strong' : 'steady';
  const good = monthly.flatMap((r, i) => (r >= 4 ? [i + 1] : []));
  const top = Math.max(...monthly);
  const act = good.length ? good : monthly.flatMap((r, i) => (r === top ? [i + 1] : []));
  const low = monthly.flatMap((r, i) => (r <= 2 ? [i + 1] : []));
  const isFocus = ctx.quiz?.focus === cat;
  const label = isFocus && ctx.quiz?.decision ? C.DECISION_LABEL[cat]?.[ctx.quiz.decision] : undefined;
  const ranges = (months: number[], l: Lang): string => monthRangesText(months, l);
  const actText = (l: Lang): string => (act.length === 12 ? row(P.ALL_YEAR, l) : ranges(act, l));

  const maha = inp.dasha.mahadasha;
  const phase = all((l) => row(R.DASHA_AREA[cat][maha], l));
  const foundation = all((l) => row(PL.FOUNDATION[cat][lordClass], l));
  // A named question is quoted back; "everything on your mind" gets the same advice as a plain sentence (no quoted label).
  const general = ctx.quiz?.decision === 'all';
  const focusStep: LocalizedText | null = label
    ? all((l) => allYearFix(row(general ? A.GUIDE_GENERAL : A.GUIDE_FOCUS, l, { label: row(label, l), act: actText(l), pause: low.length ? ranges(low, l) : row(C.PAUSE_FALLBACK, l) }), l))
    : null;
  const bestAction = all((l) => allYearFix(singleMonth(row(PL.BEST_ACTION[cat], l, { months: actText(l) }), l, act.length), l));
  const quietAction: LocalizedText | null = low.length ? all((l) => singleMonth(row(PL.QUIET_ACTION[cat], l, { pause: ranges(low, l) }), l, low.length)) : null;
  const control = all((l) => row(C.CONTROL[cat], l));
  const guidanceAll: LocalizedText[] = [focusStep, foundation, bestAction, quietAction, phase, control].filter((x): x is LocalizedText => x !== null);

  // The view model keeps the first lines of each block and drops from the end when a page would clip.
  return { foundation: foundationAll, timing: timingAll, guidance: guidanceAll };
}
