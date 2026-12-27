/** Vimshottari dasha from the natal Moon. */
import { nakshatraIndex, nakshatraLord, normalize } from '../astro';
import type { DashaInfo, DashaPeriod, PlanetKey } from '../types/report';

const YEARS: Record<string, number> = {
  ketu: 7, venus: 20, sun: 6, moon: 10, mars: 7, rahu: 18, jupiter: 16, saturn: 19, mercury: 17,
};
const ORDER: readonly PlanetKey[] = ['ketu', 'venus', 'sun', 'moon', 'mars', 'rahu', 'jupiter', 'saturn', 'mercury'];
const YEAR_MS = 365.25 * 86400000;
const NAK = 360 / 27;

export interface Mahadasha {
  planet: PlanetKey;
  start: Date;
  end: Date;
}

/** Mahadasha sequence starting at birth, long enough to cover `until`. */
export function mahadashas(moonLongitude: number, birth: Date, until: Date): Mahadasha[] {
  const idx = nakshatraIndex(moonLongitude);
  const elapsed = (normalize(moonLongitude) % NAK) / NAK; // fraction of the nakshatra already traversed
  const first = nakshatraLord(idx);
  const out: Mahadasha[] = [];
  let start = new Date(birth.getTime() - (YEARS[first] ?? 0) * elapsed * YEAR_MS); // virtual start before birth
  let i = ORDER.indexOf(first);
  while (start.getTime() < until.getTime()) {
    const planet = ORDER[i % 9] as PlanetKey;
    const years = YEARS[planet] ?? 0;
    const end = new Date(start.getTime() + years * YEAR_MS);
    out.push({ planet, start, end });
    start = end;
    i++;
  }
  return out;
}

function antardashas(md: Mahadasha): Mahadasha[] {
  const total = YEARS[md.planet] ?? 0;
  const out: Mahadasha[] = [];
  let start = md.start;
  let i = ORDER.indexOf(md.planet);
  for (let k = 0; k < 9; k++) {
    const planet = ORDER[(i + k) % 9] as PlanetKey;
    const len = (total * (YEARS[planet] ?? 0)) / 120;
    const end = new Date(start.getTime() + len * YEAR_MS);
    out.push({ planet, start, end });
    start = end;
  }
  return out;
}

const iso = (d: Date): string => d.toISOString().slice(0, 10);

/** Dasha running during [yearStart, yearEnd]: current mahadasha (at yearStart) and overlapping antardashas. */
export function dashaForYear(moonLongitude: number, birth: Date, yearStart: Date, yearEnd: Date): DashaInfo {
  const mds = mahadashas(moonLongitude, birth, new Date(yearEnd.getTime() + 400 * 86400000));
  const mdAtStart = mds.find((m) => m.start <= yearStart && yearStart < m.end);
  if (!mdAtStart) throw new Error('dasha not found');
  // Antardashas overlapping the year may spill into the next mahadasha.
  const periods: Mahadasha[] = [];
  for (const md of mds) {
    if (md.end <= yearStart || md.start >= yearEnd) continue;
    for (const ad of antardashas(md)) if (ad.end > yearStart && ad.start < yearEnd) periods.push(ad);
  }
  const antar: DashaPeriod[] = periods.map((p) => ({ planet: p.planet, from: iso(p.start), to: iso(p.end) }));
  return { mahadasha: mdAtStart.planet, mahadashaEnds: iso(mdAtStart.end), antardashas: antar };
}
