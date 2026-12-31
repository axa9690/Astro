/**
 * Optional LLM personalization for pages 4-6 (areas and month notes).
 *
 * Off by default. Turn it on with environment variables (nothing is read from the request):
 *   PERSONALIZE_PROVIDER = gemini | openai          (unset or "off" = deterministic text only)
 *   GEMINI_API_KEY / OPENAI_API_KEY                 (the key for the chosen provider)
 *   PERSONALIZE_MODEL                               (required; no default, so a retired model name cannot linger)
 *   PERSONALIZE_TIMEOUT_MS                          (optional, default 40000)
 *
 * What is sent: computed chart facts only (signs, houses, dignities, dasha, transit dates, monthly strength words,
 * the deterministic draft sentences, the quiz concern as a category). Never the name, birth date, place, contact or free text.
 * What comes back is checked before use (schema, length, language script, no invented numbers, no symbols,
 * nothing romantic for under-21s). Any block that fails the checks, or any failed call, keeps the deterministic text.
 * Only the requested language is replaced; the other languages keep their deterministic text.
 *
 * `buildPrompts()` returns the exact system and user prompts; `npm run prompt:show` prints them.
 */
import { dignityOf, houseFrom, isAdult, nakshatraIndex, padaOf, signIndex, signKeyAt } from '../astro';
import { monthLongName, NAKSHATRA_NAMES, PLANET_NAMES, SIGN_NAMES } from '../i18n';
import { PLANET_KEYS, type Lang, type LocalizedText, type OutlookCategory, type PlanetKey, type ReportData } from '../types/report';
import { NOTE_CAP } from './facts';

// ───────────────────────── configuration ─────────────────────────

export type Provider = 'gemini' | 'openai';

export interface PersonalizeConfig {
  provider: Provider;
  apiKey: string;
  model: string;
  timeoutMs: number;
}

/** Reads the configuration from the environment. Returns null (and says why, once) when personalization is off or incomplete. */
export function personalizeConfigFromEnv(env: NodeJS.ProcessEnv = process.env): PersonalizeConfig | null {
  const provider = (env.PERSONALIZE_PROVIDER ?? 'off').trim().toLowerCase();
  if (provider === 'off' || provider === '') return null;
  if (provider !== 'gemini' && provider !== 'openai') {
    console.warn(`[personalize] PERSONALIZE_PROVIDER must be gemini, openai or off (got "${provider}"); using deterministic text.`);
    return null;
  }
  const apiKey = (provider === 'gemini' ? env.GEMINI_API_KEY : env.OPENAI_API_KEY)?.trim();
  const model = env.PERSONALIZE_MODEL?.trim();
  if (!apiKey || !model) {
    console.warn(`[personalize] ${provider} needs ${provider === 'gemini' ? 'GEMINI_API_KEY' : 'OPENAI_API_KEY'} and PERSONALIZE_MODEL; using deterministic text.`);
    return null;
  }
  if (!/^[A-Za-z0-9._:-]{1,80}$/.test(model)) {
    console.warn('[personalize] PERSONALIZE_MODEL has unexpected characters; using deterministic text.');
    return null;
  }
  const timeoutMs = Number(env.PERSONALIZE_TIMEOUT_MS ?? 40_000);
  return { provider, apiKey, model, timeoutMs: Number.isFinite(timeoutMs) && timeoutMs >= 1000 ? timeoutMs : 40_000 };
}

// ───────────────────────── facts sent to the model ─────────────────────────

const AREAS: readonly OutlookCategory[] = ['career', 'finances', 'health', 'relationships', 'love'];
const LANGUAGE_NAME: Record<Lang, string> = { en: 'English', te: 'Telugu', hi: 'Hindi', ta: 'Tamil' };
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

const strength = (r: number): string => (r >= 4 ? 'strong' : r === 3 ? 'average' : 'weak');
const plainNote = (s: string): string => s.replace(/<<[gci]:([^>]*)>>/g, '$1');

export interface Facts {
  adult: boolean;
  chart: unknown;
  glossary: unknown;
  areas: Record<string, unknown>;
  months: { month: number; name: string; verifiedSkyFacts: string; strength: Record<string, string> }[];
}

export function buildFacts(data: ReportData, lang: Lang, asOf: string): Facts {
  const adult = isAdult(data.person.birth.date, asOf);
  const lagna = signIndex(data.chart.lagnaLongitude);
  const pos = (p: PlanetKey) => data.chart.planets.find((x) => x.planet === p)!;
  const moonSign = signIndex(pos('moon').longitude);
  const moonLon = pos('moon').longitude;
  const areaKeys = AREAS.filter((a) => a !== 'love' || adult);

  const chart = {
    lagna: SIGN_NAMES[signKeyAt(lagna)].en,
    moonSign: SIGN_NAMES[signKeyAt(moonSign)].en,
    birthStar: `${NAKSHATRA_NAMES[nakshatraIndex(moonLon)]!.en}, pada ${padaOf(moonLon)}`,
    mahadasha: PLANET_NAMES[data.dasha.mahadasha].en,
    mahadashaEnds: data.dasha.mahadashaEnds,
    antardashasIn2027: data.dasha.antardashas.map((a) => ({ planet: PLANET_NAMES[a.planet].en, from: a.from, to: a.to })),
    planets: PLANET_KEYS.map((p) => {
      const s = signIndex(pos(p).longitude);
      return {
        planet: PLANET_NAMES[p].en,
        sign: SIGN_NAMES[signKeyAt(s)].en,
        houseFromLagna: houseFrom(s, lagna),
        houseFromMoon: houseFrom(s, moonSign),
        dignity: dignityOf(p, s),
        retrograde: pos(p).retrograde,
      };
    }),
    saturnTransit2027: data.transits.saturn.segments.map((s) => ({ ...s, houseFromMoon: houseFrom(SIGN_INDEX(s.sign), moonSign) })),
    jupiterTransit2027: data.transits.jupiter.segments.map((s) => ({ ...s, houseFromMoon: houseFrom(SIGN_INDEX(s.sign), moonSign) })),
    nodes: data.transits.nodes,
    quizConcern: { main: data.personal?.focus ?? null, second: data.personal?.second === 'all' ? 'all the other areas (equally)' : (data.personal?.second ?? null), decision: data.personal?.deepDive?.question.en ?? null },
  };

  const glossary = {
    language: LANGUAGE_NAME[lang],
    planets: Object.fromEntries(PLANET_KEYS.map((p) => [PLANET_NAMES[p].en, PLANET_NAMES[p][lang]])),
    signs: Object.fromEntries(Object.values(SIGN_NAMES).map((n) => [n.en, n[lang]])),
    months: Object.fromEntries(MONTHS.map((m) => [monthLongName(m, 'en'), monthLongName(m, lang)])),
  };

  const areas: Record<string, unknown> = {};
  for (const cat of areaKeys) {
    const p = data.predictions[cat];
    const monthly = p.monthly;
    areas[cat] = {
      strengthByMonth: Object.fromEntries(monthly.map((r, i) => [monthLongName(i + 1, 'en'), strength(r)])),
      verifiedFacts: {
        summaryDraft: p.summary.en,
        foundation: p.insight?.foundation.map((x) => x.en) ?? [],
        timing: p.insight?.timing.map((x) => x.en) ?? [],
        guidanceDraft: p.insight?.guidance.map((x) => x.en) ?? [],
        cautionDraft: p.caution.en,
        easesWhen: p.relief?.en ?? '',
      },
    };
  }

  const months = MONTHS.map((m) => ({
    month: m,
    name: monthLongName(m, 'en'),
    verifiedSkyFacts: plainNote(data.monthThemes[m - 1]!.en),
    strength: Object.fromEntries(areaKeys.map((c) => [c, strength(data.predictions[c].monthly[m - 1]!)])),
  }));

  return { adult, chart, glossary, areas, months };
}

const SIGN_INDEX = (key: string): number => ['mesha', 'vrishabha', 'mithuna', 'karka', 'simha', 'kanya', 'tula', 'vrischika', 'dhanu', 'makara', 'kumbha', 'meena'].indexOf(key);

// ───────────────────────── prompts and schemas ─────────────────────────

const RULES = (lang: Lang, adult: boolean): string =>
  [
    `You write personal guidance for a Vedic (Telugu) Panchangam report for the year 2027. Write in ${LANGUAGE_NAME[lang]}, in plain everyday words, speaking to the reader as "you".`,
    'Use ONLY the chart facts and verified sentences in the user message. Do not invent planetary positions, houses, dates, numbers, percentages or events. Every number you write (a date, a house number, a year) must appear in the facts.',
    'Be truthful, warm and hopeful. Describe tendencies, never certainties. Never predict illness, accidents, death, divorce or financial ruin, and never give medical, legal or investment instructions; suggest habits, care and checking with a professional instead.',
    'Make each section clearly different from the others and specific to this chart: name the planet, house, Mahadasha or month window that the sentence rests on. No filler, no repeated sentences or openings between sections, no generic advice that would suit anyone.',
    `Use these exact names for planets, signs and months in ${LANGUAGE_NAME[lang]} (see glossary). Keep digits as Western digits 0-9. Do not use emoji, symbols, markdown, headings or bullet characters. Do not print ratings such as 3/5.`,
    adult ? '' : 'The reader is under 21: do not mention romance, dating, love life or intimacy anywhere.',
    'Return only JSON that matches the schema. Put the most important sentence first in every list.',
  ]
    .filter(Boolean)
    .join('\n');

const AREA_SCHEMA = {
  type: 'object',
  properties: {
    areas: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          key: { type: 'string', enum: AREAS },
          summary: { type: 'string', description: '2 sentences. The overall picture of this area for 2027, naming the strongest and quietest months.' },
          foundation: { type: 'array', items: { type: 'string' }, description: 'Exactly 3 sentences: what the birth chart shows (house, house lord, its sign and strength, helping or pressing planets).' },
          timing: { type: 'array', items: { type: 'string' }, description: 'Exactly 3 sentences: how 2027 plays out (Saturn and Jupiter transits with dates, the running Mahadasha and Antardasha, nodes).' },
          guidance: { type: 'array', items: { type: 'string' }, description: 'Exactly 2 sentences: practical steps that follow from the facts; if this area is the reader main concern, use their decision.' },
          caution: { type: 'string', description: '1-2 sentences: what to watch for and when, tied to the weakest month and its planetary cause.' },
        },
        required: ['key', 'summary', 'foundation', 'timing', 'guidance', 'caution'],
        additionalProperties: false,
      },
    },
  },
  required: ['areas'],
  additionalProperties: false,
} as const;

const MONTH_SCHEMA = {
  type: 'object',
  properties: {
    months: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          month: { type: 'integer', description: '1 for January to 12 for December' },
          note: { type: 'string', description: 'A short paragraph for this month, built on that month verified sky facts and strength words. You may wrap at most 2 key phrases in <<g:...>> (favourable), <<c:...>> (careful) or <<i:...>> (a date or event).' },
        },
        required: ['month', 'note'],
        additionalProperties: false,
      },
    },
  },
  required: ['months'],
  additionalProperties: false,
} as const;

export interface Prompts {
  areas: { system: string; user: string };
  months: { system: string; user: string };
}

export function buildPrompts(data: ReportData, lang: Lang, asOf: string): Prompts {
  const f = buildFacts(data, lang, asOf);
  const common = { chart: f.chart, glossary: f.glossary };
  const hint = (n: number) => `Maximum ${n} characters for each text field.`;
  return {
    areas: {
      system: `${RULES(lang, f.adult)}\nTask: rewrite the guidance for each life area. ${hint(340)} The verified drafts are correct but generic in wording: keep their facts, and write them in your own varied, personal words.`,
      user: JSON.stringify({ ...common, areas: f.areas }, null, 1),
    },
    months: {
      system: `${RULES(lang, f.adult)}\nTask: write a note for each of the 12 months, in order. Keep every date and event in that month's verified sky facts, and let the strength words shape the tone. Each month must read differently. Maximum ${NOTE_CAP[lang]} characters per note.`,
      user: JSON.stringify({ ...common, months: f.months }, null, 1),
    },
  };
}

// ───────────────────────── provider calls ─────────────────────────

export type FetchLike = (url: string, init: { method: string; headers: Record<string, string>; body: string; signal?: AbortSignal }) => Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>;

async function callModel(cfg: PersonalizeConfig, system: string, user: string, schema: object, name: string, fetchImpl: FetchLike): Promise<unknown> {
  const controller = new AbortController();
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(Object.assign(new Error('timed out'), { name: 'TimeoutError' }));
    }, cfg.timeoutMs);
  });
  try {
    return await Promise.race([request(cfg, system, user, schema, name, fetchImpl, controller.signal), timeout]);
  } finally {
    clearTimeout(timer);
  }
}

async function request(cfg: PersonalizeConfig, system: string, user: string, schema: object, name: string, fetchImpl: FetchLike, signal: AbortSignal): Promise<unknown> {
  let url: string;
  let headers: Record<string, string>;
  let body: unknown;
  if (cfg.provider === 'openai') {
    url = 'https://api.openai.com/v1/chat/completions';
    headers = { 'content-type': 'application/json', authorization: `Bearer ${cfg.apiKey}` };
    body = {
      model: cfg.model,
      messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
      response_format: { type: 'json_schema', json_schema: { name, strict: true, schema } },
    };
  } else {
    url = `https://generativelanguage.googleapis.com/v1beta/models/${cfg.model}:generateContent`;
    headers = { 'content-type': 'application/json', 'x-goog-api-key': cfg.apiKey };
    body = {
      systemInstruction: { parts: [{ text: `${system}\nJSON schema of the reply: ${JSON.stringify(schema)}` }] },
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 8192 },
    };
  }
  const res = await fetchImpl(url, { method: 'POST', headers, body: JSON.stringify(body), signal });
  if (!res.ok) throw new Error(`http ${res.status}`);
  const json = (await res.json()) as {
    choices?: { message?: { content?: unknown } }[];
    candidates?: { content?: { parts?: { text?: unknown }[] } }[];
  };
  const text: unknown = cfg.provider === 'openai' ? json.choices?.[0]?.message?.content : json.candidates?.[0]?.content?.parts?.[0]?.text;
  if (typeof text !== 'string') throw new Error('no text in reply');
  return JSON.parse(text);
}

// ───────────────────────── checking what comes back ─────────────────────────

const SCRIPT: Record<Lang, RegExp> = { en: /\p{Script=Latin}/u, te: /\p{Script=Telugu}/u, hi: /\p{Script=Devanagari}/u, ta: /\p{Script=Tamil}/u };
const MINOR_WORDS = /romanc|romantic|dating|intimac|sexual|boyfriend|girlfriend|lover\b/i;

/** Returns a reason the text is not acceptable, or null when it is. */
/** Pages 4-6 are plain English (or te/hi/ta): a reply that names a planet, sign, star, house or dasha is rejected. */
const JARGON_EN = /\b(sun|moon|mars|mercury|jupiter|venus|saturn|rahu|ketu|house|houses|dasha|mahadasha|antardasha|nakshatra|rashi|lagna|zodiac|retrograde|transit|sankranti|ugadi|shivaratri|purnima|pournami|amavasya)\b/i;
function jargonIn(body: string, lang: Lang): string | null {
  if (JARGON_EN.test(body)) return 'technical jargon';
  const words = body.split(/[\s,.;:!?()"“”–\-।]+/).filter(Boolean);
  const names = [...Object.values(PLANET_NAMES), ...Object.values(SIGN_NAMES)].map((n) => n[lang]).filter((n) => n.length >= 3 && !n.includes(' '));
  return lang !== 'en' && names.some((n) => words.some((w) => w.startsWith(n))) ? 'technical jargon' : null;
}

export function checkText(text: unknown, o: { lang: Lang; max: number; allowedNumbers: Set<string>; adult: boolean; markers?: boolean; technical?: boolean }): string | null {
  if (typeof text !== 'string') return 'not a string';
  const t = text.trim();
  if (t.length < 20) return 'too short';
  if (t.length > o.max) return `too long (${t.length} > ${o.max})`;
  const body = o.markers ? t.replace(/<<[gci]:([^<>]*)>>/g, '$1') : t;
  if (/[<>]|\*\*|^#|`/m.test(body)) return 'markup';
  if (/\p{Extended_Pictographic}|[●○→←↑↓✦★☆•▪■◆]/u.test(body)) return 'symbols';
  if (/[౦-౯०-९௦-௯]/.test(body)) return 'non-Latin digits';
  if (/\d\s*\/\s*5\b/.test(body)) return 'prints a rating';
  const letters = body.match(/\p{L}/gu) ?? [];
  const inScript = letters.filter((c) => SCRIPT[o.lang].test(c)).length;
  if (letters.length === 0 || inScript / letters.length < (o.lang === 'en' ? 0.9 : 0.5)) return `not ${LANGUAGE_NAME[o.lang]}`;
  for (const n of body.match(/\d+/g) ?? []) if (!o.allowedNumbers.has(String(Number(n)))) return `number ${n} is not in the facts`;
  if (!o.adult && o.lang === 'en' && MINOR_WORDS.test(body)) return 'romantic wording for under-21';
  return o.technical ? null : jargonIn(body, o.lang);
}

const numbersIn = (x: unknown): Set<string> => new Set((JSON.stringify(x).match(/\d+/g) ?? []).map((n) => String(Number(n))));
const stringArray = (v: unknown, n: number): string[] | null => (Array.isArray(v) && v.length >= n && v.every((s) => typeof s === 'string') ? (v as string[]).slice(0, n) : null);

export interface PersonalizeReport {
  areas: 'model' | 'deterministic' | 'partial';
  months: 'model' | 'deterministic' | 'partial';
  /** Short reasons, no personal data. */
  notes: string[];
}

function setLang(target: LocalizedText, lang: Lang, value: string): void {
  target[lang] = value;
}

// ───────────────────────── entry point ─────────────────────────

export interface PersonalizeOptions {
  config?: PersonalizeConfig | null;
  fetchImpl?: FetchLike;
  asOf?: string;
}

/**
 * Returns a copy of `data` with this language's text for pages 4-6 rewritten by the model where the reply passes every check.
 * Never throws: any problem leaves the deterministic text in place and is described in `notes`.
 */
export async function personalizeReport(data: ReportData, lang: Lang, opts: PersonalizeOptions = {}): Promise<{ data: ReportData; report: PersonalizeReport }> {
  const cfg = opts.config === undefined ? personalizeConfigFromEnv() : opts.config;
  const report: PersonalizeReport = { areas: 'deterministic', months: 'deterministic', notes: [] };
  if (!cfg) return { data, report };
  const fetchImpl: FetchLike = opts.fetchImpl ?? ((url, init) => fetch(url, init) as ReturnType<FetchLike>);
  const asOf = opts.asOf ?? new Date().toISOString().slice(0, 10);
  const out = structuredClone(data);
  const facts = buildFacts(data, lang, asOf);
  const prompts = buildPrompts(data, lang, asOf);

  const [areaReply, monthReply] = await Promise.allSettled([
    callModel(cfg, prompts.areas.system, prompts.areas.user, AREA_SCHEMA, 'panchangam_areas', fetchImpl),
    callModel(cfg, prompts.months.system, prompts.months.user, MONTH_SCHEMA, 'panchangam_months', fetchImpl),
  ]);

  // ── areas ──
  if (areaReply.status === 'rejected') report.notes.push(`areas: call failed (${errorKind(areaReply.reason)})`);
  else {
    const list = (areaReply.value as { areas?: unknown })?.areas;
    let replaced = 0;
    let expected = 0;
    for (const cat of AREAS.filter((a) => a !== 'love' || facts.adult)) {
      expected += 5;
      const item = Array.isArray(list) ? (list as Record<string, unknown>[]).find((x) => x?.key === cat) : undefined;
      if (!item) { report.notes.push(`${cat}: missing`); continue; }
      const allowed = numbersIn(facts.areas[cat]);
      for (const n of numbersIn(facts.chart)) allowed.add(n);
      const ok = (text: unknown, max: number, label: string): string | null => {
        // The natal foundation is never printed, so it may stay technical; every printed block must be plain.
        const why = checkText(text, { lang, max, allowedNumbers: allowed, adult: facts.adult, technical: label.startsWith('foundation') });
        if (why) report.notes.push(`${cat}.${label}: ${why}`);
        return why ? null : (text as string).trim();
      };
      const pred = out.predictions[cat];
      const summary = ok(item.summary, 340, 'summary');
      if (summary) { setLang(pred.summary, lang, summary); replaced++; }
      const caution = ok(item.caution, 340, 'caution');
      if (caution) { setLang(pred.caution, lang, caution); replaced++; }
      for (const [block, n] of [['foundation', 3], ['timing', 3], ['guidance', 2]] as const) {
        const lines = stringArray(item[block], n);
        const checked = lines?.map((t, i) => ok(t, 360, `${block}[${i}]`));
        if (checked && checked.every((x): x is string => x !== null) && pred.insight) {
          pred.insight[block].slice(0, n).forEach((slot, i) => setLang(slot, lang, checked[i]!));
          replaced++;
        } else if (!lines) report.notes.push(`${cat}.${block}: wrong count`);
      }
    }
    report.areas = replaced === 0 ? 'deterministic' : replaced === expected ? 'model' : 'partial';
  }

  // ── months ──
  if (monthReply.status === 'rejected') report.notes.push(`months: call failed (${errorKind(monthReply.reason)})`);
  else {
    const list = (monthReply.value as { months?: unknown })?.months;
    let replaced = 0;
    const seen = new Set<string>();
    for (const m of MONTHS) {
      const item = Array.isArray(list) ? (list as Record<string, unknown>[]).find((x) => x?.month === m) : undefined;
      const allowed = numbersIn(facts.months[m - 1]);
      const why = item ? checkText(item.note, { lang, max: NOTE_CAP[lang] + 80, allowedNumbers: allowed, adult: facts.adult, markers: true }) : 'missing';
      const note = typeof item?.note === 'string' ? item.note.trim() : '';
      const markers = note.match(/<<[gci]:/g)?.length ?? 0;
      if (why || markers > 3 || seen.has(note)) { report.notes.push(`month ${m}: ${why ?? (markers > 3 ? 'too many highlights' : 'repeated')}`); continue; }
      seen.add(note);
      setLang(out.monthThemes[m - 1]!, lang, note);
      replaced++;
    }
    report.months = replaced === 0 ? 'deterministic' : replaced === 12 ? 'model' : 'partial';
  }
  return { data: out, report };
}

function errorKind(e: unknown): string {
  if (e instanceof Error) {
    if (e.name === 'TimeoutError' || e.name === 'AbortError') return 'timeout';
    if (/^http \d+$/.test(e.message) || e.message === 'no text in reply') return e.message;
    if (e instanceof SyntaxError) return 'bad JSON';
  }
  return 'error';
}
