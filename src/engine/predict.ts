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

/** Rating 1–5 for one category at one date. */
export function ratingAt(cat: OutlookCategory, date: Date, natal: NatalFacts, dashaAt: DashaAt): Rating {
  const houses = CATEGORY_HOUSES[cat];
  const hl = (p: PlanetKey): number => houseFrom(signOf(p, date), natal.lagnaSign);
  const hm = (p: PlanetKey): number => houseFrom(signOf(p, date), natal.moonSign);

  let s = 2.7;
  s += delta(JUPITER_CLASS[hm('jupiter')] ?? 'mixed', 0.7, 0.7);
  s += delta(SATURN_CLASS[hm('saturn')] ?? 'mixed', 0.5, 0.7);

  if (houses.some((h) => touched(hl('jupiter'), 'jupiter').has(h))) s += 0.6;
  if (cat !== 'career' && houses.some((h) => touched(hl('saturn'), 'saturn').has(h))) s -= 0.4;
  if (houses.includes(hl('rahu'))) s -= 0.5;
  if (houses.includes(hl('ketu'))) s -= 0.3;
  if (cat !== 'career' && cat !== 'finances' && houses.some((h) => touched(hl('mars'), 'mars').has(h))) s -= 0.3;

  const { maha, antar } = dashaAt(date);
  s += BENEFICS.includes(antar) ? 0.3 : -0.3;
  const ruledBy = (planet: PlanetKey): boolean =>
    houses.some((h) => signLord((natal.lagnaSign + h - 1) % 12) === planet);
  if (ruledBy(antar)) s += 0.4;
  if (ruledBy(maha)) s += 0.2;

  return Math.min(5, Math.max(1, Math.round(s))) as Rating;
}

/** Twelve ratings for 2027, sampled mid-month (the 15th, noon UTC). */
export function monthlyRatings(cat: OutlookCategory, year: number, natal: NatalFacts, dashaAt: DashaAt): Rating[] {
  return Array.from({ length: 12 }, (_, m) => ratingAt(cat, new Date(Date.UTC(year, m, 15, 12)), natal, dashaAt));
}

export const yearRating = (monthly: readonly number[]): Rating =>
  Math.min(5, Math.max(1, Math.round(monthly.reduce((a, b) => a + b, 0) / monthly.length))) as Rating;
