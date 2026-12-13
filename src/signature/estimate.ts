import { createContext } from 'react';
import type { CompanyForm } from '../data/pricingV3';

// The inputs are shared by both calculators and survive route and language
// changes. Prices, plans and contact links are always derived from these inputs.
export type Volume = { payments: number; payroll: number };
export type Estimate = Volume & { form: CompanyForm; irregularPayroll: boolean; tmiTurnoverOver100k: boolean };
export const initialEstimate: Estimate = {
  form: 'oy', payments: 20, payroll: 1, irregularPayroll: false, tmiTurnoverOver100k: false,
};
export const EstimateContext = createContext<{
  estimate: Estimate;
  change: (next: Estimate) => void;
}>({ estimate: initialEstimate, change: () => {} });
