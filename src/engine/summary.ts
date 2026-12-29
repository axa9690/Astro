/**
 * What the website shows right after the form: a name, three chart facts and a few teaser cards.
 * Everything here is computed from the person's own report data, worded in the visitor's language (en, te, hi, ta; see content-summary.ts).
 * No category is chosen from age or answers except love, which is never offered under 21.
 */
import { isAdult, nakshatraIndex, padaOf, signKeyAt } from '../astro';
import { formatDate, monthLongName, NAKSHATRA_NAMES, SIGN_NAMES } from '../i18n';
import type { OutlookCategory, ReportData } from '../types/report';
import { JUPITER_CLASS, SATURN_CLASS } from './content';
import { dashaLord, SUMMARY_WORDS } from './content-summary';
import type { Lang } from '../types/report';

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

const monthsText = (from: number, to: number, lang: Lang): string =>
  from === to ? monthLongName(from, lang) : SUMMARY_WORDS[lang].range(monthLongName(from, lang), monthLongName(to, lang));
const dayText = (iso: string, lang: Lang): string => {
  const d = new Date(`${iso}T00:00:00Z`);
  // English keeps the short form ("25 Jan"); the other languages use the full month name, which reads better than the locale's short forms.
  return lang === 'en' ? formatDate(d, lang) : `${d.getUTCDate()} ${monthLongName(d.getUTCMonth() + 1, lang)}`;
};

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

export function summarize(data: ReportData, lang: Lang = 'en', asOf: string = new Date().toISOString().slice(0, 10)): ReportSummary {
  const w = SUMMARY_WORDS[lang];
  const moon = data.chart.planets.find((p) => p.planet === 'moon');
  if (!moon) throw new Error('moon missing');
  const lagnaSign = signKeyAt(Math.floor(data.chart.lagnaLongitude / 30));
  const moonKey = signKeyAt(Math.floor(moon.longitude / 30));
  const moonSign = SIGN_NAMES[moonKey][lang];
  const zodiac = SIGN_NAMES[lagnaSign][lang];

  // ── Card 1: the strongest window. The area they asked about comes first if it has a strong stretch. ──
  const adult = isAdult(data.person.birth.date, asOf);
  const cats = (Object.keys(data.predictions) as OutlookCategory[]).filter((c) => adult || c !== 'love');
  const windows = cats.map((c) => bestWindow(c, data.predictions[c].monthly));
  const strength = (w: Window): number => w.rating * 100 + (w.to - w.from + 1);
  const asked = data.personal?.focus && cats.includes(data.personal.focus) ? windows.find((w) => w.cat === data.personal?.focus) : undefined;
  const best = asked && asked.rating >= 4 ? asked : [...windows].sort((a, b) => strength(b) - strength(a))[0]!;
  const strong = best.rating >= 4;
  const when = monthsText(best.from, best.to, lang);
  const label = w.label[best.cat];
  const strongest: TeaserCard = strong
    ? { tag: w.tagStrong, headline: w.strongHead(label, when), text: w.strongText(label, when, best.rating) }
    : { tag: w.tagSteady, headline: w.steadyHead(label, when), text: w.steadyText(label, when, best.rating) };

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
  const maha = dashaLord(data.dasha.mahadasha, lang);
  if (jup) {
    opportunity = { tag: w.tagKey, headline: w.jupHead(dayText(jup.from, lang), dayText(jup.to, lang)), text: `${w.signs(zodiac, moonSign)} ${w.jupText(SIGN_NAMES[jup.sign][lang], jup.house)}` };
  } else if (sat) {
    opportunity = { tag: w.tagKey, headline: w.satHead(dayText(sat.from, lang), dayText(sat.to, lang)), text: `${w.signs(zodiac, moonSign)} ${w.satText(SIGN_NAMES[sat.sign][lang], sat.house)}` };
  } else {
    opportunity = { tag: w.tagKey, headline: w.mahaHead(maha), text: `${w.signs(zodiac, moonSign)} ${w.mahaText(maha)}` };
  }

  // ── Card 3: what the full report holds, with real counts. ──
  const inside = { headline: w.insideHead, items: w.inside(data.remedies.length, data.muhurtham.length, maha) };

  return {
    name: data.person.name.en,
    lagna: zodiac,
    moonSign,
    nakshatra: NAKSHATRA_NAMES[nakshatraIndex(moon.longitude)]?.[lang] ?? '',
    pada: padaOf(moon.longitude),
    teaser: { strongest, opportunity, inside },
  };
}
