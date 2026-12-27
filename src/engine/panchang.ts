/** The five limbs of the Panchangam, computed from sidereal Sun and Moon longitudes. */
import * as Astronomy from 'astronomy-engine';
import { normalize } from '../astro';
import type { BirthPanchangam, LocalizedText } from '../types/report';
import { siderealLongitude } from './ephemeris';
import { karanaName, masaName, PAKSHA, samvatsaraOf, tithiName, yogaName } from './names';

const DAY = 86400000;

/** Moon minus Sun, 0–360. Every 12° is one tithi. */
export const elongation = (date: Date): number =>
  normalize(siderealLongitude('moon', date) - siderealLongitude('sun', date));

/** Tithi number 1–30 at an instant. */
export const tithiNumber = (date: Date): number => Math.floor(elongation(date) / 12) + 1;

/** New moon nearest to `date` (Newton iteration on elongation, ~1 minute). */
function nearestNewMoon(date: Date): Date {
  let t = date.getTime();
  for (let i = 0; i < 10; i++) {
    let e = elongation(new Date(t));
    if (e > 180) e -= 360; // signed, −180…180
    const step = (e / 12.19) * DAY;
    t -= step;
    if (Math.abs(step) < 60000) break;
  }
  return new Date(t);
}

/** Most recent new moon at or before `date`. */
export function newMoonBefore(date: Date): Date {
  const nm = nearestNewMoon(date);
  return nm.getTime() <= date.getTime() ? nm : nearestNewMoon(new Date(nm.getTime() - 29.5 * DAY));
}

/** Amanta lunar month index with Chaitra = 0, named by the Sun's sign at the last new moon. */
export function masaIndexAt(date: Date): number {
  const nm = newMoonBefore(date);
  const sunSign = Math.floor(siderealLongitude('sun', nm) / 30);
  return (sunSign + 1) % 12;
}

/** Sunrise at a place for the civil day containing `date` (UTC instant of local sunrise), or null. */
export function sunriseNear(date: Date, latitude: number, longitude: number): Date | null {
  const observer = new Astronomy.Observer(latitude, longitude, 0);
  const start = new Date(date.getTime() - 1.5 * DAY);
  const found = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, start, 3);
  // Walk forward through sunrises, keep the latest one not after `date`.
  let best: Date | null = null;
  let t = start;
  for (let i = 0; i < 4; i++) {
    const r = i === 0 ? found : Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, t, 2);
    if (!r) break;
    if (r.date.getTime() <= date.getTime()) best = r.date;
    t = new Date(r.date.getTime() + 3600000);
  }
  return best;
}

/** Weekday (0 = Sunday) of the Vedic day: the day starts at local sunrise. `tzOffsetMs` is the place's UTC offset. */
export function vedicWeekday(date: Date, latitude: number, longitude: number, tzOffsetMs: number): number {
  const sunrise = sunriseNear(date, latitude, longitude);
  const local = new Date(date.getTime() + tzOffsetMs);
  let wd = local.getUTCDay();
  if (sunrise) {
    // Born before the sunrise that belongs to the civil day → still the previous weekday.
    const sunriseLocal = new Date(sunrise.getTime() + tzOffsetMs);
    const sameCivilDay = sunriseLocal.getUTCDate() === local.getUTCDate();
    if (sameCivilDay && date.getTime() < sunrise.getTime()) wd = (wd + 6) % 7;
  }
  return wd;
}

export interface PanchangamFacts {
  tithiNumber: number; // 1–30
  yogaIndex: number; // 0–26
  karanaNumber: number; // 1–60
  masa: number;
  paksha: 'shukla' | 'krishna';
}

export function panchangamFacts(date: Date): PanchangamFacts {
  const tithi = tithiNumber(date);
  const sum = normalize(siderealLongitude('sun', date) + siderealLongitude('moon', date));
  return {
    tithiNumber: tithi,
    yogaIndex: Math.floor(sum / (360 / 27)),
    karanaNumber: Math.floor(elongation(date) / 6) + 1,
    masa: masaIndexAt(date),
    paksha: tithi <= 15 ? 'shukla' : 'krishna',
  };
}

/** Year in which the Telugu year (Ugadi = Chaitra Shukla 1) containing `date` began. */
export function ugadiYearOf(date: Date): number {
  const masa = masaIndexAt(date);
  const y = date.getUTCFullYear();
  // Jan–May dates that are still in Margashira…Phalguna (masa 8–11) belong to the previous Ugadi year.
  return date.getUTCMonth() < 5 && masa >= 8 ? y - 1 : y;
}

export function birthPanchangam(
  date: Date,
  weekdayNames: (wd: number) => LocalizedText,
  weekday: number,
): BirthPanchangam {
  const f = panchangamFacts(date);
  return {
    samvatsara: samvatsaraOf(ugadiYearOf(date)),
    masa: masaName(f.masa),
    paksha: PAKSHA[f.paksha],
    tithi: tithiName(f.tithiNumber),
    vara: weekdayNames(weekday),
    yoga: yogaName(f.yogaIndex),
    karana: karanaName(f.karanaNumber),
  };
}
