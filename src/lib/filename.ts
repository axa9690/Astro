import type { Lang } from '../types/report';

/**
 * Download / attachment name of the PDF: `<FirstName>_My2027_TaraAstroKundli_<LANG>.pdf`.
 * FirstName is the first word of the person's name with everything but ASCII letters and digits removed (accents are folded:
 * "José" gives "Jose"), in Title Case ("anand manohar" gives "Anand"). When nothing is left (empty name, a name in another
 * script, only symbols) the first part and its underscore are left out: `My2027_TaraAstroKundli_<LANG>.pdf`.
 * The same rules are repeated in `src/site/site.js` (`reportFileName`); `npm run check:filename` keeps the two identical.
 * The result is plain ASCII, so it is safe inside a Content-Disposition header and an email attachment name.
 */
export function reportFileName(name: string | undefined | null, lang: Lang): string {
  const first = (name ?? '').trim().split(/\s+/)[0] ?? '';
  const clean = first.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]/g, '');
  const title = clean ? clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase() : '';
  return `${title ? `${title}_` : ''}My2027_TaraAstroKundli_${lang.toUpperCase()}.pdf`;
}
