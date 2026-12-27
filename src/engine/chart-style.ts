/**
 * Picks the chart layout (South or North Indian) from the birth place, so the form does not have to ask.
 * Pure function, no I/O. South Indian for AP, Telangana, Tamil Nadu, Karnataka, Kerala (and Puducherry);
 * North Indian for the rest of India and for everywhere else.
 */
import type { ChartStyle } from '../types/report';

const SOUTH_STATES: readonly string[] = ['andhra pradesh', 'telangana', 'tamil nadu', 'karnataka', 'kerala', 'puducherry', 'pondicherry'];

/** Other Indian states and union territories. A place that names one of these is never guessed from coordinates. */
const OTHER_INDIA: readonly string[] = [
  'maharashtra', 'goa', 'gujarat', 'rajasthan', 'madhya pradesh', 'chhattisgarh', 'odisha', 'orissa', 'west bengal', 'bihar', 'jharkhand',
  'uttar pradesh', 'uttarakhand', 'himachal pradesh', 'punjab', 'haryana', 'delhi', 'jammu and kashmir', 'ladakh', 'chandigarh',
  'assam', 'meghalaya', 'manipur', 'mizoram', 'nagaland', 'tripura', 'arunachal pradesh', 'sikkim',
  'andaman and nicobar islands', 'dadra and nagar haveli and daman and diu', 'lakshadweep',
];

export interface PlaceHint {
  placeName: string;
  latitude: number;
  longitude: number;
  timeZone: string;
}

const norm = (s: string): string => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();

export function detectChartStyle(p: PlaceHint): ChartStyle {
  // 1. "City, State" (what the website's city search fills in).
  for (const part of p.placeName.split(',').map(norm).reverse()) {
    if (SOUTH_STATES.includes(part)) return 'south';
    if (OTHER_INDIA.includes(part)) return 'north';
  }
  // 2. Free-typed place in India: use coordinates (Deccan and the south). Anywhere else: North Indian.
  const inIndia = p.timeZone === 'Asia/Kolkata' || p.timeZone === 'Asia/Calcutta';
  if (inIndia && p.latitude <= 19 && p.latitude >= 7.5 && p.longitude >= 74 && p.longitude <= 85) return 'south';
  return 'north';
}
