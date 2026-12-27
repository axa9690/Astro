/**
 * Sky events for each month of the report year, computed from the ephemeris:
 * sign changes of Mars, Venus and Mercury, Mercury's backward (retrograde) stretches, and the new and full moons
 * with the Moon's sign (and, at the full moon, its Nakshatra). Dates are local to the reference time zone.
 * Pure functions apart from the ephemeris calls.
 */
import * as Astronomy from 'astronomy-engine';
import { nakshatraIndex } from '../astro';
import type { SignKey } from '../types/report';
import { signKeyAt } from '../astro';
import { isRetrograde, signIngresses, siderealLongitude, tzOffsetMs } from './ephemeris';
import { masaIndexAt } from './panchang';

const DAY = 86400000;
export type Mover = 'mars' | 'venus' | 'mercury';

export interface MoverEvent {
  planet: Mover;
  date: string;
  sign: SignKey;
}
export interface RetroStretch {
  from: string;
  to: string;
}
export interface MoonEvent {
  date: string;
  /** Sidereal sign index 0-11 of the Moon at the event. */
  signIdx: number;
  /** Nakshatra index 0-26 of the Moon (used at the full moon). */
  star: number;
  /** Lunar month (Chaitra = 0) that begins at this new moon. */
  masa: number;
}
export interface MonthEvents {
  movers: MoverEvent[];
  /** Mercury's retrograde stretch that touches this month, if any (it may start before or end after it). */
  retro: RetroStretch | null;
  newMoon: MoonEvent | null;
  fullMoon: MoonEvent | null;
}

const localIso = (at: Date, timeZone: string): string => new Date(at.getTime() + tzOffsetMs(at, timeZone)).toISOString().slice(0, 10);

function moonEvents(phase: 0 | 180, from: Date, to: Date, timeZone: string): MoonEvent[] {
  const out: MoonEvent[] = [];
  let t = from;
  for (let i = 0; i < 20; i++) {
    const found = Astronomy.SearchMoonPhase(phase, t, 40);
    if (!found || found.date.getTime() > to.getTime()) break;
    const lon = siderealLongitude('moon', found.date);
    out.push({
      date: localIso(found.date, timeZone),
      signIdx: Math.floor(lon / 30),
      star: nakshatraIndex(lon),
      masa: masaIndexAt(new Date(found.date.getTime() + DAY)),
    });
    t = new Date(found.date.getTime() + DAY);
  }
  return out;
}

function retroStretches(from: Date, to: Date, timeZone: string): RetroStretch[] {
  const out: RetroStretch[] = [];
  let start: string | null = null;
  let prev = false;
  for (let t = from.getTime(); t <= to.getTime(); t += DAY) {
    const d = new Date(t);
    const r = isRetrograde('mercury', d);
    if (r && !prev) start = localIso(d, timeZone);
    if (!r && prev && start) out.push({ from: start, to: localIso(d, timeZone) });
    prev = r;
  }
  return out;
}

export function monthEvents(year: number, timeZone = 'Asia/Kolkata'): MonthEvents[] {
  const winFrom = new Date(Date.UTC(year - 1, 10, 1, 12));
  const winTo = new Date(Date.UTC(year + 1, 0, 31, 12));
  const retro = retroStretches(winFrom, winTo, timeZone);
  const newMoons = moonEvents(0, new Date(Date.UTC(year, 0, 1) - 3 * DAY), new Date(Date.UTC(year, 11, 31, 23)), timeZone);
  const fullMoons = moonEvents(180, new Date(Date.UTC(year, 0, 1) - 3 * DAY), new Date(Date.UTC(year, 11, 31, 23)), timeZone);
  const movers: MoverEvent[] = (['mars', 'venus', 'mercury'] as const).flatMap((planet) =>
    signIngresses(planet, new Date(Date.UTC(year, 0, 1)), new Date(Date.UTC(year, 11, 31, 12))).map((i) => ({
      planet,
      date: localIso(i.at, timeZone),
      sign: signKeyAt(i.toSign),
    })),
  );
  return Array.from({ length: 12 }, (_, m0) => {
    const key = `${year}-${String(m0 + 1).padStart(2, '0')}`;
    const first = `${key}-01`;
    const last = new Date(Date.UTC(year, m0 + 1, 0)).toISOString().slice(0, 10);
    return {
      movers: movers.filter((e) => e.date.startsWith(key)).sort((a, b) => a.date.localeCompare(b.date)),
      retro: retro.find((r) => r.from <= last && r.to >= first) ?? null,
      newMoon: newMoons.find((e) => e.date.startsWith(key)) ?? null,
      fullMoon: fullMoons.find((e) => e.date.startsWith(key)) ?? null,
    };
  });
}
