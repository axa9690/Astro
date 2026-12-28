/**
 * Prints the exact prompts the personalization step would send, for the mock chart or any ReportData file.
 *   npm run prompt:show -- --lang=en [--data=path.json] [--part=areas|months]
 * Nothing is sent anywhere; the prompts contain chart facts only (no name, birth date, place or contact).
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { LANGS, type Lang, type ReportData } from '../types/report';
import { buildPrompts } from './personalize';

const flag = (name: string): string | undefined => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const lang = (flag('lang') ?? 'en') as Lang;
if (!(LANGS as readonly string[]).includes(lang)) throw new Error(`--lang must be one of ${LANGS.join(', ')}`);
const data = JSON.parse(await readFile(path.resolve(flag('data') ?? 'src/data/mock-chart.json'), 'utf8')) as ReportData;
const prompts = buildPrompts(data, lang, new Date().toISOString().slice(0, 10));
for (const part of ['areas', 'months'] as const) {
  if (flag('part') && flag('part') !== part) continue;
  console.log(`\n==================== ${part.toUpperCase()}: SYSTEM PROMPT ====================\n${prompts[part].system}`);
  console.log(`\n==================== ${part.toUpperCase()}: USER MESSAGE (chart facts as JSON) ====================\n${prompts[part].user}`);
}
