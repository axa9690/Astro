/**
 * Sidereal positions from astronomy-engine (pure JS, no native build).
 * Lahiri ayanamsa, mean lunar node for Rahu, whole-sign lagna.
 */
import * as Astronomy from 'astronomy-engine';
import { normalize } from '../astro';
import type { PlanetKey, PlanetPosition } from '../types/report';

const RAD = Math.PI / 180;

/** Lahiri (Chitrapaksha) ayanamsa in degrees; linear model good to ~1 arc-minute for 1900–2100. */
export function lahiriAyanamsa(date: Date): number {
  const T = (date.getTime() - Date.UTC(2000, 0, 1, 12)) / (36525 * 86400000);
  return 23.85306 + 1.39689 * T;
}

/** Mean ascending lunar node (tropical), degrees. */
function meanNodeTropical(date: Date): number {
  const T = (date.getTime() - Date.UTC(2000, 0, 1, 12)) / (36525 * 86400000);
  return normalize(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T);
}

type Body = Exclude<PlanetKey, 'sun' | 'moon' | 'rahu' | 'ketu'>;
const BODY: Record<Body, Astronomy.Body> = {
  mars: Astronomy.Body.Mars,
  mercury: Astronomy.Body.Mercury,
  jupiter: Astronomy.Body.Jupiter,
  venus: Astronomy.Body.Venus,
  saturn: Astronomy.Body.Saturn,
};

/** Tropical geocentric ecliptic longitude of date (degrees) for any graha except the nodes. */
function tropical(planet: PlanetKey, date: Date): number {
  const time = Astronomy.MakeTime(date);
  switch (planet) {
    case 'sun':
      return Astronomy.SunPosition(time).elon;
    case 'moon':
      return Astronomy.EclipticGeoMoon(time).lon;
    case 'rahu':
      return meanNodeTropical(date);
    case 'ketu':
      return normalize(meanNodeTropical(date) + 180);
    default:
      return Astronomy.Ecliptic(Astronomy.GeoVector(BODY[planet], time, true)).elon;
  }
}

export const siderealLongitude = (planet: PlanetKey, date: Date): number =>
  normalize(tropical(planet, date) - lahiriAyanamsa(date));

const HOUR = 3600000;

/** True when the planet's longitude is decreasing. Nodes (mean) are always retrograde. */
export function isRetrograde(planet: PlanetKey, date: Date): boolean {
  if (planet === 'sun' || planet === 'moon') return false;
  if (planet === 'rahu' || planet === 'ketu') return true;
  const a = tropical(planet, new Date(date.getTime() - 12 * HOUR));
  const b = tropical(planet, new Date(date.getTime() + 12 * HOUR));
  return ((b - a + 540) % 360) - 180 < 0;
}

export function positionOf(planet: PlanetKey, date: Date): PlanetPosition {
  return { planet, longitude: siderealLongitude(planet, date), retrograde: isRetrograde(planet, date) };
}

/** Sidereal longitude of the ascendant for a UTC instant and geographic place (east longitude positive). */
export function lagnaLongitude(date: Date, latitude: number, longitude: number): number {
  const gast = Astronomy.SiderealTime(Astronomy.MakeTime(date)); // hours
  const ramc = normalize(gast * 15 + longitude) * RAD;
  const T = (date.getTime() - Date.UTC(2000, 0, 1, 12)) / (36525 * 86400000);
  const eps = (23.4392911 - 0.0130042 * T) * RAD;
  const phi = latitude * RAD;
  const y = Math.cos(ramc);
  const x = -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps));
  const asc = normalize(Math.atan2(y, x) / RAD);
  return normalize(asc - lahiriAyanamsa(date));
}

/** Local civil "YYYY-MM-DD" + "HH:mm" in an IANA zone → UTC Date. Handles historical offsets via Intl. */
export function zonedToUtc(dateIso: string, time: string, timeZone: string): Date {
  const [y, mo, d] = dateIso.split('-').map(Number) as [number, number, number];
  const [h, mi] = time.split(':').map(Number) as [number, number];
  const wanted = Date.UTC(y, mo - 1, d, h, mi);
  let guess = wanted;
  for (let i = 0; i < 3; i++) guess = wanted - tzOffsetMs(new Date(guess), timeZone);
  return new Date(guess);
}

/** Offset of `timeZone` from UTC at an instant, in ms (positive east). */
export function tzOffsetMs(at: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(at);
  const get = (t: string): number => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
  return asUtc - Math.floor(at.getTime() / 1000) * 1000;
}

/** "IST (UTC+05:30)"-style label; falls back to "UTC+05:30" when the zone has no short letter code. */
export function timezoneLabel(at: Date, timeZone: string): string {
  const off = tzOffsetMs(at, timeZone) / 60000;
  const sign = off < 0 ? '-' : '+';
  const abs = Math.abs(off);
  const hh = String(Math.floor(abs / 60)).padStart(2, '0');
  const mm = String(abs % 60).padStart(2, '0');
  let code = '';
  for (const locale of ['en-IN', 'en-US', 'en-GB', 'en-AU']) {
    const name = new Intl.DateTimeFormat(locale, { timeZone, timeZoneName: 'short' })
      .formatToParts(at)
      .find((p) => p.type === 'timeZoneName')?.value;
    if (name && /^[A-Z]{2,5}$/.test(name)) {
      code = name;
      break;
    }
  }
  return `${code ? `${code} ` : ''}${code ? '(' : ''}UTC${sign}${hh}:${mm}${code ? ')' : ''}`;
}

/**
 * Finds the instants in [from, to] when a planet's sidereal sign changes.
 * Steps daily, then bisects to the nearest minute.
 */
export function signIngresses(
  planet: PlanetKey,
  from: Date,
  to: Date,
): { at: Date; fromSign: number; toSign: number }[] {
  const out: { at: Date; fromSign: number; toSign: number }[] = [];
  const sign = (d: Date): number => Math.floor(siderealLongitude(planet, d) / 30);
  let prev = from;
  let prevSign = sign(prev);
  for (let t = from.getTime() + 24 * HOUR; t <= to.getTime() + 24 * HOUR; t += 24 * HOUR) {
    const cur = new Date(t);
    const s = sign(cur);
    if (s !== prevSign) {
      let lo = prev.getTime();
      let hi = cur.getTime();
      while (hi - lo > 60000) {
        const mid = Math.floor((lo + hi) / 2);
        if (sign(new Date(mid)) === prevSign) lo = mid;
        else hi = mid;
      }
      out.push({ at: new Date(hi), fromSign: prevSign, toSign: s });
    }
    prev = cur;
    prevSign = s;
  }
  return out;
}
