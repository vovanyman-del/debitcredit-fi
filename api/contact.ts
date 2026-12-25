import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  CHECK_PAID_OPEN, checkPriceCents, isValidBusinessId,
  isValidCheckEmail, isValidCheckPhone, isValidFinancialYear,
} from '../src/data/checkOrder.js';
import { selectionFromParams, selectionPriceCents } from '../src/data/signup.js';
import { money } from '../src/i18n/format.js';

const MAILGUN_API_KEY = process.env.MAILGUN_API_KEY ?? '';
const MAILGUN_DOMAIN = process.env.MAILGUN_DOMAIN ?? '';
const TO_EMAIL = process.env.CONTACT_TO_EMAIL ?? 'vladimir@debitcredit.fi';

const SOURCE_LABELS: Record<string, string> = {
  search: 'Google / muu hakukone',
  ai: 'Tekoäly (esim. Gemini / ChatGPT)',
  referral: 'Suositus',
  publication: 'Artikkeli / ilmoitus',
  direct_email: 'Debit Creditin sähköposti',
  other: 'Muu',
};

const ORIGINS: Record<string, string> = {
  hinnasto: 'Hinnasto',
  tarkistus: 'Kirjanpidon tarkistus',
  gift: 'Uuden asiakkaan etu',
  joulu: 'Uuden asiakkaan etu',
};

const PLAN_NAMES = {
  toiminimi: 'Toiminimi', start: 'Start', basic: 'Basic', medium: 'Medium', large: 'Large', custom: 'Tarjouksen mukaan',
};
const SITE_ANSWERS = { yes: 'tarvitsee', no: 'ei tarvitse', have: 'on jo' };

function label(values: Record<string, string>, key: unknown) {
  return typeof key === 'string' && Object.hasOwn(values, key) ? values[key] : '';
}

/** Prices are never accepted from the browser. Reprice the whitelisted selection on the server. */
export function selectionSummary(raw: unknown) {
  if (typeof raw !== 'string' || raw.length > 300) return null;
  const sel = selectionFromParams(new URLSearchParams(raw));
  if (!sel) return null;
  const total = selectionPriceCents(sel);
  const plan = PLAN_NAMES[sel.plan];
  const parts = [
    plan,
    sel.form === 'oy' ? 'Oy' : sel.form === 'tmi' ? 'toiminimi' : '',
    sel.docs !== undefined ? `tositteita ${sel.docs2 !== undefined && sel.docs2 !== sel.docs ? `${sel.docs}–${sel.docs2}` : sel.docs} / kk` : '',
    sel.payslips !== undefined ? `palkkalaskelmia ${sel.payslips} / kk` : '',
    sel.irregularPayroll ? 'palkkoja ei makseta joka kuukausi' : '',
    total === null ? '' : `${money(total, 'fi')} / kk`,
    sel.site ? `verkkosivut: ${SITE_ANSWERS[sel.site]}` : '',
    sel.src ? `lähde: ${sel.src}` : '',
  ];
  return { plan, line: parts.filter(Boolean).join(' · ') };
}

const CHECK_FIELDS = new Set([
  'source', 'name', 'email', 'phone', 'businessId', 'companyForm', 'financialYear',
  'software', 'otherSoftware', 'terms', 'findings', 'checked', '_gotcha',
]);
const CHECK_SOFTWARE = { procountor: 'Procountor', fennoa: 'Fennoa', kitsas: 'Kitsas' };

function isSingleLine(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 120 && !!value.trim() && !/[\p{Cc}\p{Zl}\p{Zp}]/u.test(value);
}

/** Separate contract from an enquiry. No attachments, free text, prices or report contents. */
function checkOrderMessage(body: Record<string, unknown>) {
  if (!CHECK_PAID_OPEN || Object.keys(body).some(key => !CHECK_FIELDS.has(key))) return null;
  const { name, email, phone, businessId, companyForm, financialYear, software, otherSoftware, findings, checked } = body;
  if (body.terms !== true || (body._gotcha !== undefined && body._gotcha !== '')) return null;
  if (!isSingleLine(name) || typeof email !== 'string' || !isValidCheckEmail(email)
    || typeof phone !== 'string' || !isValidCheckPhone(phone)) return null;
  if (typeof businessId !== 'string' || (businessId !== '' && !isValidBusinessId(businessId))) return null;
  if (companyForm !== 'tmi' && companyForm !== 'oy') return null;
  if (typeof financialYear !== 'string' || !isValidFinancialYear(financialYear)) return null;
  let program = label(CHECK_SOFTWARE, software);
  if (software === 'other') {
    if (!isSingleLine(otherSoftware)) return null;
    program = 'Muu – ' + otherSoftware.trim();
  } else if (!program || (otherSoftware !== undefined && otherSoftware !== '')) return null;

  let counters = '';
  if (findings !== undefined || checked !== undefined) {
    if (typeof findings !== 'number' || !Number.isSafeInteger(findings) || findings < 0
      || typeof checked !== 'number' || !Number.isSafeInteger(checked) || checked < 0 || checked > 6
      || (checked === 0 && findings > 0)) return null;
    counters = `Maksuton tarkistus: ${findings} havaintoa, tarkistettu ${checked}/6 osa-aluetta`;
  }
  const text = [
    'Lähde: check_paid',
    `Nimi: ${name.trim()}`,
    `Sähköposti: ${email}`,
    `Puhelin: ${phone}`,
    `Y-tunnus: ${businessId || 'ei ilmoitettu'}`,
    `Yritysmuoto: ${companyForm === 'oy' ? 'Oy' : 'toiminimi'}`,
    `Tilikausi: ${financialYear}`,
    `Kirjanpito-ohjelma: ${program}`,
    `Tarkistuksen hinta: ${money(checkPriceCents(companyForm), 'fi')} + alv`,
    'Kertatilauksen ehdot hyväksytty.',
    'Laskutus yhteenvedon lähettämisen jälkeen. Maksuaika 7 päivää.',
    counters,
  ].filter(Boolean).join('\n');
  return { subject: 'Kirjanpitäjän tarkistus – tilaus', email, text };
}

/** The same body is used in the network-free regression test and in the mail handler. */
export function contactMessage(body: Record<string, unknown>) {
  if (body.source === 'check_paid') return checkOrderMessage(body);
  const clean = (key: string) => typeof body[key] === 'string' ? body[key].trim() : '';
  const name = clean('name');
  const email = clean('email');
  const phone = clean('phone');
  const company = clean('company');
  const message = clean('message');
  const chosen = selectionSummary(body.selection);
  if (!name || !email || (!message && !chosen) || /[\r\n]/.test(name + email)) return null;
  const origin = chosen ? ORIGINS.hinnasto : label(ORIGINS, body.source);
  const credit = origin === ORIGINS.hinnasto && body.reviewCredit === 'yes';
  const referral = origin ? body.referralSource : body.source;
  const source = label(SOURCE_LABELS, referral);
  const referrer = referral === 'referral' ? clean('referrer').slice(0, 200) : '';
  const subject = chosen ? `Uusi asiakas: ${chosen.plan} — ${name}` : `Yhteydenotto: ${name}`;
  const text = [
    `Nimi: ${name}`,
    `Sähköposti: ${email}`,
    phone ? `Puhelin: ${phone}` : '',
    company ? `Yritys: ${company}` : '',
    origin ? `Yhteydenoton lähde: ${origin}` : '',
    chosen ? `Valinta: ${chosen.line}` : '',
    credit ? 'Asiakas pyytää tarkistuksen hyvitystä. Tarkista yhteenvedon lähetyspäivä ja 30 päivän määräaika ennen ensimmäistä maksullista laskua.' : '',
    source ? `Mistä kuulit meistä: ${source}` : '',
    referrer ? `Suosittelija: ${referrer}` : '',
    message ? `\nViesti:\n${message}` : '',
  ].filter(Boolean).join('\n');
  return { subject, email, text };
}

const LINK = /https?:\/\/|\bwww\./i;
// Bare address such as "Bonus - google.com". Limited to common endings so "Anna.Maria" stays a name.
const DOMAIN = /[a-z0-9-]\.(?:com|net|org|info|biz|io|ru|fi|ee|xyz|top|site|online|shop|store|club|link|click|app|me|co)(?![\p{L}\p{N}])/iu;

/** Advertising sent through the form. Returns the matched rule, never the visitor's own data.
 *  A company may be called "Verkkokauppa.com" and a message may contain links; a person's name may not. */
export function spamReason(body: Record<string, unknown>) {
  const read = (key: string) =>
    typeof body[key] === 'string' ? body[key].normalize('NFKC').trim().replace(/\s+/g, ' ').toLowerCase() : '';
  const name = read('name');
  if (LINK.test(name) || DOMAIN.test(name)) return 'link-in-name';
  if (LINK.test(read('company'))) return 'link-in-company';
  if (name && name === read('message')) return 'message-repeats-name';
  return null;
}

// Simple in-memory rate limiting (per serverless instance)
const rateMap = new Map<string, number[]>();
const RATE_LIMIT = 5; // max requests per window
const RATE_WINDOW_MS = 60 * 60 * 1000; // 1 hour

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateMap.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (timestamps.length >= RATE_LIMIT) return true;
  timestamps.push(now);
  rateMap.set(ip, timestamps);
  return false;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Rate limiting
  const ip =
    (Array.isArray(req.headers['x-forwarded-for'])
      ? req.headers['x-forwarded-for'][0]
      : req.headers['x-forwarded-for']?.split(',')[0]) ??
    req.socket?.remoteAddress ??
    'unknown';

  if (isRateLimited(ip)) {
    return res.status(429).json({ error: 'Too many requests. Please try again later.' });
  }

  const body = req.body ?? {};
  if (body._gotcha) return res.status(200).json({ ok: true });
  // Refuse openly instead of pretending success: a real visitor then sees the
  // form's error, which offers the office email address.
  const spam = spamReason(body);
  if (spam) {
    console.warn('Contact form refused:', spam);
    return res.status(400).json({ error: 'Message refused' });
  }
  const mail = contactMessage(body);
  if (!mail) {
    return res.status(400).json({ error: body.source === 'check_paid'
      ? 'Invalid review order' : 'Name, email and a message or valid selection are required' });
  }

  if (!MAILGUN_API_KEY || !MAILGUN_DOMAIN) {
    console.error('MAILGUN_API_KEY or MAILGUN_DOMAIN not configured');
    return res.status(500).json({ error: 'Email service not configured' });
  }

  // Build Mailgun payload
  const form = new URLSearchParams();
  form.append('from', `Debit Credit Website <noreply@${MAILGUN_DOMAIN}>`);
  form.append('to', TO_EMAIL);
  form.append('subject', mail.subject);
  form.append('h:Reply-To', mail.email);
  form.append('text', mail.text);

  try {
    const mgRes = await fetch(`https://api.eu.mailgun.net/v3/${MAILGUN_DOMAIN}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`api:${MAILGUN_API_KEY}`).toString('base64')}`,
      },
      body: form,
    });

    if (!mgRes.ok) {
      const text = await mgRes.text();
      console.error('Mailgun error:', mgRes.status, text);
      return res.status(502).json({ error: 'Failed to send email' });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Contact form error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
