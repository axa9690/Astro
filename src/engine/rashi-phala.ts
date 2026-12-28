/**
 * Rashi Phala (Aadayam / Vyayam / Raja Pujyam / Avamanam) lookup, keyed by Moon sign.
 *
 * The numbers are NOT calculated here: they are copied from a printed Ugadi Panchangam into
 * `src/data/rashi-phala-2027.json`. This module never invents a value:
 *  - a sign whose entry is `null` returns `null` (page 2 then leaves the block out) and logs a warning once;
 *  - with RASHI_PHALA_STRICT=1 a missing entry throws instead, so a launch build cannot go out without them;
 *  - entries that are present but not whole numbers 0-14 always throw;
 *  - while the file says `"verified": false`, present values still print but a warning is logged once.
 */
import table from '../data/rashi-phala-2027.json' with { type: 'json' };
import { SIGN_KEYS, type RashiPhala, type SignKey } from '../types/report';

export interface RashiPhalaFile {
  samvatsara: string;
  verified: boolean;
  source: string;
  values: Record<string, RashiPhala | null | undefined>;
}

const warned = new Set<string>();
const warnOnce = (key: string, message: string): void => {
  if (warned.has(key)) return;
  warned.add(key);
  console.warn(`[rashi-phala] ${message}`);
};

const FIELDS = ['aadayam', 'vyayam', 'rajapujyam', 'avamanam'] as const;

export function rashiPhalaFor(sign: SignKey, file: RashiPhalaFile = table as unknown as RashiPhalaFile, env: NodeJS.ProcessEnv = process.env): RashiPhala | null {
  if (!SIGN_KEYS.includes(sign)) throw new Error(`rashi-phala: unknown Moon sign key "${String(sign)}"`);
  const entry = file.values[sign];
  if (entry === undefined || entry === null) {
    const msg = `no ${file.samvatsara} value for "${sign}" in src/data/rashi-phala-2027.json`;
    if (env.RASHI_PHALA_STRICT === '1') throw new Error(`rashi-phala: ${msg} (RASHI_PHALA_STRICT=1)`);
    warnOnce(`missing:${sign}`, `${msg}; page 2 leaves the Rashi Phala block out instead of printing made-up numbers.`);
    return null;
  }
  for (const f of FIELDS) {
    const v = entry[f];
    if (!Number.isInteger(v) || v < 0 || v > 14) throw new Error(`rashi-phala: ${sign}.${f} must be a whole number from 0 to 14, got ${String(v)}`);
  }
  if (!file.verified) warnOnce('unverified', 'values in src/data/rashi-phala-2027.json are marked "verified": false; check them against a printed Panchangam before launch.');
  return { aadayam: entry.aadayam, vyayam: entry.vyayam, rajapujyam: entry.rajapujyam, avamanam: entry.avamanam };
}
