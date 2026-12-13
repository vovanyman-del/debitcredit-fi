import type { StatementRow } from './statement.ts'
import type { AccountAnchor } from './schema.ts'

export type Format = 'procountor-csv' | 'procountor-pdf-text' | 'fennoa-csv' | 'fennoa-zip' | 'kitsas-json' | 'kitsas-tsv' | 'vaavo-snapshot' | 'json' | 'csv' | 'xlsx' | 'xls' | 'ods' | 'html' | 'pdf' | 'tilitin-sqlite' | 'sie4' | 'xbrl' | 'ixbrl' | 'unknown'

export interface Posting {
  date: string
  voucher: string
  series: string
  account: string
  accountName: string
  /** Monetary fields are integer euro cents. */
  debit: number
  credit: number
  vatCode?: string
  vatRateBp?: number
  description?: string
  counterparty?: string
  opening?: boolean
  /** Explicit adjustment supplied by the source, kept separate from exported postings. */
  vatCents?: number
  netCents?: number
  balanceCents?: number
  inferred?: boolean
}

export interface Period { from: string; to: string }
export interface OpeningBalance { account: string; accountName: string; cents: number }
export interface AccountBalance {
  account: string
  accountName: string
  openingCents?: number
  closingCents?: number
  periodCents?: number
  fiscalYear?: number
}
export interface RegisterTransaction {
  date: string
  category: string
  cents: number
  description?: string
  balanceCents?: number
}
export type NonLedgerDocument = 'account-list' | 'financial-statement' | 'financial-statement-contents' | 'balance-sheet-specification' | 'vat-calculation' | 'payslip' | 'bank-statement' | 'transaction-register' | 'export-metadata' | 'reconciliation'
export interface LedgerSummary {
  debit: number
  credit: number
  difference: number
  balanced: boolean
  vouchersWithoutNumbers: boolean
  /** Count of nonzero groups with a source voucher number. */
  unbalancedVouchers: number
  source?: Pick<LedgerSummary, 'debit' | 'credit' | 'difference'>
}
export type SourceNotice = 'selected-accounts' | 'source-totals-differ' | 'incomplete-file'
export interface Ledger {
  format: Format
  rows: Posting[]
  issues: Record<string, number>
  /** Separate CSVs in a multi-year archive remain separate books. */
  period?: Period
  opening?: OpeningBalance[]
  balances?: AccountBalance[]
  transactions?: RegisterTransaction[]
  summary?: LedgerSummary
  statement?: { rows: StatementRow[]; anchors: AccountAnchor[]; partial?: boolean }
  notices?: SourceNotice[]
  profile?: ReadProfile
  question?: { code: ReaderQuestion; mapping?: MappingPreview; documentType?: NonLedgerDocument }
}

export type ReaderQuestion = 'columns' | 'cash-categories' | 'no-postings' | 'not-ledger' | 'unreadable' | 'pdf-text-missing' | 'unsupported-taxonomy'
export type ColumnRole = 'date' | 'voucher' | 'account' | 'amount' | 'debit' | 'credit' | 'side'
export type ColumnMapping = Partial<Record<ColumnRole, number>>
export interface MappingPreview {
  header: string[]
  rows: string[][]
  suggested: ColumnMapping
  source: number
  headerRow: number
}
export interface ReadProfile {
  confidence: number
  encoding?: string
  separator?: string
  headerRow?: number
  decimal?: ',' | '.'
  sign?: 'debit-positive' | 'credit-positive' | 'separate' | 'flag' | 'unverified'
}

export function issue(ledger: Ledger, name: string) {
  ledger.issues[name] = (ledger.issues[name] ?? 0) + 1
}

export function norm(value: string) {
  return value.normalize('NFKC').toLowerCase().trim().replace(/\s+/g, ' ')
}

export function dateISO(text: string) {
  const value = text.trim().replace(/\s*\.\s*/g, '.')
  const iso = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:T.*)?$/.exec(value)
  const fi = /^(\d{1,2})\.(\d{1,2})\.(\d{2}|\d{4})$/.exec(value)
  const us = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value)
  const parts = iso ? iso.slice(1) : fi ? [fi[3], fi[2], fi[1]] : us ? [us[3], us[1], us[2]] : undefined
  const date = parts && [
    parts[0].length === 2 ? String(Number(parts[0]) + (Number(parts[0]) < 70 ? 2000 : 1900)) : parts[0],
    parts[1].padStart(2, '0'), parts[2].padStart(2, '0'),
  ].join('-')
  if (!date) return undefined
  const actual = new Date(`${date}T00:00:00Z`)
  return Number.isFinite(actual.valueOf()) && actual.toISOString().slice(0, 10) === date ? date : undefined
}

export function cents(value: string | number | undefined | null, decimal?: ',' | '.') {
  let input = String(value ?? '').trim().replace(/−/g, '-')
  if (!input || /^[-–—]$/.test(input)) return 0
  if (/^\d[\d.,\s]*[+-]$/.test(input)) input = input.at(-1) + input.slice(0, -1)
  if (/^\([\d.,\s]+\)$/.test(input)) input = `-${input.slice(1, -1)}`
  input = input.replace(/^([+-])\s+(?=\d)/, '$1').replace(/(?<=\d)\s+([,.])(?=\d{1,2}$)/, '$1').replace(/(?<=\d,)\s(?=\d{2}$)/, '')
  if (decimal && input.includes(decimal) && !new RegExp('[' + decimal + ']\\d{1,2}$').test(input)) return undefined
  const match = /^([+-]?)(.*?)(?:([.,])(\d{1,2}))?$/.exec(input)
  if (!match) return undefined
  const [, sign, whole, separator, fraction] = match
  const grouping = separator === '.' ? '[,\\s]' : separator === ',' ? '[.\\s]' : '[.,\\s]'
  if (!new RegExp(`^(?:\\d+|\\d{1,3}(?:${grouping}\\d{3})+)$`).test(whole)) return undefined
  const absolute = Number(whole.replace(/[.,\s]/g, '')) * 100 + Number((fraction ?? '').padEnd(2, '0'))
  return Number.isSafeInteger(absolute) ? (sign === '-' ? -absolute : absolute) : undefined
}

export function sourcePeriod(text: string) {
  const dates = text.trim().split(/\s+[–—-]\s+|(?<=\d)[–—-](?=\d{1,2}\.)/)
  if (dates.length > 2) return
  const from = dateISO(dates[0]), to = dateISO(dates.at(-1)!)
  if (from && to && from <= to) return { from, to }
}

export function signedPosting(amount: number) {
  return { debit: Math.max(amount, 0), credit: Math.max(-amount, 0) }
}

export function voucherKey(row: Pick<Posting, 'series' | 'voucher'>) {
  return JSON.stringify([row.series, row.voucher])
}

export function hasVoucherNumber(row: Posting) {
  return Boolean(row.voucher) && !/^@\d+$/.test(row.voucher)
}

export function summarizeLedger(rows: readonly Posting[], opening: readonly OpeningBalance[] = []): LedgerSummary {
  const accountsWithOpeningRows = new Set(rows.filter(row => row.opening).map(row => row.account))
  const vouchers = new Map<string, number>()
  let debit = 0, credit = 0, vouchersWithoutNumbers = false
  for (const balance of opening) {
    if (accountsWithOpeningRows.has(balance.account)) continue
    const side = signedPosting(balance.cents)
    debit += side.debit
    credit += side.credit
  }
  for (const row of rows) {
    debit += row.debit
    credit += row.credit
    if (!hasVoucherNumber(row)) {
      if (!row.opening) vouchersWithoutNumbers = true
      continue
    }
    const key = voucherKey(row)
    vouchers.set(key, (vouchers.get(key) ?? 0) + row.debit - row.credit)
  }
  return { debit, credit, difference: debit - credit, balanced: debit === credit, vouchersWithoutNumbers,
    unbalancedVouchers: [...vouchers.values()].filter(Boolean).length }
}
