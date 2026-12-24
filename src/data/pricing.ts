import { ANNUAL_HOURLY_CENTS, TMI_ANNUAL_FLAT_CENTS } from './pricingV3';

export interface AdditionalService {
  name: string;
  priceCents: number;
  unit: string;
  note?: string;
}

export const additionalServices = {
  accounting: [
    { name: 'Invoice creation', priceCents: 890, unit: 'per invoice', note: 'creation, recording, email delivery' },
    { name: 'Bill payment', priceCents: 890, unit: 'per bill', note: 'payment and recording' },
    { name: 'Employment contract (basic)', priceCents: 1090, unit: 'per contract' },
    { name: 'Employment contract (complex)', priceCents: 6500, unit: 'per hour', note: 'with deep Finnish employment law analysis' },
    { name: 'Salary calculation', priceCents: 1490, unit: 'per salary', note: 'monthly/hourly/piecework, all authority reports (Tulorekisteri)' },
    { name: 'Travel expense report', priceCents: 1090, unit: 'per report' },
    { name: 'Employment certificate', priceCents: 1090, unit: 'per certificate', note: 'for authorities or termination' },
    { name: 'Salary certificate', priceCents: 1090, unit: 'per certificate' },
    { name: 'Valttikortti (tax card)', priceCents: 1090, unit: 'per card' },
    { name: 'Valttikortti for other companies', priceCents: 5500, unit: 'per card' },
    { name: 'Shareholder meeting minutes', priceCents: 1640, unit: 'per document' },
    { name: 'Board meeting minutes', priceCents: 1640, unit: 'per document' },
    { name: 'One-time tax report', priceCents: 3840, unit: 'per report', note: 'monthly/quarterly/annual' },
    { name: 'Other accounting work', priceCents: 6500, unit: 'per hour' },
    { name: 'Explanatory work', priceCents: 109, unit: 'per minute' },
  ],
  annualReports: [
    // Founder 26.11: 82,50 € for a toiminimi with turnover up to 100 000 €; above that by the hour.
    { name: 'Annual report \u2014 Toiminimi', priceCents: TMI_ANNUAL_FLAT_CENTS, unit: 'from', note: 'financial statements + tax return' },
    { name: 'Annual report \u2014 Oy', priceCents: ANNUAL_HOURLY_CENTS, unit: 'per hour', note: 'financial statements + shareholder meeting minutes + tax return + pension/insurance forms + annual salary report' },
    { name: 'Annual report \u2014 Ry/Ky/Osuuskunta', priceCents: 6500, unit: 'per hour' },
  ],
  companyFormation: [
    { name: 'Register Toiminimi (sole trader)', priceCents: 8250, unit: 'from', note: 'registration form + PRH filing + tax/pension/employer registers' },
    { name: 'Register Oy (limited company)', priceCents: 19800, unit: 'from', note: 'name selection + articles of association + board minutes + registration + all registers + bank documents' },
    { name: 'Register Ry/Ky/Osuuskunta', priceCents: 6500, unit: 'per hour' },
  ],
  consulting: [
    { name: 'Business plan', priceCents: 8690, unit: 'per hour' },
    { name: 'Business plan (Finnvera/Business Finland)', priceCents: 8690, unit: 'per hour' },
    { name: 'Business consulting', priceCents: 8690, unit: 'per hour', note: 'growth strategy, cost optimization, company analysis' },
    { name: 'Tax consulting', priceCents: 8690, unit: 'per hour', note: 'legal tax optimization, salary/dividend planning' },
    { name: 'Interpreter/translator', priceCents: 6500, unit: 'per hour', note: 'assistance at authorities, document translation, phone calls' },
  ],
};

export const company = {
  name: 'Tilitoimisto Debit Credit',
  ytunnus: '3512702-8',
  phone: '+358 40 710 9702',
  email: 'vladimir@debitcredit.fi',
  address: 'Haapaniemenkatu 7–9 B, 16. krs, 00530 Helsinki',
  founder: 'Vladimir Nyman',
  vaavo: {
    web: 'https://vaavo.fi',
    app: 'https://vaavo.app',
  },
  social: {
    whatsapp: 'https://wa.me/358407109702',
    linkedin: 'https://linkedin.com/in/vladimir-serov-966747104/',
  },
};

export const decimalAmount = (cents: number) => Math.floor(cents / 100) + '.' + String(cents % 100).padStart(2, '0');
