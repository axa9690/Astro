/** Rule layer: transit-based monthly ratings per life area. Deterministic, no I/O. */
import { houseFrom, signLord } from '../astro';
import type { OutlookCategory, PlanetKey, Rating } from '../types/report';
import { JUPITER_CLASS, SATURN_CLASS, type Class3 } from './content';
import { siderealLongitude } from './ephemeris';

/** Houses (counted from the lagna) that each life area reads. */
export const CATEGORY_HOUSES: Record<OutlookCategory, readonly number[]> = {
  career: [10, 6],
  finances: [2, 11],
  health: [1, 6],
  relationships: [7, 4],
  love: [5, 7],
};

const BENEFICS: readonly PlanetKey[] = ['jupiter', 'venus', 'mercury', 'moon'];

export interface NatalFacts {
  lagnaSign: number;
  moonSign: number;
}

export interface DashaAt {
  (date: Date): { maha: PlanetKey; antar: PlanetKey };
}

const signOf = (planet: PlanetKey, date: Date): number => Math.floor(siderealLongitude(planet, date) / 30);

/** Houses a planet occupies or aspects (full aspects: Jupiter 5/7/9, Saturn 3/7/10, Mars 4/7/8, others 7). */
function touched(planetHouse: number, planet: PlanetKey): Set<number> {
  const offsets: Record<string, number[]> = {
    jupiter: [1, 5, 7, 9],
    saturn: [1, 3, 7, 10],
    mars: [1, 4, 7, 8],
  };
  const list = offsets[planet] ?? [1, 7];
  return new Set(list.map((o) => ((planetHouse - 1 + o - 1) % 12) + 1));
}

const delta = (c: Class3, up: number, down: number): number => (c === 'support' ? up : c === 'pressure' ? -down : 0);

export type ReasonKey = 'jupMoon' | 'satMoon' | 'jupHouse' | 'satHouse' | 'rahu' | 'ketu' | 'mars' | 'antar' | 'antarRules' | 'mahaRules';

/** One planetary cause behind a rating. Language-neutral; facts.ts turns these into sentences. */
export interface Reason {
  key: ReasonKey;
  /** Points added to (or taken from) the score. */
  delta: number;
  planet?: PlanetKey;
  /** Sign index 0–11 the planet is in (transit reasons). */
  sign?: number;
  /** House the reason refers to: from the Moon (jupMoon, satMoon) or from the lagna (the others). */
  house?: number;
}

export interface Scored {
  score: number;
  rating: Rating;
  reasons: Reason[];
}

/** Score and the reasons behind it for one category at one date. */
export function scoreAt(cat: OutlookCategory, date: Date, natal: NatalFacts, dashaAt: DashaAt): Scored {
  const houses = CATEGORY_HOUSES[cat];
  const hl = (p: PlanetKey): number => houseFrom(signOf(p, date), natal.lagnaSign);
  const hm = (p: PlanetKey): number => houseFrom(signOf(p, date), natal.moonSign);
  const reasons: Reason[] = [];
  const push = (r: Reason): number => {
    if (r.delta !== 0) reasons.push(r);
    return r.delta;
  };
  const firstOf = (hs: Set<number>): number | undefined => houses.find((h) => hs.has(h));

  let s = 2.7;
  s += push({ key: 'jupMoon', delta: delta(JUPITER_CLASS[hm('jupiter')] ?? 'mixed', 0.7, 0.7), planet: 'jupiter', sign: signOf('jupiter', date), house: hm('jupiter') });
  s += push({ key: 'satMoon', delta: delta(SATURN_CLASS[hm('saturn')] ?? 'mixed', 0.5, 0.7), planet: 'saturn', sign: signOf('saturn', date), house: hm('saturn') });

  const jTouch = firstOf(touched(hl('jupiter'), 'jupiter'));
  if (jTouch !== undefined) s += push({ key: 'jupHouse', delta: 0.6, planet: 'jupiter', house: jTouch });
  const sTouch = cat !== 'career' ? firstOf(touched(hl('saturn'), 'saturn')) : undefined;
  if (sTouch !== undefined) s += push({ key: 'satHouse', delta: -0.4, planet: 'saturn', house: sTouch });
  const rahuHit = houses.find((h) => h === hl('rahu'));
  if (rahuHit !== undefined) s += push({ key: 'rahu', delta: -0.5, planet: 'rahu', house: rahuHit });
  const ketuHit = houses.find((h) => h === hl('ketu'));
  if (ketuHit !== undefined) s += push({ key: 'ketu', delta: -0.3, planet: 'ketu', house: ketuHit });
  const mTouch = cat !== 'career' && cat !== 'finances' ? firstOf(touched(hl('mars'), 'mars')) : undefined;
  if (mTouch !== undefined) s += push({ key: 'mars', delta: -0.3, planet: 'mars', house: mTouch });

  const { maha, antar } = dashaAt(date);
  s += push({ key: 'antar', delta: BENEFICS.includes(antar) ? 0.3 : -0.3, planet: antar });
  const ruledBy = (planet: PlanetKey): number | undefined =>
    houses.find((h) => signLord((natal.lagnaSign + h - 1) % 12) === planet);
  const antarRules = ruledBy(antar);
  if (antarRules !== undefined) s += push({ key: 'antarRules', delta: 0.4, planet: antar, house: antarRules });
  const mahaRules = ruledBy(maha);
  if (mahaRules !== undefined) s += push({ key: 'mahaRules', delta: 0.2, planet: maha, house: mahaRules });

  return { score: s, rating: Math.min(5, Math.max(1, Math.round(s))) as Rating, reasons };
}

/** Rating 1–5 for one category at one date. */
export const ratingAt = (cat: OutlookCategory, date: Date, natal: NatalFacts, dashaAt: DashaAt): Rating =>
  scoreAt(cat, date, natal, dashaAt).rating;

/** The date a month is sampled at (the 15th, noon UTC). */
export const monthSample = (year: number, month0: number): Date => new Date(Date.UTC(year, month0, 15, 12));

/** Twelve ratings for 2027, sampled mid-month (the 15th, noon UTC). */
export function monthlyRatings(cat: OutlookCategory, year: number, natal: NatalFacts, dashaAt: DashaAt): Rating[] {
  return Array.from({ length: 12 }, (_, m) => ratingAt(cat, monthSample(year, m), natal, dashaAt));
}

export const yearRating = (monthly: readonly number[]): Rating =>
  Math.min(5, Math.max(1, Math.round(monthly.reduce((a, b) => a + b, 0) / monthly.length))) as Rating;
