/**
 * The business disclaimer must appear, word for word, where the owner asked for it:
 *   /terms (full), the global footer (short version + link), under the checkout button (full, see check-i18n-ui for the layout),
 *   the delivery email (full) and the last page of the English PDF (full; Telugu, Hindi and Tamil PDFs keep their own text).
 * Run: npm run check:disclaimer   (needs Chromium for the PDFs, see CHROMIUM_PATH)
 */
import { readFile } from 'node:fs/promises';
import type { AddressInfo } from 'node:net';
import { createApp } from './index';
import { loadPaymentsConfig } from './payments';
import { createMailer, type MailMessage } from '../lib/mailer';
import { DISCLAIMER_EN, labelsFor } from '../i18n';
import { expectedPageCount, renderPanchangamPdfs, type ReportData } from '../index';

// Typed here on purpose, separately from the constant in the code: the two must stay identical.
const EXACT =
  'Disclaimer: Astrological guidance is an interpretation only and does not guarantee specific outcomes or results. Any health-related insights in this report are strictly astrological in nature and should not be taken as medical testing, diagnosis, or treatment advice. This report is not a substitute for professional medical, financial, or legal advice. Always consult qualified professionals before making major health, financial, or legal decisions.';
const BODY = EXACT.replace(/^Disclaimer:\s*/, '');

let failed = 0;
const check = (name: string, ok: boolean, extra = ''): void => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `  ${extra}`}`);
  if (!ok) failed++;
};
const plain = (html: string): string => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ');

check('the constant in the code is the exact wording', DISCLAIMER_EN === EXACT);

// ── the dictionaries (checkout panel and footer) ──
const dicts: Record<string, Record<string, string>> = {};
for (const l of ['en', 'te', 'hi', 'ta']) dicts[l] = JSON.parse(await readFile(new URL(`../site/i18n/${l}.json`, import.meta.url), 'utf8')) as Record<string, string>;
check('checkout text (en) is the exact wording', dicts['en']!['co.disclaimer'] === EXACT);
check('checkout text exists in te, hi and ta, in their own script, with all four sentences', (['te', 'hi', 'ta'] as const).every((l) => {
  const v = dicts[l]!['co.disclaimer'] ?? '';
  const script = { te: /[\u0C00-\u0C7F]/, hi: /[\u0900-\u097F]/, ta: /[\u0B80-\u0BFF]/ }[l];
  return script.test(v) && !/[A-Za-z]{4,}/.test(v) && v.split(/[;।.]/).filter((x) => x.trim()).length >= 4;
}));
check('footer note and link text exist in every language', ['en', 'te', 'hi', 'ta'].every((l) => (dicts[l]!['foot.note'] ?? '').length > 10 && (dicts[l]!['foot.disclaimerLink'] ?? '').length > 3));
check('footer note (en) is the short version: guidance only, no guaranteed outcomes, not medical, legal or financial advice', /guidance only/.test(dicts['en']!['foot.note']!) && /no guaranteed outcomes/.test(dicts['en']!['foot.note']!) && /medical, legal or financial advice/.test(dicts['en']!['foot.note']!) && dicts['en']!['foot.note']!.length < 130);

// ── the website pages ──
{
  const server = createApp({ payments: loadPaymentsConfig({}), business: { legalName: 'Tara Astro Kundli', address: 'Hyderabad', responseTime: '48 hours', effectiveDate: '29 December 2026', supportEmail: 'help@example.com' } });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const get = async (p: string): Promise<string> => (await fetch(base + p, { redirect: 'manual' })).text();
  const terms = await get('/terms');
  check('/terms shows the full disclaimer, word for word', plain(terms).includes(EXACT));
  check('/terms has a #disclaimer anchor on it', /<div class="disclaimer" id="disclaimer">/.test(terms) && plain(terms.slice(terms.indexOf('id="disclaimer"'), terms.indexOf('id="disclaimer"') + 900)).includes(BODY));
  check('the disclaimer comes first in the "Guidance and reflection only" section', terms.indexOf('2. Guidance and reflection only') < terms.indexOf('id="disclaimer"') && terms.indexOf('id="disclaimer"') < terms.indexOf('Astrology is a traditional system'));
  for (const p of ['/', '/terms', '/privacy', '/contact', '/classic']) {
    const html = await get(p);
    check(`footer on ${p}: short note and a link to the full disclaimer`, /guidance only/.test(html) && html.includes('href="/terms#disclaimer"'));
  }
  const home = await get('/');
  check('footer on /: the link text and the note are translatable', home.includes('data-i18n="foot.disclaimerLink"') && home.includes('data-i18n="foot.note"'));
  check('footer: the three legal links are unchanged', ['Terms &amp; Conditions', 'Privacy Policy', 'Contact Us'].every((x) => home.includes(`>${x}</a>`)));
  server.close();
}

// ── the delivery email ──
{
  const sent: MailMessage[] = [];
  const mailer = createMailer({ user: 'shop@gmail.com', pass: 'x' }, { sendMail: async (m) => { sent.push(m); } });
  for (const lang of ['en', 'te', 'hi', 'ta'] as const) {
    await mailer.sendReport({ to: 'a@example.com', name: 'Asha', lang, access: { kind: 'launch' }, pdf: Buffer.from('%PDF'), supportEmail: 'help@example.com' });
    const m = sent.at(-1)!;
    check(`email (${lang}): the full disclaimer is in the text part, word for word`, m.text.includes(EXACT));
    check(`email (${lang}): and in the HTML part at the bottom`, plain(m.html).includes(EXACT) && m.html.lastIndexOf('Disclaimer:') > m.html.indexOf('Sarve jana Sukhino bavanthu'));
    const own = labelsFor(lang).disclaimer;
    check(`email (${lang}): ${lang === 'en' ? 'no second copy in English' : 'the report-language notice follows it'}`, lang === 'en' ? !m.text.includes(own) || own.includes(BODY) && m.text.split(BODY).length === 2 : m.text.includes(own) && plain(m.html).includes(own));
  }
}

// ── the PDF (last page) ──
{
  const data = JSON.parse(await readFile(new URL('../data/mock-chart.json', import.meta.url), 'utf8')) as ReportData;
  const out = await renderPanchangamPdfs(data, ['en', 'te', 'hi', 'ta']);
  const en = out.en;
  const last = en.html.slice(en.html.lastIndexOf('<div class="disclaimer">'));
  check('PDF (en): the last page has the disclaimer box titled "Disclaimer" with the full wording', /<div class="disclaimer"><b>Disclaimer<\/b>/.test(en.html) && plain(last).includes(BODY));
  check('PDF (en): the expected page count (8 for a reader aged 21+) and no overflow warning', en.pages === expectedPageCount(data) && en.warnings.length === 0, JSON.stringify(en.warnings));
  for (const lang of ['te', 'hi', 'ta'] as const) {
    const r = out[lang];
    const own = labelsFor(lang).disclaimer;
    check(`PDF (${lang}): the last page keeps its own ${lang} text (not replaced by the English one), expected page count, no overflow`, plain(r.html).includes(own) && !plain(r.html).includes(BODY) && r.pages === expectedPageCount(data) && r.warnings.length === 0, JSON.stringify(r.warnings));
  }
}

console.log(failed ? `\n${failed} check(s) failed` : '\nAll disclaimer checks passed.');
process.exit(failed ? 1 : 0);
