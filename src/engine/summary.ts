/** A short, honest summary of a computed report for the website's result screen (English). */
import { nakshatraIndex, padaOf, signKeyAt } from '../astro';
import { monthLongName, NAKSHATRA_NAMES, SIGN_NAMES } from '../i18n';
import type { OutlookCategory, ReportData } from '../types/report';
import { MONTH_NOTE } from './content';

export interface ReportSummary {
  name: string;
  lagna: string;
  moonSign: string;
  nakshatra: string;
  pada: number;
  focusLabel: string | null;
  focusRating: number;
  bestMonths: string[];
  keyMonth: { name: string; note: string } | null;
}

const LABEL: Record<OutlookCategory, string> = {
  career: 'career and work', finances: 'money and wealth', love: 'love and marriage', health: 'health and vitality', relationships: 'family and home',
};

export function summarize(data: ReportData): ReportSummary {
  const moon = data.chart.planets.find((p) => p.planet === 'moon');
  if (!moon) throw new Error('moon missing');
  const lagnaSign = signKeyAt(Math.floor(data.chart.lagnaLongitude / 30));
  const moonSign = signKeyAt(Math.floor(moon.longitude / 30));
  const focus = data.personal?.focus ?? null;
  const pred = focus ? data.predictions[focus] : null;
  const keyMonth = data.personal?.keyMonth ?? null;
  let key: ReportSummary['keyMonth'] = null;
  if (keyMonth) {
    const cats = Object.values(data.predictions);
    const rating = pred
      ? (pred.monthly[keyMonth - 1] ?? 3)
      : Math.round(cats.reduce((s, p) => s + (p.monthly[keyMonth - 1] ?? 3), 0) / cats.length);
    const clamped = Math.min(5, Math.max(1, rating)) as 1 | 2 | 3 | 4 | 5;
    key = { name: monthLongName(keyMonth, 'en'), note: MONTH_NOTE[clamped][0] };
  }
  return {
    name: data.person.name.en,
    lagna: SIGN_NAMES[lagnaSign].en,
    moonSign: SIGN_NAMES[moonSign].en,
    nakshatra: NAKSHATRA_NAMES[nakshatraIndex(moon.longitude)]?.en ?? '',
    pada: padaOf(moon.longitude),
    focusLabel: focus ? LABEL[focus] : null,
    focusRating: pred?.rating ?? 0,
    bestMonths: pred ? pred.monthly.flatMap((r, i) => (r >= 4 ? [monthLongName(i + 1, 'en')] : [])) : [],
    keyMonth: key,
  };
}
