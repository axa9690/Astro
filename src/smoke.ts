/** Smoke test of the public API: `npm run smoke` (needs Chromium). */
import { readFile } from 'node:fs/promises';
import { renderPanchangamPdf, TOTAL_PAGES, type ReportData } from './index';

const data = JSON.parse(await readFile(new URL('./data/mock-chart.json', import.meta.url), 'utf8')) as ReportData;
const { pdf, pages, warnings } = await renderPanchangamPdf(data, 'en');
if (pages !== TOTAL_PAGES || warnings.length || pdf.length < 10_000) {
  console.error('SMOKE FAIL', { pages, warnings, bytes: pdf.length });
  process.exit(1);
}
console.log(`SMOKE OK  ${pages} pages, ${(pdf.length / 1024).toFixed(0)} KB`);
