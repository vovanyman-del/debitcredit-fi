import { hasVoucherNumber, norm, voucherKey } from './model.ts'
import type { Ledger, Period, Posting } from './model.ts'
import type { buildReports } from './report.ts'
import { chartFamily } from './schema.ts'
import type { UploadReview } from './upload-review.ts'

const month = (date: string) => date.slice(0, 7)
const net = (row: Posting) => row.debit - row.credit
const cashName = /käteis|^kassa\b|^rahat\b/
const bankName = /pankkisaami|pankkitil|yritystili|käyttötili|^bank\b/
const inputVat = /(?:arvonlisävero|alv)[- ]?saami|alv[- ]?saatava|vähennettävä arvonlisävero/
const outputVat = /suoritettava arvonlisävero|arvonlisäverovelka|alv[- ]?velka/

type Report = ReturnType<typeof buildReports>

function missingMonths(dates: Iterable<string>) {
  const present = new Set([...dates].map(month).sort())
  const [first, ...rest] = present
  const last = rest.at(-1)
  if (!last) return []
  const date = new Date(`${first}-01T00:00:00Z`)
  const missing: string[] = []
  for (let next = first; next < last; next = month(date.toISOString())) {
    if (!present.has(next)) missing.push(next)
    date.setUTCMonth(date.getUTCMonth() + 1)
  }
  return missing
}

function paymentChecks(review: UploadReview, file: string, report: Report, bank: { book: Ledger; file: string } | undefined, period: Period) {
  const { mapping, closing, opening, movements } = report
  const cash = closing.filter(row => mapping.get(row.account)?.line === 'cash' && cashName.test(norm(row.accountName)))
  if (report.openingBasis !== 'unverified') for (const { account, accountName } of cash) {
    let amount = opening.find(row => row.account === account)?.cents ?? 0
    const daily = new Map<string, number>()
    for (const row of movements) if (row.account === account) daily.set(row.date, (daily.get(row.date) ?? 0) + net(row))
    for (const [date, change] of [...daily].sort(([a], [b]) => a.localeCompare(b))) {
      amount += change
      if (amount >= 0) continue
      review.findings.push({ kind: 'negativeCash', section: 'closing', file, account: `${account} ${accountName}`, date, amount })
      break
    }
  }
  const accounts = closing.filter(row => mapping.get(row.account)?.line === 'cash' && bankName.test(norm(row.accountName)))
  if (accounts.length && report.openingBasis !== 'unverified') review.checked.push('bank')
  for (const { account, accountName, cents } of accounts) if (cents < 0 && report.openingBasis !== 'unverified') {
    review.findings.push({ kind: 'negativeBank', section: 'bank', file, account: `${account} ${accountName}`, amount: cents })
  }
  if (accounts.length !== 1) return
  const [account] = accounts
  const statement = bank?.book.transactions
  if (!bank || !statement?.length || statement.some((row, i) => row.date < period.from || row.date > period.to || row.date < (statement[i - 1]?.date ?? ''))) return
  if (!review.checked.includes('bank')) review.checked.push('bank')
  const first = statement[0], last = statement.at(-1)!
  const bankRows = movements.filter(row => row.account === account.account && net(row))
  const bankMonths = new Set(bankRows.map(row => month(row.date)))
  const missing = new Set(missingMonths(statement.map(row => row.date)).filter(value => bankMonths.has(value)))
  for (const value of missing) review.findings.push({ kind: 'statementGap', section: 'bank', file: bank.file, month: value })

  const counts = new Map<string, { date: string; amount: number; count: number }>()
  const count = (date: string, amount: number, direction: number) => {
    const key = JSON.stringify([date, amount])
    const previous = counts.get(key)?.count ?? 0
    counts.set(key, { date, amount, count: previous + direction })
  }
  for (const row of statement) count(row.date, row.cents, 1)
  for (const row of bankRows) {
    if (row.date >= first.date && row.date <= last.date && !missing.has(month(row.date))) count(row.date, net(row), -1)
  }
  for (const { date, amount, count } of counts.values()) {
    for (let i = 0; i < Math.abs(count); i++) review.findings.push({
      kind: count > 0 ? 'statementLineWithoutEntry' : 'entryWithoutStatementLine', section: 'bank',
      file: count > 0 ? bank.file : file, date, amount,
    })
  }
  if (report.openingBasis !== 'unverified' && last.date === period.to && last.balanceCents !== undefined && last.balanceCents !== account.cents) {
    review.findings.push({ kind: 'bankBalanceMismatch', section: 'bank', file: bank.file, amount: last.balanceCents - account.cents, date: last.date })
  }
}

function invoiceChecks(review: UploadReview, file: string, vouchers: Posting[][], report: Report) {
  const sales = new Map<string, Map<number, Posting[]>>()
  const purchases = new Map<string, Posting[]>()
  for (const group of vouchers) {
    const invoice = group.find(row => net(row) > 0 && report.mapping.get(row.account)?.line === 'tradeReceivables' && /^myyntilasku \d+\b/.test(norm(row.description ?? '')))
    if (invoice) {
      const number = Number(/^myyntilasku (\d+)/.exec(norm(invoice.description!))![1])
      if (Number.isSafeInteger(number)) {
        const series = sales.get(invoice.series) ?? new Map<number, Posting[]>()
        series.set(number, [...series.get(number) ?? [], invoice])
        sales.set(invoice.series, series)
      }
    }
    const payable = group.find(row => net(row) < 0 && /ostovel|^toimittajavelat$/.test(norm(row.accountName))
      && /^ostolasku \S+\s+\/\s+\S/.test(norm(row.description ?? '')))
    if (payable) {
      const key = JSON.stringify([payable.date, net(payable), norm(payable.description!)])
      purchases.set(key, [...purchases.get(key) ?? [], payable])
    }
  }
  if (sales.size) review.checked.push('sales')
  for (const series of sales.values()) {
    const numbers = [...series].sort(([a], [b]) => a - b)
    for (const [index, [number, entries]] of numbers.entries()) {
      if (entries.length > 1) review.findings.push({ kind: 'salesNumberDuplicate', section: 'sales', file, number })
      const prior = numbers[index - 1]?.[0]
      if (prior !== undefined && number - prior > 1) review.findings.push({ kind: 'salesNumberGap', section: 'sales', file, from: prior, to: number })
    }
  }
  if (purchases.size) review.checked.push('purchases')
  for (const group of purchases.values()) if (group.length > 1) {
    review.findings.push({ kind: 'duplicate', section: 'purchases', file, date: group[0].date, vouchers: voucherList(group) })
  }
}

function voucherList(group: Pick<Posting, 'series' | 'voucher'>[]) {
  return group.map(({ series, voucher }) => [series, voucher].filter(Boolean).join(' ')).join(', ')
}

function payrollChecks(review: UploadReview, file: string, vouchers: Posting[][], report: Report) {
  const { mapping, movements } = report
  const amounts = new Map<string, { wages: number; contributions: number }>()
  const seen = new Set<string>()
  for (const row of movements) {
    const line = mapping.get(row.account)?.line
    if (line !== 'wages' && line !== 'pensions' && line !== 'otherEmployment') continue
    seen.add(line)
    const key = month(row.date)
    const total = amounts.get(key) ?? { wages: 0, contributions: 0 }
    if (line === 'wages') total.wages += net(row)
    else total.contributions += net(row)
    amounts.set(key, total)
  }
  if (seen.has('wages') && seen.has('pensions') && seen.has('otherEmployment')) {
    review.checked.push('payroll')
    for (const [value, { wages, contributions }] of amounts) {
      if (wages > 0 && contributions === 0) review.findings.push({ kind: 'wagesWithoutContributions', section: 'payroll', file, month: value })
      if (contributions > 0 && wages === 0) review.findings.push({ kind: 'contributionsWithoutWages', section: 'payroll', file, month: value })
      if (wages <= 0 || contributions <= 0) continue
      const ratio = contributions / wages
      if (ratio < 0.15 || ratio > 0.4) review.findings.push({ kind: 'payrollRatio', section: 'payroll', file, month: value, ratio })
    }
  }
  const payroll = new Map<string, Posting[]>()
  for (const group of vouchers) {
    const posting = group.find(row => mapping.get(row.account)?.line === 'wages' && net(row) > 0 && /^palkat\s/.test(norm(row.description ?? '')))
    if (!posting) continue
    const key = JSON.stringify([posting.date, norm(posting.description!), net(posting)])
    payroll.set(key, [...payroll.get(key) ?? [], posting])
  }
  for (const group of payroll.values()) if (group.length > 1) {
    review.findings.push({ kind: 'payrollDuplicate', section: 'payroll', file, date: group[0].date, vouchers: voucherList(group) })
  }
}

function vatChecks(review: UploadReview, file: string, vouchers: Posting[][], report: Report, format: Ledger['format']) {
  const family = chartFamily(format, [...report.opening, ...report.movements])
  for (const group of vouchers) {
    const base = group.filter(row => row.vatRateBp && net(row))
    if (!base.length) continue
    const dated = base.find(row => report.mapping.get(row.account)?.line === 'revenue' && net(row) < 0
      && /^myyntilasku \d+\b/.test(norm(row.description ?? '')) && row.vatRateBp === 2400 && row.date >= '2024-09-01')
    if (dated) review.findings.push({ kind: 'vatRateDate', section: 'vat', file, date: dated.date })
    for (const output of [true, false]) {
      const rateRows = base.filter(row => output ? net(row) < 0 && report.mapping.get(row.account)?.line === 'revenue' : net(row) > 0)
      const taxRows = group.filter(row => !row.vatRateBp && (output ? outputVat.test(norm(row.accountName))
        : inputVat.test(norm(row.accountName)) || family === 'procountor' && row.account === '1765' && norm(row.accountName) === 'verosaamiset'))
      if (!rateRows.length || !taxRows.length) continue
      if (!review.checked.includes('vat')) review.checked.push('vat')
      const expected = rateRows.reduce((sum, row) => sum + Math.round(Math.abs(net(row)) * row.vatRateBp! / 10000), 0)
      const actual = taxRows.reduce((sum, row) => sum + (output ? -net(row) : net(row)), 0)
      if (Math.abs(actual - expected) >= rateRows.length) review.findings.push({ kind: output ? 'vatOutputMismatch' : 'vatInputMismatch',
        section: 'vat', file, date: rateRows[0].date, expected, actual })
    }
  }
}

export function reviewLedgerActivity(review: UploadReview, file: string, report: Report, period: Period, format: Ledger['format'], bank?: { book: Ledger; file: string }) {
  const groups = new Map<string, Posting[]>()
  for (const row of report.movements) {
    if (row.inferred || !hasVoucherNumber(row)) continue
    const key = voucherKey(row)
    const group = groups.get(key) ?? []
    group.push(row)
    groups.set(key, group)
  }
  const vouchers = [...groups.values()]
  for (const value of missingMonths(report.movements.map(row => row.date))) {
    review.findings.push({ kind: 'monthWithoutEntries', section: 'closing', file, month: value })
  }
  paymentChecks(review, file, report, bank, period)
  invoiceChecks(review, file, vouchers, report)
  payrollChecks(review, file, vouchers, report)
  vatChecks(review, file, vouchers, report, format)
}
