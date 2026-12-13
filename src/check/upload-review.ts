import { norm } from './model.ts'
import type { CheckSectionId } from '../world/data/checkSample.ts'
import type { buildReports, ReportLine } from './report.ts'
import type { StatementRow } from './statement.ts'
import type { Comparison } from './upload-statements.ts'

type Evidence =
  | { kind: 'comparison'; label: string; actual: number; expected: number; reference: string }
  | { kind: 'balanceSheetTotals'; assets: number; liabilities: number }
  | { kind: 'duplicate' | 'payrollDuplicate'; date: string; vouchers: string }
  | { kind: 'negativeBank' | 'clearing'; account: string; amount: number }
  | { kind: 'negativeCash'; account: string; amount: number; date: string }
  | { kind: 'openingMismatch'; label: string; actual: number; expected: number; reference: string }
  | { kind: 'monthWithoutEntries' | 'statementGap' | 'wagesWithoutContributions' | 'contributionsWithoutWages'; month: string }
  | { kind: 'payrollRatio'; month: string; ratio: number }
  | { kind: 'salesNumberDuplicate'; number: number }
  | { kind: 'salesNumberGap'; from: number; to: number }
  | { kind: 'statementLineWithoutEntry' | 'entryWithoutStatementLine' | 'bankBalanceMismatch'; date: string; amount: number }
  | { kind: 'vatOutputMismatch' | 'vatInputMismatch'; date: string; actual: number; expected: number }
  | { kind: 'vatRateDate'; date: string }
  | { kind: 'unbalanced' | 'negativeEquity'; amount: number }
  | { kind: 'unbalancedVouchers'; count: number }
  | { kind: 'missingNumbers' }

export type UploadFinding = Evidence & { section: CheckSectionId; file: string }
export interface UploadReview { checked: CheckSectionId[]; findings: UploadFinding[] }

const statementSections: Partial<Record<ReportLine, CheckSectionId>> = {
  cash: 'bank',
  revenue: 'sales', tradeReceivables: 'sales',
  purchases: 'purchases', materialAndServices: 'purchases', services: 'purchases', tradeDebt: 'purchases',
  employment: 'payroll', wages: 'payroll', employmentExtras: 'payroll', pensions: 'payroll', otherEmployment: 'payroll',
}

export function reviewBalanceSheet(file: string, rows: StatementRow[]): UploadReview {
  const findings: UploadFinding[] = []
  const assets = rows.find(row => row.line === 'assets')
  const liabilities = rows.find(row => row.line === 'liabilities')
  const equity = rows.find(row => row.line === 'equity')
  if (assets && liabilities && assets.expected !== liabilities.expected) {
    findings.push({ kind: 'balanceSheetTotals', section: 'closing', file, assets: assets.expected, liabilities: liabilities.expected })
  }
  if (equity && equity.expected < 0) findings.push({ kind: 'negativeEquity', section: 'closing', file, amount: equity.expected })
  return { checked: (assets && liabilities) || equity ? ['closing'] : [], findings }
}

export function reconcileUpload(file: string, report: ReturnType<typeof buildReports>, comparisons: Comparison[], opening?: Comparison, equity?: number): UploadReview {
  const checked = new Set<CheckSectionId>()
  const findings: UploadFinding[] = []
  const add = (section: CheckSectionId, finding: Evidence) => findings.push({ ...finding, section, file })
  const { rows, closing, summary } = report
  if (!rows.length) return { checked: [], findings }
  checked.add('closing')
  if (summary.difference) add('closing', { kind: 'unbalanced', amount: Math.abs(summary.difference) })
  if (summary.unbalancedVouchers) add('closing', { kind: 'unbalancedVouchers', count: summary.unbalancedVouchers })
  if (summary.vouchersWithoutNumbers) add('closing', { kind: 'missingNumbers' })
  for (const { account, accountName, cents } of closing.filter(row => row.cents && /selvittely/.test(norm(row.accountName)))) {
    add('closing', { kind: 'clearing', account: [account, accountName].filter(Boolean).join(' '), amount: cents })
  }

  for (const { line, label, actual, expected, file: reference } of comparisons) {
    const section = statementSections[line] ?? 'closing'
    checked.add(section)
    if (actual !== expected) add(section, { kind: 'comparison', label, actual, expected, reference })
  }
  if (opening) add('closing', { kind: 'openingMismatch', label: opening.label, actual: opening.actual, expected: opening.expected, reference: opening.file })
  if (equity !== undefined && equity < 0) add('closing', { kind: 'negativeEquity', amount: equity })
  return { checked: [...checked], findings }
}
