/**
 * Font strategy for multi-script PDFs.
 *
 * - "embedded" (default): Noto fonts from the @fontsource packages (the same files Google Fonts serves),
 *   inlined as base64 @font-face. Works offline, deterministic in CI/Docker, no race with the network.
 * - "google": <link> to fonts.googleapis.com. Needs internet while rendering.
 *
 * Latin text always uses Noto Sans; the script font is only consulted for Indic glyphs
 * (the browser falls back per glyph), so digits and Latin words never render in a fallback face.
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import type { Lang } from './types/report';

export type FontMode = 'embedded' | 'google';

interface FontSpec {
  family: string;
  /** npm package that ships the woff2 files. */
  pkg: string;
  /** File-name stem, e.g. "noto-sans-telugu". */
  slug: string;
  /** Unicode subset inside the package, e.g. "telugu". */
  subset: string;
  /** Name used in the Google Fonts css2 URL. */
  googleName: string;
}

const WEIGHTS = [400, 600, 700] as const;

const LATIN: FontSpec = {
  family: 'Noto Sans',
  pkg: '@fontsource/noto-sans',
  slug: 'noto-sans',
  subset: 'latin',
  googleName: 'Noto+Sans',
};

/** Needed in every language: the fixed Sanskrit blessing and the Om sign are always Devanagari. */
const DEVANAGARI: FontSpec = {
  family: 'Noto Sans Devanagari',
  pkg: '@fontsource/noto-sans-devanagari',
  slug: 'noto-sans-devanagari',
  subset: 'devanagari',
  googleName: 'Noto+Sans+Devanagari',
};

const SCRIPT_FONTS: Record<Lang, FontSpec | null> = {
  en: null,
  te: {
    family: 'Noto Sans Telugu',
    pkg: '@fontsource/noto-sans-telugu',
    slug: 'noto-sans-telugu',
    subset: 'telugu',
    googleName: 'Noto+Sans+Telugu',
  },
  hi: {
    family: 'Noto Sans Devanagari',
    pkg: '@fontsource/noto-sans-devanagari',
    slug: 'noto-sans-devanagari',
    subset: 'devanagari',
    googleName: 'Noto+Sans+Devanagari',
  },
  ta: {
    family: 'Noto Sans Tamil',
    pkg: '@fontsource/noto-sans-tamil',
    slug: 'noto-sans-tamil',
    subset: 'tamil',
    googleName: 'Noto+Sans+Tamil',
  },
};

/** Indic scripts stack vowel signs above and below the line, so they need more leading. */
const LINE_HEIGHT: Record<Lang, number> = { en: 1.42, te: 1.55, hi: 1.5, ta: 1.47 };

/** Multiplier for long prose blocks. Tamil text runs ~25% longer than English at the same size. */
const PROSE_SCALE: Record<Lang, number> = { en: 1, te: 1, hi: 1, ta: 0.88 };

const require = createRequire(import.meta.url);
const cache = new Map<string, string>();

function woff2Base64(spec: FontSpec, weight: number): string {
  const file = `${spec.slug}-${spec.subset}-${weight}-normal.woff2`;
  const hit = cache.get(file);
  if (hit) return hit;
  const pkgJson = require.resolve(`${spec.pkg}/package.json`);
  const full = path.join(path.dirname(pkgJson), 'files', file);
  const b64 = readFileSync(full).toString('base64');
  cache.set(file, b64);
  return b64;
}

function embeddedCss(spec: FontSpec): string {
  return WEIGHTS.map(
    (w) =>
      `@font-face{font-family:'${spec.family}';font-style:normal;font-weight:${w};font-display:block;` +
      `src:url(data:font/woff2;base64,${woff2Base64(spec, w)}) format('woff2');}`,
  ).join('\n');
}

export interface FontSetup {
  /** HTML to place inside <head>. */
  head: string;
  /** Value for the CSS `font-family` property. */
  stack: string;
  lineHeight: number;
  /** Multiplier applied to paragraph-sized text so every language fits the fixed A4 pages. */
  proseScale: number;
  /** Family names that must report status "loaded" before printing. */
  families: string[];
}

export function buildFonts(lang: Lang, mode: FontMode = 'embedded'): FontSetup {
  const script = SCRIPT_FONTS[lang];
  const specs = [LATIN, ...(script ? [script] : []), ...(script?.family === DEVANAGARI.family ? [] : [DEVANAGARI])];
  const stack = [...specs.map((s) => `'${s.family}'`), 'sans-serif'].join(', ');

  let head: string;
  if (mode === 'embedded') {
    head = `<style id="embedded-fonts">\n${specs.map(embeddedCss).join('\n')}\n</style>`;
  } else {
    const families = specs.map((s) => `family=${s.googleName}:wght@${WEIGHTS.join(';')}`).join('&');
    head =
      `<link rel="preconnect" href="https://fonts.googleapis.com">` +
      `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>` +
      `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families}&display=block">`;
  }

  return {
    head,
    stack,
    lineHeight: LINE_HEIGHT[lang],
    proseScale: PROSE_SCALE[lang],
    families: specs.map((s) => s.family),
  };
}
