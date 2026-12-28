// Quiz site: adaptive questions, then the details form, then the report.
// No framework, no build step. All text is set with textContent (never innerHTML) except fixed SVG art.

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
const state = { data: null, places: [], answers: {}, order: [], step: 0, busy: false, summary: null };

const SHORT = { career: 'your career', finances: 'money', love: 'love', health: 'your health', family: 'your family' };
const effectiveFocus = (a) => (a.focus === 'love' && a.age === 'u21' ? 'family' : a.focus && a.focus !== 'skip' ? a.focus : 'guide');
/** The life area the person cares about most. For "guide me" it is the area they pick in the follow-up question. */
function areaOf(a) {
  const f = effectiveFocus(a);
  if (f !== 'guide') return f;
  const g = a['guide.decision'];
  return g && g !== 'skip' && !(g === 'love' && a.age === 'u21') ? g : 'guide';
}

/** The ordered ids of the questions this person will see, as far as their answers allow. */
function computeFlow(a) {
  const flow = ['focus', 'age'];
  if (a.focus && a.age) flow.push(`${effectiveFocus(a)}.decision`, 'second', 'practice');
  return flow;
}
function questionFor(id) {
  const q = structuredClone(state.data.questions[id]);
  const areas = state.data.focusAreas;
  const adult = state.answers.age && state.answers.age !== 'u21';
  if (q.options === 'focusAreas') {
    q.options = Object.entries(areas).map(([k, v]) => ({ id: k, label: v.label, icon: v.icon }));
  } else if (q.options === 'otherAreas') {
    const f = areaOf(state.answers);
    q.options = Object.entries(areas)
      .filter(([k, v]) => k !== f && k !== 'guide' && (adult || !v.adultsOnly))
      .map(([k, v]) => ({ id: k, label: v.label, icon: v.icon }));
    q.options.push({ id: 'none', label: 'Nothing else' });
    if (f === 'guide') q.title = 'Which area do you most want us to look at?';
    else q.title = q.title.replace('{focus}', SHORT[f] ?? 'this');
  } else if (id === 'guide.decision' && !adult) {
    q.options = q.options.filter((o) => o.id !== 'love');
  }
  return q;
}

// ── chrome (progress, back) ──
function setChrome(step, showBack) {
  const steps = $('steps'), thread = $('thread');
  const on = step > 0;
  steps.hidden = !on; thread.hidden = !on; $('backBtn').hidden = !showBack;
  if (on) {
    steps.textContent = `${step} of ${STEPS}`;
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
  setChrome(0, false);
  const node = h('section', { class: 'welcome' },
    h('img', { class: 'hero-logo', src: '/logo.png', alt: 'Tara Astro Kundli', width: '320', height: '320' }),
    h('p', { class: 'blessing', lang: 'sa' }, 'ॐ गुरुभ्यो नमः'),
    h('h1', {}, 'Your 2027, written in the stars'),
    art(KOLAM),
    h('p', { class: 'lede' }, 'Answer 5 quick questions and get a personal 2027 Panchangam report, made from your own birth chart.'),
    h('div', { class: 'langs', role: 'group', 'aria-label': 'Language' },
      h('button', { class: 'chip', type: 'button', 'aria-pressed': 'true' }, 'English'),
      ...['తెలుగు', 'हिन्दी', 'தமிழ்'].map((l) => h('button', { class: 'chip', type: 'button', disabled: true, title: 'Coming soon' }, l))),
    h('p', { class: 'fine' }, 'The questions are in English for now. Your report can be in English, Telugu, Hindi or Tamil.'),
    h('div', { class: 'actions' }, h('button', { class: 'btn', type: 'button', onclick: begin }, 'Begin')),
    art(GOPURAM));
  show(node);
}

function begin() {
  state.answers = {}; state.summary = null;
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

function reactionFor(id, q, optId) {
  const r = q.reaction ?? {};
  if (id === 'age' && optId === 'u21' && state.answers.focus === 'love')
    return 'Love and marriage readings are for ages 21 and over. We will look at family and relationships instead.';
  return (r.byOption && r.byOption[optId]) || r.default || 'Noted.';
}

function commit(id, q, value) {
  state.answers[id] = value;
  if (id === 'focus' || id === 'age' || id === 'guide.decision') delete state.answers.second; // its options depend on these
  state.busy = true;
  const text = value === 'skip' ? 'Of course. We will go on.' : reactionFor(id, q, value);
  toast(text);
  setTimeout(() => { state.busy = false; next(); }, reduceMotion ? 300 : 950);
}

function skipLink(id, q) {
  return h('div', { class: 'actions' },
    h('button', { class: 'btn ghost', type: 'button', onclick: () => !state.busy && commit(id, q, 'skip') }, 'Prefer not to say'));
}

function renderQuestion(id, index) {
  setChrome(index + 1, true);
  const q = questionFor(id);
  state.screen = 'question';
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
          commit(id, q, o.id);
        } },
        o.icon ? icon(o.icon, 'ic glyph') : null,
        h('span', { class: 'lbl' }, o.label),
        h('span', { class: 'num', 'aria-hidden': 'true' }, String(i + 1)));
      list.append(btn);
    });
    return h('section', {}, ...head, list, skipLink(id, q));
  }

  throw new Error(`unknown question type ${q.type}`);
}

// ── details form (question 10) ──
function details() {
  state.screen = 'details';
  state.step = STEPS - 1;
  setChrome(STEPS, true);
  const field = (label, input, hint) => [h('label', { for: input.id }, label), input, hint ? h('div', { class: 'hint', id: input.id === 'f-date' ? 'date-hint' : undefined }, hint) : null];
  const name = h('input', { id: 'f-name', name: 'name', autocomplete: 'name', maxlength: '40', required: true, placeholder: 'Name as you want it printed' });
  // Gender: three buttons. The hidden input carries the chosen value (empty until one is picked).
  const gender = h('input', { id: 'f-gender', name: 'gender', type: 'hidden', value: '' });
  const genderBtns = [['male', 'Male'], ['female', 'Female'], ['other', 'Other']].map(([v, t]) =>
    h('button', { class: 'seg-btn', type: 'button', 'data-v': v, 'aria-pressed': 'false', onclick: () => {
      gender.value = v;
      genderBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
      genderBox.removeAttribute('data-invalid');
    } }, t));
  const genderBox = h('div', { class: 'seg', role: 'group', 'aria-labelledby': 'gender-lbl' }, ...genderBtns);
  // Date of birth: typed as DD/MM/YYYY. Slashes are added as you type; the API gets YYYY-MM-DD.
  const date = h('input', { id: 'f-date', name: 'birthDate', type: 'text', inputmode: 'numeric', autocomplete: 'bday', maxlength: '10', placeholder: 'DD/MM/YYYY', required: true, 'aria-describedby': 'date-hint' });
  date.addEventListener('input', () => {
    const d = date.value.replace(/\D/g, '').slice(0, 8);
    date.value = d.length > 4 ? `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}` : d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
    date.removeAttribute('aria-invalid');
  });
  const time = h('input', { id: 'f-time', name: 'birthTime', type: 'time', required: true });
  const place = h('input', { id: 'f-place', name: 'placeName', autocomplete: 'off', maxlength: '36', required: true, placeholder: 'Start typing your town or city', role: 'combobox', 'aria-autocomplete': 'list', 'aria-controls': 'place-list', 'aria-expanded': 'false' });
  const lat = h('input', { id: 'f-lat', name: 'latitude', inputmode: 'decimal', required: true, placeholder: '17.385' });
  const lon = h('input', { id: 'f-lon', name: 'longitude', inputmode: 'decimal', required: true, placeholder: '78.4867' });
  const tz = h('input', { id: 'f-tz', name: 'timeZone', list: 'zones', value: 'Asia/Kolkata', required: true });
  const lang = h('select', { id: 'f-lang', name: 'language' }, h('option', { value: 'en' }, 'English'), h('option', { value: 'te' }, 'Telugu (తెలుగు)'), h('option', { value: 'hi' }, 'Hindi (हिन्दी)'), h('option', { value: 'ta' }, 'Tamil (தமிழ்)'));
  const email = h('input', { id: 'f-email', name: 'email', type: 'email', autocomplete: 'email' });
  const phone = h('input', { id: 'f-phone', name: 'phone', type: 'tel', autocomplete: 'tel' });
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
    placeNote.textContent = `${hit.label}: ${Math.abs(hit.latitude).toFixed(2)}\u00b0 ${hit.latitude >= 0 ? 'N' : 'S'}, ${Math.abs(hit.longitude).toFixed(2)}\u00b0 ${hit.longitude >= 0 ? 'E' : 'W'}, time zone ${hit.timeZone}.`;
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
      if (!hits.length) { placeNote.textContent = 'We could not find that place. Try another spelling, or open "Cannot find your town?" below and enter its location yourself.'; adv.open = true; }
      else placeNote.textContent = '';
    } catch { if (mine === seq) { closeList(); placeNote.textContent = 'City search is not available right now. Please open "Cannot find your town?" below and enter its location.'; adv.open = true; } }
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
  adv.append(h('summary', {}, 'Cannot find your town? Enter its location'),
    h('div', { class: 'row3' }, h('div', {}, ...field('Latitude (north is +)', lat)), h('div', {}, ...field('Longitude (east is +)', lon)), h('div', {}, ...field('Time zone', tz))));
  const errBox = h('div', { class: 'err', role: 'alert', hidden: true });
  const submit = h('button', { class: 'btn', type: 'submit' }, 'Show my 2027');
  const form = h('form', { class: 'form', novalidate: true },
    ...field('Full name', name),
    h('label', { id: 'gender-lbl' }, 'Gender'), genderBox, gender,
    h('div', { class: 'row2' }, h('div', {}, ...field('Date of birth', date, 'Day / Month / Year, for example 14/07/1990')), h('div', {}, ...field('Time of birth', time, 'The exact time matters. Your Zodiac sign changes about every two hours.'))),
    h('label', { for: 'f-place' }, 'Place of birth'), placeBox, placeNote,
    adv,
    ...field('Report language', lang),
    h('details', { class: 'adv' }, h('summary', {}, 'Email or phone (optional)'),
      h('div', { class: 'row2' }, h('div', {}, ...field('Email', email)), h('div', {}, ...field('Phone', phone))),
      h('div', { class: 'hint' }, 'We do not print or store this.')),
    errBox, h('div', { class: 'actions' }, submit), zones);
  form.addEventListener('input', () => { errBox.hidden = true; });
  form.addEventListener('submit', (e) => { e.preventDefault(); submitDetails({ form, errBox, submit, name, date, time, place, lat, lon, tz, gender, genderBox, lang, email, phone }); });
  const node = h('section', {}, h('h2', { class: 'q-title' }, 'Last step: your birth details'), h('p', { class: 'q-hint' }, 'Your report is made from the exact time and place you were born.'), art(KOLAM), form);
  show(node);
}

function compactAnswers() {
  const a = state.answers, f = effectiveFocus(a), area = areaOf(a);
  const pick = (k) => (typeof a[k] === 'string' && a[k] !== 'skip' ? a[k] : undefined);
  return {
    // "Guide me" becomes the area they chose in the follow-up question (if any).
    focus: f === 'guide' ? (area === 'guide' ? 'guide' : area) : f,
    age: pick('age'),
    decision: f === 'guide' ? undefined : pick(`${f}.decision`),
    second: pick('second'), practice: pick('practice'),
  };
}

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
  if (!f.name.value.trim()) problems.push('Please enter your name.');
  if (!f.gender.value) { problems.push('Please choose Male, Female or Other.'); f.genderBox.setAttribute('data-invalid', 'true'); }
  const dob = parseDob(f.date.value);
  if (!dob) { problems.push('Please enter your date of birth as DD/MM/YYYY, for example 14/07/1990.'); f.date.setAttribute('aria-invalid', 'true'); }
  if (!f.time.value) problems.push('Please enter your time of birth.');
  if (!f.place.value.trim()) problems.push('Please enter your place of birth.');
  if (!Number.isFinite(num(f.lat)) || !f.lat.value.trim() || !Number.isFinite(num(f.lon)) || !f.lon.value.trim()) problems.push('Please pick a city, or open "Cannot find your town?" and fill in its location.');
  if (problems.length) return fail(f, problems);

  const body = {
    language: f.lang.value, name: f.name.value.trim(), gender: f.gender.value,
    birthDate: dob, birthTime: f.time.value, placeName: f.place.value.trim(),
    latitude: num(f.lat), longitude: num(f.lon), timeZone: f.tz.value.trim(),
    contact: { email: f.email.value.trim() || undefined, phone: f.phone.value.trim() || undefined },
    answers: compactAnswers(),
  };
  f.submit.disabled = true;
  loading();
  const started = Date.now();
  const post = (q) => fetch(`/api/report${q}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  try {
    const [sum, pdf] = await Promise.all([post('?format=summary'), post('')]);
    if (!sum.ok || !pdf.ok) {
      const j = await (sum.ok ? pdf : sum).json().catch(() => ({ errors: ['Something went wrong. Please try again.'] }));
      throw Object.assign(new Error('bad'), { list: j.errors });
    }
    const summary = await sum.json();
    const blob = await pdf.blob();
    const wait = Math.max(0, 4200 - (Date.now() - started));
    await new Promise((r) => setTimeout(r, reduceMotion ? 0 : wait));
    result(summary, URL.createObjectURL(blob), body.language);
  } catch (e) {
    details();
    const box = document.querySelector('.err');
    const list = e.list ?? ['We could not reach the server. Please try again.'];
    box.hidden = false; box.textContent = `Please fix the following:\n- ${list.join('\n- ')}`;
    box.scrollIntoView({ block: 'center' });
  }
}
function fail(f, list) {
  f.errBox.hidden = false; f.errBox.textContent = list.join('\n');
  f.submit.disabled = false; f.errBox.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

function loading() {
  state.screen = 'loading';
  setChrome(STEPS, false);
  $('steps').hidden = true;
  const line = h('p', { class: 'load-line', role: 'status' }, state.data.loadingLines[0]);
  const spinner = h('div', { class: 'spin-mandala' }); spinner.append(art(mandalaMarkup()));
  show(h('section', { class: 'loading' }, spinner, line, h('p', { class: 'q-hint' }, 'This takes a few seconds.')));
  let i = 0;
  const t = setInterval(() => {
    if (state.screen !== 'loading') return clearInterval(t);
    i = Math.min(i + 1, state.data.loadingLines.length - 1);
    line.textContent = state.data.loadingLines[i];
    line.style.animation = 'none'; void line.offsetWidth; line.style.animation = '';
  }, 1000);
}

function result(s, url, lang) {
  state.screen = 'result';
  setChrome(0, false);
  $('backBtn').hidden = true;
  const t = s.teaser;
  const fileName = `Tara-Astro-Kundli-2027-${lang}.pdf`;
  const fact = (k, v) => h('div', { class: 'fact' }, h('div', { class: 'k' }, k), h('div', { class: 'v' }, v));
  // All three insight tiles are visible at once; the buttons come right after them.
  const tile = (c, extra) => h('article', { class: 'tile' }, h('div', { class: 'tag' }, c.tag), h('h3', {}, c.headline), c.text ? h('p', {}, c.text) : null, extra);
  const tiles = h('div', { class: 'tiles', role: 'list' },
    tile(t.strongest), tile(t.opportunity),
    tile({ tag: 'Your full report', headline: t.inside.headline }, h('ul', { class: 'inside' }, t.inside.items.map((x) => h('li', {}, x)))));
  tiles.querySelectorAll('.tile').forEach((el) => el.setAttribute('role', 'listitem'));

  const node = h('section', { class: 'result' },
    h('h2', {}, 'Your reading is ready, ', h('em', {}, s.name)),
    h('div', { class: 'facts' }, fact('Zodiac sign', s.lagna), fact('Moon sign', s.moonSign), fact('Birth star', `${s.nakshatra}, pada ${s.pada}`)),
    tiles,
    h('div', { class: 'actions cta' },
      h('a', { class: 'btn', href: url, target: '_blank', rel: 'noopener' }, 'Get my full report'),
      h('a', { class: 'btn ghost', href: url, download: fileName }, 'Download PDF')),
    h('div', { class: 'actions again' }, h('button', { class: 'linkbtn', type: 'button', onclick: welcome }, 'Start again')),
    h('p', { class: 'fine', style: 'text-align:center' }, 'Your details were used only to make this report and were not stored.'));
  show(node);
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
    const q = await fetch('/questions.json').then((r) => r.json());
    state.data = q;
    welcome();
  } catch {
    stage.replaceChildren(h('p', { class: 'q-hint' }, 'Could not load. Please refresh the page.'));
  }
}
boot();
