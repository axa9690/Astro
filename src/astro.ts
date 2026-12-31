/** Pure sidereal-astrology helpers. No I/O, no language, no formatting. */
import { PLANET_KEYS, SIGN_KEYS, type PlanetKey, type SignKey } from './types/report';

const NAKSHATRA_SPAN = 360 / 27; // 13°20'
const PADA_SPAN = NAKSHATRA_SPAN / 4; // 3°20'

export const normalize = (deg: number): number => ((deg % 360) + 360) % 360;

/** 0 = Mesha … 11 = Meena. */
export const signIndex = (longitude: number): number => Math.floor(normalize(longitude) / 30);

export const signKeyAt = (index: number): SignKey => {
  const key = SIGN_KEYS[((index % 12) + 12) % 12];
  if (key === undefined) throw new Error(`Bad sign index ${index}`);
  return key;
};

export const signIndexOf = (sign: SignKey): number => SIGN_KEYS.indexOf(sign);

export const degreeInSign = (longitude: number): number => normalize(longitude) % 30;

/** 0 = Ashwini … 26 = Revati. */
export const nakshatraIndex = (longitude: number): number => Math.floor(normalize(longitude) / NAKSHATRA_SPAN);

/** 1–4. */
export const padaOf = (longitude: number): number =>
  Math.floor((normalize(longitude) % NAKSHATRA_SPAN) / PADA_SPAN) + 1;

/** Vimshottari lord sequence, repeated three times across the 27 nakshatras. */
const DASHA_LORDS: readonly PlanetKey[] = [
  'ketu',
  'venus',
  'sun',
  'moon',
  'mars',
  'rahu',
  'jupiter',
  'saturn',
  'mercury',
];

export const nakshatraLord = (index: number): PlanetKey => {
  const lord = DASHA_LORDS[index % 9];
  if (lord === undefined) throw new Error(`Bad nakshatra index ${index}`);
  return lord;
};

/** Whole-sign house number (1–12) of `signIdx`, counting `fromSignIdx` as house 1. */
export const houseFrom = (signIdx: number, fromSignIdx: number): number => ((signIdx - fromSignIdx + 12) % 12) + 1;

/** Natural lord of a sign (used for the Rashi lord line). */
const SIGN_LORDS: readonly PlanetKey[] = [
  'mars',
  'venus',
  'mercury',
  'moon',
  'sun',
  'mercury',
  'venus',
  'mars',
  'jupiter',
  'saturn',
  'saturn',
  'jupiter',
];
export const signLord = (signIdx: number): PlanetKey => SIGN_LORDS[((signIdx % 12) + 12) % 12] ?? 'sun';

export type Dignity = 'exalted' | 'own' | 'debilitated' | 'none';

const EXALTATION: Partial<Record<PlanetKey, number>> = {
  sun: 0,
  moon: 1,
  mars: 9,
  mercury: 5,
  jupiter: 3,
  venus: 11,
  saturn: 6,
};
const OWN_SIGNS: Partial<Record<PlanetKey, number[]>> = {
  sun: [4],
  moon: [3],
  mars: [0, 7],
  mercury: [2, 5],
  jupiter: [8, 11],
  venus: [1, 6],
  saturn: [9, 10],
};

/** Rahu/Ketu are deliberately left at 'none': traditions differ on their dignities. */
export const dignityOf = (planet: PlanetKey, signIdx: number): Dignity => {
  const exalt = EXALTATION[planet];
  if (exalt !== undefined) {
    if (signIdx === exalt) return 'exalted';
    if (signIdx === (exalt + 6) % 12) return 'debilitated';
  }
  if (OWN_SIGNS[planet]?.includes(signIdx)) return 'own';
  return 'none';
};

export type Strength = 'exalted' | 'own' | 'friend' | 'neutral' | 'enemy' | 'debilitated';

export const isPlanetKey = (s: string): s is PlanetKey => (PLANET_KEYS as readonly string[]).includes(s);

/** Minimum age for the Love, Romance and Intimacy section. */
export const ADULT_AGE = 21;

/** Whole years between `birthIso` and `asOfIso` (both "YYYY-MM-DD"). */
export function ageOn(birthIso: string, asOfIso: string): number {
  const b = parseIsoDate(birthIso);
  const a = parseIsoDate(asOfIso);
  let age = a.getUTCFullYear() - b.getUTCFullYear();
  const beforeBirthday =
    a.getUTCMonth() < b.getUTCMonth() || (a.getUTCMonth() === b.getUTCMonth() && a.getUTCDate() < b.getUTCDate());
  if (beforeBirthday) age -= 1;
  return age;
}

/** True when the person is at least `ADULT_AGE` on the given date. */
export const isAdult = (birthIso: string, asOfIso: string): boolean => ageOn(birthIso, asOfIso) >= ADULT_AGE;

/** "2027-06-03" → Date at 00:00 UTC (avoids local-timezone drift). */
export const parseIsoDate = (iso: string): Date => {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) throw new Error(`Invalid ISO date: ${iso}`);
  return d;
};
