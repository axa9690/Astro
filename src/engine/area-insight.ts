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
 * Pure functions; every sentence comes from content-area.ts in the four languages.
 */
import { dignityOf, houseFrom, signIndexOf, signKeyAt, signLord } from '../astro';
import { formatDate, PLANET_NAMES, SIGN_NAMES } from '../i18n';
import { LANGS, type AreaInsight, type Lang, type LocalizedText, type OutlookCategory, type PlanetKey, type SignKey, type TransitSegment } from '../types/report';
import { AREA, type Row } from './content';
import * as A from './content-area';
import * as C from './content-facts';
import * as P from './content-personal';
import { monthRanges as monthRangesText, type FactsInput } from './facts';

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

  // ── timing ──
  const slowLine = (planet: 'saturn' | 'jupiter', segs: readonly TransitSegment[]): LocalizedText => {
    const hits: { seg: TransitSegment; house: number; occupies: boolean }[] = [];
    for (const seg of segs) {
      const ph = houseFrom(signIndexOf(seg.sign), lagna);
      const occ = spec.houses.find((h) => h === ph);
      if (occ !== undefined) {
        hits.push({ seg, house: occ, occupies: true });
        continue;
      }
      const looked = spec.houses.find((h) => (ASPECT_OFFSETS[planet] ?? []).includes(((h - ph + 12) % 12) + 1));
      if (looked !== undefined) hits.push({ seg, house: looked, occupies: false });
    }
    const effect = (planet === 'saturn' ? A.SATURN_EFFECT : A.JUPITER_EFFECT)[cat];
    return all((l) => {
      if (!hits.length) return row(A.SLOW_AWAY, l, { planet: PLANET_NAMES[planet][l], topic: row(AREA[cat], l) });
      // Stretches in the same sign touching the same house are told as one sentence with both date ranges.
      const groups: { x: (typeof hits)[number]; ranges: [string, string][] }[] = [];
      for (const x of hits) {
        const g = groups.find((y) => y.x.seg.sign === x.seg.sign && y.x.house === x.house && y.x.occupies === x.occupies);
        if (g) g.ranges.push([x.seg.from, x.seg.to]);
        else groups.push({ x, ranges: [[x.seg.from, x.seg.to]] });
      }
      const lines = groups.slice(0, 2).map((g) =>
        row(g.x.occupies ? A.SLOW_OCCUPIES : A.SLOW_ASPECTS, l, {
          range: g.ranges.map(([f, t]) => rangeText(f, t, l)).join(', '),
          planet: PLANET_NAMES[planet][l],
          sign: SIGN_NAMES[g.x.seg.sign][l],
          ...houseVars(g.x.house, l),
        }),
      );
      return `${lines.join(' ')} ${row(effect, l)}`;
    });
  };

  const touches = (line: LocalizedText, planet: 'saturn' | 'jupiter'): boolean => !line.en.startsWith(PLANET_NAMES[planet].en + ' does not');
  const sat = slowLine('saturn', inp.saturn);
  const jup = slowLine('jupiter', inp.jupiter);

  const dashaLine = (): LocalizedText => {
    const maha = inp.dasha.mahadasha;
    const ruled = (p: PlanetKey): number | undefined => spec.houses.find((h) => lordOf(h) === p);
    const mh = ruled(maha);
    const ad = inp.dasha.antardashas.find((a) => ruled(a.planet) !== undefined && a.planet !== maha);
    return all((l) => {
      const parts: string[] = [];
      if (mh !== undefined) parts.push(row(A.MAHA_RULES, l, { maha: PLANET_NAMES[maha][l], ...houseVars(mh, l) }));
      if (ad && ad.planet !== maha) {
        parts.push(
          row(A.ANTAR_RULES, l, {
            from: dateText(ad.from < `${inp.year}-01-01` ? `${inp.year}-01-01` : ad.from, l),
            to: dateText(ad.to > `${inp.year}-12-31` ? `${inp.year}-12-31` : ad.to, l),
            antar: PLANET_NAMES[ad.planet][l],
            ...houseVars(ruled(ad.planet)!, l),
          }),
        );
      }
      if (!parts.length) {
        parts.push(row(A.DASHA_PLAIN, l, { maha: PLANET_NAMES[maha][l] }));
      }
      return parts.join(' ');
    });
  };

  /** Extra, area-specific timing: the Sun through the tenth house (career) or a node on the area's houses. */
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
      return all((l) => row(A.SUN_TENTH, l, { ...houseVars(10, l), from: dateText(from, l), to: dateText(to, l) }));
    }
    const nodeHouse = (sign: SignKey): number => houseFrom(signIndexOf(sign), lagna);
    for (const [key, sg] of [['rahu', inp.nodes.rahuSign], ['ketu', inp.nodes.ketuSign]] as const) {
      const h = spec.houses.find((x) => x === nodeHouse(sg));
      if (h !== undefined) return all((l) => row(A.NODE_HIT[key], l, { ...houseVars(h, l), until: formatDate(day(inp.nodes.until), l, true) }));
    }
    return null;
  };

  // Lines that touch this area come first; the dasha always follows; an area-specific extra closes the list.
  const slow = [
    { line: sat, hit: touches(sat, 'saturn') },
    { line: jup, hit: touches(jup, 'jupiter') },
  ];
  const touching = slow.filter((s) => s.hit).map((s) => s.line);
  const quiet = slow.filter((s) => !s.hit).map((s) => s.line);
  const extra = extraLine();
  const timingAll: LocalizedText[] = [...touching, dashaLine(), ...(extra ? [extra] : []), ...quiet];

  // ── guidance ──
  const lord0 = lordOf(spec.houses[0]!);
  // 'tested' = lord in a hard house or debilitated; 'strong' = own or exalted, or in a supportive house; otherwise 'steady'.
  const lordDignity = dignityOf(lord0, ctx.natalSigns[lord0]);
  const lordTone = toneOfHouse(planetHouse(lord0));
  const lordClass: 'strong' | 'steady' | 'tested' =
    lordDignity === 'debilitated' || lordTone === 'hard' ? 'tested' : lordDignity === 'exalted' || lordDignity === 'own' || lordTone === 'strong' ? 'strong' : 'steady';
  const monthly = inp.predictions[cat].monthly;
  const good = monthly.flatMap((r, i) => (r >= 4 ? [i + 1] : []));
  const top = Math.max(...monthly);
  const act = good.length ? good : monthly.flatMap((r, i) => (r === top ? [i + 1] : []));
  const low = monthly.flatMap((r, i) => (r <= 2 ? [i + 1] : []));
  const isFocus = ctx.quiz?.focus === cat;
  const label = isFocus && ctx.quiz?.decision ? C.DECISION_LABEL[cat]?.[ctx.quiz.decision] : undefined;
  const ranges = (months: number[], l: Lang): string => monthRangesText(months, l);

  // Every line below depends on this person's own chart: their best and weakest months, the running Mahadasha and the strength of the area's house lord.
  const maha = inp.dasha.mahadasha;
  const areaNoun = (l: Lang): string => row(AREA[cat], l);
  const dashaDo = all((l) => row(P.DASHA_DO[maha], l, { maha: PLANET_NAMES[maha][l], area: areaNoun(l) }));
  const lordAdvice = all((l) => row(P.LORD_ADVICE[cat][lordClass], l, { lord: PLANET_NAMES[lord0][l], ...houseVars(spec.houses[0]!, l), lordHouseLoc: houseVars(planetHouse(lord0), l).houseLoc ?? '' }));
  const focusStep: LocalizedText | null = label
    ? all((l) =>
        row(A.GUIDE_FOCUS, l, {
          label: row(label, l),
          act: act.length === 12 ? row(P.ALL_YEAR, l) : ranges(act, l),
          pause: low.length ? ranges(low, l) : row(C.PAUSE_FALLBACK, l),
        }),
      )
    : null;
  // The summary above already names the strongest and quietest months. The first line is the one a short card keeps:
  // the decision step when this is the person's concern, else the Mahadasha habit.
  const control = all((l) => row(C.CONTROL[cat], l));
  const guidanceAll: LocalizedText[] = focusStep ? [focusStep, dashaDo, lordAdvice, control] : [dashaDo, lordAdvice, control];

  // Most important first: the view model keeps the first two of each block when a page has to hold three cards.
  return { foundation: foundationAll, timing: timingAll.slice(0, 3), guidance: guidanceAll };
}
