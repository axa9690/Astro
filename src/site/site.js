// Quiz site: adaptive questions, then the details form, then the report.
// No framework, no build step. All text is set with textContent (never innerHTML) except fixed SVG art.
// Every word the visitor reads comes from src/site/i18n/<lang>.json through t() (English, Telugu, Hindi, Tamil).
import { has, initI18n, lang, onLangChange, t, tNodes } from '/i18n.js';

const STEPS = 6; // 5 questions + the birth details form
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const $ = (id) => document.getElementById(id);
const stage = $('stage');

function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) {
    if (kid == null || kid === false) continue;
    el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
  return el;
}
function art(markup) { // fixed, trusted SVG strings defined in this file
  const t = document.createElement('template');
  t.innerHTML = markup.trim();
  return t.content.firstElementChild;
}
const icon = (name, cls = 'ic') => art(`<svg class="${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`);

// ── ornaments ──
function mandalaMarkup() {
  const petals = (n, r0, r1, w) => Array.from({ length: n }, (_, i) =>
    `<path transform="rotate(${(360 / n) * i} 300 300)" d="M300 ${300 - r0} C ${300 - w} ${300 - (r0 + r1) / 2}, ${300 - w} ${300 - r1 + 20}, 300 ${300 - r1} C ${300 + w} ${300 - r1 + 20}, ${300 + w} ${300 - (r0 + r1) / 2}, 300 ${300 - r0}Z"/>`).join('');
  return `<svg viewBox="0 0 600 600" fill="none" stroke="#d9b24a" stroke-width="1.4" aria-hidden="true">
    <circle cx="300" cy="300" r="292"/><circle cx="300" cy="300" r="276" stroke-dasharray="2 7"/>
    ${petals(24, 215, 285, 26)}${petals(16, 150, 225, 30)}${petals(12, 90, 160, 28)}${petals(8, 30, 100, 22)}
    <circle cx="300" cy="300" r="26"/><circle cx="300" cy="300" r="10" fill="#d9b24a"/></svg>`;
}
const KOLAM = `<svg class="kolam" viewBox="0 0 260 14" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true">
  <path d="M0 7h104M156 7h104"/><path d="M130 1l6 6-6 6-6-6z" fill="currentColor"/>
  <circle cx="112" cy="7" r="2" fill="currentColor"/><circle cx="148" cy="7" r="2" fill="currentColor"/><circle cx="96" cy="7" r="1.2" fill="currentColor"/><circle cx="164" cy="7" r="1.2" fill="currentColor"/></svg>`;
const GOPURAM = `<svg class="gopuram" viewBox="0 0 400 124" fill="rgba(143,106,23,.12)" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true">
  <path d="M20 122h360"/><rect x="40" y="100" width="320" height="22"/><rect x="72" y="80" width="256" height="20"/><rect x="102" y="62" width="196" height="18"/>
  <rect x="132" y="46" width="136" height="16"/><rect x="156" y="32" width="88" height="14"/><rect x="176" y="20" width="48" height="12"/>
  <path d="M188 20c2-8 5-11 12-16 7 5 10 8 12 16"/><path d="M178 122v-14a22 22 0 0 1 44 0v14" fill="rgba(0,0,0,.5)"/>
  <path d="M90 100v-8M130 100v-8M270 100v-8M310 100v-8M120 80v-7M280 80v-7"/></svg>`;

function paintBackground() {
  $('bgMandala').append(art(mandalaMarkup()));
  const canvas = $('dust');
  if (reduceMotion) return;
  const ctx = canvas.getContext('2d');
  let w = 0, hgt = 0, dpr = 1;
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; hgt = innerHeight;
    canvas.width = w * dpr; canvas.height = hgt * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize(); addEventListener('resize', resize);
  const count = w < 600 ? 26 : 46;
  const dots = Array.from({ length: count }, () => ({ x: Math.random() * w, y: Math.random() * hgt, r: Math.random() * 1.6 + .4, v: Math.random() * .22 + .06, p: Math.random() * 6.28 }));
  let raf = 0;
  const tick = (t) => {
    ctx.clearRect(0, 0, w, hgt);
    for (const d of dots) {
      d.y -= d.v; d.x += Math.sin(t / 2600 + d.p) * .16;
      if (d.y < -4) { d.y = hgt + 4; d.x = Math.random() * w; }
      ctx.globalAlpha = .25 + .35 * Math.abs(Math.sin(t / 1900 + d.p));
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.283); ctx.fill();
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(raf);
    if (!document.hidden) raf = requestAnimationFrame(tick);
  });
}

// ── state ──
const state = { data: null, places: [], answers: {}, order: [], step: 0, busy: false, summary: null, checkout: { paymentsEnabled: false, priceInr: 0, listPriceInr: 0, mode: 'sandbox' }, paidOrder: null, coupon: null, body: null, draft: null, screen: 'welcome', redraw: null };

const shortArea = (f) => t(['career', 'finances', 'love', 'health', 'family'].includes(f) ? `short.${f}` : 'short.other');
const effectiveFocus = (a) => (a.focus === 'love' && a.age === 'u21' ? 'family' : a.focus ? a.focus : 'guide');
/** The life area the person cares about most. For "guide me" it is the area they pick in the follow-up question. */
function areaOf(a) {
  const f = effectiveFocus(a);
  if (f !== 'guide') return f;
  const g = a['guide.decision'];
  return g && g !== 'all' && !(g === 'love' && a.age === 'u21') ? g : 'guide'; // "All of the above" keeps the broad guide-me report
}

/** The ordered ids of the questions this person will see, as far as their answers allow. */
function computeFlow(a) {
  const flow = ['focus', 'age'];
  if (a.focus && a.age) flow.push(`${effectiveFocus(a)}.decision`, 'second', 'practice');
  return flow;
}
function questionFor(id) {
  const spec = state.data.questions[id];
  const areas = state.data.focusAreas;
  const adult = state.answers.age && state.answers.age !== 'u21';
  const q = { type: spec.type, title: t(`q.${id}.title`), hint: spec.hint ? t(`q.${id}.hint`) : null, options: [] };
  const area = ([k, v]) => ({ id: k, label: t(`area.${k}`), icon: v.icon });
  if (spec.options === 'focusAreas') {
    q.options = Object.entries(areas).map(area);
  } else if (spec.options === 'otherAreas') {
    const f = areaOf(state.answers);
    q.options = Object.entries(areas)
      .filter(([k, v]) => k !== f && k !== 'guide' && (adult || !v.adultsOnly))
      .map(area);
    q.options.push({ id: 'all', label: t('q.second.opt.all') }); // no "nothing else" choice: "All of the above" is the last one
    q.title = f === 'guide' ? t('quiz.secondGuide') : t('q.second.title', { focus: shortArea(f) });
  } else {
    q.options = spec.options.map((oid) => ({ id: oid, label: t(`q.${id}.opt.${oid}`) }));
    if (id === 'guide.decision' && !adult) q.options = q.options.filter((o) => o.id !== 'love');
  }
  return q;
}

// ── chrome (progress, back, language switcher) ──
/** The language can be changed on the welcome screen, the questions and the details form. After the form it is hidden: the report is already being made in that language. */
const setLangbar = (visible) => { const bar = $('langbar'); if (bar) bar.hidden = !visible; };
function setChrome(step, showBack) {
  const steps = $('steps'), thread = $('thread');
  const on = step > 0;
  steps.hidden = !on; thread.hidden = !on; $('backBtn').hidden = !showBack;
  if (on) {
    steps.textContent = t('step.of', { n: step, total: STEPS });
    $('threadFill').style.width = `${(step / STEPS) * 100}%`;
  }
}
let toastTimer = 0;
const TOAST_MS = 4000;
function toast(text, ms = TOAST_MS) {
  const el = $('reaction');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}
function show(node, dir = 'fwd') {
  const old = stage.firstElementChild;
  const enter = () => {
    stage.replaceChildren(node);
    node.classList.add('screen');
    if (dir === 'back') node.classList.add('back-in');
    stage.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  };
  if (old && !reduceMotion) { old.classList.add('leaving'); setTimeout(enter, 220); } else enter();
}

// ── screens ──
function welcome() {
  state.step = 0;
  state.screen = 'welcome';
  state.redraw = welcome;
  setLangbar(true);
  setChrome(0, false);
  const node = h('section', { class: 'welcome' },
    h('img', { class: 'hero-logo', src: '/logo.png', alt: t('hero.logoAlt'), width: '320', height: '320' }),
    h('p', { class: 'blessing', lang: 'sa' }, 'ॐ गुरुभ्यो नमः'),
    h('h1', {}, t('hero.title')),
    art(KOLAM),
    h('p', { class: 'lede' }, t('hero.lede')),
    h('p', { class: 'fine' }, t('hero.fine')),
    h('div', { class: 'actions' }, h('button', { class: 'btn', type: 'button', onclick: begin }, t('hero.begin'))),
    art(GOPURAM));
  show(node);
}

function begin() {
  state.answers = {}; state.summary = null; state.coupon = null; state.paidOrder = null; state.draft = null;
  goTo(0);
}

function goTo(i, dir = 'fwd') {
  state.order = computeFlow(state.answers);
  if (i >= state.order.length) i = state.order.length - 1;
  state.step = i;
  const id = state.order[i];
  show(renderQuestion(id, i), dir);
}

function next() {
  const flow = computeFlow(state.answers);
  state.order = flow;
  if (state.step + 1 >= flow.length) return details();
  goTo(state.step + 1);
}
function back() {
  if (state.busy) return;
  if (state.step <= 0) return welcome();
  if (state.screen === 'details') { state.order = computeFlow(state.answers); return goTo(state.order.length - 1, 'back'); }
  goTo(state.step - 1, 'back');
}
$('backBtn').addEventListener('click', back);

/**
 * The pop-up after an answer: a short upbeat line written for that exact choice (2-5 words, `toast.<question>.<option>` in the dictionaries,
 * for example toast.career.decision.change). "Nothing in particular" on every follow-up question shares `toast.none`. Under 21 choosing love
 * gets one plain explanation instead. There is no random or rotating phrase: `npm run check:i18n` fails when an option has no message.
 */
const toastKey = (id, optId) => ((optId === 'none' || optId === 'all') && id.endsWith('.decision') ? `toast.${optId}` : `toast.${id}.${optId}`);
function reactionFor(id, optId) {
  if (id === 'age' && optId === 'u21' && state.answers.focus === 'love') return t('quiz.ageLove');
  const key = toastKey(id, optId);
  if (has(key)) return t(key);
  console.error(`missing pop-up message: ${key}`);
  return '';
}

function commit(id, value) {
  state.answers[id] = value;
  if (id === 'focus' || id === 'age' || id === 'guide.decision') delete state.answers.second; // its options depend on these
  state.busy = true;
  const say = reactionFor(id, value);
  if (say) toast(say);
  setTimeout(() => { state.busy = false; next(); }, reduceMotion ? 300 : 950);
}

function renderQuestion(id, index) {
  setLangbar(true);
  setChrome(index + 1, true);
  const q = questionFor(id);
  state.screen = 'question';
  state.redraw = () => goTo(state.step);
  const head = [h('h2', { class: 'q-title' }, q.title), q.hint ? h('p', { class: 'q-hint' }, q.hint) : null, art(KOLAM)];
  const answered = state.answers[id];

  if (q.type === 'single') {
    const hasIcons = q.options.every((o) => o.icon);
    const list = h('div', { class: `opts${hasIcons ? ' icons' : ''}`, role: 'radiogroup', 'aria-label': q.title });
    q.options.forEach((o, i) => {
      const btn = h('button', { class: 'opt', type: 'button', role: 'radio', 'aria-checked': String(answered === o.id), 'data-i': String(i + 1),
        onclick: () => {
          if (state.busy) return;
          list.querySelectorAll('.opt').forEach((b) => b.setAttribute('aria-checked', String(b === btn)));
          commit(id, o.id);
        } },
        o.icon ? icon(o.icon, 'ic glyph') : null,
        h('span', { class: 'lbl' }, o.label),
        h('span', { class: 'num', 'aria-hidden': 'true' }, String(i + 1)));
      list.append(btn);
    });
    return h('section', {}, ...head, list);
  }

  throw new Error(`unknown question type ${q.type}`);
}

// ── details form (question 10) ──
/** Everything typed in the details form, kept while the page language changes or after a server error. */
function captureDraft() {
  if (!document.getElementById('f-name')) return null;
  const v = (id) => document.getElementById(id)?.value ?? '';
  return { name: v('f-name'), gender: v('f-gender'), date: v('f-date'), time: v('f-time'), place: v('f-place'), lat: v('f-lat'), lon: v('f-lon'), tz: v('f-tz'), email: v('f-email'), advOpen: document.querySelector('.adv')?.open ?? false };
}

function details() {
  state.screen = 'details';
  state.redraw = () => details();
  state.step = STEPS - 1;
  setLangbar(true);
  setChrome(STEPS, true);
  const field = (label, input, hint) => [h('label', { for: input.id }, label), input, hint ? h('div', { class: 'hint', id: input.id === 'f-date' ? 'date-hint' : undefined }, hint) : null];
  const name = h('input', { id: 'f-name', name: 'name', autocomplete: 'name', maxlength: '40', required: true, placeholder: t('f.namePh') });
  // Gender: three buttons. The hidden input carries the chosen value (empty until one is picked).
  const gender = h('input', { id: 'f-gender', name: 'gender', type: 'hidden', value: '' });
  const genderBtns = [['male', t('f.male')], ['female', t('f.female')], ['other', t('f.other')]].map(([v, text]) =>
    h('button', { class: 'seg-btn', type: 'button', 'data-v': v, 'aria-pressed': 'false', onclick: () => {
      gender.value = v;
      genderBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
      genderBox.removeAttribute('data-invalid');
    } }, text));
  const genderBox = h('div', { class: 'seg', role: 'group', 'aria-labelledby': 'gender-lbl' }, ...genderBtns);
  // Date of birth: typed as DD/MM/YYYY. Slashes are added as you type; the API gets YYYY-MM-DD.
  const date = h('input', { id: 'f-date', name: 'birthDate', type: 'text', inputmode: 'numeric', autocomplete: 'bday', maxlength: '10', placeholder: t('f.dobPh'), required: true, 'aria-describedby': 'date-hint' });
  date.addEventListener('input', () => {
    const d = date.value.replace(/\D/g, '').slice(0, 8);
    date.value = d.length > 4 ? `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}` : d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
    date.removeAttribute('aria-invalid');
  });
  const time = h('input', { id: 'f-time', name: 'birthTime', type: 'time', required: true });
  const place = h('input', { id: 'f-place', name: 'placeName', autocomplete: 'off', maxlength: '36', required: true, placeholder: t('f.pobPh'), role: 'combobox', 'aria-autocomplete': 'list', 'aria-controls': 'place-list', 'aria-expanded': 'false' });
  const lat = h('input', { id: 'f-lat', name: 'latitude', inputmode: 'decimal', required: true, placeholder: '17.385' });
  const lon = h('input', { id: 'f-lon', name: 'longitude', inputmode: 'decimal', required: true, placeholder: '78.4867' });
  const tz = h('input', { id: 'f-tz', name: 'timeZone', list: 'zones', value: 'Asia/Kolkata', required: true });
  const email = h('input', { id: 'f-email', name: 'email', type: 'email', autocomplete: 'email', inputmode: 'email', autocapitalize: 'off', spellcheck: 'false', maxlength: '254', required: true, placeholder: 'name@example.com' });
  const zones = h('datalist', { id: 'zones' }, (Intl.supportedValuesOf ? Intl.supportedValuesOf('timeZone') : ['Asia/Kolkata']).map((z) => h('option', { value: z })));
  // City search: type any town or city; pick one to fill in latitude, longitude and time zone.
  const listbox = h('ul', { class: 'combo', id: 'place-list', role: 'listbox', hidden: true });
  const placeNote = h('div', { class: 'hint place-note', id: 'place-note', role: 'status', 'aria-live': 'polite' });
  const adv = h('details', { class: 'adv' });
  let hits = [], active = -1, seq = 0, timer = 0, autoFilled = false;
  const closeList = () => { listbox.hidden = true; place.setAttribute('aria-expanded', 'false'); active = -1; place.removeAttribute('aria-activedescendant'); };
  const setActive = (i) => {
    active = i;
    [...listbox.children].forEach((li, n) => li.setAttribute('aria-selected', String(n === i)));
    if (i >= 0) { place.setAttribute('aria-activedescendant', `place-opt-${i}`); listbox.children[i].scrollIntoView({ block: 'nearest' }); } else place.removeAttribute('aria-activedescendant');
  };
  const choose = (hit) => {
    place.value = hit.placeName; lat.value = String(hit.latitude); lon.value = String(hit.longitude); tz.value = hit.timeZone;
    autoFilled = true; closeList();
    placeNote.textContent = t('place.note', { label: hit.label, lat: Math.abs(hit.latitude).toFixed(2), ns: hit.latitude >= 0 ? 'N' : 'S', lon: Math.abs(hit.longitude).toFixed(2), ew: hit.longitude >= 0 ? 'E' : 'W', tz: hit.timeZone });
  };
  const render = () => {
    listbox.replaceChildren(...hits.map((hit, i) => {
      const li = h('li', { id: `place-opt-${i}`, role: 'option', 'aria-selected': 'false' }, h('span', { class: 'c-main' }, hit.placeName), h('span', { class: 'c-sub' }, hit.label));
      li.addEventListener('mousedown', (e) => { e.preventDefault(); choose(hit); });
      return li;
    }));
    listbox.hidden = hits.length === 0; place.setAttribute('aria-expanded', String(hits.length > 0)); active = -1;
  };
  const search = async (q) => {
    const mine = ++seq;
    try {
      const r = await fetch(`/api/places?q=${encodeURIComponent(q)}`);
      if (!r.ok) throw new Error('search failed');
      const found = await r.json();
      if (mine !== seq) return;
      hits = Array.isArray(found) ? found : [];
      render();
      if (!hits.length) { placeNote.textContent = t('place.notFound'); adv.open = true; }
      else placeNote.textContent = '';
    } catch { if (mine === seq) { closeList(); placeNote.textContent = t('place.unavailable'); adv.open = true; } }
  };
  place.addEventListener('input', () => {
    if (autoFilled) { lat.value = ''; lon.value = ''; autoFilled = false; placeNote.textContent = ''; }
    clearTimeout(timer);
    const q = place.value.trim();
    if (q.length < 2) { seq++; hits = []; render(); return; }
    timer = setTimeout(() => search(q), 200);
  });
  place.addEventListener('keydown', (e) => {
    if (listbox.hidden && e.key === 'ArrowDown' && hits.length) { render(); setActive(0); e.preventDefault(); return; }
    if (listbox.hidden) return;
    if (e.key === 'ArrowDown') { setActive((active + 1) % hits.length); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { setActive((active - 1 + hits.length) % hits.length); e.preventDefault(); }
    else if (e.key === 'Enter' && active >= 0) { choose(hits[active]); e.preventDefault(); }
    else if (e.key === 'Escape') { closeList(); e.stopPropagation(); }
  });
  place.addEventListener('blur', () => setTimeout(closeList, 120));
  place.addEventListener('focus', () => setTimeout(() => place.scrollIntoView({ block: 'center', behavior: 'smooth' }), 250));
  const placeBox = h('div', { class: 'combo-wrap' }, place, listbox);
  adv.append(h('summary', {}, t('f.adv')),
    h('div', { class: 'row3' }, h('div', {}, ...field(t('f.lat'), lat)), h('div', {}, ...field(t('f.lon'), lon)), h('div', {}, ...field(t('f.tz'), tz))),
    h('p', { class: 'hint coord-hint' }, t('f.coordHint')));
  const errBox = h('div', { class: 'err', role: 'alert', hidden: true });
  const submit = h('button', { class: 'btn', type: 'submit' }, t('f.submit'));
  const form = h('form', { class: 'form', novalidate: true },
    ...field(t('f.name'), name),
    h('label', { id: 'gender-lbl' }, t('f.gender')), genderBox, gender,
    h('div', { class: 'row2' }, h('div', {}, ...field(t('f.dob'), date, t('f.dobHint'))), h('div', {}, ...field(t('f.tob'), time, t('f.tobHint')))),
    h('label', { for: 'f-place' }, t('f.pob')), placeBox, placeNote,
    adv,
    ...field(t('f.email'), email, t('f.emailNote')),
    errBox, h('div', { class: 'actions' }, submit), zones);
  form.addEventListener('input', () => { errBox.hidden = true; });
  form.addEventListener('submit', (e) => { e.preventDefault(); submitDetails({ form, errBox, submit, name, date, time, place, lat, lon, tz, gender, genderBox, email }); });
  const node = h('section', {}, h('h2', { class: 'q-title' }, t('details.title')), h('p', { class: 'q-hint' }, t('details.hint')), art(KOLAM), form);
  // Put back what was typed (language switch, or a server error that sent the person back here).
  const d = state.draft; state.draft = null;
  if (d) {
    name.value = d.name; date.value = d.date; time.value = d.time; place.value = d.place;
    lat.value = d.lat; lon.value = d.lon; tz.value = d.tz || tz.value; email.value = d.email;
    autoFilled = !!(d.place && d.lat && d.lon);
    if (d.gender) genderBtns.find((b) => b.dataset.v === d.gender)?.click();
    adv.open = d.advOpen;
  }
  show(node);
}

function compactAnswers() {
  const a = state.answers, f = effectiveFocus(a), area = areaOf(a);
  const pick = (k) => (typeof a[k] === 'string' ? a[k] : undefined);
  return {
    // "Guide me" becomes the area they chose in the follow-up question (if any).
    focus: f === 'guide' ? (area === 'guide' ? 'guide' : area) : f,
    age: pick('age'),
    decision: f === 'guide' ? undefined : pick(`${f}.decision`),
    second: pick('second'), practice: pick('practice'),
  };
}

/** One plain address (the same rule as the server): no spaces, commas, quotes or angle brackets. */
const validEmailText = (s) => s.length <= 254 && /^[A-Za-z0-9._%+'-]{1,64}@[A-Za-z0-9-]{1,63}(\.[A-Za-z0-9-]{1,63})+$/.test(s);

/** "DD/MM/YYYY" -> "YYYY-MM-DD", or '' when it is not a real date between 1900 and today. */
function parseDob(text) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text.trim());
  if (!m) return '';
  const [d, mo, y] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (y < 1900 || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d || dt.getTime() > Date.now()) return '';
  return `${m[3]}-${m[2]}-${m[1]}`;
}

async function submitDetails(f) {
  f.errBox.hidden = true;
  const num = (el) => Number(el.value.trim());
  const problems = [];
  if (!f.name.value.trim()) problems.push(t('err.name'));
  if (!f.gender.value) { problems.push(t('err.gender')); f.genderBox.setAttribute('data-invalid', 'true'); }
  const dob = parseDob(f.date.value);
  if (!dob) { problems.push(t('err.dob')); f.date.setAttribute('aria-invalid', 'true'); }
  if (!f.time.value) problems.push(t('err.time'));
  if (!f.place.value.trim()) problems.push(t('err.place'));
  if (!validEmailText(f.email.value.trim())) { problems.push(t('err.email')); f.email.setAttribute('aria-invalid', 'true'); }
  if (!Number.isFinite(num(f.lat)) || !f.lat.value.trim() || !Number.isFinite(num(f.lon)) || !f.lon.value.trim()) problems.push(t('err.coords'));
  if (problems.length) return fail(f, problems);

  const body = {
    language: lang(), name: f.name.value.trim(), gender: f.gender.value,
    birthDate: dob, birthTime: f.time.value, placeName: f.place.value.trim(),
    latitude: num(f.lat), longitude: num(f.lon), timeZone: f.tz.value.trim(),
    contact: { email: f.email.value.trim() },
    answers: compactAnswers(),
  };
  f.submit.disabled = true;
  state.draft = captureDraft();
  loading();
  const started = Date.now();
  try {
    // Only the free teaser is made here. The PDF is made after payment, a coupon or the free launch switch (see checkoutPanel).
    const sum = await fetch('/api/report?format=summary', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    if (!sum.ok) throw Object.assign(new Error('bad'), { list: await apiErrors(sum) });
    const summary = await sum.json();
    const wait = Math.max(0, 4200 - (Date.now() - started));
    await new Promise((r) => setTimeout(r, reduceMotion ? 0 : wait));
    result(summary, body);
  } catch (e) {
    details();
    const box = document.querySelector('.err');
    const list = e.list ?? [t('err.network')];
    box.hidden = false; box.textContent = `${t('err.header')}\n- ${list.join('\n- ')}`;
    box.scrollIntoView({ block: 'center' });
  }
}
function fail(f, list) {
  f.errBox.hidden = false; f.errBox.textContent = list.join('\n');
  f.submit.disabled = false; f.errBox.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

const LOAD_LINES = 5;
function loading() {
  state.screen = 'loading';
  state.redraw = null;
  setLangbar(false);
  setChrome(STEPS, false);
  $('steps').hidden = true;
  const line = h('p', { class: 'load-line', role: 'status' }, t('load.0'));
  const note = h('p', { class: 'q-hint' }, t('load.wait'));
  const spinner = h('div', { class: 'spin-mandala' }); spinner.append(art(mandalaMarkup()));
  show(h('section', { class: 'loading' }, spinner, line, note));
  let i = 0;
  const timer = setInterval(() => {
    if (state.screen !== 'loading') return clearInterval(timer);
    i = Math.min(i + 1, LOAD_LINES - 1);
    line.textContent = t(`load.${i}`);
    note.textContent = t('load.wait');
    line.style.animation = 'none'; void line.offsetWidth; line.style.animation = '';
  }, 1000);
}

// ── checkout: free launch, coupon, or Cashfree ──
const PENDING_KEY = 'tak.pending';
const PENDING_TTL = 24 * 60 * 60 * 1000;
const rupees = (n) => `\u20B9${Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
/** What to show for a failed request: a translated line for rate limits, the server's own words for anything it explains, else a generic line. */
const apiErrors = async (res) => {
  if (res.status === 429) return [t('err.rate')];
  const j = await res.json().catch(() => ({}));
  return Array.isArray(j.errors) && j.errors.length ? j.errors : [t('err.generic')];
};

/** Birth details and the email address (so the report can be mailed after the payment) are kept on this device only while the person is away paying, and removed after the download. Never the mobile number. */
function savePending(body) {
  try {
    const { contact, ...rest } = body;
    localStorage.setItem(PENDING_KEY, JSON.stringify({ t: Date.now(), body: { ...rest, contact: { email: contact?.email } } }));
  } catch { /* storage blocked: the return page will ask for the details again */ }
}
function loadPending() {
  try {
    const p = JSON.parse(localStorage.getItem(PENDING_KEY) ?? 'null');
    return p && Date.now() - p.t < PENDING_TTL ? p.body : null;
  } catch { return null; }
}
const clearPending = () => { try { localStorage.removeItem(PENDING_KEY); } catch { /* ignore */ } };

/** Cashfree's checkout script is loaded only when payments are on, in the mode the server reports (sandbox or production). */
let cashfreeLoad = null;
function loadCashfree() {
  cashfreeLoad ??= new Promise((resolve, reject) => {
    const make = () => resolve(window.Cashfree({ mode: state.checkout.mode }));
    if (window.Cashfree) return make();
    const s = document.createElement('script');
    s.src = 'https://sdk.cashfree.com/js/v3/cashfree.js';
    s.onload = make;
    s.onerror = () => { cashfreeLoad = null; reject(new Error('sdk')); };
    document.head.append(s);
  });
  return cashfreeLoad;
}

/** Asks the server for the PDF with proof of access, then shows the download buttons. Returns an error text or ''. */
async function fetchReport(body, access) {
  const res = await fetch('/api/report', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...body, ...access }) });
  if (res.status === 402) return 'PAYMENT';
  if (!res.ok) return (await apiErrors(res)).join(' ');
  return URL.createObjectURL(await res.blob());
}

// ── report loader (replaces the "preparing" text box under the button): gold rings turning against each other, a pulsing star and glow ──
const petalPath = (a, b, c) => `M60 ${a} C ${60 + c} ${a + b} ${60 + c} ${a + 2 * b} 60 ${a + 3 * b} C ${60 - c} ${a + 2 * b} ${60 - c} ${a + b} 60 ${a}Z`;
const LOADER_RING = `<svg class="ld-ring" viewBox="0 0 120 120" fill="none" stroke="#d9b24a" stroke-linecap="round" aria-hidden="true">
  <circle cx="60" cy="60" r="57" stroke-width="1" opacity=".85"/><circle cx="60" cy="60" r="52" stroke-width="2" stroke-dasharray="1 7" opacity=".9"/>
  ${Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30} 60 60)" d="${petalPath(11, 3, 4)}" stroke-width="1"/>`).join('')}</svg>`;
const LOADER_INNER = `<svg class="ld-ring2" viewBox="0 0 120 120" fill="none" stroke="#f0cf6b" aria-hidden="true">
  ${Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${i * 45} 60 60)" d="${petalPath(24, 5, 7)}" stroke-width="1.1" fill="rgba(255,210,63,.12)"/>`).join('')}
  <circle cx="60" cy="60" r="21" stroke-width=".8" stroke-dasharray="2 4"/></svg>`;
const LOADER_STAR = `<svg class="ld-star" viewBox="0 0 120 120" aria-hidden="true">
  <polygon fill="#ffd23f" points="${Array.from({ length: 16 }, (_, i) => { const r = i % 2 ? 6 : 15; const a = (Math.PI / 8) * i - Math.PI / 2; return `${(60 + r * Math.cos(a)).toFixed(1)},${(60 + r * Math.sin(a)).toFixed(1)}`; }).join(' ')}"/>
  <circle cx="60" cy="60" r="3" fill="#090705"/></svg>`;
/** The loader and its two controls. The text is set with textContent; the shapes are fixed SVG. */
function reportLoader() {
  const text = h('p', { class: 'ld-text' });
  const node = h('div', { class: 'co-loader', role: 'status', 'aria-live': 'polite', hidden: true },
    h('div', { class: 'ld-art', 'aria-hidden': 'true' }, h('span', { class: 'ld-glow' }), art(LOADER_RING), art(LOADER_INNER), art(LOADER_STAR)), text);
  return { node, set(on) { node.hidden = !on; text.textContent = on ? t('co.preparing') : ''; } };
}

// ── feedback card (built hidden, then shown as soon as the report is ready) ──
const FB_KEY = 'tak.fb'; // sessionStorage: one feedback per browser session
let feedbackSent = false; // same, in memory, for browsers that block storage
const fbDone = () => { if (feedbackSent) return true; try { return sessionStorage.getItem(FB_KEY) === '1'; } catch { return false; } };
const fbMarkDone = () => { feedbackSent = true; try { sessionStorage.setItem(FB_KEY, '1'); } catch { /* storage blocked: the in-memory flag still holds */ } };
const STAR = '<svg class="fb-star-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.78 5.63 6.22.9-4.5 4.39 1.06 6.2L12 16.99l-5.56 2.93 1.06-6.2L3 9.33l6.22-.9z" stroke-linejoin="round"/></svg>';

/** Returns { node, reveal }. The card is built hidden; reveal() shows it with a short fade and never moves focus or scrolls the page. */
function feedbackCard(body) {
  const node = h('section', { class: 'fb-card', id: 'fb-card', hidden: true, 'aria-labelledby': 'fb-title' });
  const typedEmail = typeof body?.contact?.email === 'string' ? body.contact.email : '';
  let rating = 0;
  let hover = 0;
  let sending = false;

  const thanks = () => node.replaceChildren(h('p', { class: 'fb-thanks', id: 'fb-thanks', role: 'status' }, t('fb.thanks')));
  if (fbDone()) { thanks(); return { node, reveal: () => reveal(node) }; }

  const msg = h('p', { class: 'co-msg fb-msg', role: 'status', 'aria-live': 'polite', hidden: true });
  const say = (text, kind = '') => { msg.hidden = !text; msg.textContent = text; msg.className = `co-msg fb-msg ${kind}`; };
  const stars = [1, 2, 3, 4, 5].map((n) => {
    const b = h('button', { class: 'fb-star', type: 'button', 'aria-label': t('fb.star', { n }), 'aria-pressed': 'false', 'data-n': String(n) }, art(STAR));
    b.addEventListener('click', () => { rating = n; paint(); say(''); });
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hover = n; paint(); } });
    b.addEventListener('focus', () => { hover = 0; });
    return b;
  });
  const group = h('div', { class: 'fb-stars', role: 'group', 'aria-label': t('fb.stars') }, ...stars);
  group.addEventListener('pointerleave', () => { hover = 0; paint(); });
  function paint() {
    const shown = hover || rating;
    stars.forEach((b, i) => { b.classList.toggle('on', i < shown); b.setAttribute('aria-pressed', String(i < rating)); });
  }
  const comment = h('textarea', { class: 'fb-comment', id: 'fb-comment', rows: '3', maxlength: '1000', placeholder: t('fb.commentPh'), 'aria-label': t('fb.commentAria') });
  const submit = h('button', { class: 'btn', type: 'button', id: 'fb-submit' }, t('fb.submit'));

  submit.addEventListener('click', async () => {
    if (sending || fbDone()) return;
    if (!rating) return say(t('fb.pick'), 'bad');
    sending = true; submit.disabled = true; submit.textContent = t('fb.sending'); say('');
    let ok = false;
    try {
      const text = comment.value.trim();
      const res = await fetch('/api/feedback', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ rating, language: lang(), ...(text ? { comment: text } : {}), ...(state.paidOrder ? { order_id: state.paidOrder } : {}), ...(typedEmail ? { user_email: typedEmail } : {}) }),
      });
      ok = res.ok;
    } catch { ok = false; }
    sending = false;
    if (ok) { fbMarkDone(); thanks(); return undefined; } // the form is replaced, so a second submit is not possible
    submit.disabled = false; submit.textContent = t('fb.submit');
    return say(t('fb.error'), 'bad');
  });

  node.append(h('h3', { class: 'fb-title', id: 'fb-title' }, t('fb.title')), group, comment, h('p', { class: 'fine fb-note' }, t('fb.note')), h('div', { class: 'actions cta' }, submit), msg);
  return { node, reveal: () => reveal(node) };
}
function reveal(node) {
  if (!node.hidden) return;
  node.hidden = false;
  node.classList.add('fb-in');
}

/**
 * Name of the downloaded PDF: <FirstName>_My2027_TaraAstroKundli_<LANG>.pdf. First word of the name, ASCII letters and digits only
 * (accents folded), Title Case; left out when nothing remains. Same rules as `reportFileName` in src/lib/filename.ts
 * (`npm run check:filename` compares the two).
 */
function reportFileName(name, language) {
  const first = String(name == null ? '' : name).trim().split(/\s+/)[0] || '';
  const clean = first.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]/g, '');
  const title = clean ? clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase() : '';
  return (title ? title + '_' : '') + 'My2027_TaraAstroKundli_' + String(language).toUpperCase() + '.pdf';
}

function checkoutPanel(body) {
  const cfg = state.checkout;
  const paying = cfg.paymentsEnabled;
  const fileName = reportFileName(body?.name, lang());
  const box = h('div', { class: 'checkout' });
  // Two message slots, each right next to what caused the message: one under the coupon field (code problems) and one directly
  // under the main button (everything else). An error fades in and is scrolled into view only if it is off screen.
  const slot = () => {
    const node = h('p', { class: 'co-msg', role: 'status', 'aria-live': 'polite', hidden: true });
    const set = (text, kind = '') => {
      node.hidden = true; // hide, reflow, show: the fade-in restarts for a repeated error
      node.textContent = text; node.className = `co-msg ${kind}`; node.setAttribute('role', kind === 'bad' ? 'alert' : 'status');
      if (!text) return undefined;
      void node.offsetWidth;
      node.hidden = false;
      if (kind === 'bad') node.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
      return undefined;
    };
    return { node, set };
  };
  const main$ = slot();
  const code$ = slot();
  const msg = main$.node;
  const say = main$.set;
  const codeSay = code$.set;
  let coupon = state.coupon; // { token } once a valid code was applied
  let busy = false;

  const main = h('button', { class: 'btn', type: 'button' });
  const loader = reportLoader();
  // Launch price: the regular price is struck through (display only; the server decides what is charged).
  const showList = paying && cfg.listPriceInr > cfg.priceInr;
  const price = paying ? h('p', { class: 'co-price' }, `${t('co.reportPrice')} `,
    showList ? h('s', { class: 'co-list' }, rupees(cfg.listPriceInr)) : null, showList ? ' ' : null,
    h('strong', {}, rupees(cfg.priceInr)),
    showList ? h('span', { class: 'co-tag' }, t('co.launch')) : null) : null;
  const couponInput = h('input', { id: 'co-code', type: 'text', maxlength: '40', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', placeholder: t('co.codePh'), 'aria-label': t('co.codeAria') });
  const applyBtn = h('button', { class: 'btn ghost small', type: 'button' }, t('co.apply'));
  const phoneInput = h('input', { id: 'co-phone', type: 'tel', autocomplete: 'tel', inputmode: 'tel', maxlength: '20', placeholder: t('co.phonePh'), 'aria-label': t('co.phoneAria') });
  // The coupon field stays out of sight until the person asks for it: a quiet "Have a coupon code?" link opens the input and Apply.
  const couponRow = h('div', { class: 'co-row', id: 'co-coupon-row', hidden: true }, couponInput, applyBtn);
  const couponToggle = h('button', { class: 'co-link', type: 'button', id: 'co-coupon-toggle', 'aria-expanded': 'false', 'aria-controls': 'co-coupon-row' }, t('co.haveCoupon'));
  couponToggle.addEventListener('click', () => {
    const open = couponRow.hidden;
    couponRow.hidden = !open;
    couponToggle.setAttribute('aria-expanded', String(open));
    if (open) couponInput.focus();
  });
  const couponBox = paying ? h('div', { class: 'co-coupon' }, couponToggle, couponRow) : null;
  // The address the report is emailed to, shown so the person can check it. It is plain text from the form (set with setAttribute, never as HTML) and cannot be edited here.
  const typedEmail = typeof body?.contact?.email === 'string' ? body.contact.email : '';
  const emailBox = typedEmail ? h('div', { class: 'co-email' },
    h('label', { for: 'co-email' }, t('co.emailTo')),
    h('input', { id: 'co-email', type: 'text', value: typedEmail, readonly: true, 'aria-readonly': 'true', autocomplete: 'off', spellcheck: 'false', 'data-readonly-email': '' })) : null;
  const phoneBox = paying ? h('div', { class: 'co-phone' },
    h('label', { for: 'co-phone' }, t('co.phone')),
    phoneInput, h('p', { class: 'fine' }, t('co.phoneNote'))) : null;
  const badge = h('p', { class: 'co-free', hidden: true }, t('co.free100'));
  const disclaimer = h('p', { class: 'co-disclaimer', id: 'co-disclaimer' }, t('co.disclaimer'));

  const label = () => {
    if (!paying) return t('co.btnLaunch');
    if (coupon || state.paidOrder) return t('co.btnDownload');
    return t('co.btnPay', { price: rupees(cfg.priceInr) });
  };
  const refresh = () => {
    syncTiles();
    main.textContent = label();
    badge.hidden = !coupon;
    if (price) price.classList.toggle('struck', !!coupon);
    if (couponBox) couponBox.hidden = !!coupon || !!state.paidOrder;
    if (phoneBox) phoneBox.hidden = !!coupon || !!state.paidOrder;
  };

  const ready = (url) => {
    clearPending();
    const dl = h('a', { class: 'btn', href: url, download: fileName }, t('co.pdf'));
    const open = h('a', { class: 'btn ghost', href: url, target: '_blank', rel: 'noopener' }, t('co.tab'));
    const fb = feedbackCard(body);
    box.replaceChildren(h('h3', { class: 'co-msg ok co-ready', role: 'status' }, t('co.ready')), emailBox, h('div', { class: 'actions' }, dl, open), fb.node, disclaimer);
    fb.reveal(); // the report is created: the feedback card fades in right below the buttons
    dl.click(); // starts the download; the buttons stay for another try
  };
  const deliver = async (access) => {
    say(''); loader.set(true); // the animated loader stands in for a text box while the report is made
    try {
      const out = await fetchReport(body, access);
      if (out === 'PAYMENT') {
        state.paidOrder = null; coupon = null; state.coupon = null; refresh();
        return say(access.orderId ? t('co.wrongOrder') : t('co.needPay'), 'bad');
      }
      if (!out.startsWith('blob:')) return say(out, 'bad');
      ready(out);
      return undefined;
    } finally { loader.set(false); }
  };

  applyBtn.addEventListener('click', async () => {
    const code = couponInput.value.trim();
    if (!code || busy) return codeSay(code ? '' : t('co.typeCode'), 'bad');
    busy = true; applyBtn.disabled = true; codeSay(''); say('');
    try {
      const res = await fetch('/api/validate-coupon', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...body, coupon: code }) });
      if (!res.ok) return codeSay((await apiErrors(res)).join(' '), 'bad');
      const j = await res.json();
      if (!j.valid) return codeSay(t('co.badCode'), 'bad');
      coupon = { token: j.token }; state.coupon = coupon; refresh(); codeSay('');
    } catch { codeSay(t('co.codeFail'), 'bad'); }
    finally { busy = false; applyBtn.disabled = false; }
  });
  couponInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); applyBtn.click(); } });

  main.addEventListener('click', async () => {
    if (busy) return;
    busy = true; main.disabled = true; say(''); codeSay('');
    try {
      if (coupon) return await deliver({ accessToken: coupon.token });
      if (state.paidOrder) return await deliver({ orderId: state.paidOrder });
      // Launch switch (payments off) or a real payment: the server decides, and says whether Cashfree is needed.
      const res = await fetch('/api/create-order', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...body, phone: phoneInput.value.trim() || undefined }) });
      if (!res.ok) return say((await apiErrors(res)).join(' '), 'bad');
      const order = await res.json();
      if (order.bypassed) return await deliver({ accessToken: order.token });
      say(t('co.redirect'));
      savePending(body);
      const cashfree = await loadCashfree();
      cashfree.checkout({ paymentSessionId: order.payment_session_id, redirectTarget: '_self' });
      return undefined; // the browser leaves this page
    } catch {
      say(t('co.startFail'), 'bad');
    } finally { busy = false; main.disabled = false; }
    return undefined;
  });

  refresh();
  if (paying) loadCashfree().catch(() => {}); // warm up, so the redirect is quick
  // Shown only when money is involved. The links open in a new tab so the quiz result stays on screen.
  const terms = paying ? h('p', { class: 'co-terms' }, ...tNodes('co.terms', {
    terms: h('a', { href: '/terms', target: '_blank', rel: 'noopener' }, t('co.termsLink')),
    privacy: h('a', { href: '/privacy', target: '_blank', rel: 'noopener' }, t('co.privacyLink')),
  })) : null;
  box.append(...[price, couponBox, code$.node, badge, emailBox, phoneBox, h('div', { class: 'actions cta' }, main), msg, loader.node, disclaimer, terms].filter(Boolean));
  if (state.paidOrder) queueMicrotask(() => main.click()); // back from a successful payment: start the download
  return box;
}

/** The tile details are readable when no payment is needed (free launch), a free-access coupon was applied, or a PAID order was verified. */
const isUnlocked = () => !state.checkout.paymentsEnabled || !!state.coupon || !!state.paidOrder;
/** Blurs or reveals the tile details (a CSS filter with a short fade) to match the current access state. */
function syncTiles() {
  const locked = !isUnlocked();
  document.querySelector('.tiles')?.classList.toggle('locked', locked);
  const hint = document.querySelector('.unlock-hint'); if (hint) hint.hidden = !locked;
  document.querySelectorAll('.tiles .detail').forEach((el) => { if (locked) el.setAttribute('aria-hidden', 'true'); else el.removeAttribute('aria-hidden'); });
}

function result(s, body) {
  state.screen = 'result';
  state.body = body;
  state.redraw = null;
  setLangbar(false); // after the form the language is fixed: the teaser and the PDF are made in it
  setChrome(0, false);
  $('backBtn').hidden = true;
  const tz = s.teaser;
  const fact = (k, v) => h('div', { class: 'fact' }, h('div', { class: 'k' }, k), h('div', { class: 'v' }, v));
  // All three insight tiles are visible at once; the buttons come right after them.
  // The headline of each tile is always clear. The detail under it (class "detail") is blurred until the report is unlocked (see syncTiles).
  const tile = (c, extra) => h('article', { class: 'tile' }, h('div', { class: 'tag' }, c.tag), h('h3', {}, c.headline), c.text ? h('p', { class: 'detail' }, c.text) : null, extra);
  const locked = !isUnlocked();
  const tiles = h('div', { class: `tiles${locked ? ' locked' : ''}`, role: 'list' },
    tile(tz.strongest), tile(tz.opportunity),
    tile({ tag: t('res.fullReport'), headline: tz.inside.headline }, h('ul', { class: 'inside detail' }, tz.inside.items.map((x) => h('li', {}, x)))));
  tiles.querySelectorAll('.tile').forEach((el) => el.setAttribute('role', 'listitem'));
  tiles.querySelectorAll('.detail').forEach((el) => { if (locked) el.setAttribute('aria-hidden', 'true'); });

  const node = h('section', { class: 'result' },
    h('h2', {}, ...tNodes('res.title', { name: h('em', {}, s.name) })),
    h('div', { class: 'facts' }, fact(t('res.zodiac'), s.lagna), fact(t('res.moon'), s.moonSign), fact(t('res.star'), t('res.starValue', { star: s.nakshatra, pada: s.pada }))),
    tiles,
    h('p', { class: 'unlock-hint', hidden: !locked }, t('res.unlock')),
    checkoutPanel(body),
    h('div', { class: 'actions again' }, h('button', { class: 'linkbtn', type: 'button', onclick: welcome }, t('res.again'))),
    h('p', { class: 'fine', style: 'text-align:center' }, t('res.privacy')));
  show(node);
}

// ── back from Cashfree (return_url carries ?order_id=...) ──
/** A full-screen message. `key` names the title and text in the dictionary; `actions` builds the buttons (so they follow a language switch). */
function notice(key, actions = () => []) {
  state.screen = 'notice';
  state.redraw = null;
  setLangbar(false);
  setChrome(0, false);
  $('backBtn').hidden = true;
  $('steps').hidden = true;
  show(h('section', { class: 'result notice' }, h('h2', {}, t(`${key}.title`)), h('p', { class: 'q-hint' }, t(`${key}.text`)), h('div', { class: 'actions' }, ...actions().filter(Boolean))));
}
const noticeBtn = (key, fn, ghost = false) => h('button', { class: ghost ? 'btn ghost' : 'btn', type: 'button', onclick: fn }, t(key));

async function confirmPayment(orderId) {
  notice('pay.confirming');
  let v;
  try {
    const res = await fetch(`/api/verify-order?order_id=${encodeURIComponent(orderId)}`);
    if (!res.ok) throw new Error('bad');
    v = await res.json();
  } catch {
    return notice('pay.noConfirm', () => [noticeBtn('pay.check', () => confirmPayment(orderId)), noticeBtn('pay.again', welcome, true)]);
  }
  const pending = loadPending();
  if (!v.paid) {
    const waiting = v.status === 'ACTIVE';
    return notice(waiting ? 'pay.pending' : 'pay.failed', () => [
      waiting ? noticeBtn('pay.check', () => confirmPayment(orderId)) : null,
      pending ? noticeBtn('pay.retry', () => showPending(pending)) : null,
      noticeBtn('pay.again', welcome, true)]);
  }
  state.paidOrder = orderId;
  if (!pending) return notice('pay.received', () => [noticeBtn('pay.enter', () => details())]);
  return showPending(pending);
}
async function showPending(saved) {
  const body = { ...saved, language: lang() }; // the report follows the language chosen now, not the one saved before paying
  try {
    const res = await fetch('/api/report?format=summary', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    if (!res.ok) throw new Error('bad');
    result(await res.json(), body);
  } catch {
    notice('pay.openFail', () => [noticeBtn('pay.retry', () => showPending(saved)), noticeBtn('pay.again', welcome, true)]);
  }
}

// ── keyboard: number keys pick options ──
document.addEventListener('keydown', (e) => {
  if (state.screen !== 'question' || state.busy || e.target.closest('input,select,textarea')) return;
  const n = Number(e.key);
  if (n >= 1 && n <= 9) document.querySelector(`.opt[data-i="${n}"]`)?.click();
  if (e.key === 'ArrowLeft' && !e.target.closest('.petal')) back();
});
// ── swipe: right = back ──
let sx = 0, sy = 0;
stage.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
stage.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
  if (state.screen === 'question' && dx > 80 && Math.abs(dy) < 50 && !e.target.closest('input[type=range]')) back();
}, { passive: true });

// ── boot ──
async function boot() {
  paintBackground();
  try {
    await initI18n();
    state.data = await fetch('/questions.json').then((r) => r.json());
    // Public facts only: whether payments are on, the price and Cashfree's mode. Coupon codes and keys never reach the browser.
    try { state.checkout = await fetch('/api/checkout-config').then((r) => r.json()); } catch { /* the server still enforces access */ }
    // Switching language redraws the screen the visitor is on. While a short pause is running (after an answer), the next screen will use the new language anyway.
    onLangChange(() => {
      if (state.busy || !state.redraw) return;
      if (state.screen === 'details') state.draft = captureDraft();
      state.redraw();
    });
    const back = new URLSearchParams(location.search).get('order_id');
    if (back && /^[A-Za-z0-9_-]{3,60}$/.test(back)) { history.replaceState(null, '', location.pathname); return confirmPayment(back); }
    welcome();
  } catch {
    let msg = 'Could not load. Please refresh the page.';
    if (has('load.fail')) msg = t('load.fail');
    stage.replaceChildren(h('p', { class: 'q-hint' }, msg));
  }
}
boot();
