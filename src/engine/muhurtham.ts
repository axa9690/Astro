/**
 * Favourable days (muhurtham) for 2027, from the classical Panchanga rules.
 *
 * For every day of the year we read the Tithi, Nakshatra, Yoga and Karana that prevail at local sunrise
 * (the Vedic day starts at sunrise), then keep only days that pass these checks:
 *  - Tithi: not a Rikta tithi (4, 9, 14), not Ashtami, not Amavasya; waning-moon days only up to the 7th.
 *  - Yoga: not one of the nine inauspicious yogas (Vishkambha, Atiganda, Shula, Ganda, Vyaghata, Vajra, Vyatipata, Parigha, Vaidhriti).
 *  - Karana: not Vishti (Bhadra).
 *  - Weekday: not Tuesday or Saturday.
 *  - Nakshatra: must suit the purpose (fixed stars for investment, movable stars for travel, and so on).
 *  - Tara Bala: the day's star must not be Janma, Vipat, Pratyari or Vadha from the birth star.
 * Days are ranked by Chandra Bala (Moon's house from the birth Moon sign),  Sarvartha Siddhi, Ravi/Guru Pushya, waxing moon, a strong Yoga and how that month reads
 * for the matching life area, then spread across the year. Pure functions, no I/O.
 */
import { houseFrom, nakshatraIndex, normalize } from '../astro';
import { NAKSHATRA_NAMES } from '../i18n';
import type { Lang, LocalizedText, MuhurthamPick, MuhurthamPurpose, MuhurthamSpecial, OutlookCategory, Rating } from '../types/report';
import { siderealLongitude, zonedToUtc } from './ephemeris';
import { elongation, sunriseNear, tithiNumber } from './panchang';
import { tithiName, yogaName } from './names';

const DAY = 86400000;

/** Nakshatra indexes (0 = Ashwini) that suit each purpose. */
const N = {
  ashwini: 0, bharani: 1, krittika: 2, rohini: 3, mrigashira: 4, ardra: 5, punarvasu: 6, pushya: 7, ashlesha: 8, magha: 9,
  pPhalguni: 10, uPhalguni: 11, hasta: 12, chitra: 13, swati: 14, vishakha: 15, anuradha: 16, jyeshtha: 17, moola: 18,
  pAshadha: 19, uAshadha: 20, shravana: 21, dhanishta: 22, shatabhisha: 23, pBhadra: 24, uBhadra: 25, revati: 26,
} as const;

const STARS: Record<MuhurthamPurpose, readonly number[]> = {
  // Quick, gentle and fixed stars: good for starting something.
  work: [N.ashwini, N.rohini, N.mrigashira, N.pushya, N.uPhalguni, N.hasta, N.chitra, N.anuradha, N.uAshadha, N.uBhadra, N.revati],
  // Fixed (sthira) and gentle stars: what you start here lasts.
  invest: [N.rohini, N.mrigashira, N.pushya, N.uPhalguni, N.chitra, N.anuradha, N.uAshadha, N.shravana, N.uBhadra, N.revati],
  // Movable (chara) and quick stars.
  travel: [N.ashwini, N.punarvasu, N.pushya, N.hasta, N.swati, N.shravana, N.dhanishta, N.shatabhisha, N.revati],
  // Stars used for agreements, commitments and naming.
  decide: [N.rohini, N.mrigashira, N.pushya, N.uPhalguni, N.hasta, N.chitra, N.anuradha, N.uAshadha, N.shravana, N.uBhadra, N.revati],
};

/** Matching life area, so a month that reads well for it ranks higher. */
const AREA_OF: Record<MuhurthamPurpose, readonly OutlookCategory[]> = {
  work: ['career'],
  invest: ['finances'],
  travel: ['health'],
  decide: ['career', 'finances', 'relationships'],
};

/** Sarvartha Siddhi yoga: weekday (0 = Sunday) with the stars that make the whole day auspicious. */
const SARVARTHA: Record<number, readonly number[]> = {
  0: [N.hasta, N.moola, N.uPhalguni, N.uAshadha, N.uBhadra, N.ashwini, N.pushya],
  1: [N.rohini, N.mrigashira, N.pushya, N.anuradha, N.shravana],
  2: [N.ashwini, N.krittika, N.uBhadra, N.ashlesha],
  3: [N.rohini, N.anuradha, N.hasta, N.krittika, N.mrigashira],
  4: [N.ashwini, N.punarvasu, N.pushya, N.anuradha, N.revati],
  5: [N.ashwini, N.punarvasu, N.anuradha, N.shravana, N.revati],
  6: [N.rohini, N.swati, N.shravana],
};

/** Yoga indexes (0 = Vishkambha) that are traditionally avoided. */
const BAD_YOGA = new Set([0, 5, 8, 9, 12, 14, 16, 18, 26]);
/** Yogas that add strength. */
const GOOD_YOGA = new Set([1, 2, 3, 4, 6, 7, 10, 11, 13, 15, 17, 19, 20, 21, 22, 23, 24, 25]);
const GOOD_TITHI_IN_PAKSHA = new Set([2, 3, 5, 7, 10, 11, 13]);
const BAD_TARA = new Set([1, 3, 5, 7]); // Janma, Vipat, Pratyari, Vadha
const GOOD_CHANDRA_HOUSES = new Set([1, 3, 6, 7, 10, 11]);

const KRISHNA: readonly [string, string, string, string] = ['Waning', 'కృష్ణ', 'कृष्ण', 'கிருஷ்ண'];
const LANG_INDEX: Record<Lang, number> = { en: 0, te: 1, hi: 2, ta: 3 };

const tithiText = (n: number): LocalizedText => {
  // Most picks fall in the waxing fortnight, so only a waning-fortnight tithi carries its fortnight word.
  const base = tithiName(n);
  if (n <= 15) return base;
  const out = {} as LocalizedText;
  for (const l of ['en', 'te', 'hi', 'ta'] as const) out[l] = `${KRISHNA[LANG_INDEX[l]]} ${base[l]}`;
  return out;
};

export interface MuhurthamInput {
  year: number;
  timeZone: string;
  latitude: number;
  longitude: number;
  /** Natal Moon: sidereal longitude. */
  moonLongitude: number;
  /** Month ratings (12 each) per area, used to prefer months that read well for the purpose. */
  monthly: Record<OutlookCategory, readonly Rating[]>;
}

interface DayFacts {
  iso: string;
  weekday: number;
  tithi: number;
  star: number;
  yogaIdx: number;
  vishti: boolean;
  chandraHouse: number;
  tara: number;
}

function dayFacts(inp: MuhurthamInput, iso: string, natalSign: number, natalStar: number): DayFacts {
  const noon = zonedToUtc(iso, '12:00', inp.timeZone);
  const rise = sunriseNear(noon, inp.latitude, inp.longitude) ?? zonedToUtc(iso, '06:00', inp.timeZone);
  const sun = siderealLongitude('sun', rise);
  const moon = siderealLongitude('moon', rise);
  const star = nakshatraIndex(moon);
  const karana = Math.floor(elongation(rise) / 6) + 1;
  const fixed = karana === 58 || karana === 59 || karana === 60 || karana === 1;
  return {
    iso,
    weekday: new Date(`${iso}T12:00:00Z`).getUTCDay(),
    tithi: tithiNumber(rise),
    star,
    yogaIdx: Math.floor(normalize(sun + moon) / (360 / 27)),
    vishti: !fixed && (karana - 2) % 7 === 6,
    chandraHouse: houseFrom(Math.floor(moon / 30), natalSign),
    tara: (((star - natalStar) % 27) + 27) % 27 % 9 + 1,
  };
}

const inPaksha = (tithi: number): number => ((tithi - 1) % 15) + 1;

/** Days that pass the purpose-independent checks. */
function passes(d: DayFacts): boolean {
  const t = inPaksha(d.tithi);
  const waxing = d.tithi <= 15;
  if (d.tithi === 30 || t === 8) return false;
  if (!GOOD_TITHI_IN_PAKSHA.has(t)) return false;
  if (!waxing && t > 7) return false;
  if (BAD_YOGA.has(d.yogaIdx) || d.vishti) return false;
  if (d.weekday === 2 || d.weekday === 6) return false;
  if (BAD_TARA.has(d.tara)) return false;
  return true;
}

function specialOf(d: DayFacts): MuhurthamSpecial | undefined {
  if (d.star === N.pushya && d.weekday === 4) return 'guruPushya';
  if (d.star === N.pushya && d.weekday === 0) return 'raviPushya';
  if (SARVARTHA[d.weekday]?.includes(d.star)) return 'sarvarthaSiddhi';
  return undefined;
}

export function muhurthamFor(inp: MuhurthamInput): MuhurthamPick[] {
  const natalSign = Math.floor(inp.moonLongitude / 30);
  const natalStar = nakshatraIndex(inp.moonLongitude);
  const days: DayFacts[] = [];
  for (let i = 0; i < 365; i++) {
    const iso = new Date(Date.UTC(inp.year, 0, 1) + i * DAY).toISOString().slice(0, 10);
    const d = dayFacts(inp, iso, natalSign, natalStar);
    if (passes(d)) days.push(d);
  }

  const picks: MuhurthamPick[] = [];
  const used = new Set<string>();
  // The narrowest star list picks first, so it is not left with the days the others took.
  // Within the same chart, the purpose with the fewest usable days goes first so it is never left with dates the others took.
  const supply = (p: MuhurthamPurpose): number => days.filter((d) => STARS[p].includes(d.star)).length;
  const purposes = (['travel', 'decide', 'invest', 'work'] as MuhurthamPurpose[]).sort((a, b) => supply(a) - supply(b));

  for (const purpose of purposes) {
    const monthScore = (m0: number): number => {
      const cats = AREA_OF[purpose];
      return cats.reduce((s, c) => s + (inp.monthly[c][m0] ?? 3), 0) / cats.length;
    };
    const scored = days
      .filter((d) => STARS[purpose].includes(d.star))
      .map((d) => {
        const special = specialOf(d);
        const m0 = Number(d.iso.slice(5, 7)) - 1;
        const score =
          (special === 'guruPushya' || special === 'raviPushya' ? 4 : special ? 3 : 0) +
          (d.tithi <= 15 ? 2 : 0) +
          (GOOD_CHANDRA_HOUSES.has(d.chandraHouse) ? 2 : 0) +
          (GOOD_YOGA.has(d.yogaIdx) ? 1 : 0) +
          (d.tara === 2 || d.tara === 4 || d.tara === 6 || d.tara === 8 || d.tara === 9 ? 1 : 0) +
          (monthScore(m0) >= 4 ? 2 : monthScore(m0) >= 3 ? 1 : 0) -
          0;
        return { d, special, score };
      })
      .sort((a, b) => b.score - a.score || a.d.iso.localeCompare(b.d.iso));

    // Three dates, none already taken by another purpose: first each in a different month and three weeks apart,
    // then (if there are too few) ten days, then two days apart. A date shared with another purpose is used only as a last resort.
    const chosen: typeof scored = [];
    for (const pool of [scored.filter((c) => !used.has(c.d.iso)), scored]) {
      for (const [sameMonthOk, gapDays] of [[false, 21], [true, 10], [true, 2]] as const) {
        for (const c of pool) {
          if (chosen.length === 3) break;
          const month = c.d.iso.slice(0, 7);
          const t = Date.parse(c.d.iso);
          if (chosen.includes(c)) continue;
          if (chosen.some((x) => (!sameMonthOk && x.d.iso.slice(0, 7) === month) || Math.abs(Date.parse(x.d.iso) - t) < gapDays * DAY)) continue;
          chosen.push(c);
        }
      }
    }
    chosen.sort((a, b) => a.d.iso.localeCompare(b.d.iso));
    for (const c of chosen) {
      used.add(c.d.iso);
      picks.push({
        purpose,
        date: c.d.iso,
        tithi: tithiText(c.d.tithi),
        nakshatra: ((): LocalizedText => {
          const nm = NAKSHATRA_NAMES[c.d.star];
          if (!nm) throw new Error('nakshatra index');
          return { en: nm.en, te: nm.te, hi: nm.hi, ta: nm.ta };
        })(),
        yoga: yogaName(c.d.yogaIdx),
        ...(c.special ? { special: c.special } : {}),
      });
    }
  }
  const order: MuhurthamPurpose[] = ['work', 'invest', 'travel', 'decide'];
  return picks.sort((a, b) => order.indexOf(a.purpose) - order.indexOf(b.purpose) || a.date.localeCompare(b.date));
}

// Exposed for tests and for the karana name used elsewhere.
