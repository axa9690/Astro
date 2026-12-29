// Legal and contact pages: the shared footer and the language switcher follow the visitor's saved language.
// The legal text itself is written in English; a short note says so when another language is chosen.
import { initI18n, lang, onLangChange, t } from '/i18n.js';

function note() {
  let el = document.getElementById('legalNote');
  if (lang() === 'en') { el?.remove(); return; }
  if (!el) {
    el = document.createElement('p');
    el.id = 'legalNote';
    el.className = 'legal-note';
    document.querySelector('main.legal')?.prepend(el);
  }
  el.textContent = t('legal.note');
}

await initI18n().catch(() => { /* the English page still works without translations */ });
note();
onLangChange(note);
