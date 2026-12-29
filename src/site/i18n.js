// Shared by the quiz page and the legal pages: the language list, the dictionary loader, t(), and the header language switcher.
// No framework, no build step. Text is only ever set with textContent. The choice is kept in localStorage; English is the default.

export const LANGS = [
  { code: 'en', label: 'English' },
  { code: 'te', label: 'తెలుగు' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'ta', label: 'தமிழ்' },
];
const CODES = LANGS.map((l) => l.code);
const KEY = 'tak.lang';

const dicts = {};
let current = 'en';
const listeners = [];

function stored() {
  try { const v = localStorage.getItem(KEY); return CODES.includes(v) ? v : 'en'; } catch { return 'en'; }
}
async function load(code) {
  if (dicts[code]) return dicts[code];
  const res = await fetch(`/i18n/${code}.json`);
  if (!res.ok) throw new Error(`translations for ${code} did not load`);
  dicts[code] = await res.json();
  return dicts[code];
}

export const lang = () => current;
export const has = (key) => dicts[current]?.[key] !== undefined;

/** Looks up a string and fills {name} placeholders. A missing key is logged and shown in English so the page never breaks. */
export function t(key, vars) {
  let s = dicts[current]?.[key];
  if (s === undefined) {
    console.error(`missing translation [${current}] ${key}`);
    s = dicts.en?.[key] ?? key;
  }
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : s;
}

/** Like t(), but {name} placeholders become elements, for text that contains links. Returns strings and Nodes. */
export function tNodes(key, nodes) {
  const out = [];
  for (const part of t(key).split(/(\{\w+\})/)) {
    const m = /^\{(\w+)\}$/.exec(part);
    if (m && nodes[m[1]]) out.push(nodes[m[1]]);
    else if (part) out.push(part);
  }
  return out;
}

/** Fills every element marked data-i18n (text) or data-i18n-aria (aria-label), and the page title on the quiz page. */
export function applyStatic(root = document) {
  document.documentElement.lang = current;
  root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
  if (document.documentElement.hasAttribute('data-i18n-meta')) {
    document.title = t('meta.title');
    document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.description'));
  }
}

function renderSwitcher() {
  const bar = document.getElementById('langbar');
  if (!bar) return;
  bar.setAttribute('aria-label', t('lang.label'));
  if (!bar.firstChild) {
    bar.setAttribute('role', 'group');
    for (const l of LANGS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'lang-btn';
      b.lang = l.code;
      b.dataset.code = l.code;
      b.textContent = l.label;
      b.addEventListener('click', () => { void setLang(l.code); });
      bar.append(b);
    }
  }
  bar.querySelectorAll('.lang-btn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.code === current)));
}

export function onLangChange(fn) { listeners.push(fn); }

export async function setLang(code) {
  if (!CODES.includes(code) || code === current) return;
  await load(code);
  current = code;
  try { localStorage.setItem(KEY, code); } catch { /* storage blocked: the choice lasts until the page closes */ }
  applyStatic();
  renderSwitcher();
  listeners.forEach((fn) => fn(code));
}

/** Loads English (the fallback) and the saved language, then paints the switcher and the static text. */
export async function initI18n() {
  const want = stored();
  await load('en');
  if (want !== 'en') await load(want).catch(() => { /* keep English */ });
  current = dicts[want] ? want : 'en';
  applyStatic();
  renderSwitcher();
}
