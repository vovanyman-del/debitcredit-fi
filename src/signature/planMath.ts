import { MAX_LISTED_DOCS, PLANS, cheapestMonth, yearQuote } from '../data/pricingV3';
import { startHref, type EnquirySelection } from '../data/signup';
import type { Locale } from '../i18n/locale';
import type { Estimate } from './estimate';

export const thresholds = [...new Set([...PLANS.map(plan => plan.includedDocs), MAX_LISTED_DOCS])];

export function calculateEstimate(estimate: Estimate) {
  const { form, payments: docs, payroll: payslips } = estimate;
  const irregularPayroll = form === 'oy' && payslips > 0 && estimate.irregularPayroll;
  const month = cheapestMonth(form, docs, payslips, { irregularPayroll });
  const selection: EnquirySelection = {
    plan: month?.plan.id ?? 'custom',
    form, docs, payslips, irregularPayroll, src: 'hinnasto-calc',
  };
  return {
    month, selection,
    docsCharge: month ? month.extraDocsCents : 0,
    payrollCharge: month ? month.extraPayroll * month.payrollCents : 0,
  };
}

export function annualEstimate(estimate: Estimate) {
  const { form, payments, payroll, irregularPayroll, tmiTurnoverOver100k } = estimate;
  return yearQuote({ form, docsLow: payments, docsHigh: payments, payroll,
    irregularPayroll: form === 'oy' && payroll > 0 && irregularPayroll, tmiTurnoverOver100k });
}

export function contactPath(selection: EnquirySelection, locale: Locale, localePath: (path: string) => string) {
  const path = startHref(selection, locale);
  return path.startsWith('/') ? localePath(path) : path;
}
