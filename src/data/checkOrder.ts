import { PLANS, type CompanyForm } from './pricingV3.js';

export const CHECK_PAID_OPEN = true;

/** The fixed review fee is the entry plan for this form of business. */
export function checkPriceCents(form: CompanyForm): number {
  const id = form === 'tmi' ? 'toiminimi' : 'start';
  const plan = PLANS.find(item => item.id === id && item.forms.includes(form));
  if (!plan) throw new Error('Missing review price for ' + form);
  return plan.priceCents;
}

// Keep in sync with isCanonicalYtunnus in Vaavo's _shared/businessId.ts.
// The site bundle is standalone. The order form handles a missing ID separately.
export function isValidBusinessId(value: string): boolean {
  if (typeof value !== 'string' || !/^\d{7}-\d$/.test(value)) return false;
  const weights = [7, 9, 10, 5, 8, 4, 2];
  const remainder = weights.reduce((sum, weight, i) => sum + Number(value[i]) * weight, 0) % 11;
  return remainder !== 1 && Number(value[8]) === (remainder === 0 ? 0 : 11 - remainder);
}

export function isValidFinancialYear(value: string): boolean {
  if (typeof value !== 'string' || !/^\d{4}-\d\d-\d\d\/\d{4}-\d\d-\d\d$/.test(value)) return false;
  const [start, end] = value.split('/');
  const date = new Date(start);
  const last = new Date(end);
  if (start.startsWith('0000-') || !(date <= last)) return false;
  if (date.toISOString().slice(0, 10) !== start || last.toISOString().slice(0, 10) !== end) return false;
  // Both endpoints are included. A year starting 29 Feb ends on 28 Feb.
  return last.getTime() < date.setUTCFullYear(date.getUTCFullYear() + 1);
}

export function isValidCheckPhone(value: string): boolean {
  return typeof value === 'string' && value.length <= 40 && /^\+?[\d ().-]+$/.test(value)
    && /^\d{5,15}$/.test(value.replace(/\D/g, ''));
}

export function isValidCheckEmail(value: string): boolean {
  if (typeof value !== 'string' || value.length > 254 || /[\s\p{Cc},;<>]/u.test(value)) return false;
  const [user, domain, extra] = value.split('@');
  if (extra !== undefined || !user || user.length > 64 || !domain?.includes('.')) return false;
  return domain.split('.').every(part => /^[\p{L}\d](?:[\p{L}\d-]{0,61}[\p{L}\d])?$/u.test(part));
}
