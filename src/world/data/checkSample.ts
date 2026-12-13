import { invoice } from './invoice';

export const checkStatuses = ['ok', 'look', 'ask', 'unchecked'] as const;
export type CheckStatus = typeof checkStatuses[number];
export type CheckFindingId = keyof typeof checkFindings;

export const checkFindings = {
  duplicate: { invoice },
  transfer: { cents: 120_000, date: '2026-10-15' },
} as const;

export const checkSample = [
  { id: 'bank', status: 'ask', findings: ['transfer'], count: 1 },
  { id: 'vat', status: 'unchecked', findings: [], count: 0 },
  { id: 'sales', status: 'ok', findings: [], count: 0 },
  { id: 'purchases', status: 'look', findings: ['duplicate'], count: 1 },
  { id: 'payroll', status: 'unchecked', findings: [], count: 0 },
  { id: 'closing', status: 'ok', findings: [], count: 0 },
] as const satisfies readonly {
  id: string;
  status: CheckStatus;
  findings: readonly CheckFindingId[];
  count: number;
}[];

export type CheckSectionId = (typeof checkSample)[number]['id'];
export type CheckSection = { id: CheckSectionId; status: CheckStatus; count: number };
