/**
 * Report delivery by email (Gmail SMTP through nodemailer).
 *
 * - Server side only. The credentials (`GMAIL_USER`, `GMAIL_APP_PASSWORD`) are read from the environment and never leave it.
 * - No database: the address, the name and the PDF are used for one send and then dropped. Nothing here logs them.
 * - `createMailer(null)` is a disabled mailer (every send is skipped), so the site works without the credentials.
 * - Tests pass a fake transport; no network is used there.
 */
import nodemailer from 'nodemailer';
import { createHash } from 'node:crypto';
import type { Lang } from '../types/report';
import { DISCLAIMER_EN, labelsFor } from '../i18n';

/** The exact subject and attachment name the business asked for. */
export const EMAIL_SUBJECT = 'Your 2027 Panchangam Report is Ready — TaraAstroKundli';
export const EMAIL_ATTACHMENT_NAME = '2027-Panchangam-Report.pdf';
export const EMAIL_CLOSING = 'Sarve jana Sukhino bavanthu';
const BRAND = 'TaraAstroKundli';

/** One address only: no spaces, commas, semicolons, quotes or angle brackets (so nothing can add a second recipient or a header). */
const EMAIL_RE = /^[A-Za-z0-9._%+'-]{1,64}@[A-Za-z0-9-]{1,63}(\.[A-Za-z0-9-]{1,63})+$/;
export function validEmail(s: unknown): s is string {
  return typeof s === 'string' && s.length <= 254 && EMAIL_RE.test(s);
}

export interface MailerConfig {
  user: string;
  pass: string;
}

/**
 * Reads GMAIL_USER and GMAIL_APP_PASSWORD. Both empty = email delivery off (returns null).
 * One without the other is a mistake and throws, like the other configuration. Google shows app passwords in groups of four
 * with spaces; the spaces are removed.
 */
export function loadMailerConfig(env: NodeJS.ProcessEnv = process.env): MailerConfig | null {
  const user = (env['GMAIL_USER'] ?? '').trim();
  const pass = (env['GMAIL_APP_PASSWORD'] ?? '').replace(/\s+/g, '');
  if (!user && !pass) return null;
  if (!user || !pass) throw new Error('Set both GMAIL_USER and GMAIL_APP_PASSWORD (or neither, to switch email delivery off).');
  if (!validEmail(user)) throw new Error('GMAIL_USER must be an email address.');
  return { user, pass };
}

// ───────────────────────── the message ─────────────────────────

const LANG_NAME: Record<Lang, string> = { en: 'English', te: 'Telugu', hi: 'Hindi', ta: 'Tamil' };

export interface ReportEmailInput {
  name: string;
  lang: Lang;
  /** How this report was unlocked: a paid Cashfree order, a free coupon, or the free launch. */
  access: { kind: 'order'; orderId: string } | { kind: 'coupon' } | { kind: 'launch' };
  /** Shown as the "write to us" link. Optional: without it the line is left out. */
  supportEmail?: string;
}

export interface BuiltEmail {
  subject: string;
  html: string;
  text: string;
}

/** HTML-escapes text that came from the visitor (the name) or the environment. */
export function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function confirmation(a: ReportEmailInput['access']): string {
  if (a.kind === 'order') return `Order ID: ${a.orderId}. Payment received, thank you.`;
  if (a.kind === 'coupon') return 'Free access: your coupon code was applied.';
  return 'Free launch access: no payment was needed.';
}

/** A short first name for the greeting (the whole typed name, trimmed to one line and 40 characters). */
function greetingName(name: string): string {
  return name.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 40) || 'friend';
}

export function buildReportEmail(input: ReportEmailInput): BuiltEmail {
  const name = greetingName(input.name);
  const language = LANG_NAME[input.lang];
  const confirm = confirmation(input.access);
  const summary = 'Your personal 7-page report is made from your own birth chart. Inside you will find your birth panchangam, planets, the Saturn and Jupiter timeline, month-by-month notes, guidance for career, money, health and relationships, favourable dates (muhurtham) and simple remedies.';
  const attached = `Your report is attached to this email as a PDF (${language}).`;
  const again = 'If you cannot open the attachment, go back to the website and download it again with the same birth details.';
  const support = input.supportEmail && validEmail(input.supportEmail) ? input.supportEmail : '';
  // The full disclaimer, in English always; Telugu, Hindi and Tamil reports add the same notice in their own language (the text printed on page 7 of the PDF).
  const other = input.lang === 'en' ? '' : labelsFor(input.lang).disclaimer;

  const text = [
    `Namaste ${name},`,
    '',
    'Your 2027 Panchangam report is ready.',
    attached,
    '',
    `Confirmation: ${confirm}`,
    '',
    summary,
    '',
    again,
    ...(support ? ['', `Questions? Write to us at ${support}. We usually reply within 48 hours.`] : []),
    '',
    EMAIL_CLOSING,
    BRAND,
    '',
    DISCLAIMER_EN,
    ...(other ? ['', other] : []),
  ].join('\n');

  const gold = '#c9971f';
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(EMAIL_SUBJECT)}</title></head>
<body style="margin:0;padding:0;background:#f4efe3;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4efe3;padding:24px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e6dcc0;">
<tr><td style="background:#0b0905;padding:22px 24px;text-align:center;">
<div style="font:600 13px/1.4 Georgia,'Times New Roman',serif;letter-spacing:.28em;color:${gold};text-transform:uppercase;">Tara Astro Kundli</div>
<div style="font:600 22px/1.3 Georgia,'Times New Roman',serif;color:#f6e7b4;margin-top:8px;">Your 2027 report is ready</div>
</td></tr>
<tr><td style="padding:26px 26px 8px;font:16px/1.65 Arial,Helvetica,sans-serif;color:#2b2416;">
<p style="margin:0 0 14px;">Namaste ${esc(name)},</p>
<p style="margin:0 0 14px;">${esc(attached)}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 16px;"><tr><td style="background:#fbf6e6;border:1px solid #ecdfae;border-radius:8px;padding:12px 14px;font:14px/1.5 Arial,Helvetica,sans-serif;color:#5a4a1a;"><strong>Confirmation.</strong> ${esc(confirm)}</td></tr></table>
<p style="margin:0 0 14px;">${esc(summary)}</p>
<p style="margin:0 0 14px;font-size:14px;color:#6b5e3c;">${esc(again)}</p>
${support ? `<p style="margin:0 0 14px;">Questions? Write to us at <a href="mailto:${esc(support)}" style="color:#8a6410;">${esc(support)}</a>. We usually reply within 48 hours.</p>` : ''}
<p style="margin:22px 0 2px;font:italic 600 18px/1.4 Georgia,'Times New Roman',serif;color:#8a6410;">${esc(EMAIL_CLOSING)}</p>
<p style="margin:0 0 18px;font-size:14px;color:#6b5e3c;">${esc(BRAND)}</p>
</td></tr>
<tr><td style="padding:14px 26px 22px;border-top:1px solid #efe6cb;font:12px/1.55 Arial,Helvetica,sans-serif;color:#8b7f60;"><p style="margin:0;"><strong>Disclaimer:</strong> ${esc(DISCLAIMER_EN.replace(/^Disclaimer:\s*/, ''))}</p>${other ? `<p style="margin:10px 0 0;">${esc(other)}</p>` : ''}</td></tr>
</table>
</td></tr></table>
</body></html>`;

  return { subject: EMAIL_SUBJECT, html, text };
}

// ───────────────────────── sending ─────────────────────────

export interface MailMessage {
  from: string;
  to: string;
  replyTo?: string;
  subject: string;
  html: string;
  text: string;
  attachments: Array<{ filename: string; content: Buffer; contentType: string }>;
}
/** The one method of a nodemailer transport that is used. Tests give a fake one. */
export interface Transport {
  sendMail(msg: MailMessage): Promise<unknown>;
}

export interface SendReportArgs extends ReportEmailInput {
  to: string;
  pdf: Buffer;
}

export interface Mailer {
  readonly enabled: boolean;
  /** Sends the report. Rejects when the address is not valid or SMTP fails; the caller decides what to do with that. */
  sendReport(args: SendReportArgs): Promise<void>;
}

export function createMailer(cfg: MailerConfig | null, transport?: Transport): Mailer {
  if (!cfg) return { enabled: false, sendReport: async () => undefined };
  const smtp: Transport = transport ?? (nodemailer.createTransport({
    service: 'gmail',
    auth: { user: cfg.user, pass: cfg.pass },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 30_000,
  }) as unknown as Transport);
  return {
    enabled: true,
    async sendReport(args) {
      if (!validEmail(args.to)) throw new Error('invalid recipient');
      const mail = buildReportEmail(args);
      await smtp.sendMail({
        from: `"Tara Astro Kundli" <${cfg.user}>`,
        to: args.to,
        ...(args.supportEmail && validEmail(args.supportEmail) ? { replyTo: args.supportEmail } : {}),
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
        attachments: [{ filename: EMAIL_ATTACHMENT_NAME, content: args.pdf, contentType: 'application/pdf' }],
      });
    },
  };
}

// ───────────────────────── one email per order ─────────────────────────

export interface SentGuard {
  /** Reserves a send. False when this exact email was already sent (or is being sent), or when the order already used its allowance. */
  claim(base: string, variant: string): boolean;
  /** Gives the reservation back after a failed send, so a retry can try again. */
  release(base: string, variant: string): void;
}

/**
 * In-memory only (no database): it forgets after `ttlMs` and when the server restarts, which is acceptable for a nicety like
 * "do not mail the same report twice because the page was refreshed". `base` is the order (or the birth-details hash for free
 * access); `variant` is the address and language. A few variants per order are allowed, so a mistyped address can be corrected,
 * but an order cannot be used to mail many strangers.
 */
export function createSentGuard(opts: { ttlMs?: number; maxBases?: number; perBase?: number; now?: () => number } = {}): SentGuard {
  const ttl = opts.ttlMs ?? 24 * 3600_000;
  const maxBases = opts.maxBases ?? 5000;
  const perBase = opts.perBase ?? 3;
  const now = opts.now ?? Date.now;
  const seen = new Map<string, { t: number; v: Set<string> }>();
  const fp = (s: string): string => createHash('sha256').update(s).digest('base64url').slice(0, 22); // addresses are not kept in readable form
  const prune = (): void => {
    const cut = now() - ttl;
    for (const [k, e] of seen) if (e.t < cut) seen.delete(k);
    while (seen.size > maxBases) seen.delete(seen.keys().next().value as string);
  };
  return {
    claim(base, variant) {
      prune();
      const k = fp(base);
      const e = seen.get(k) ?? { t: now(), v: new Set<string>() };
      const v = fp(variant);
      if (e.v.has(v) || e.v.size >= perBase) return false;
      e.v.add(v);
      seen.set(k, e);
      return true;
    },
    release(base, variant) {
      const e = seen.get(fp(base));
      if (!e) return;
      e.v.delete(fp(variant));
      if (!e.v.size) seen.delete(fp(base));
    },
  };
}
