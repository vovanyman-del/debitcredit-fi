import { summarizeLedger, voucherKey } from './model.ts'
import type { Ledger, OpeningBalance, Period, Posting } from './model.ts'
import { missingProcountorVat, procountorVat } from './procountor.ts'
import { assetLines, chartFamily, equityLines, incomeLines, liabilities, lines, mapAccount, totals } from './schema.ts'
import type { AccountAnchor, Leaf, Mapping } from './schema.ts'

export type ReportLine = Leaf | keyof typeof totals | 'periodResult' | 'otherEquity'
export type Section = 'assets' | 'liabilities' | 'income'
export interface ReportOptions {
  anchors?: readonly AccountAnchor[]
  /** Opening balances in debit-positive cents, for sources that omit the opening voucher. */
  opening?: readonly OpeningBalance[]
  onSection?: (done: number, total: number) => void
}

function sumBalances(rows: readonly Pick<Posting, 'account' | 'accountName' | 'debit' | 'credit'>[]) {
  const balances = new Map<string, OpeningBalance>()
  for (const row of rows) {
    const present = balances.get(row.account) ?? { account: row.account, accountName: '', cents: 0 }
    present.accountName ||= row.accountName
    present.cents += row.debit - row.credit
    balances.set(row.account, present)
  }
  return balances
}

export function buildReports(ledger: Ledger, period: Period, options: ReportOptions = {}) {
  options.onSection?.(0, 3)
  const rows = ledger.rows.filter(row => row.date >= period.from && row.date <= period.to)
  const pc = ledger.format.startsWith('procountor')
  // The whole book decides whether its VAT postings are printed; the period only selects them.
  const inferred = pc && missingProcountorVat(ledger.rows, ledger.opening).length ? procountorVat(rows) : []
  const normalized = [...rows, ...inferred]
  const openings = new Set(rows.filter(row => row.date === period.from && (row.opening || /^(alkusaldot|avaavat saldot)\b/i.test(row.description ?? '') || /^(alkusaldot|avaavat saldot)\b/i.test(row.counterparty ?? ''))).map(voucherKey))
  const fromRows = normalized.filter(row => row.date === period.from && openings.has(voucherKey(row)))
  const sourceOpening = options.opening ?? ((!ledger.period || ledger.period.from === period.from) ? ledger.opening : undefined)
  const movements = normalized.filter(row => !(row.date === period.from && openings.has(voucherKey(row))))
  const starting = new Map(sourceOpening?.map(row => [row.account, { ...row }]))
  for (const [account, balance] of sumBalances(fromRows)) starting.set(account, balance)
  const changes = sumBalances(movements)
  const mapping = new Map<string, Mapping>()
  const names = new Map<string, Set<string>>()
  const activity = new Map<string, { debit: number; credit: number }>()
  for (const row of movements) {
    const balance = activity.get(row.account) ?? { debit: 0, credit: 0 }
    balance.debit += row.debit
    balance.credit += row.credit
    activity.set(row.account, balance)
  }
  for (const rows of [starting.values(), normalized]) {
    for (const row of rows) {
      const set = names.get(row.account)
      if (set) { if (row.accountName) set.add(row.accountName) }
      else names.set(row.account, new Set(row.accountName ? [row.accountName] : []))
    }
  }
  const family = chartFamily(ledger.format, [...names].flatMap(([account, labels]) => [...labels].map(accountName => ({ account, accountName }))))
  for (const [account, labels] of names) {
    const evidence = { family, opening: starting.get(account)?.cents ?? 0, ...activity.get(account) ?? { debit: 0, credit: 0 } }
    const results = [...(labels.size ? labels : [''])].map(label => mapAccount(ledger.format, account, label, options.anchors, evidence))
    const preferred = results.find(result => result.confidence === 'anchor') ?? results[0]
    mapping.set(account, preferred.confidence !== 'anchor' && results.some(result => result.line !== preferred.line)
      ? { confidence: 'provisional', reason: 'account names disagree' } : preferred)
  }
  options.onSection?.(1, 3)
  const values = Object.fromEntries(Object.keys(lines).map(line => [line, 0])) as Record<Leaf, number>
  let openingEquity = 0, directEquity = 0, unmappedClosing = 0, unclassifiedIncome = 0
  const unmapped = new Set<string>()
  for (const account of new Set([...starting.keys(), ...changes.keys()])) {
    const opening = starting.get(account)?.cents ?? 0
    const movement = changes.get(account)?.cents ?? 0
    const classification = mapping.get(account)
    const line = classification?.line
    if (!line) {
      unmapped.add(account)
      if (classification?.income) unclassifiedIncome -= movement
      else unmappedClosing += opening + movement
      continue
    }
    if (incomeLines.has(line)) values[line] -= movement
    else if (assetLines.has(line)) values[line] += opening + movement
    else values[line] -= opening + movement
    if (equityLines.has(line)) { openingEquity -= opening; directEquity -= movement }
  }
  const result = totals.profit.reduce((sum, line) => sum + values[line], unclassifiedIncome)
  const reported: Record<ReportLine, number> = { ...values, periodResult: result, otherEquity: values.investedEquity + values.reserves } as Record<ReportLine, number>
  for (const [label, children] of Object.entries(totals) as [keyof typeof totals, readonly Leaf[]][]) {
    reported[label] = children.reduce((sum, line) => sum + values[line], 0)
  }
  reported.profit = result
  reported.equity += result
  reported.liabilities += result
  options.onSection?.(2, 3)
  const turnover = (row: Posting) => Math.abs(row.debit) + Math.abs(row.credit)
  const total = rows.reduce((sum, row) => sum + turnover(row), 0)
  const questionRows = rows.filter(row => !['high', 'anchor'].includes(mapping.get(row.account)?.confidence ?? '')).length
  const confident = rows.reduce((sum, row) => {
    const level = mapping.get(row.account)?.confidence
    return sum + (level === 'high' || level === 'anchor' ? turnover(row) : 0)
  }, 0)
  const summary = summarizeLedger([...movements, ...fromRows.map(row => ({ ...row, opening: true }))], sourceOpening)
  if (inferred.length) {
    const { debit, credit, difference } = summarizeLedger([
      ...movements.filter(row => !row.inferred), ...fromRows.filter(row => !row.inferred).map(row => ({ ...row, opening: true })),
    ], sourceOpening)
    summary.source = { debit, credit, difference }
  }
  const closing = [...new Set([...starting.keys(), ...changes.keys()])].map(account => ({
    account, accountName: changes.get(account)?.accountName || starting.get(account)?.accountName || '',
    cents: (starting.get(account)?.cents ?? 0) + (changes.get(account)?.cents ?? 0),
  })).filter(balance => !mapping.get(balance.account)?.income && !incomeLines.has(mapping.get(balance.account)?.line as Leaf))
  // Independently derive equity from the two sides of the balance sheet before the profit transfer.
  const residualEquity = reported.assets - liabilities.filter(line => !equityLines.has(line)).reduce((sum, line) => sum + values[line], 0)
  options.onSection?.(3, 3)
  return {
    rows, movements, values: reported, inferred, opening: [...starting.values()], closing, mapping, unmapped: [...unmapped], unmappedClosing, unclassifiedIncome,
    questionRows,
    matchedPercent: total ? 100 * confident / total : null,
    openingBasis: fromRows.length ? 'voucher' : options.opening ? 'provided' : sourceOpening?.some(row => row.cents) ? 'source balances' : 'unverified',
    rawDebitCredit: rows.reduce((sum, row) => sum + row.debit - row.credit, 0),
    debitCredit: normalized.reduce((sum, row) => sum + row.debit - row.credit, 0),
    unbalancedVouchers: summary.unbalancedVouchers,
    summary,
    balanceDifference: reported.assets - reported.liabilities,
    equityDifference: residualEquity - openingEquity - directEquity - result,
  }
}

export function reportSection(line: ReportLine): Section {
  if (line in lines) return assetLines.has(line as Leaf) ? 'assets' : incomeLines.has(line as Leaf) ? 'income' : 'liabilities'
  if (['periodResult','otherEquity','equity','valuationReserves','longDebt','shortDebt','debt','liabilities'].includes(line)) return 'liabilities'
  return line in totals && totals[line as keyof typeof totals].every(item => assetLines.has(item)) ? 'assets' : 'income'
}
