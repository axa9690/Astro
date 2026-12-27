/**
 * Birth-chart SVG generators (South Indian + North Indian).
 * Pure string builders: no fonts are embedded here, text inherits the page font.
 */
import type { PlanetKey } from './types/report';

export interface ChartPlacement {
  planet: PlanetKey;
  /** 0 = Mesha … 11 = Meena. */
  signIdx: number;
  retrograde: boolean;
}

export interface ChartInput {
  /** 0 = Mesha … 11 = Meena. */
  lagnaSignIdx: number;
  placements: ChartPlacement[];
  /** Short label for a planet (already localized). */
  abbr: (p: PlanetKey) => string;
  lagnaLabel: string;
  /** Colour for a planet label. */
  color: (p: PlanetKey) => string;
  /** Full localized sign name by index (South Indian chart). */
  signName: (idx: number) => string;
  centerTitle: string;
  centerSub: string;
}

const INDIGO = '#2B2371';
const INDIGO_DARK = '#17133F';
const SAFFRON_SOFT = '#FBE3BF';
const GOLD = '#C9962E';
const MUTED = '#7A7494';
const PAPER = '#FFFDF7';

const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Items (planet labels) that sit in a given sign, lagna first. */
function itemsInSign(input: ChartInput, signIdx: number): { text: string; color: string }[] {
  const items: { text: string; color: string }[] = [];
  if (input.lagnaSignIdx === signIdx) items.push({ text: input.lagnaLabel, color: INDIGO_DARK });
  for (const p of input.placements) {
    if (p.signIdx !== signIdx) continue;
    const base = input.abbr(p.planet);
    items.push({ text: p.retrograde ? `(${base})` : base, color: input.color(p.planet) });
  }
  return items;
}

/** Lay items out in rows of at most `perRow`, centred on (cx, cy). */
function itemsSvg(items: { text: string; color: string }[], cx: number, cy: number, perRow = 3, size = 13): string {
  if (items.length === 0) return '';
  const rows: { text: string; color: string }[][] = [];
  for (let i = 0; i < items.length; i += perRow) rows.push(items.slice(i, i + perRow));
  const lineH = size + 3;
  const startY = cy - ((rows.length - 1) * lineH) / 2;
  return rows
    .map((row, r) => {
      const y = startY + r * lineH;
      const spans = row
        .map((it) => `<tspan fill="${it.color}" dx="3">${esc(it.text)}</tspan>`)
        .join('');
      return `<text x="${cx}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="${size}" font-weight="700">${spans}</text>`;
    })
    .join('');
}

// ───────────────────────── South Indian ─────────────────────────

/** [col, row] of each sign (0 = Mesha) in the fixed 4×4 South Indian layout. */
const SOUTH_POS: ReadonlyArray<readonly [number, number]> = [
  [1, 0], // Mesha
  [2, 0], // Vrishabha
  [3, 0], // Mithuna
  [3, 1], // Karka
  [3, 2], // Simha
  [3, 3], // Kanya
  [2, 3], // Tula
  [1, 3], // Vrischika
  [0, 3], // Dhanu
  [0, 2], // Makara
  [0, 1], // Kumbha
  [0, 0], // Meena
];

export function southIndianChartSvg(input: ChartInput): string {
  const cell = 100;
  const parts: string[] = [];
  parts.push(`<rect x="0" y="0" width="400" height="400" fill="${PAPER}"/>`);

  for (let s = 0; s < 12; s++) {
    const pos = SOUTH_POS[s];
    if (!pos) continue;
    const [col, row] = pos;
    const x = col * cell;
    const y = row * cell;
    const isLagna = s === input.lagnaSignIdx;
    parts.push(
      `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="${isLagna ? SAFFRON_SOFT : 'none'}" stroke="${INDIGO}" stroke-width="2"/>`,
    );
    if (isLagna) {
      // Traditional diagonal mark in the lagna cell's corner.
      parts.push(`<line x1="${x + 2}" y1="${y + 26}" x2="${x + 26}" y2="${y + 2}" stroke="${INDIGO}" stroke-width="2"/>`);
    }
    parts.push(
      `<text x="${x + cell - 6}" y="${y + cell - 7}" text-anchor="end" font-size="9.5" fill="${MUTED}">${esc(input.signName(s))}</text>`,
    );
    parts.push(itemsSvg(itemsInSign(input, s), x + cell / 2, y + cell / 2 - 3));
  }

  // Merged centre block with a small sun-disc motif.
  parts.push(`<rect x="100" y="100" width="200" height="200" fill="${INDIGO_DARK}" stroke="${INDIGO}" stroke-width="2"/>`);
  parts.push(`<circle cx="200" cy="162" r="30" fill="none" stroke="${GOLD}" stroke-width="1.5"/>`);
  parts.push(`<circle cx="200" cy="162" r="20" fill="none" stroke="#F08A24" stroke-width="1.5"/>`);
  parts.push(`<circle cx="200" cy="162" r="9" fill="#F08A24"/>`);
  parts.push(
    `<text x="200" y="228" text-anchor="middle" font-size="17" font-weight="700" fill="#F7D98B">${esc(input.centerTitle)}</text>`,
  );
  parts.push(`<text x="200" y="252" text-anchor="middle" font-size="11" fill="#D9D4F0">${esc(input.centerSub)}</text>`);

  return svgWrap(parts.join(''));
}

// ───────────────────────── North Indian ─────────────────────────

interface NorthHouse {
  poly: string;
  planets: readonly [number, number];
  num: readonly [number, number];
}

/** House 1 is the top diamond; houses then run anticlockwise. */
const NORTH_HOUSES: readonly NorthHouse[] = [
  { poly: '100,100 200,0 300,100 200,200', planets: [200, 95], num: [200, 168] },
  { poly: '0,0 200,0 100,100', planets: [100, 36], num: [100, 78] },
  { poly: '0,0 0,200 100,100', planets: [36, 100], num: [78, 100] },
  { poly: '0,200 100,100 200,200 100,300', planets: [92, 200], num: [160, 200] },
  { poly: '0,200 0,400 100,300', planets: [36, 300], num: [78, 300] },
  { poly: '0,400 200,400 100,300', planets: [100, 364], num: [100, 322] },
  { poly: '100,300 200,400 300,300 200,200', planets: [200, 305], num: [200, 232] },
  { poly: '200,400 400,400 300,300', planets: [300, 364], num: [300, 322] },
  { poly: '400,400 400,200 300,300', planets: [364, 300], num: [322, 300] },
  { poly: '400,200 300,300 200,200 300,100', planets: [308, 200], num: [240, 200] },
  { poly: '400,200 400,0 300,100', planets: [364, 100], num: [322, 100] },
  { poly: '400,0 200,0 300,100', planets: [300, 36], num: [300, 78] },
];

export function northIndianChartSvg(input: ChartInput): string {
  const parts: string[] = [];
  parts.push(`<rect x="0" y="0" width="400" height="400" fill="${PAPER}"/>`);

  NORTH_HOUSES.forEach((h, i) => {
    const signIdx = (input.lagnaSignIdx + i) % 12;
    parts.push(
      `<polygon points="${h.poly}" fill="${i === 0 ? SAFFRON_SOFT : 'none'}" stroke="${INDIGO}" stroke-width="2" stroke-linejoin="round"/>`,
    );
    parts.push(
      `<text x="${h.num[0]}" y="${h.num[1]}" text-anchor="middle" dominant-baseline="central" font-size="11" fill="${MUTED}">${signIdx + 1}</text>`,
    );
    parts.push(itemsSvg(itemsInSign(input, signIdx), h.planets[0], h.planets[1], 3, 12));
  });

  return svgWrap(parts.join(''));
}

function svgWrap(inner: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3 -3 406 406" width="100%" height="100%" role="img">${inner}</svg>`;
}
