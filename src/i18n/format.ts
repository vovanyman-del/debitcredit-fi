import type { Locale } from './locale';

export const NBSP = '\u00a0';
const MINUS = '\u2212';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Keep prerendered and hydrated strings identical across ICU versions.
function groupThousands(digits: string, locale: Locale): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, locale === 'en' ? ',' : NBSP);
}

export function euros(n: number, locale: Locale): string {
  const v = Math.round(n);
  const digits = groupThousands(String(Math.abs(v)), locale);
  const sign = v < 0 ? MINUS : '';
  return locale === 'en' ? `${sign}€${digits}` : `${sign}${digits}${NBSP}€`;
}

export function amountInCents(cents: number, locale: Locale): string {
  const [whole, fraction] = (Math.abs(cents) / 100).toFixed(2).split('.');
  const digits = groupThousands(whole, locale);
  const sign = cents < 0 ? MINUS : '';
  return locale === 'en' ? `${sign}${digits}.${fraction}` : `${sign}${digits},${fraction}`;
}

export function money(cents: number, locale: Locale): string {
  const amount = amountInCents(cents, locale);
  if (locale !== 'en') return `${amount}${NBSP}€`;
  return amount.startsWith(MINUS) ? `${MINUS}€${amount.slice(1)}` : `€${amount}`;
}

export function percent(x: number, locale: Locale): string {
  // The calculator has always used an unspaced percent sign in Estonian.
  return formatPercent(x * 100, locale, locale === 'et' ? '' : NBSP);
}

export function formatRate(permille: number, locale: Locale): string {
  return formatPercent(permille / 10, locale, locale === 'et' ? '' : NBSP);
}

function formatPercent(value: number, locale: Locale, space: string): string {
  const rate = value.toFixed(1);
  return locale === 'en' ? `${rate}%` : `${rate.replace('.', ',')}${space}%`;
}

export function formatDate(isoDate: string, locale: Locale): string {
  const [year, month, day] = isoDate.split('-');
  return locale === 'en'
    ? `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}`
    : `${Number(day)}.${Number(month)}.${year}`;
}

/** Fills `{name}` placeholders of a translation; unknown placeholders stay as they are. */
export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (Object.hasOwn(vars, key) ? String(vars[key]) : match));
}

export type Forms = { one: string; few: string; many: string };

export function plural(n: number, forms: Forms, locale: Locale): string {
  if (locale === 'ru' || locale === 'uk') {
    const m10 = n % 10;
    const m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return forms.one;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return forms.few;
    return forms.many;
  }
  return n === 1 ? forms.one : forms.many;
}
