/**
 * What the website shows right after the form: a name, three chart facts and a few teaser cards.
 * Everything here is computed from the person's own report data (English text; the site is English for now).
 * No category is chosen from age or answers except love, which is never offered under 21.
 */
import { isAdult, nakshatraIndex, padaOf, signKeyAt } from '../astro';
import { formatDate, monthLongName, NAKSHATRA_NAMES, PLANET_NAMES, SIGN_NAMES } from '../i18n';
import type { OutlookCategory, ReportData } from '../types/report';
import { JUPITER_CLASS, SATURN_CLASS } from './content';

export interface TeaserCard {
  /** Small label above the headline, e.g. "Your strongest window". */
  tag: string;
  headline: string;
  text: string;
}

export interface ReportSummary {
  name: string;
  /** The Zodiac sign (lagna). */
  lagna: string;
  moonSign: string;
  nakshatra: string;
  pada: number;
  /** Two cards drawn from the chart, then what the full report holds. */
  teaser: {
    strongest: TeaserCard;
    opportunity: TeaserCard;
    inside: { headline: string; items: string[] };
  };
}

const LABEL: Record<OutlookCategory, string> = {
  career: 'career and work', finances: 'money', love: 'love and marriage', health: 'health', relationships: 'family and home',
};

const ordinal = (n: number): string => {
  const v = n % 100;
  const suffix = v >= 11 && v <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th';
  return `${n}${suffix}`;
};
const monthsText = (from: number, to: number): string =>
  from === to ? monthLongName(from, 'en') : `${monthLongName(from, 'en')} to ${monthLongName(to, 'en')}`;
const dayText = (iso: string): string => formatDate(new Date(`${iso}T00:00:00Z`), 'en');

interface Window {
  cat: OutlookCategory;
  from: number;
  to: number;
  rating: number;
}

/** The longest run of months at the highest rating the area reaches (4 or more where possible). */
function bestWindow(cat: OutlookCategory, monthly: readonly number[]): Window {
  const top = Math.max(...monthly);
  const target = top >= 4 ? 4 : top;
  let best = { from: 1, to: 1 };
  let i = 0;
  while (i < 12) {
    if (monthly[i]! >= target) {
      let j = i;
      while (j + 1 < 12 && monthly[j + 1]! >= target) j++;
      if (j - i > best.to - best.from || monthly[best.from - 1]! < target) best = { from: i + 1, to: j + 1 };
      i = j + 1;
    } else i++;
  }
  return { cat, from: best.from, to: best.to, rating: monthly[best.from - 1]! };
}

export function summarize(data: ReportData, asOf: string = new Date().toISOString().slice(0, 10)): ReportSummary {
  const moon = data.chart.planets.find((p) => p.planet === 'moon');
  if (!moon) throw new Error('moon missing');
  const lagnaSign = signKeyAt(Math.floor(data.chart.lagnaLongitude / 30));
  const moonKey = signKeyAt(Math.floor(moon.longitude / 30));
  const moonSign = SIGN_NAMES[moonKey].en;
  const zodiac = SIGN_NAMES[lagnaSign].en;

  // ── Card 1: the strongest window. The area they asked about comes first if it has a strong stretch. ──
  const adult = isAdult(data.person.birth.date, asOf);
  const cats = (Object.keys(data.predictions) as OutlookCategory[]).filter((c) => adult || c !== 'love');
  const windows = cats.map((c) => bestWindow(c, data.predictions[c].monthly));
  const strength = (w: Window): number => w.rating * 100 + (w.to - w.from + 1);
  const asked = data.personal?.focus && cats.includes(data.personal.focus) ? windows.find((w) => w.cat === data.personal?.focus) : undefined;
  const best = asked && asked.rating >= 4 ? asked : [...windows].sort((a, b) => strength(b) - strength(a))[0]!;
  const strong = best.rating >= 4;
  const when = monthsText(best.from, best.to);
  const strongest: TeaserCard = {
    tag: strong ? 'Your strongest window' : 'Your steadiest stretch',
    headline: strong
      ? `Your strongest ${LABEL[best.cat]} window opens in ${when}.`
      : `Your steadiest stretch for ${LABEL[best.cat]} is ${when}.`,
    text: strong
      ? `Your chart rates ${when} at ${best.rating} out of 5 for ${LABEL[best.cat]}. That is a good time to act on plans you have been holding.`
      : `No month is rated above ${best.rating} out of 5 for ${LABEL[best.cat]} this year, so steady effort works better than big moves. ${when} is your calmest stretch.`,
  };

  // ── Card 2: a Jupiter (or Saturn) opportunity, tied to the Moon sign. ──
  const periods = data.facts?.periods ?? [];
  const stretch = (planet: 'jupiter' | 'saturn') => {
    const cls = planet === 'jupiter' ? JUPITER_CLASS : SATURN_CLASS;
    const hits = periods.filter((p) => cls[p[planet].house] === 'support');
    if (!hits.length) return undefined;
    // Join back-to-back periods in the same sign into one stretch, then take the longest.
    const dayAfter = (iso: string): string => new Date(Date.parse(iso) + 86400000).toISOString().slice(0, 10);
    const merged: { sign: typeof hits[number][typeof planet]['sign']; house: number; from: string; to: string }[] = [];
    for (const p of hits) {
      const last = merged[merged.length - 1];
      if (last && last.sign === p[planet].sign && dayAfter(last.to) === p.from) last.to = p.to;
      else merged.push({ sign: p[planet].sign, house: p[planet].house, from: p.from, to: p.to });
    }
    return merged.sort((a, b) => days(b) - days(a))[0];
  };
  const days = (r: { from: string; to: string }): number => (Date.parse(r.to) - Date.parse(r.from)) / 86400000;
  const jup = stretch('jupiter');
  const sat = stretch('saturn');
  let opportunity: TeaserCard;
  if (jup) {
    opportunity = {
      tag: 'Your key opportunity',
      headline: `Jupiter is on your side from ${dayText(jup.from)} to ${dayText(jup.to)}.`,
      text: `Your Zodiac sign is ${zodiac} and your Moon sign is ${moonSign}. Jupiter, the planet of growth and good fortune, moves through ${SIGN_NAMES[jup.sign].en}, which is the ${ordinal(jup.house)} house from your Moon sign. That is one of its helpful places for you, so use this time for learning, saving and new beginnings.`,
    };
  } else if (sat) {
    opportunity = {
      tag: 'Your key opportunity',
      headline: `Saturn rewards patient work from ${dayText(sat.from)} to ${dayText(sat.to)}.`,
      text: `Your Zodiac sign is ${zodiac} and your Moon sign is ${moonSign}. Saturn, the planet of discipline, moves through ${SIGN_NAMES[sat.sign].en}, the ${ordinal(sat.house)} house from your Moon sign. That is a helpful place for you, so steady effort in this time is likely to pay off.`,
    };
  } else {
    const maha = PLANET_NAMES[data.dasha.mahadasha].en;
    opportunity = {
      tag: 'Your key opportunity',
      headline: `Your ${maha} Mahadasha shapes your 2027.`,
      text: `Your Zodiac sign is ${zodiac} and your Moon sign is ${moonSign}. The ${maha} period you are in runs through 2027, and your report shows how to use each month of it well.`,
    };
  }

  // ── Card 3: what the full report holds, with real counts. ──
  const maha = PLANET_NAMES[data.dasha.mahadasha].en;
  const inside = {
    headline: 'Inside your full 7-page report',
    items: [
      'A note for each of the 12 months, with the planets behind it',
      `${data.remedies.length} simple remedies, and your lucky colours, gem and number`,
      `${data.muhurtham.length} favourable days (muhurtham) to plan around`,
      `A full planet breakdown: Saturn, Jupiter, Rahu and Ketu, and your ${maha} dasha`,
    ],
  };

  return {
    name: data.person.name.en,
    lagna: zodiac,
    moonSign,
    nakshatra: NAKSHATRA_NAMES[nakshatraIndex(moon.longitude)]?.en ?? '',
    pada: padaOf(moon.longitude),
    teaser: { strongest, opportunity, inside },
  };
}
