/** Checks for the Rashi Phala lookup: no silent defaults, loud failures. Run: npx tsx src/engine/check-rashi.ts */
import { rashiPhalaFor, type RashiPhalaFile } from './rashi-phala';
import { SIGN_KEYS } from '../types/report';

let failed = 0;
const check = (name: string, ok: boolean): void => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`);
  if (!ok) failed++;
};
const throws = (f: () => unknown): boolean => {
  try { f(); return false; } catch { return true; }
};

const values = Object.fromEntries(SIGN_KEYS.map((k) => [k, null])) as RashiPhalaFile['values'];
const file: RashiPhalaFile = { samvatsara: 'Plavanga', verified: true, source: 'test fixture', values: { ...values, karka: { aadayam: 2, vyayam: 5, rajapujyam: 7, avamanam: 1 }, mesha: { aadayam: 14, vyayam: 14, rajapujyam: 3, avamanam: 6 } } };

const warn = console.warn;
const logged: string[] = [];
console.warn = (m: unknown) => { logged.push(String(m)); };
try {
  check('karka returns its own entry', JSON.stringify(rashiPhalaFor('karka', file, {})) === '{"aadayam":2,"vyayam":5,"rajapujyam":7,"avamanam":1}');
  check('mesha returns a different entry', rashiPhalaFor('mesha', file, {})?.aadayam === 14);
  check('a missing sign returns null, never 8/11/4/3', rashiPhalaFor('simha', file, {}) === null);
  check('a missing sign logs a warning', logged.some((m) => m.includes('"simha"')));
  check('RASHI_PHALA_STRICT=1 throws for a missing sign', throws(() => rashiPhalaFor('simha', file, { RASHI_PHALA_STRICT: '1' })));
  check('an unknown sign key throws', throws(() => rashiPhalaFor('leo' as never, file, {})));
  check('a non-integer value throws', throws(() => rashiPhalaFor('karka', { ...file, values: { ...file.values, karka: { aadayam: 2.5, vyayam: 5, rajapujyam: 7, avamanam: 1 } } }, {})));
  check('a value above 14 throws', throws(() => rashiPhalaFor('karka', { ...file, values: { ...file.values, karka: { aadayam: 2, vyayam: 15, rajapujyam: 7, avamanam: 1 } } }, {})));
  check('unverified file still returns values but warns', (() => { const n = logged.length; const r = rashiPhalaFor('karka', { ...file, verified: false }, {}); return r !== null && logged.length > n; })());
} finally {
  console.warn = warn;
}
if (failed) { console.error(`${failed} check(s) failed`); process.exit(1); }
