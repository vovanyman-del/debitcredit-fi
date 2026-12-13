import { dateISO, norm } from './model.ts'
import type { Period } from './model.ts'
import type { buildReports, ReportLine } from './report.ts'
import { accountScope, assetLines, incomeLines, lines, totals } from './schema.ts'
import type { Leaf } from './schema.ts'
import type { StatementRow } from './statement.ts'

export interface StatementReference { file: string; rows: StatementRow[] }
export interface Comparison { line: ReportLine; label: string; actual: number; expected: number; file: string }
interface StatementComparisons {
  closing: Comparison[]
  opening?: Comparison
  equity?: number
  unverifiedLines: ('assets' | 'liabilities' | 'profit')[]
  unverifiedStatements: boolean
}
type Report = ReturnType<typeof buildReports>

function leaves(line: ReportLine): readonly Leaf[] {
  if (line === 'periodResult') return totals.profit
  if (line === 'equity' || line === 'liabilities') return [...totals[line], ...totals.profit]
  if (line === 'otherEquity') return ['investedEquity', 'reserves']
  return line in lines ? [line as Leaf] : totals[line as keyof typeof totals]
}

function coverage(report: Report, opening = false) {
  const unresolved = new Set<ReturnType<typeof accountScope>>()
  const matched = new Set<Leaf>()
  const starting = new Map(report.opening.map(row => [row.account, row.cents]))
  const changes = new Map<string, number>()
  if (!opening) {
    for (const row of report.movements) changes.set(row.account, (changes.get(row.account) ?? 0) + row.debit - row.credit)
  }
  for (const [account, classification] of report.mapping) {
    const { line, confidence, income, scope } = classification
    if (line && (confidence === 'anchor' || confidence === 'high')) {
      matched.add(line)
      continue
    }
    const change = changes.get(account) ?? 0
    const balance = (starting.get(account) ?? 0) + change
    if (change && (!scope || scope === 'income')) unresolved.add('income')
    if (balance && scope !== 'income' && !income) {
      for (const domain of scope ? [scope] : ['assets', 'debt', 'equity'] as const) {
        unresolved.add(domain)
      }
    }
  }
  const ambiguousSuspense = !opening && report.closing.some(row => row.cents < 0 && /selvittely/.test(norm(row.accountName)))
  return {
    supports(line: ReportLine) {
      const components = opening && (line === 'equity' || line === 'liabilities') ? totals[line] : leaves(line)
      // A credit suspense balance can be presented on either side until its role is settled.
      if (ambiguousSuspense && components.some(leaf => leaf === 'otherReceivables' || leaf === 'otherDebt')) return false
      return components.some(leaf => matched.has(leaf)) && components.every(leaf => !unresolved.has(accountScope(leaf)))
    },
    matched,
  }
}

export function compareUploadStatements(report: Report, period: Period, references: StatementReference[]): StatementComparisons {
  const current = coverage(report)
  const closing: Comparison[] = []
  const byLine = new Map<Leaf, number>()
  for (const { account, cents } of report.opening) {
    const classification = report.mapping.get(account)
    const line = classification?.line
    if (line && !incomeLines.has(line) && (classification.confidence === 'high' || classification.confidence === 'anchor')) {
      byLine.set(line, (byLine.get(line) ?? 0) + (assetLines.has(line) ? cents : -cents))
    }
  }
  const hasSeparateLoans = (rows: StatementRow[]) => rows.some(row => row.line === 'loanReceivables')
  const coversOtherReceivables = (line: ReportLine, rows: StatementRow[], loans: number) =>
    line !== 'otherReceivables' || !loans || hasSeparateLoans(rows)
  const unverifiedLines = (['assets', 'liabilities', 'profit'] as const).filter(line => !current.supports(line))
  const equity = current.supports('equity') && !report.balanceDifference
    && !references.some(({ rows }) => rows.some(row => row.line === 'equity')) ? report.values.equity : undefined
  let unverifiedStatements = false
  for (const { file, rows } of references) {
    const comparisons = rows.flatMap(({ line, label, expected, account }) => {
      if (account) return []
      if (line && current.supports(line) && coversOtherReceivables(line, rows, report.values.loanReceivables)) {
        return [{ line, label, actual: report.values[line], expected, file }]
      }
      unverifiedStatements = true
      return []
    })
    // A changed leaf already explains the same change in its parent subtotal.
    closing.push(...comparisons.filter(row => row.actual === row.expected || !comparisons.some(child =>
      child !== row && child.actual !== child.expected && child.actual - child.expected === row.actual - row.expected
      && leaves(child.line).length < leaves(row.line).length && leaves(child.line).every(leaf => leaves(row.line).includes(leaf)))))
  }
  const result = { closing, equity, unverifiedLines, unverifiedStatements }
  if (report.openingBasis === 'unverified') return result
  const priorEnd = new Date(Date.parse(period.from) - 86_400_000).toISOString().slice(0, 10)
  const opening = coverage(report, true)
  for (const { file, rows } of references) {
    const prior = rows.filter(row => row.section !== 'income' && row.comparative !== undefined
      && dateISO(row.comparativePeriod ?? '') === priorEnd)
    const priorResult = prior.find(row => row.line === 'periodResult')?.comparative
    const candidates: Comparison[] = prior.flatMap(({ line, label, comparative }) => {
      if (!line || line === 'periodResult' || line === 'retained' && priorResult === undefined
        || !coversOtherReceivables(line, prior, byLine.get('loanReceivables') ?? 0)) return []
      const components = line === 'equity' || line === 'liabilities' ? totals[line] : leaves(line)
      const actual = components.reduce((sum, leaf) => sum + (byLine.get(leaf) ?? 0), 0)
      const expected = comparative! + (line === 'retained' ? priorResult! : 0)
      return [{ line, label, actual, expected, file }]
    })
    const cash = candidates.find(row => row.line === 'cash' && opening.matched.has('cash'))
    const receivables = candidates.find(row => row.line === 'tradeReceivables' && opening.matched.has('tradeReceivables'))
    // Matching opposite changes identify a reallocation even when unrelated opening accounts lack a PMA line.
    if (cash && receivables && cash.actual !== cash.expected && cash.actual - cash.expected === receivables.expected - receivables.actual) {
      return { ...result, opening: cash }
    }
    const difference = candidates.sort((a, b) => leaves(a.line).length - leaves(b.line).length)
      .find(row => row.actual !== row.expected && opening.supports(row.line))
    if (difference) return { ...result, opening: difference }
  }
  return result
}
