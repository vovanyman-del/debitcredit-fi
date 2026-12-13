// Where «Valitse tämä paketti» leads (pricing-page-v3-spec.md §3.4, pricing-grid-2027 plan §11). One
// switch for the cards, the calculator and the site header.
//
// State A (SIGNUP_OPEN = false, now): the site's own short start form on /yhteystiedot with the
// chosen package filled in; it sends the choice to /api/contact as `selection`.
// State B (SIGNUP_OPEN = true): the Vaavo signup door with the choice as URL parameters. Turn it on
// only when all three hold: the door is open on prod, the signup prices by the 2027 grid with the
// same package names, and the signup carries these parameters through its e-mail step.
import type { Locale } from '../i18n/locale';
import {
  PLANS, MAX_LISTED_DOCS, cheapestMonth, planPriceCents,
  type CompanyForm, type Plan, type PlanId,
} from './pricingV3.js';

export const SIGNUP_OPEN = false;
export const SIGNUP_URL = 'https://vaavo.app/rekisteroidy';
export const START_FORM_PATH = '/yhteystiedot';

export type SiteAnswer = 'yes' | 'no' | 'have';
export type SelectionSource = 'hinnasto-card' | 'hinnasto-calc';

export interface Selection {
  plan: PlanId;
  /** Optional only for incomplete links from outside the site. */
  form?: CompanyForm;
  /** Absent when the address did not carry a valid count: never guessed. */
  docs?: number;
  /** The busy month's documents when the visitor said the months vary. */
  docs2?: number;
  /** Absent when not given; only an explicit 0 means «no payroll» (and the no-payroll price). */
  payslips?: number;
  irregularPayroll?: boolean;
  site?: SiteAnswer;
  src?: SelectionSource;
}

// A quote above the list limit has no package or price.
export type CustomSelection = Omit<Selection, 'plan'> & { plan: 'custom' };
export type EnquirySelection = Selection | CustomSelection;

/** The choice as the parameters of §11, in the order of the spec's example addresses. */
export function selectionQuery(sel: EnquirySelection): URLSearchParams {
  const q = new URLSearchParams();
  q.set('plan', sel.plan);
  if (sel.form) q.set('form', sel.form);
  if (sel.docs !== undefined) q.set('docs', String(sel.docs));
  if (sel.docs2 !== undefined && sel.docs2 !== sel.docs) q.set('docs2', String(sel.docs2));
  if (sel.payslips !== undefined) q.set('payslips', String(sel.payslips));
  if (sel.irregularPayroll && sel.form === 'oy' && sel.payslips) q.set('irregular', '1');
  if (sel.site) q.set('site', sel.site);
  if (sel.src) q.set('src', sel.src);
  return q;
}

/**
 * The address to start in a given door state, with a package choice when one is known.
 * State A returns a site path without the locale
 * prefix (the caller wraps it in localePath); state B returns the absolute signup URL.
 */
export function startHrefFor(sel: EnquirySelection | null, locale: Locale, open: boolean): string {
  const lead = open ? `lang=${locale}` : 'aloitus=1';
  const base = open ? SIGNUP_URL : START_FORM_PATH;
  const url = `${base}?${lead}${sel ? `&${selectionQuery(sel).toString()}` : ''}`;
  return open ? url : `${url}&source=hinnasto#message`;
}

/** The address for a choice with the door as it is now. */
export function startHref(sel: EnquirySelection | null, locale: Locale): string {
  return startHrefFor(sel, locale, SIGNUP_OPEN);
}

/**
 * What a package card passes on (spec §3.4 «С какого пакета куда»): Toiminimi → tmi, Start → oy,
 * every other card → Oy. Documents and payslips are what the package
 * includes, and the no-payroll line of Medium and Large passes payslips=0.
 */
export function cardSelection(plan: Plan, withPayroll = true): Selection {
  return {
    plan: plan.id,
    form: plan.forms[0],
    docs: plan.includedDocs,
    payslips: plan.noPayrollPriceCents !== undefined && !withPayroll ? 0 : plan.includedPayroll,
    src: 'hinnasto-card',
  };
}

/** Bounds of the address contract (§11): documents 0–999, payslips 0–200. */
export const MAX_DOCS = 999;
export const MAX_PAYSLIPS = 200;

/** Parse only validated choices. The same parser is used to prepare a message and to send it. */
export function selectionFromParams(q: URLSearchParams): EnquirySelection | null {
  const int = (key: string, max: number) => {
    const raw = q.get(key);
    return raw !== null && /^\d{1,3}$/.test(raw) && Number(raw) <= max ? Number(raw) : undefined;
  };
  const id = q.get('plan');
  const form = q.get('form');
  const docs = int('docs', MAX_DOCS);
  const payslips = int('payslips', MAX_PAYSLIPS);
  const irregularPayroll = form === 'oy' && !!payslips && q.get('irregular') === '1';
  const src = q.get('src');
  if (src === 'hinnasto-calc') {
    if ((form !== 'oy' && form !== 'tmi') || docs === undefined || payslips === undefined) return null;
    const plan = cheapestMonth(form, docs, payslips, { irregularPayroll })?.plan.id ?? 'custom';
    if (id !== plan) return null;
    return { plan, form, docs, payslips, irregularPayroll, src };
  }
  const plan = PLANS.find((item) => item.id === id);
  if (!plan || (form && form !== plan.forms[0])) return null;
  if (src === 'hinnasto-card') {
    const fromCard = cardSelection(plan, payslips !== 0);
    return fromCard.docs === docs && fromCard.payslips === payslips ? fromCard : null;
  }
  const site = q.get('site');
  if (src || (docs !== undefined && docs > MAX_LISTED_DOCS)) return null;
  return {
    plan: plan.id,
    form: plan.forms[0],
    docs,
    docs2: int('docs2', MAX_LISTED_DOCS),
    payslips,
    site: site === 'yes' || site === 'no' || site === 'have' ? site : undefined,
  };
}

export function selectionPriceCents(sel: EnquirySelection): number | null {
  if (sel.plan === 'custom') return null;
  if (sel.src === 'hinnasto-calc' && sel.form && sel.docs !== undefined && sel.payslips !== undefined) {
    return cheapestMonth(sel.form, sel.docs, sel.payslips, { irregularPayroll: sel.irregularPayroll })?.totalCents ?? null;
  }
  const plan = PLANS.find(p => p.id === sel.plan)!;
  return sel.payslips === undefined ? plan.priceCents : planPriceCents(plan, sel.payslips);
}

/** The start form's choice: only an address with `aloitus=1` opens it. */
export function parseSelection(search: string): EnquirySelection | null {
  const q = new URLSearchParams(search);
  return q.get('aloitus') === '1' ? selectionFromParams(q) : null;
}
