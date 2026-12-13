import { dateISO, issue, norm, sourcePeriod } from './model.ts'
import type { AccountBalance, Ledger, NonLedgerDocument } from './model.ts'
import { identifyStatementLine, readStatementTable } from './statement.ts'

export function object(input: unknown): Record<string, unknown> | undefined {
  return input && typeof input === 'object' && !Array.isArray(input) ? input as Record<string, unknown> : undefined
}

function integer(value: unknown) {
  const parsed = typeof value === 'string' && /^-?\d+$/.test(value) ? Number(value) : value
  return typeof parsed === 'number' && Number.isSafeInteger(parsed) ? parsed : undefined
}

export function readSnapshot(input: unknown, accountNames?: Readonly<Record<string, string>>): Ledger | undefined {
  const snapshots = (Array.isArray(input) ? input : [input]).flatMap(value => {
    const annual = object(object(value)?.snapshot)?.annual_accounts
    return Array.isArray(annual) ? [annual] : []
  })
  if (!snapshots.length) return
  const ledger: Ledger = { format: 'vaavo-snapshot', rows: [], issues: {}, balances: [] }
  const balances = new Map<string, AccountBalance>()
  for (const raw of snapshots.flat()) {
    const entry = object(raw)
    const account = typeof entry?.tili === 'string' || typeof entry?.tili === 'number' ? String(entry.tili) : ''
    const fiscalYear = integer(entry?.fiscal_year)
    const openingCents = integer(entry?.opening_cents)
    const closingCents = integer(entry?.cents)
    if (!/^\d{3,8}$/.test(account) || closingCents === undefined ||
        (entry?.fiscal_year != null && fiscalYear === undefined) || (entry?.opening_cents != null && openingCents === undefined)) {
      issue(ledger, 'invalid annual account balance')
      continue
    }
    const key = JSON.stringify([fiscalYear, account])
    const previous = balances.get(key)
    if (previous) {
      if (previous.openingCents !== openingCents || previous.closingCents !== closingCents) issue(ledger, 'conflicting annual account balances')
      continue
    }
    balances.set(key, { account, accountName: typeof entry?.tilinimi === 'string' ? entry.tilinimi : accountNames?.[account] ?? '',
      fiscalYear, openingCents, closingCents })
  }
  ledger.balances = [...balances.values()]
  return ledger
}

export function jsonDocument(input: unknown): NonLedgerDocument | undefined {
  if (Array.isArray(input)) {
    if (input.length && input.every(row => jsonDocument(row) === 'reconciliation')) return 'reconciliation'
    return
  }
  const record = object(input)
  if (!record) return
  if (('old_rows' in record && 'added_vouchers' in record)
    || ('prior_journal' in record && 'all_common_fields_match' in record)
    || ('journal_rows' in record && ('receipt_register_rows' in record || 'identical_transaction_multisets' in record))
    || ('current_rows' in record && 'prior_rows' in record && 'current_by_calendar_year' in record)) return 'reconciliation'
  if ('report_rows' in record && object(record.metadata) && 'path' in record
    || 'sha256' in record && 'source' in record && object(record.by_year)) return 'export-metadata'
  const entries = Object.entries(record)
  const counts = entries.filter(([key, value]) => /(?:^|_)(?:rows|count|vouchers|transactions)(?:_|$)/.test(key) && integer(value) !== undefined)
  const paths = entries.some(([key, value]) => /(?:^|_)(?:file|path|source)(?:_|$)/.test(key)
    && typeof value === 'string' && /[/\\]|\.(?:csv|xlsx?|pdf|json|txt|ods|tsv)$/i.test(value))
  const hashes = entries.some(([key, value]) => /(?:^|_)(?:sha256|hash)(?:_|$)/.test(key)
    && typeof value === 'string' && /^[a-f0-9]{64}$/i.test(value))
  const datedSource = typeof record.period === 'string' && typeof record.type === 'string'
  if (paths && (hashes || datedSource && counts.length)) return 'export-metadata'
  const comparison = entries.some(([key, value]) => /(?:missing|extra|only_in|_in_(?:journal|register|current|prior|source)|mismatch|differ|\bdiff\b|match|_by_(?:calendar_|fiscal_)?year)/i.test(key)
    && (object(value) || Array.isArray(value) || typeof value === 'boolean' || integer(value) !== undefined))
  const vatComparison = entries.some(([, value]) => Array.isArray(value) && value.includes('ALV') && value.includes('ALV-status'))
    && entries.some(([, value]) => {
      const byYear = object(value)
      return byYear && Object.keys(byYear).length >= 2
        && Object.entries(byYear).every(([year, count]) => /^(?:19|20)\d{2}$/.test(year) && integer(count) !== undefined)
    })
  if (counts.length >= 2 && (comparison || vatComparison)) return 'reconciliation'
  // Some manifests wrap the source description in one object.
  if (entries.some(([, value]) => {
    const source = object(value)
    return source && typeof source.period === 'string' && typeof source.type === 'string' && jsonDocument(source) === 'export-metadata'
  })) return 'export-metadata'
}

export function readJsonStatement(input: unknown): Ledger | undefined {
  const record = object(input)
  const metadata = object(record?.metadata)
  if (!record || !metadata || integer(record.report_rows) === undefined) return
  if (typeof metadata['Raportin valuutta'] === 'string' && norm(metadata['Raportin valuutta']) !== 'eur') return
  const type = norm(String(metadata['Kirjanpitoraportin tyyppi'] ?? record.type ?? ''))
  if (type !== 'tase' && type !== 'tuloslaskelma') return
  const section = type === 'tase' ? 'assets' : 'income'
  const entries = Object.entries(metadata)
  const periodRow = entries.findIndex(([label, value]) => label === '' && typeof value === 'string')
  const start = periodRow >= 0 ? periodRow + 1
    : entries.findIndex(([label]) => /^(?:vastaavaa|vastattavaa)$/i.test(label) || identifyStatementLine(label, section, undefined))
  if (start < 0) return
  const printedPeriod = String(metadata[''] || record.period || metadata.Tositepvm || '')
  const period = [record.period, metadata.Tositepvm, metadata['Kirjanpitotositteen pvm. korkeintaan'], printedPeriod]
    .map(value => typeof value === 'string' ? sourcePeriod(value) : undefined).find(Boolean)
  const reportRows = entries.slice(start).flatMap(([label, value]) => typeof value === 'string' || typeof value === 'number'
    ? [[label, String(value)]] : [])
  const statement = readStatementTable([[type], ...reportRows])
  if (!statement.rows.length) return
  if (printedPeriod) for (const row of statement.rows) row.series = [{ period: printedPeriod, cents: row.expected }]
  return { format: 'json', rows: [], issues: {}, period, statement: { ...statement, partial: true }, profile: { confidence: 0.9 } }
}

export function documentType(rows: string[][]): NonLedgerDocument | undefined {
  const sample = rows.slice(0, 100)
  const lines = sample.flat().map(cell => cell.trim())
  const contents = sample.map(row => row.join(' ').trim())
  if (contents.some(line => /\btase vastaavaa\s+\.{3,}/i.test(line))
    && contents.some(line => /\btuloslaskelma\s+\.{3,}/i.test(line))) return 'financial-statement-contents'
  const titles: [RegExp, NonLedgerDocument][] = [
    [/^(?:tililuettelo|tilikartta|chart of accounts)(?=\s|$)/i, 'account-list'],
    [/^(?:tase-erittelyt?|balance sheet specification)(?=\s|$)/i, 'balance-sheet-specification'],
    [/^(?:alv-laskelma|alv-ilmoitus|arvonlisäverolaskelma|vat calculation|vat return)(?=\s|$)/i, 'vat-calculation'],
    [/^(?:palkkalaskelma|palkkakuitti|payslip)(?=\s|$)/i, 'payslip'],
    [/^(?:tiliote|bank statement)(?=$|\s*[:–-]|\s+\d)/i, 'bank-statement'],
  ]
  return titles.find(([title, type]) => type === 'bank-statement'
    ? rows.slice(0, 12).some(row => row.some(cell => title.test(cell.trim()))
      && !row.some(cell => cell.trim().split(/\s+/).some(word => dateISO(word)) && /\d[,.]\d{2}/.test(row.join(' '))))
    : lines.some(cell => title.test(cell)))?.[1]
}

export function looksLikeAccountList(rows: string[][]) {
  const filled = rows.filter(row => row.some(cell => cell.trim()))
  const account = (row: string[]) => {
    const cells = row.map(cell => cell.trim()).filter(Boolean)
    return cells.length <= 2 && /^\d{3,8}\s+\p{L}/u.test(cells.join(' ')) && !/\d[.,]\d{2}$/.test(cells.at(-1) ?? '')
  }
  const start = filled.slice(0, 12).findIndex(account)
  return start !== -1 && filled.length - start >= 3 && filled.slice(start).every(account)
}

export function nonLedger(book: Ledger, documentType: NonLedgerDocument): Ledger {
  return { ...book, question: { code: 'not-ledger', documentType }, issues: { ...book.issues, 'source is not a posting ledger': 1 } }
}
