/**
 * Standalone PDF generator for the 2027 Panchangam report.
 *
 *   tsx src/generate-pdf.ts --lang=en|te|hi|ta|all [--data=path.json] [--out=dir]
 *                           [--fonts=embedded|google] [--chart=south|north] [--html] [--personalize]
 *
 * No database, auth or payment code lives here: it only turns a `ReportData` JSON into PDFs.
 * The same functions are exported so a future API layer can call `generateReportPdf()` directly.
 */
import { personalizeReport } from './engine/personalize';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import Handlebars from 'handlebars';
import { chromium, type Browser, type Page } from 'playwright';
import { buildFonts, type FontMode, type FontSetup } from './fonts';
import { LOCALES } from './i18n';
import { LANGS, validateReport, type ChartStyle, type Lang, type ReportData } from './types/report';
import { buildViewModel, expectedPageCount } from './view-model';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_DATA = path.join(ROOT, 'src/data/mock-chart.json');
const TEMPLATE_PATH = path.join(ROOT, 'src/templates/report.html');
const DEFAULT_OUT = path.join(ROOT, 'out');
const PARTIALS_DIR = path.join(ROOT, 'src/templates/partials');
const LOGO_PATH = path.join(ROOT, 'src/assets/logo.png');
const PX_PER_MM = 96 / 25.4;

// ───────────────────────── Public API ─────────────────────────

export interface RenderOptions {
  fontMode?: FontMode;
  chartStyle?: ChartStyle;
  /** "YYYY-MM-DD" used for the 21+ check on the love section. Defaults to today. */
  asOf?: string;
  /** Starting compaction level per page number (0 = full text). Raised automatically when a page overflows. */
  compact?: Readonly<Record<number, number>>;
}

const MAX_COMPACT = 6;

export interface RenderResult {
  pdf: Buffer;
  html: string;
  pages: number;
  warnings: string[];
}

let logoCache: string | undefined;
/** The Tara Astro Kundli logo as a data URI, embedded once in the page CSS so the PDF stays offline and deterministic. */
async function logoDataUri(): Promise<string> {
  logoCache ??= `data:image/png;base64,${(await readFile(LOGO_PATH)).toString('base64')}`;
  return logoCache;
}

/** Pure: data + language → complete HTML document string. */
export async function renderHtml(data: ReportData, lang: Lang, opts: RenderOptions = {}): Promise<string> {
  const fonts: FontSetup = buildFonts(lang, opts.fontMode ?? 'embedded');
  const vm = buildViewModel(data, lang, {
    fonts,
    ...(opts.chartStyle ? { chartStyle: opts.chartStyle } : {}),
    ...(opts.asOf ? { asOf: opts.asOf } : {}),
    ...(opts.compact ? { compact: opts.compact } : {}),
  });
  const hbs = Handlebars.create();
  for (const file of await readdir(PARTIALS_DIR)) {
    if (file.endsWith('.html')) {
      hbs.registerPartial(file.replace(/\.html$/, ''), await readFile(path.join(PARTIALS_DIR, file), 'utf8'));
    }
  }
  const source = await readFile(TEMPLATE_PATH, 'utf8');
  return hbs.compile(source)({ ...vm, logoUri: await logoDataUri() });
}

/** Launch Chromium. Set CHROMIUM_PATH (and optionally CHROMIUM_ARGS) to use a custom binary. */
export async function launchBrowser(): Promise<Browser> {
  const executablePath = process.env['CHROMIUM_PATH'];
  const args = (process.env['CHROMIUM_ARGS'] ?? '').split(' ').filter(Boolean);
  try {
    return await chromium.launch({ ...(executablePath ? { executablePath } : {}), args });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`Could not launch Chromium. Run "npm run setup" (playwright install chromium) first.\n${msg}`);
  }
}

/** Render one language to a PDF using an already-launched browser. */
export async function generateReportPdf(
  browser: Browser,
  data: ReportData,
  lang: Lang,
  opts: RenderOptions = {},
): Promise<RenderResult> {
  // Text length varies with the chart and the language. A page that would clip is retried with fewer lines on that page only.
  const compact: Record<number, number> = { ...(opts.compact ?? {}) };
  let result = await renderOnce(browser, data, lang, { ...opts, compact });
  for (let round = 0; round < MAX_COMPACT; round++) {
    const clipped = [...result.warnings.join('\n').matchAll(/Page (\d+) content overflows/g)].map((m) => Number(m[1]));
    if (clipped.length === 0) break;
    for (const n of clipped) compact[n] = (compact[n] ?? 0) + 1;
    result = await renderOnce(browser, data, lang, { ...opts, compact });
  }
  return result;
}

async function renderOnce(
  browser: Browser,
  data: ReportData,
  lang: Lang,
  opts: RenderOptions,
): Promise<RenderResult> {
  const mode = opts.fontMode ?? 'embedded';
  const html = await renderHtml(data, lang, opts);
  const fonts = buildFonts(lang, mode);
  const warnings: string[] = [];

  const context = await browser.newContext({ locale: LOCALES[lang] });
  try {
    const page = await context.newPage();
    await page.emulateMedia({ media: 'print' });
    await page.setContent(html, { waitUntil: mode === 'google' ? 'networkidle' : 'load' });

    // 1. Wait for every web font to finish loading before printing.
    await page.evaluateHandle('document.fonts.ready');

    // 2. Fail loudly if a font could not be loaded or glyphs fell back to a system font.
    warnings.push(...(await checkFonts(page, fonts)));

    // 3. Warn if any fixed-size page overflowed (content would be clipped).
    warnings.push(...(await checkOverflow(page)));

    const pdf = await page.pdf({
      preferCSSPageSize: true,
      printBackground: true,
      displayHeaderFooter: false,
    });
    const pages = countPdfPages(pdf);
    const expected = expectedPageCount(data, opts.asOf);
    if (pages !== expected) warnings.push(`Expected ${expected} pages but the PDF has ${pages}`);

    return { pdf, html, pages, warnings };
  } finally {
    await context.close();
  }
}

// ───────────────────────── Checks ─────────────────────────

async function checkFonts(page: Page, fonts: FontSetup): Promise<string[]> {
  const problems: string[] = [];

  const faces = await page.evaluate(() =>
    [...document.fonts].map((f) => ({ family: f.family.replace(/["']/g, ''), status: f.status })),
  );
  for (const family of fonts.families) {
    const mine = faces.filter((f) => f.family === family);
    if (mine.some((f) => f.status === 'error')) throw new Error(`Font "${family}" failed to load`);
    if (!mine.some((f) => f.status === 'loaded')) throw new Error(`Font "${family}" was never loaded`);
  }

  // Chromium reports which font actually drew each element's glyphs.
  // Any non-custom font with glyphs means a system fallback was used (tofu risk).
  const client = await page.context().newCDPSession(page);
  try {
    await client.send('DOM.enable');
    await client.send('CSS.enable');
    const { root } = await client.send('DOM.getDocument', { depth: 0 });
    const { nodeIds } = await client.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '.page *' });

    const fallback = new Map<string, number>();
    for (let i = 0; i < nodeIds.length; i += 40) {
      const batch = nodeIds.slice(i, i + 40);
      const results = await Promise.all(
        batch.map((nodeId) => client.send('CSS.getPlatformFontsForNode', { nodeId }).catch(() => ({ fonts: [] }))),
      );
      for (const { fonts: used } of results) {
        for (const f of used) {
          if (!f.isCustomFont && f.glyphCount > 0) fallback.set(f.familyName, (fallback.get(f.familyName) ?? 0) + f.glyphCount);
        }
      }
    }
    for (const [family, glyphs] of fallback) {
      problems.push(`System fallback font "${family}" drew ${glyphs} glyph(s): possible missing characters (tofu)`);
    }
  } finally {
    await client.detach().catch(() => undefined);
  }
  return problems;
}

async function checkOverflow(page: Page): Promise<string[]> {
  const sizes = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('.page')].map((el, i) => ({
      page: i + 1,
      y: el.scrollHeight - el.clientHeight,
      x: el.scrollWidth - el.clientWidth,
    })),
  );
  return sizes
    .filter((s) => s.y > 1 || s.x > 1)
    .map((s) => `Page ${s.page} content overflows by ${(Math.max(s.y, s.x) / PX_PER_MM).toFixed(1)}mm and will be clipped`);
}

/** Counts page objects in a Chromium-produced PDF (good enough for a sanity check). */
function countPdfPages(pdf: Buffer): number {
  const text = pdf.toString('latin1');
  return (text.match(/\/Type\s*\/Page(?![s\w])/g) ?? []).length;
}

// ───────────────────────── CLI ─────────────────────────

interface CliOptions {
  langs: Lang[];
  dataPath: string;
  outDir: string;
  render: RenderOptions;
  writeHtml: boolean;
  personalize: boolean;
}

function parseArgs(argv: string[]): CliOptions {
  const flag = (name: string): string | undefined =>
    argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);

  const langArg = flag('lang') ?? 'en';
  const langs: Lang[] =
    langArg === 'all' ? [...LANGS] : langArg.split(',').map((l) => assertLang(l.trim()));

  const fonts = flag('fonts') ?? 'embedded';
  if (fonts !== 'embedded' && fonts !== 'google') throw new Error(`--fonts must be embedded|google, got "${fonts}"`);

  const chart = flag('chart');
  if (chart !== undefined && chart !== 'south' && chart !== 'north') throw new Error(`--chart must be south|north`);

  return {
    langs,
    dataPath: path.resolve(flag('data') ?? DEFAULT_DATA),
    outDir: path.resolve(flag('out') ?? DEFAULT_OUT),
    render: {
      fontMode: fonts,
      ...(chart ? { chartStyle: chart } : {}),
      ...(flag('as-of') ? { asOf: flag('as-of') as string } : {}),
    },
    writeHtml: argv.includes('--html'),
    personalize: argv.includes('--personalize'),
  };
}

function assertLang(value: string): Lang {
  if ((LANGS as readonly string[]).includes(value)) return value as Lang;
  throw new Error(`Unsupported --lang "${value}". Use one of: ${LANGS.join(', ')}, all`);
}

async function main(): Promise<void> {
  const cli = parseArgs(process.argv.slice(2));
  const data = JSON.parse(await readFile(cli.dataPath, 'utf8')) as ReportData;
  validateReport(data);
  await mkdir(cli.outDir, { recursive: true });

  const browser = await launchBrowser();
  let failed = false;
  try {
    for (const lang of cli.langs) {
      const started = Date.now();
      let input = data;
      if (cli.personalize) {
        const done = await personalizeReport(data, lang);
        input = done.data;
        console.log(`    personalize [${lang}] areas=${done.report.areas} months=${done.report.months}${done.report.notes.length ? ` (${done.report.notes.length} notes)` : ''}`);
      }
      const result = await generateReportPdf(browser, input, lang, cli.render);
      const file = path.join(cli.outDir, `report-${lang}.pdf`);
      await writeFile(file, result.pdf);
      if (cli.writeHtml) await writeFile(path.join(cli.outDir, `report-${lang}.html`), result.html);

      const kb = Math.round(result.pdf.length / 1024);
      console.log(`OK  ${path.relative(process.cwd(), file)}  (${result.pages} pages, ${kb} KB, ${Date.now() - started} ms)`);
      for (const w of result.warnings) {
        failed = true;
        console.warn(`    WARN [${lang}] ${w}`);
      }
    }
  } finally {
    await browser.close();
  }
  if (failed) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err: unknown) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
