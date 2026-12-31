/**
 * Public entry point of the panchangam-pdf-core module.
 *
 *   import { renderPanchangamPdf, validateReport } from 'panchangam-pdf-core';
 *   const { pdf } = await renderPanchangamPdf(reportData, 'te');
 *
 * The module only turns a `ReportData` object into a PDF. It has no DB, auth or payment code.
 */
import type { Browser } from 'playwright';
import { generateReportPdf, launchBrowser, type RenderOptions, type RenderResult } from './generate-pdf';
import { validateReport, type Lang, type ReportData } from './types/report';

export { generateReportPdf, launchBrowser, renderHtml } from './generate-pdf';
export type { RenderOptions, RenderResult } from './generate-pdf';
export { buildViewModel, expectedPageCount, pageCountFor, TOTAL_PAGES } from './view-model';
export { LANGS, validateReport } from './types/report';
export type * from './types/report';
export { ADULT_AGE, isAdult } from './astro';

/**
 * One-call helper: validate, launch Chromium, render one language, close Chromium.
 * For many reports, launch one browser yourself and call `generateReportPdf()` repeatedly.
 */
export async function renderPanchangamPdf(data: ReportData, lang: Lang, opts: RenderOptions = {}): Promise<RenderResult> {
  validateReport(data);
  const browser = await launchBrowser();
  try {
    return await generateReportPdf(browser, data, lang, opts);
  } finally {
    await browser.close();
  }
}

/** Render several languages with a single browser launch. */
export async function renderPanchangamPdfs(
  data: ReportData,
  langs: readonly Lang[],
  opts: RenderOptions = {},
): Promise<Record<Lang, RenderResult>> {
  validateReport(data);
  const browser: Browser = await launchBrowser();
  try {
    const out = {} as Record<Lang, RenderResult>;
    for (const lang of langs) out[lang] = await generateReportPdf(browser, data, lang, opts);
    return out;
  } finally {
    await browser.close();
  }
}
