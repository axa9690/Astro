/**
 * Checks for the LLM personalization step, using a fake model (no network, no key).
 * Run: npm run check:personalize
 */
import { buildReport } from './build-report';
import { buildPrompts, personalizeConfigFromEnv, personalizeReport, type FetchLike, type PersonalizeConfig } from './personalize';
import type { ReportData } from '../types/report';

let failed = 0;
const check = (name: string, ok: boolean, extra = ''): void => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `  ${extra}`}`);
  if (!ok) failed++;
};

const person = { name: 'Ravi Kiran Sharma', gender: 'male' as const, birthDate: '1992-07-12', birthTime: '06:20', placeName: 'Hyderabad, Telangana', latitude: 17.385, longitude: 78.4867, timeZone: 'Asia/Kolkata' };
const answers = { focus: 'career', age: 'a31', decision: 'change', second: 'finances', practice: 'daily' } as never;
const adult = buildReport({ ...person, answers });
const teen = buildReport({ ...person, name: 'Aarav Teen', birthDate: '2010-05-01', answers: { ...(answers as object), age: 'u21' } as never });
const cfg = (provider: 'openai' | 'gemini', timeoutMs = 5000): PersonalizeConfig => ({ provider, apiKey: 'test-key-not-real', model: 'test-model', timeoutMs });

type Facts = { areas: Record<string, { verifiedFacts: { summaryDraft: string; foundation: string[]; timing: string[]; guidanceDraft: string[]; cautionDraft: string } }>; months: { month: number; verifiedSkyFacts: string }[] };

/** A fake model that rewrites the drafts it is given (prefixing them) so changes are visible. */
function fakeModel(tweak: (reply: { areas?: Record<string, unknown>[]; months?: Record<string, unknown>[] }) => void = () => {}, status = 200): { fetch: FetchLike; calls: { url: string; headers: Record<string, string>; body: string }[] } {
  const calls: { url: string; headers: Record<string, string>; body: string }[] = [];
  const fetchImpl: FetchLike = async (url, init) => {
    calls.push({ url, headers: init.headers, body: init.body });
    if (status !== 200) return { ok: false, status, json: async () => ({}) };
    const body = JSON.parse(init.body) as { messages?: { content: string }[]; contents?: { parts: { text: string }[] }[] };
    const user = JSON.parse(body.messages ? body.messages[1]!.content : body.contents![0]!.parts[0]!.text) as Facts;
    const pad = (xs: string[], n: number): string[] => Array.from({ length: n }, (_, i) => `Personal note: ${xs[i % Math.max(1, xs.length)] ?? ''}`.slice(0, 350));
    const reply: { areas?: Record<string, unknown>[]; months?: Record<string, unknown>[] } = {};
    if (user.areas) {
      reply.areas = Object.entries(user.areas).map(([key, a]) => ({
        key,
        summary: `Personal note: ${a.verifiedFacts.summaryDraft}`.slice(0, 330),
        foundation: pad(a.verifiedFacts.foundation, 3),
        timing: pad(a.verifiedFacts.timing, 3),
        guidance: pad(a.verifiedFacts.guidanceDraft, 2),
        caution: `Personal note: ${a.verifiedFacts.cautionDraft}`.slice(0, 330),
      }));
    }
    if (user.months) reply.months = user.months.map((m) => ({ month: m.month, note: `Personal note for ${m.month}: ${m.verifiedSkyFacts}`.slice(0, 520) }));
    tweak(reply);
    const text = JSON.stringify(reply);
    const payload = body.messages ? { choices: [{ message: { content: text } }] } : { candidates: [{ content: { parts: [{ text }] } }] };
    return { ok: true, status: 200, json: async () => payload };
  };
  return { fetch: fetchImpl, calls };
}

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
const run = (data: ReportData, lang: 'en' | 'te', c: PersonalizeConfig | null, f?: FetchLike) => personalizeReport(data, lang, { config: c, ...(f ? { fetchImpl: f } : {}), asOf: '2026-12-27' });

// 1. off by default
{
  const r = await run(adult, 'en', null);
  check('no config: data returned untouched, nothing sent', r.data === adult && r.report.areas === 'deterministic');
  check('env without provider is off', personalizeConfigFromEnv({}) === null);
  const warn = console.warn; console.warn = () => {};
  check('env with provider but no model is off', personalizeConfigFromEnv({ PERSONALIZE_PROVIDER: 'openai', OPENAI_API_KEY: 'x' }) === null);
  check('env with unknown provider is off', personalizeConfigFromEnv({ PERSONALIZE_PROVIDER: 'foo' }) === null);
  console.warn = warn;
  check('env with provider, key and model is on', personalizeConfigFromEnv({ PERSONALIZE_PROVIDER: 'gemini', GEMINI_API_KEY: 'k', PERSONALIZE_MODEL: 'm-1' })?.provider === 'gemini');
}

// 2. success path replaces only the requested language
{
  const m = fakeModel();
  const r = await run(adult, 'en', cfg('openai'), m.fetch);
  check('success: areas and months from the model', r.report.areas === 'model' && r.report.months === 'model', JSON.stringify(r.report));
  check('success: career summary rewritten (en)', r.data.predictions.career.summary.en.startsWith('Personal note:'));
  check('success: te text untouched', same(r.data.predictions.career.summary.te, adult.predictions.career.summary.te) && same(r.data.monthThemes[3]!.te, adult.monthThemes[3]!.te));
  check('success: month note rewritten', r.data.monthThemes[0]!.en.startsWith('Personal note for 1'));
  check('success: original object not mutated', !adult.predictions.career.summary.en.startsWith('Personal note'));
  check('success: ratings and Page 3 data unchanged', same(r.data.predictions.career.monthly, adult.predictions.career.monthly) && same(r.data.transits, adult.transits) && same(r.data.year, adult.year));
  check('two calls were made (areas, months)', m.calls.length === 2);
}

// 3. request shape and secrets
{
  const g = fakeModel();
  await run(adult, 'en', cfg('gemini'), g.fetch);
  const c = g.calls[0]!;
  check('gemini: key in header, not URL or body', c.headers['x-goog-api-key'] === 'test-key-not-real' && !c.url.includes('test-key') && !c.body.includes('test-key'));
  check('gemini: model in path', c.url.endsWith('/models/test-model:generateContent'));
  const o = fakeModel();
  await run(adult, 'en', cfg('openai'), o.fetch);
  check('openai: bearer header, json_schema response format', o.calls[0]!.headers.authorization === 'Bearer test-key-not-real' && o.calls[0]!.body.includes('"json_schema"') && !o.calls[0]!.body.includes('test-key'));
}

// 4. privacy of what is sent
{
  const p = buildPrompts(adult, 'en', '2026-12-27');
  const all = JSON.stringify(p);
  check('prompts contain no name, place or birth year', !/Ravi|Sharma|Hyderabad|Telangana|1992|06:20/.test(all));
  check('prompts carry the chart facts', all.includes('Mahadasha') && all.includes('verifiedFacts') && all.includes('houseFromLagna'));
}

// 5. failures keep deterministic text
{
  const r1 = await run(adult, 'en', cfg('openai'), fakeModel(() => {}, 500).fetch);
  check('http 500: deterministic, no throw', r1.report.areas === 'deterministic' && r1.report.months === 'deterministic' && same(r1.data, adult));
  const never: FetchLike = (_u, init) => new Promise((_res, rej) => init.signal?.addEventListener('abort', () => rej(Object.assign(new Error('aborted'), { name: 'TimeoutError' }))));
  const t0 = Date.now();
  const r2 = await run(adult, 'en', cfg('openai', 1000), never);
  check('timeout: deterministic after ~1 s', r2.report.areas === 'deterministic' && Date.now() - t0 < 4000 && r2.report.notes.some((n) => n.includes('timeout')));
  const bad: FetchLike = async () => ({ ok: true, status: 200, json: async () => ({ choices: [{ message: { content: 'not json' } }] }) });
  const r3 = await run(adult, 'en', cfg('openai'), bad);
  check('bad JSON: deterministic', r3.report.areas === 'deterministic' && same(r3.data, adult));
}

// 6. validation of content
{
  const inv = fakeModel((r) => { r.areas![0]!.summary = 'Your career peaks on 99 March after a long wait for you.'; });
  const r = await run(adult, 'en', cfg('openai'), inv.fetch);
  check('invented number: that summary keeps deterministic text, others replaced', same(r.data.predictions.career.summary, adult.predictions.career.summary) && r.data.predictions.finances.summary.en.startsWith('Personal note') && r.report.areas === 'partial', r.report.notes.join('|'));

  const sym = fakeModel((r) => { r.areas![1]!.caution = 'Be careful with money \u2192 avoid loans and guarantees this year please.'; });
  const rs = await run(adult, 'en', cfg('openai'), sym.fetch);
  check('symbol in text is rejected', same(rs.data.predictions.finances.caution, adult.predictions.finances.caution));

  const rate = fakeModel((r) => { r.areas![2]!.summary = 'Health looks steady this year, about 3/5 overall for you.'; });
  const rr = await run(adult, 'en', cfg('openai'), rate.fetch);
  check('printed rating is rejected', same(rr.data.predictions.health.summary, adult.predictions.health.summary));

  const wrong = fakeModel();
  const rw = await run(adult, 'te', cfg('openai'), wrong.fetch);
  check('English text returned for Telugu is rejected everywhere', rw.report.areas === 'deterministic' && rw.report.months === 'deterministic' && same(rw.data, adult));

  const dup = fakeModel((r) => { r.months![5]!.note = r.months![4]!.note; });
  const rd = await run(adult, 'en', cfg('openai'), dup.fetch);
  check('a repeated month note is rejected', rd.report.months === 'partial' && same(rd.data.monthThemes[5], adult.monthThemes[5]));

  const hl = fakeModel((r) => { r.months![2]!.note = `<<g:One>> <<c:Two>> <<i:Three>> <<g:Four>> ${r.months![2]!.note}`.slice(0, 500); });
  const rh = await run(adult, 'en', cfg('openai'), hl.fetch);
  check('more than 3 highlights is rejected', same(rh.data.monthThemes[2], adult.monthThemes[2]));

  const few = fakeModel((r) => { r.areas![0]!.foundation = ['Only one line is returned here for this block.']; });
  const rf = await run(adult, 'en', cfg('openai'), few.fetch);
  check('wrong line count keeps that block deterministic', same(rf.data.predictions.career.insight!.foundation, adult.predictions.career.insight!.foundation));
}

// 7. under 21
{
  const p = buildPrompts(teen, 'en', '2026-12-27');
  check('under 21: love is not requested or described', !/"love"/.test(p.areas.user) && p.areas.system.includes('under 21'));
  const m = fakeModel((r) => { r.areas![0]!.summary = 'A romantic partner may appear for you this year, so stay open to it.'; });
  const r = await run(teen, 'en', cfg('openai'), m.fetch);
  check('under 21: romantic wording is rejected', same(r.data.predictions.career.summary, teen.predictions.career.summary));
  check('under 21: the love block stays deterministic', same(r.data.predictions.love, teen.predictions.love));
}

if (failed) { console.error(`\n${failed} check(s) failed`); process.exit(1); }
console.log('\nAll personalization checks passed (fake model; no live API call was made).');
