// The website's HTML pages: the quiz page and the four compliance pages. One shared footer, business details in one place.
// Pure functions plus one loader. Nothing here reads a request path: pages are built once at start-up.
import { readFile } from 'node:fs/promises';
import path from 'node:path';

export interface Business {
  legalName: string;
  address: string;
  supportEmail: string;
  responseTime: string;
  effectiveDate: string;
}

/** URL path -> template file in src/site (index.html) or src/site/pages. */
export const PAGE_FILES: ReadonlyMap<string, string> = new Map([
  ['/', 'index.html'],
  ['/terms', 'pages/terms.html'],
  ['/privacy', 'pages/privacy.html'],
  ['/contact', 'pages/contact.html'],
]);

const EMAIL = /^[^\s@<>"']{1,64}@[A-Za-z0-9.-]{1,190}\.[A-Za-z]{2,24}$/;

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

function text(v: unknown, field: string): string {
  if (typeof v !== 'string') throw new Error(`business.json: "${field}" must be text`);
  const s = v.trim();
  if (s.length > 200) throw new Error(`business.json: "${field}" is too long`);
  return s;
}

/** business.json, with SUPPORT_EMAIL from the environment taking priority (so Cloud Run can set it without a new build). */
export async function loadBusiness(file: string, env: NodeJS.ProcessEnv = process.env): Promise<Business> {
  const raw: unknown = JSON.parse(await readFile(file, 'utf8'));
  if (typeof raw !== 'object' || raw === null) throw new Error('business.json must be an object');
  const o = raw as Record<string, unknown>;
  const b: Business = {
    legalName: text(o.legalName, 'legalName'),
    address: text(o.address, 'address'),
    supportEmail: (env.SUPPORT_EMAIL ?? text(o.supportEmail, 'supportEmail')).trim(),
    responseTime: text(o.responseTime, 'responseTime'),
    effectiveDate: text(o.effectiveDate, 'effectiveDate'),
  };
  if (b.supportEmail && !EMAIL.test(b.supportEmail)) throw new Error('SUPPORT_EMAIL is not a valid email address');
  if (!b.legalName || !b.address || !b.responseTime || !b.effectiveDate) throw new Error('business.json has an empty field');
  return b;
}

/** Fills the tokens of one template. Unknown tokens fail loudly so a typo never reaches a customer. */
export function renderPage(template: string, footer: string, b: Business): string {
  const email = b.supportEmail
    ? `<a href="mailto:${escapeHtml(b.supportEmail)}">${escapeHtml(b.supportEmail)}</a>`
    : '<strong>[support email not set]</strong>';
  const values: Record<string, string> = {
    FOOTER: footer,
    legalName: escapeHtml(b.legalName),
    address: escapeHtml(b.address),
    supportEmail: email,
    responseTime: escapeHtml(b.responseTime),
    effectiveDate: escapeHtml(b.effectiveDate),
  };
  const withFooter = template.replace('<!--FOOTER-->', '{{FOOTER}}');
  const out = withFooter.replace(/\{\{(\w+)\}\}/g, (_m, key: string) => {
    const v = values[key];
    if (v === undefined) throw new Error(`Unknown token {{${key}}} in a page template`);
    return v;
  });
  return out;
}

/** Reads every page template and returns the finished HTML by URL path. */
export async function loadPages(siteDir: string, b: Business): Promise<Map<string, string>> {
  const footer = renderFooterTokens(await readFile(path.join(siteDir, 'pages/footer.html'), 'utf8'), b);
  const pages = new Map<string, string>();
  for (const [url, file] of PAGE_FILES) {
    pages.set(url, renderPage(await readFile(path.join(siteDir, file), 'utf8'), footer, b));
  }
  return pages;
}

function renderFooterTokens(footer: string, b: Business): string {
  return footer.replace(/\{\{(\w+)\}\}/g, (_m, key: string) => {
    if (key === 'legalName') return escapeHtml(b.legalName);
    throw new Error(`Unknown token {{${key}}} in the footer`);
  });
}
