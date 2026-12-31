/**
 * Lucky indicators (page 1) from a standard Vedic lookup: the lords of the Zodiac sign (lagna), the Moon sign and the
 * birth star each give one number, one colour and one weekday. The gemstone and direction come from the lagna lord.
 * When two sources are the same planet (or share a weekday), the next candidate is the lord of a trine (5th, 9th) from
 * the lagna, then from the Moon, so the three entries stay distinct and still come from this chart. Pure; no I/O.
 */
import { nakshatraIndex, nakshatraLord, signLord } from '../astro';
import type { LuckyProfile, PlanetKey, Weekday } from '../types/report';
import { DIRECTION, GEMSTONE, LUCKY_COLOR, LUCKY_NUMBER, REMEDY_WEEKDAY } from './lore';
import { lt } from './content';

export interface LuckyInput {
  lagnaSign: number;
  moonSign: number;
  moonLongitude: number;
}

/** The three planets the profile is read from, distinct in number, colour and weekday. */
export function luckyPlanets(inp: LuckyInput): PlanetKey[] {
  const lagnaLord = signLord(inp.lagnaSign);
  const moonLord = signLord(inp.moonSign);
  const starLord = nakshatraLord(nakshatraIndex(inp.moonLongitude));
  const candidates: PlanetKey[] = [
    lagnaLord,
    moonLord,
    starLord,
    signLord(inp.lagnaSign + 4),
    signLord(inp.lagnaSign + 8),
    signLord(inp.moonSign + 4),
    signLord(inp.moonSign + 8),
  ];
  const chosen: PlanetKey[] = [];
  const days = new Set<Weekday>();
  for (const p of candidates) {
    if (chosen.length === 3) break;
    if (chosen.includes(p) || days.has(REMEDY_WEEKDAY[p])) continue;
    chosen.push(p);
    days.add(REMEDY_WEEKDAY[p]);
  }
  // Every chart has at least five distinct lords among these seven candidates; this only guards the type.
  for (const p of ['jupiter', 'venus', 'mercury'] as const) if (chosen.length < 3 && !chosen.includes(p)) chosen.push(p);
  return chosen;
}

export function luckyProfile(inp: LuckyInput): LuckyProfile {
  const planets = luckyPlanets(inp);
  const lagnaLord = signLord(inp.lagnaSign);
  return {
    weekdays: planets.map((p) => REMEDY_WEEKDAY[p]).sort((a, b) => a - b),
    numbers: planets.map((p) => LUCKY_NUMBER[p]).sort((a, b) => a - b),
    colors: planets.map((p) => ({ name: lt(LUCKY_COLOR[p].name), hex: LUCKY_COLOR[p].hex })),
    gemstone: lt(GEMSTONE[lagnaLord]),
    direction: lt(DIRECTION[lagnaLord]),
  };
}
