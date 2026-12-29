/**
 * Checks for the compliance pages and the shared footer. No network, no browser.
 * Run: npm run check:pages
 */
import type { AddressInfo } from 'node:net';
import { readFile } from 'node:fs/promises';
import { createApp } from './index';
import { escapeHtml, loadBusiness, renderPage, type Business } from './pages';

let failed = 0;
const check = (name: string, ok: boolean, extra = ''): void => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `  ${extra}`}`);
  if (!ok) failed++;
};
const rejects = async (f: () => Promise<unknown>): Promise<boolean> => {
  try { await f(); return false; } catch { return true; }
};

const business: Business = {
  legalName: 'Tara Astro Kundli', address: 'Hyderabad, Telangana, India', supportEmail: 'help@example.test',
  responseTime: '48 hours', effectiveDate: '28 December 2026',
};

// ── renderer ──
check('renderPage fills the footer and tokens', renderPage('<p>{{legalName}}</p><!--FOOTER-->', '<footer>F</footer>', business) === '<p>Tara Astro Kundli</p><footer>F</footer>');
check('an unknown token fails loudly', (() => { try { renderPage('{{nope}}', '', business); return false; } catch { return true; } })());
check('values are HTML-escaped', renderPage('{{address}}', '', { ...business, address: '<b>x</b> & "y"' }) === '&lt;b&gt;x&lt;/b&gt; &amp; &quot;y&quot;' && escapeHtml("'") === '&#39;');
check('a support email becomes a mailto link', renderPage('{{supportEmail}}', '', business) === '<a href="mailto:help@example.test">help@example.test</a>');
check('a missing support email shows a visible placeholder', renderPage('{{supportEmail}}', '', { ...business, supportEmail: '' }).includes('not set'));

// ── business.json + SUPPORT_EMAIL ──
{
  const file = new URL('./business.json', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
  const b = await loadBusiness(file, {});
  check('business.json loads with its default details', b.legalName === 'Tara Astro Kundli' && b.address.includes('Hyderabad') && b.responseTime === '48 hours');
  check('SUPPORT_EMAIL from the environment wins', (await loadBusiness(file, { SUPPORT_EMAIL: 'a@b.co' })).supportEmail === 'a@b.co');
  check('an invalid SUPPORT_EMAIL is rejected', await rejects(() => loadBusiness(file, { SUPPORT_EMAIL: 'not an email' })) && await rejects(() => loadBusiness(file, { SUPPORT_EMAIL: '<x>@a.co' })));
}

// ── server ──
const server = createApp({ business });
await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
const get = async (p: string, init?: RequestInit): Promise<{ status: number; type: string; csp: string; body: string }> => {
  const res = await fetch(base + p, { redirect: 'manual', ...init });
  return { status: res.status, type: res.headers.get('content-type') ?? '', csp: res.headers.get('content-security-policy') ?? '', body: await res.text() };
};

const PAGES: Array<[string, string]> = [['/', 'Tara Astro Kundli'], ['/terms', 'Terms &amp; Conditions'], ['/privacy', 'Privacy Policy'], ['/contact', 'Contact Us']];
for (const [p, title] of PAGES) {
  const r = await get(p);
  check(`${p} answers 200 as HTML`, r.status === 200 && r.type.startsWith('text/html'), `${r.status} ${r.type}`);
  check(`${p} has no unfilled template token`, !r.body.includes('{{') && !r.body.includes('<!--FOOTER-->'));
  check(`${p} has the footer with its three links (no refund page)`,
    ['/terms', '/privacy', '/contact'].every((h) => r.body.includes(`<a href="${h}"`)) && !r.body.includes('refund-policy') && r.body.includes('role="contentinfo"'));
  check(`${p} has the copyright line and the blessing`,
    /&copy; 2026 TaraAstroKundli\. (<span[^>]*>)?All rights reserved\./.test(r.body) && r.body.includes('Sarve jana Sukhino bavanthu'));
  check(`${p} has the language switcher and every footer string is translatable`,
    r.body.includes('id="langbar"') && ['foot.terms', 'foot.privacy', 'foot.contact', 'foot.note', 'foot.disclaimerLink', 'foot.rights', 'foot.bless'].every((k) => r.body.includes(`data-i18n="${k}"`)));
  check(`${p} keeps the strict CSP and has a viewport tag`, r.csp.includes("script-src 'self'") && r.csp.includes("frame-ancestors 'none'") && r.body.includes('name="viewport"'));
  if (p !== '/') check(`${p} has its heading and no inline script`, r.body.includes(`<h1>${title}</h1>`) && !/<script(?![^>]*\bsrc=)/.test(r.body) && r.body.includes('src="/legal.js"'));
}
check('/ is still the quiz page', (await get('/')).body.includes('id="stage"') && (await get('/')).body.includes('site.js'));
check('trailing slashes work', (await get('/terms/')).status === 200 && (await get('/contact/')).status === 200);
check('the refund page is gone', (await get('/refund-policy')).status === 404 && (await get('/pages/refund-policy.html')).status === 404);
check('legal.css and site.css are served', (await get('/legal.css')).type.startsWith('text/css') && (await get('/site.css')).status === 200);
check('template files are not served directly', (await get('/pages/footer.html')).status === 404 && (await get('/pages/terms.html')).status === 404 && (await get('/footer.html')).status === 404);
check('business.json is not served', (await get('/business.json')).status === 404 && (await get('/src/server/business.json')).status === 404);
check('the language files and scripts are served', (await Promise.all(['/i18n/en.json', '/i18n/te.json', '/i18n/hi.json', '/i18n/ta.json'].map((u) => get(u)))).every((x) => x.status === 200 && x.type.startsWith('application/json')) && (await get('/i18n.js')).status === 200 && (await get('/legal.js')).status === 200);
check('other files under /i18n are not served', (await get('/i18n/xx.json')).status === 404 && (await get('/i18n/')).status === 404);
check('POST to a page is refused', (await get('/terms', { method: 'POST', body: '{}' })).status === 404);

const terms = (await get('/terms')).body, privacy = (await get('/privacy')).body, contact = (await get('/contact')).body;
check('terms: service, disclaimer, IP and governing law', /guidance and reflection/i.test(terms) && /intellectual property/i.test(terms) && /governed by the laws of India/.test(terms) && terms.includes('Cashfree'));
check('privacy: collects birth details, no selling, payment data with Cashfree', /date of birth/i.test(privacy) && /do not sell/i.test(privacy) && /never see or store/i.test(privacy) && privacy.includes('Cashfree'));
check('terms: refunds and cancellation, with a support process', /cannot be cancelled, returned or refunded/.test(terms) && /charged but did not receive your PDF/.test(terms) && terms.includes('help@example.test') && terms.includes('TAK_') && /5 to 7 working days/.test(terms));
check('contact: email, reply window and address', contact.includes('mailto:help@example.test') && contact.includes('48 hours') && contact.includes('Hyderabad, Telangana, India'));
check('legal pages link to each other and never to the removed refund page', terms.includes('href="/privacy"') && terms.includes('href="/contact"') && contact.includes('href="/terms"') && ![terms, privacy, contact].some((b) => b.includes('refund-policy')));

// the quiz page must not carry inline footer text any more (single source)
const indexSrc = await readFile(new URL('../site/index.html', import.meta.url), 'utf8');
check('index.html uses the shared footer marker', indexSrc.includes('<!--FOOTER-->') && !indexSrc.includes('class="foot"'));

server.close();
console.log(failed ? `\n${failed} check(s) failed` : '\nAll page checks passed.');
process.exit(failed ? 1 : 0);
