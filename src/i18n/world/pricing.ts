import { additionalServices } from '../../data/pricing';
import {
  ANNUAL_HOURLY_CENTS, E_INVOICE_CENTS, MAX_LISTED_DOCS, OY_ANNUAL_HOUR_RANGES,
  PLANS, TMI_ANNUAL_FLAT_CENTS, TMI_ANNUAL_TURNOVER_LIMIT_EUR, cheapestMonth, firstExtraDocCents, planPriceCents, type PlanId,
} from '../../data/pricingV3';
import type { Selection } from '../../data/signup';
import type { Locale } from '../locale';
import type { fi } from '../fi';
type Translations = typeof fi;
import { euros, fill, money, plural, type Forms } from '../format';

export const demoPackages = [
  { id: 'micro', planId: 'toiminimi', sheets: 3, payroll: 0 },
  { id: 'basic', planId: 'basic', sheets: 6, payroll: 1 },
  { id: 'large', planId: 'large', sheets: 14, payroll: 4 },
] as const;

export type PricingPackageId = (typeof demoPackages)[number]['id'];

// Every price the site shows is formatted here.
function siteLabels(locale: Locale, translations: Translations['pricing']) {
  const formatMoney = (cents: number) => money(cents, locale);
  const formatEuros = (value: number) => euros(value, locale);
  const count = (n: number, forms: Forms) => `${n} ${plural(n, forms, locale)}`;
  const plans = PLANS.map(plan => {
    const copy = translations.v3.plans[plan.id];
    const price = formatMoney(plan.priceCents);
    const noPayrollPrice = plan.noPayrollPriceCents === undefined ? undefined : formatMoney(plan.noPayrollPriceCents);
    return {
      ...plan,
      ...copy,
      pricePayroll: fill(copy.pricePayroll, { payroll: plan.includedPayroll }),
      price,
      noPayrollPrice,
      nextDocPrice: formatMoney(firstExtraDocCents(plan)),
      nextPayrollPrice: formatMoney(plan.payrollCents),
      period: translations.perMonth,
      included: fill(plan.includedPayroll ? translations.v3.includedWithPayroll : translations.v3.included, {
        docs: count(plan.includedDocs, translations.v3.units.doc),
        payroll: count(plan.includedPayroll, translations.v3.units.payroll),
      }),
    };
  });
  const text = (template: string) => fill(template, {
    eInvoice: formatMoney(E_INVOICE_CENTS),
    annualFlat: formatMoney(TMI_ANNUAL_FLAT_CENTS),
    annualRate: formatMoney(ANNUAL_HOURLY_CENTS),
    turnoverLimit: formatEuros(TMI_ANNUAL_TURNOVER_LIMIT_EUR),
    maxDocs: MAX_LISTED_DOCS,
    ...OY_ANNUAL_HOUR_RANGES,
  });
  /**
   * The month price of a package with this many payslips: the no-payroll price only at an explicit
   * zero; an unknown count is the package's own price.
   */
  const price = (id: PlanId, payslips?: number) => {
    const plan = PLANS.find((item) => item.id === id);
    if (!plan) throw new Error(`Missing price for ${id}`);
    return money(payslips === undefined ? plan.priceCents : planPriceCents(plan, payslips), locale);
  };
  /** The start form (?aloitus=1): heading with package and price, and the prefilled message. */
  const start = (sel: Selection) => {
    const copy = translations.v3.start;
    const name = translations.v3.plans[sel.plan].name;
    const docs = sel.docs === undefined ? undefined
      : sel.docs2 !== undefined && sel.docs2 !== sel.docs ? `${sel.docs}–${sel.docs2}` : sel.docs;
    const site = sel.site === 'yes' ? copy.siteYes : sel.site === 'no' ? copy.siteNo : sel.site === 'have' ? copy.siteHave : '';
    const month = sel.src === 'hinnasto-calc' && sel.form && sel.docs !== undefined && sel.payslips !== undefined
      ? cheapestMonth(sel.form, sel.docs, sel.payslips, {irregularPayroll:sel.irregularPayroll})
      : null;
    const monthlyPrice = month?.plan.id === sel.plan ? formatMoney(month.totalCents) : price(sel.plan, sel.payslips);
    return {
      name,
      title: fill(copy.title, { plan: name, price: monthlyPrice }),
      message: [
        fill(copy.msgPlan, { plan: name }),
        sel.form ? fill(copy.msgForm, { form: sel.form === 'tmi' ? copy.formTmi : copy.formOy }) : '',
        // The volume sentence names both counts, so it is written only when both came with the choice.
        docs !== undefined && sel.payslips !== undefined ? fill(copy.msgVolume, { docs, payslips: sel.payslips }) : '',
        site ? fill(copy.msgSite, { site }) : '',
      ].filter(Boolean).join(' '),
    };
  };
  return {
    plans, price, start, money: formatMoney, euros: formatEuros, count, text,
    services: (section: keyof typeof additionalServices) =>
      additionalServices[section].map(service => ({ ...service, price: formatMoney(service.priceCents) })),
  };
}

type DemoLabel = {
  id: PricingPackageId;
  name: string;
  price: string;
  period: string;
  includedDocs: number;
  includedPayroll: number;
  features: string[];
};

export function pricingLabels(locale: Locale, translations: Translations['pricing']): DemoLabel[];
export function pricingLabels(locale: Locale, translations: Translations['pricing'], surface: 'site'): ReturnType<typeof siteLabels>;
export function pricingLabels(locale: Locale, translations: Translations['pricing'], surface?: 'site') {
  const labels = siteLabels(locale, translations);
  if (surface === 'site') return labels;
  return demoPackages.map(({ id, planId }) => {
    const plan = labels.plans.find(item => item.id === planId)!;
    const { name, price, period, includedDocs, includedPayroll, included, lines } = plan;
    return { id, name, price, period, includedDocs, includedPayroll, features: [included, ...lines] };
  });
}

export const worldPricing = {
  fi: { title: 'Kirjanpidon paketit', hint: 'Valitse punnus nähdäksesi, mitä pakettiin kuuluu.', includes: 'Pakettiin kuuluu' },
  ru: { title: 'Тарифы на бухгалтерию', hint: 'Выберите гирю, чтобы увидеть состав пакета.', includes: 'В пакет входит' },
  en: { title: 'Bookkeeping packages', hint: 'Choose a weight to see what the package includes.', includes: 'What’s included' },
  et: { title: 'Raamatupidamispaketid', hint: 'Vali viht, et näha paketi sisu.', includes: 'Pakett sisaldab' },
  uk: { title: 'Тарифи на бухгалтерію', hint: 'Виберіть гирю, щоб дізнатися, що входить до пакета.', includes: 'До пакета входить' },
};
