/** Regression check for the chart engine: `npm run check:engine`. No browser needed. */
import { buildReport } from './build-report';
import { validateReport } from '../types/report';

const r = buildReport({
  name: 'Ravi Kiran Sharma', gender: 'male', birthDate: '1992-07-12', birthTime: '06:20',
  placeName: 'Hyderabad, Telangana', latitude: 17.385, longitude: 78.4867, timeZone: 'Asia/Kolkata',
});
validateReport(r);

const near = (a: number, b: number, tol: number): boolean => Math.abs(a - b) <= tol;
const lon = (p: string): number => r.chart.planets.find((x) => x.planet === p)!.longitude;
const checks: [string, boolean][] = [
  ['lagna ≈ Karka 2°18′', near(r.chart.lagnaLongitude, 92.3, 0.1)],
  ['Sun ≈ Mithuna 26°11′', near(lon('sun'), 86.18, 0.05)],
  ['Moon ≈ Vrischika 25°18′', near(lon('moon'), 235.3, 0.05)],
  ['Saturn retrograde', r.chart.planets.find((x) => x.planet === 'saturn')!.retrograde],
  ['panchangam: Shukla Trayodashi, Ashadha, Brahma, Kaulava, Angirasa',
    r.birthPanchangam.tithi.en === 'Trayodashi' && r.birthPanchangam.paksha.en === 'Waxing (Shukla)' && r.birthPanchangam.masa.en === 'Ashadha' &&
    r.birthPanchangam.yoga.en === 'Brahma' && r.birthPanchangam.karana.en === 'Kaulava' && r.birthPanchangam.samvatsara.en === 'Angirasa'],
  ['vara = Sunday', r.birthPanchangam.vara.en.startsWith('Sunday')],
  ['dasha: Sun mahadasha, Rahu then Jupiter', r.dasha.mahadasha === 'sun' && r.dasha.antardashas.map((a) => a.planet).join() === 'rahu,jupiter'],
  ['2027 year: Plavanga, Ugadi 7 Apr, Raja Mercury', r.year.samvatsara.en === 'Plavanga' && r.year.ugadi === '2027-04-07' && r.year.raja === 'mercury'],
  ['Saturn ingress to Mesha on 2027-06-03', r.transits.saturn.segments.some((s) => s.sign === 'mesha' && s.from === '2027-06-03')],
  ['Jupiter in Karka from 2027-01-25', r.transits.jupiter.segments.some((s) => s.sign === 'karka' && s.from === '2027-01-25')],
];
let failed = 0;
for (const [name, ok] of checks) {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`);
  if (!ok) failed++;
}
if (failed) process.exit(1);
