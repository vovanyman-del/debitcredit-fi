import { cents, dateISO, hasVoucherNumber, issue, norm, signedPosting, sourcePeriod, voucherKey } from './model.ts'
import type { AccountBalance, ColumnMapping, Format, Ledger, OpeningBalance, Period, Posting, ReadProfile } from './model.ts'
import { documentType, looksLikeAccountList, nonLedger } from './documents.ts'
import { readBankRegister, readGroupedRegister } from './register.ts'
import { readStatementTable } from './statement.ts'
import { records, separators } from './text.ts'
import type { RowProgress } from './progress.ts'

const aliases = {
  date: 'tositepvm|tos pvm|tositepäivä|tositteen pvm|tositteen päivä|tositteen päivämäärä|tositteen päiväys|kp-pvm|kirjanpitopvm|kirjauspvm|kirjauspäivä|päivämäärä|päiväys|päivä|date|posting date|voucher date|entry date|pvm|datum|bokföringsdatum|verifikationsdatum',
  voucher: 'tositenro|tos n:o|tos nro|tos no|tos nr|tositenumero|tosite nro|tosite n:o|tosite|voucher|voucher no|voucher number|statement number|document no|document number|tunniste|verifikation|verifikationsnummer|ver nr|entry number|tos|numero|tl/tos|tl / tos|tunnus nro',
  series: 'tositelaji|tos laji|tositesarja|tos sarja|laji|tositelajin tunnus|voucher type|voucher series|statement series|series|tyyppi|verifikationsserie|tl|type|document type|doc type',
  account: 'account number|account code|account|account / description|tilinumero|tili|tili / selite|tili ja selite|kirjanpitotili|tilikoodi|kontonummer|konto',
  accountName: 'account name|tilin nimi|tilinimi|kontonamn|benämning',
  debit: 'debit|debet|kauden debet|tilikauden debet|jakson debet', credit: 'credit|kredit|kauden kredit|tilikauden kredit|jakson kredit',
  debitAccount: 'debit account|debet-tili|tili debet',
  creditAccount: 'credit account|kredit-tili|tili kredit',
  amount: 'kp-arvo|kirjanpitoarvo|signed amount|amount|summa|belopp|arvo|net amount',
  net: 'net|netto',
  side: 'd/k|dk|debet/kredit|debit/credit|side|debit flag|debit indicator|debetlippu|puoli|sida',
  vatCents: 'alv|alv-määrä|alv-määrä (€)|vat',
  vatCode: 'vat code|alv-koodi|alvkoodi|alv-status',
  vatRate: 'alv_pros|alv-prosentti|alv%|vat%',
  description: 'vientiselite|selite|viennin selite|tapahtuman selite|tapahtuma / selite|description|text|beskrivning|label',
  voucherDescription: 'tositteen selite|voucher description',
  counterparty: 'counterparty|kumppani|vastapuoli|nimi',
  opening: 'start balance|alkusaldo|avaussaldo|alkava saldo|avaava saldo|opening balance|ingående saldo',
  openingDebit: 'alkusaldo debet|avaussaldo debet|opening debit|opening balance debit',
  openingCredit: 'alkusaldo kredit|avaussaldo kredit|opening credit|opening balance credit',
  balance: 'saldo|kumulatiivinen saldo|juokseva saldo|period balance|kauden saldo|tilikauden saldo|jakson saldo|balance',
  closing: 'loppusaldo|päättävä saldo|closing balance|utgående saldo',
  closingDebit: 'loppusaldo debet|closing debit|closing balance debit',
  closingCredit: 'loppusaldo kredit|closing credit|closing balance credit',
  category: 'kategoria|luokka|category|kategori',
}

type Role = keyof typeof aliases
type Columns = Partial<Record<Role, number>>
export type Table = { rows: string[][]; format: Format; separator?: string; encoding?: string; period?: Period; excelDates?: boolean; pageStarts?: Set<number> }
export type ManualMapping = { source: number; headerRow: number; columns: ColumnMapping }
type Options = { accountNames?: Readonly<Record<string, string>>; mapping?: ManualMapping }

const centUnit = /(?:\s*\(\s*|[\s_-]+)(?:snt|senttiä|sentteinä|cent|cents)\s*\)?$/i
const key = (value: string) => norm(value).replace(centUnit, '').replace(/\s*(?:\(\s*(?:€|eur)\s*\)|€|[\s_-]+eur)\s*$/, '').replace(/[ ._-]/g, '')
const aliasKeys = new Map(Object.entries(aliases).flatMap(([field, names]) => names.split('|').map(name => [key(name), field as Role] as const)))
export const splitAccount = (cell: string) => /^(\d{3,8})(?:(?:\s*[-–]\s*|\s+)(\D.*))?$/.exec(cell.trim())
const closingLabel = /\b(?:loppusaldo|päättävä saldo|closing balance|utgående saldo)\b/i
const openingNames = 'alkusaldo|tilinavaussaldo|avaussaldo|alkava saldo|avaava saldo|edellinen saldo|opening balance|start balance|ingående saldo'
const openLabel = new RegExp(`^(?:${openingNames})\\b`, 'i')
const trailingOpen = new RegExp(`^(.+?)\\s+(?:${openingNames})\\s*:?$`, 'i')
const explicitAccount = /^(?:tili\s*\/\s*account|tili|account)(?:\s*:\s*|\s+)(?=\d)/i
const carry = /^(?:siirto\s*:?(?:$|\s+(?:ed\.|edelliseltä|seur\.|seuraavalle|sivulta|sivulle))|carry[ -]forward\b|brought forward\b)/i
const totalLabel = /^(?:total|subtotal|summa|(?:tili\s+|tosite\s+)?yhteensä)(?=\s|:|$)|^(?:tili\s+|account\s+)?\d{3,8}\s+.*\b(?:yhteensä|yht\.|total)\s*:?/i
const pageLabel = /\b(?:page|sivu|sida)\s+\d+|^tilikausi\s*:/i
const summary = (row: string[]) => row.slice(0, 3).some(cell => totalLabel.test(norm(cell)) || carry.test(norm(cell)) || pageLabel.test(norm(cell)))
const sideValue = (cell: string) => /^(d|debet|debit|true|1)$/i.test(cell) ? 1 : /^(k|c|kredit|credit|false|0)$/i.test(cell) ? -1 : 0
const present = (cell: string) => Boolean(cell.trim())

function dateCell(cell: string, serial: boolean) {
  const date = dateISO(cell.replace(/,?\s+\d{1,2}:\d{2}(?::\d{2})?$/, ''))
  if (date || !serial || !/^\d{5}$/.test(cell)) return date
  const days = Number(cell)
  if (days < 20000 || days > 80000) return undefined
  return new Date(Date.UTC(1899, 11, 30) + days * 86400000).toISOString().slice(0, 10)
}

export function headerColumns(row: string[]): Columns {
  const header = row.map(key)
  const cols: Columns = {}
  for (const [index, cell] of header.entries()) {
    const role = aliasKeys.get(cell)
    if (role !== undefined) cols[role] ??= index
  }
  // Nro labels the account in a section heading and the voucher in a movement header.
  const number = header.indexOf('nro')
  if (number >= 0 && cols.account !== undefined && cols.accountName === undefined && (cols.date === undefined || cols.voucher !== undefined)) {
    cols.accountName = cols.account
    cols.account = number
  } else if (number >= 0 && cols.voucher === undefined) {
    cols.voucher = number
  }
  if (cols.account === 0 && header[1] === 'nimi' && cols.counterparty === 1) {
    cols.accountName = 1
    delete cols.counterparty
  }
  if (cols.side === cols.debit) delete cols.side
  const total = header.indexOf('yhteensä')
  if (total >= 0 && cols.balance === undefined && cols.debit !== undefined && cols.credit !== undefined
    && (cols.date !== undefined || cols.voucher !== undefined)) cols.balance = total
  return cols
}

const splitMoney = (col: Columns) => col.debit !== undefined && col.credit !== undefined
const transactionMoney = (col: Columns) => col.amount !== undefined || splitMoney(col) || col.balance !== undefined
export const postingHeader = (col: Columns) =>
  transactionMoney(col) && (col.date !== undefined || col.account !== undefined && col.voucher !== undefined)

function findLayout(rows: string[][]) {
  let headerRow = -1, columns: Columns = {}, strength = 0
  for (const [index, row] of rows.entries()) {
    if (row.length < 2) continue
    const cols = headerColumns(row)
    if (postingHeader(cols) && row.some(cell => dateISO(cell) || /\d[,.]\d{2}[+-]?\s*$/.test(cell) && cashValue(cell))) continue
    const core = Number(cols.date !== undefined) + Number(cols.account !== undefined)
      + Number(transactionMoney(cols))
    const score = core * 10 + Object.keys(cols).length
    if (postingHeader(cols)) return { headerRow: index, columns: cols, strength: score }
    if ((core >= 2 || splitMoney(cols)) && score > strength) { headerRow = index; columns = cols; strength = score }
  }
  return { headerRow, columns, strength }
}

function infer(rows: string[][], headerRow: number, header: Columns, excel: boolean, end = rows.length) {
  const candidates: string[][] = []
  for (let index = headerRow + 1; index < end && candidates.length < 100; index++) {
    const row = rows[index]
    if (row.filter(present).length >= 2 && !summary(row)) candidates.push(row)
  }
  const width = Math.min(256, Math.max(0, ...candidates.map(row => row.length)))
  const profiles = Array.from({ length: width }, (_, index) => {
    const values = candidates.map(row => row[index]?.trim() ?? '').filter(Boolean)
    const fraction = (match: (value: string) => boolean) => values.filter(match).length / Math.max(1, values.length)
    return {
      index,
      date: fraction(value => Boolean(dateCell(value, excel))),
      account: fraction(value => Boolean(splitAccount(value))) + 0.25 * fraction(value => Boolean(splitAccount(value)?.[2])),
      amount: fraction(value => /\d/.test(value) && cents(value) !== undefined && !dateISO(value)),
      signed: fraction(value => /[.,−-]|\(\d/.test(value)),
      side: fraction(value => /^[dck]$|^(?:debet|debit|kredit|credit|true|false)$/i.test(value)),
    }
  })
  const columns = { ...header }
  let guessed = 0
  function select(role: 'date' | 'account' | 'amount' | 'side', scores: { index: number; score: number }[], threshold = 0.8) {
    if (columns[role] !== undefined || candidates.length < 2) return
    const ranked = scores.filter(item => !Object.values(columns).includes(item.index)).sort((a, b) => b.score - a.score)
    if (!ranked.length || ranked[0].score < threshold || ranked[0].score - (ranked[1]?.score ?? 0) < 0.2) return
    columns[role] = ranked[0].index
    guessed++
  }
  select('date', profiles.map(p => ({ index: p.index, score: p.date })))
  // Pure long integers can also be reference/voucher/amount columns, so ties demand confirmation.
  select('account', profiles.map(p => ({ index: p.index, score: p.account })))
  if (columns.debit === undefined && columns.credit === undefined && columns.balance === undefined) {
    select('amount', profiles.map(p => ({ index: p.index, score: p.amount + p.signed * 0.45 - p.date })))
    select('side', profiles.map(p => ({ index: p.index, score: p.side })))
  }
  return { columns, guessed, candidates }
}

export function delimitedTable(text: string, encoding?: string): Table {
  const probe = text.slice(0, 160_000)
  let selected = 'zero', best = 0
  for (const separator of separators(probe)) {
    const rows: string[][] = []
    try {
      for (const row of records(probe, separator)) {
        rows.push(row)
        if (rows.length === 150) break
      }
    } catch { if (!rows.length) continue }
    const layout = findLayout(rows)
    const sizes = new Map<number, number>()
    for (const row of rows) if (row.filter(present).length >= 2) sizes.set(row.length, (sizes.get(row.length) ?? 0) + 1)
    const regular = Math.max(0, ...sizes.values())
    const { columns } = infer(rows, layout.headerRow, layout.columns, false)
    const content = Number(columns.date !== undefined) + Number(columns.account !== undefined) + Number(columns.amount !== undefined)
    const report = !layout.strength ? readStatementTable(rows).rows.filter(row => row.line).length : 0
    const accounts = readPeriodAccounts(rows)?.length ?? 0
    const score = regular ? layout.strength * 100 + 120 * Math.min(report + accounts, 10) + 20 * content + Math.min(regular, 150) : 0
    if (score > best) { selected = separator; best = score }
  }
  return { rows: [...records(text, selected)], format: 'csv', separator: selected === 'zero' ? undefined : selected, encoding }
}

function decimalFor(rows: string[][], index: number) {
  const seen = new Set(rows.slice(0, 500).map(row => /([,.])\d{1,2}\s*[-)]?$/.exec(row[index] ?? '')?.[1]).filter(Boolean))
  return seen.size === 1 ? [...seen][0] as ',' | '.' : undefined
}

function balancedSign(ledger: Ledger, explicit: boolean) {
  if (explicit) return false
  const votes = new Map<string, number>()
  for (const row of ledger.rows) {
    if (row.opening || !row.accountName) continue
    const name = norm(row.accountName)
    const normal = /^(myynti\b|liikevaihto|sales\b|försäljning)/.test(name) ? -1
      : /^(ostot\b|palkat\b|purchases\b|personalkostnader)/.test(name) ? 1 : 0
    if (normal) votes.set(row.account, (votes.get(row.account) ?? 0) + normal * (row.debit - row.credit))
  }
  const scores = [...votes.values()].filter(Boolean)
  const positive = scores.filter(value => value > 0).length
  const negative = scores.length - positive
  const verified = scores.length >= 2 && (positive === 0 || negative === 0)
  const reverse = verified && negative > 0
  ledger.profile!.sign = verified ? reverse ? 'credit-positive' : 'debit-positive' : 'unverified'
  if (reverse) {
    for (const row of ledger.rows) [row.debit, row.credit] = [row.credit, row.debit]
    for (const balance of ledger.opening ?? []) balance.cents *= -1
  }
  if (!verified) issue(ledger, 'signed amount convention needs confirmation')
  return reverse
}

function accountHeading(row: string[], col: Columns, explicit = false) {
  const values = row.filter(present)
  if (!values.length || values.some(cell => totalLabel.test(norm(cell)))) return null
  const heading = /^(?:tili\s*\/\s*account|tili|account)\s*:?$/i.test(values[0]) ? values.shift() + ' ' + (values[0] ?? '') : values[0]
  if (explicit && !explicitAccount.test(heading)) return null
  const first = heading.replace(explicitAccount, '')
  const inline = splitAccount(first)
  if (inline?.[2]) return inline
  const name = values[1] ?? ''
  // A cross-reference such as "*2 3 171,59 D" under a movement carries an amount, so it is no account name.
  if (inline && /\p{L}/u.test(name) && !openLabel.test(name) && !closingLabel.test(name) && !/\d[,.]\d{2}\b/.test(name)
    && (values.length === 2 || values.some(cell => isOpening(cell)) || row[col.account!] === values[0] && row[col.accountName!] === name)) {
    return splitAccount(first + ' ' + values.slice(1).filter(cell => !isOpening(cell) && !closingLabel.test(cell) && !cashValue(cell)).join(' '))
  }
  return null
}

const isLedgerTitle = (cell: string) => /(?:^|\s|:)\s*(?:pääkirja|huvudbok|general ledger)(?=\s|$)/i.test(cell)
const isJournalTitle = (cell: string) => isLedgerTitle(cell) || /^(?:päiväkirja|journal)(?=\s|$)/i.test(cell.trim())
const isNewHeader = (col: Columns) => postingHeader(col) && (col.date !== undefined || col.voucher !== undefined)
const currencyAmount = (cell: string) => cell.replace(/^(\s*[+-]?)\s*€\s*|\s*(?:€|\bEUR)\s*$/gi, '$1')
const labelledOpening = new RegExp(`^(?:${openingNames})\\s*:\\s*(.+?)(?:\\s*\\||$)`, 'i')
const labelledClosing = /(?:^|\|\s*)(?:loppusaldo|päättävä saldo|closing balance|utgående saldo)\s*:\s*(.+?)(?:\s*\||$)/i
const cashValue = (value: string) => /\d/.test(value) && cents(currencyAmount(value)) !== undefined
// A trailing label follows a printed balance with cents ("0,00 Alkusaldo"), never a bare voucher number ("1 Alkusaldo").
const printedBalance = (value: string) => cashValue(value) && /[.,]\d{2}[+-]?\)?\s*(?:€|eur)?$/i.test(value.trim())
const isOpening = (value: string) => openLabel.test(value.trim()) || printedBalance(trailingOpen.exec(value.trim())?.[1] ?? '')

function parseMoney(cell: string, label = '') {
  const value = currencyAmount(cell)
  if (!centUnit.test(label) || !value) return cents(value)
  const valueInCents = /^[+-]?\d+$/.test(value) ? Number(value) : NaN
  return Number.isSafeInteger(valueInCents) ? valueInCents : undefined
}

function readBalances(rows: string[][], names?: Options['accountNames']) {
  const balances = new Map<string, AccountBalance>()
  let col: Columns | undefined
  let headings: string[] = []
  let section: RegExpExecArray | null = null
  for (const row of rows) {
    const header = headerColumns(row)
    const opening = header.opening !== undefined || header.openingDebit !== undefined && header.openingCredit !== undefined
    const closing = header.closing !== undefined || header.closingDebit !== undefined && header.closingCredit !== undefined
    if (header.date === undefined && header.voucher === undefined &&
      (header.account !== undefined && (opening || closing || header.balance !== undefined) || opening && closing)) {
      col = header
      headings = row
      continue
    }
    if (!row.some(present)) continue
    if (header.date !== undefined && postingHeader(header)) { col = undefined; continue }
    const heading = accountHeading(row, {})
    if (heading && row.filter(present).length <= 2 && !row.slice(1).some(cashValue)) {
      section = heading
      if (col?.account === undefined) col = undefined
    }
    if (!col) {
      if (!section || !row.some(cell => openLabel.test(cell) || closingLabel.test(cell))) continue
      const lone = row.filter(cashValue)
      const inlineOpening = row.map(cell => labelledOpening.exec(cell.trim())).find(Boolean)
      const inlineClosing = row.map(cell => labelledClosing.exec(cell.trim())).find(Boolean)
      const openingCents = inlineOpening ? parseMoney(inlineOpening[1]) : row.some(cell => openLabel.test(cell)) && lone.length === 1 ? parseMoney(lone[0]) : undefined
      const closingCents = inlineClosing ? parseMoney(inlineClosing[1]) : row.some(cell => closingLabel.test(cell)) && lone.length === 1 ? parseMoney(lone[0]) : undefined
      if (openingCents === undefined && closingCents === undefined) continue
      const [, account, inlineName] = section
      const key = JSON.stringify([undefined, account])
      const balance = balances.get(key) ?? { account, accountName: inlineName || names?.[account] || '' }
      if (openingCents !== undefined) balance.openingCents = openingCents
      if (closingCents !== undefined) balance.closingCents = closingCents
      balances.set(key, balance)
      continue
    }
    const match = col.account === undefined ? section : splitAccount(row[col.account] ?? '')
    if (!match) continue
    const read = (index?: number) => index !== undefined && /\d/.test(row[index] ?? '') ? parseMoney(row[index], headings[index]) : undefined
    const net = (debit?: number, credit?: number) => {
      if (debit === undefined || credit === undefined || !row[debit]?.trim() && !row[credit]?.trim()) return
      const d = parseMoney(row[debit]?.trim() ?? '', headings[debit])
      const c = parseMoney(row[credit]?.trim() ?? '', headings[credit])
      return d === undefined || c === undefined ? undefined : d - c
    }
    const openingCents = read(col.opening) ?? net(col.openingDebit, col.openingCredit)
    const closingCents = read(col.closing ?? col.balance ?? col.amount) ?? net(col.closingDebit, col.closingCredit)
    if (openingCents === undefined && closingCents === undefined) continue
    const [, account, inlineName] = match
    const accountName = row[col.accountName!]?.trim() || inlineName || names?.[account] || ''
    const first = row.find(present)?.trim() ?? ''
    const year = col.account === undefined && /^(?:\D+\s+)?((?:19|20)\d{2})$/.exec(first)?.[1]
    const fiscalYear = year ? Number(year) : undefined
    balances.set(JSON.stringify([fiscalYear, account]), { account, accountName, openingCents, closingCents, fiscalYear })
    if (col.account === undefined) col = undefined
  }
  return [...balances.values()]
}

function readBalanceDetails(rows: string[][], fiscalYear?: number) {
  const balances = new Map<string, AccountBalance>()
  const ambiguous = new Set<string>()
  let section = false
  for (const row of rows) {
    const values = row.filter(present).map(cell => cell.trim())
    if (values.some(cell => /^(?:tase\s+)?(?:vastaavaa|vastattavaa)$/i.test(cell))) section = true
    if (values.some(cell => /^(?:tuloslaskelma|päiväkirja|pääkirja)\b/i.test(cell))) section = false
    if (!section || values.length < 2) continue
    const parts = values[0].match(/^(\d{3,8})(?:\s*[,]\s*|\s+|$)(.*)$/)
    if (!parts) continue
    const accountName = [parts[2], ...values.slice(1, -1)].filter(Boolean).join(' ')
    const amount = values.at(-1)!
    if (!/^\p{L}/u.test(accountName) || /\d\s*[.,]\s*\d|\byhteensä(?=\s|$)/i.test(accountName) || values.slice(1, -1).some(cashValue)
      || !/[,.]\d{2}[+-]?$/.test(amount) || !cashValue(amount)) continue
    const closingCents = cents(currencyAmount(amount))
    if (balances.has(parts[1]) && balances.get(parts[1])?.closingCents !== closingCents) ambiguous.add(parts[1])
    else balances.set(parts[1], { account: parts[1], accountName, closingCents, fiscalYear })
  }
  return [...balances.values()].filter(row => !ambiguous.has(row.account))
}

function readPeriodAccounts(rows: string[][]): Ledger['balances'] {
  if (!rows.slice(0, 20).some(row => key(row[0] ?? '') === 'kirjanpitoraportintyyppi' && norm(row[1] ?? '') === 'pääkirjatilit')) return
  return rows.flatMap(row => {
    const account = /^(\d{3,8}),\s+(\D.+)$/.exec(row[0]?.trim() ?? '')
    if (!account || !cashValue(row[1] ?? '') || row.slice(2).some(present)) return []
    return [{ account: account[1], accountName: account[2], periodCents: cents(currencyAmount(row[1])) }]
  })
}

function printedPeriod(rows: string[][]) {
  for (const row of rows.slice(0, 50)) {
    const text = row.join(' ')
    const dates = /(?:tilikausi|accounting period|tositepvm|kausi)\s*:?\s*(\d{1,2}\.\d{1,2}\.\d{4}(?:\s*[-–]\s*\d{1,2}\.\d{1,2}\.\d{4})?)/i.exec(text)
    if (dates) {
      const period = sourcePeriod(dates[1])
      if (period) return period
    }
  }
}

function normalizeCredit(ledger: Ledger) {
  if (!ledger.rows.some(row => row.credit < 0) || ledger.rows.some(row => row.credit > 0)) return
  // A matched negative debit and credit is explicit evidence of a storno voucher.
  const reversals = new Map<string, { debit: number; credit: number }>()
  for (const row of ledger.rows) {
    if (!hasVoucherNumber(row)) continue
    const key = voucherKey(row)
    const total = reversals.get(key) ?? { debit: 0, credit: 0 }
    total.debit += row.debit
    total.credit += row.credit
    reversals.set(key, total)
  }
  for (const row of ledger.rows) {
    const total = reversals.get(voucherKey(row))
    if (!total || total.debit >= 0 || total.debit !== total.credit) row.credit = -row.credit || 0
  }
}

function sidedAccount(debit: string, credit: string) {
  const missing = /^\*{2,}$/
  const account = /^\d{3,8}$/
  if (account.test(debit) && missing.test(credit)) return { code: debit, debit: true }
  if (account.test(credit) && missing.test(debit)) return { code: credit, debit: false }
}

/**
 * Some account sections print liability and equity balances credit-positive. The
 * movements between the printed opening and closing balance decide the sign for each
 * account class (first digit); a class is flipped only when no account contradicts it.
 */
function creditPositiveClasses(rows: Posting[], opening: Map<string, OpeningBalance>, closing: Map<string, OpeningBalance>) {
  const movement = new Map<string, number>()
  for (const row of rows) {
    if (row.opening && opening.has(row.account)) continue
    movement.set(row.account, (movement.get(row.account) ?? 0) + row.debit - row.credit)
  }
  const votes = new Map<string, { debit: number; credit: number }>()
  for (const [account, start] of opening) {
    const end = closing.get(account)
    if (!end) continue
    const change = movement.get(account) ?? 0
    const debit = start.cents + change === end.cents, credit = start.cents - change === end.cents
    if (debit === credit) continue
    const vote = votes.get(account[0]) ?? { debit: 0, credit: 0 }
    vote[debit ? 'debit' : 'credit']++
    votes.set(account[0], vote)
  }
  for (const [group, vote] of votes) {
    if (!vote.credit || vote.debit) continue
    for (const balances of [opening, closing]) {
      for (const [account, balance] of balances) if (account[0] === group) balance.cents = -balance.cents || 0
    }
  }
}

export function readTable(table: Table, options: Options = {}, source = 0, progress?: RowProgress): Ledger {
  const { rows, encoding, separator } = table
  progress?.('rows', 0, rows.length)
  const period = table.period ?? printedPeriod(rows)
  const layout = findLayout(rows)
  const manual = options.mapping?.source === source ? options.mapping : undefined
  if (!manual && !(layout.columns.account !== undefined && postingHeader(layout.columns))) {
    const register = readBankRegister(rows, table.format) ?? readGroupedRegister(rows, table.format)
    if (register) return register
  }
  const excel = Boolean(table.excelDates)
  let headerRow = manual?.headerRow ?? layout.headerRow
  let header = rows[headerRow] ?? []
  const pc = header.some(cell => key(cell) === 'kparvo') && header.some(cell => key(cell) === 'tositenro')
  const bilingual = header.some(cell => /^(?:tl|tl\/tos)$/.test(key(cell)))
    && (header.some(cell => key(cell) === 'tos') || header.some(cell => key(cell) === 'tl/tos'))
    || table.format === 'pdf' && header.some(cell => key(cell) === 'net' || key(cell) === 'netto')
      && header.some(cell => key(cell) === 'balance' || key(cell) === 'saldo')
      && rows.some(row => Boolean(accountHeading(row, {}, true)))
  const sectionHeading = (row: string[], columns: Columns) => accountHeading(row, columns, bilingual)
  const sections = pc || bilingual || rows.slice(0, headerRow + 1).some(row => row.some(isLedgerTitle))
    || (headerRow >= 0 && rows.slice(Math.max(0, headerRow - 8), headerRow + 101).some(row => {
      if (row.filter(present).length === 2) {
        const col = headerColumns(row)
        if (col.accountName !== undefined && col.account !== undefined) return true
      }
      return !dateCell(row[layout.columns.date!] ?? '', excel) && Boolean(sectionHeading(row, layout.columns))
    }))
  const inferHeader = (index: number, labels: Columns) => {
    const next = rows.slice(index + 1, index + 101).findIndex(row => isNewHeader(headerColumns(row)))
    const inferred = infer(rows, index, labels, excel, next < 0 ? rows.length : index + 1 + next)
    if (sections && labels.account === undefined) delete inferred.columns.account
    const { columns, candidates } = inferred
    if (columns.amount !== undefined && columns.debit !== undefined && columns.credit === undefined) {
      const flags = candidates.map(row => row[columns.debit!]?.trim()).filter(Boolean)
      if (flags.length && flags.every(value => sideValue(value!))) {
        columns.side = columns.debit
        delete columns.debit
      }
    }
    if (!splitMoney(columns) && columns.amount === undefined && columns.balance !== undefined
      && /^(?:saldo|balance)$/.test(key(rows[index]?.[columns.balance] ?? ''))) columns.amount = columns.balance
    return inferred
  }

  let inferred = inferHeader(headerRow, layout.columns)
  if (!manual && headerRow < 0 && rows[0]?.filter(present).length >= 3 && rows[0].filter(present).every(cell => /\p{L}/u.test(cell) && !/\d/.test(cell))) {
    const guess = inferHeader(0, layout.columns)
    const { date, account } = guess.columns
    if ((date !== undefined && dateCell(rows[1]?.[date] ?? '', excel)) || (account !== undefined && splitAccount(rows[1]?.[account] ?? ''))) {
      headerRow = 0
      header = rows[0]
      inferred = guess
    }
  }

  let col: Columns = manual ? { ...manual.columns } : inferred.columns
  if (manual) {
    for (const role of ['accountName', 'description', 'series', 'opening', 'balance', 'vatCode', 'vatRate', 'counterparty'] as const) {
      const index = headerColumns(header)[role]
      if (index !== undefined && !Object.values(col).includes(index)) col[role] = index
    }
  }
  const fennoa = header.some(cell => key(cell) === 'statementseries') && col.opening !== undefined
  const kitsas = separator === '\t' && header.some(cell => /^(tunniste|alvkoodi)$/.test(key(cell)))
  const format: Format = fennoa ? 'fennoa-csv' : pc ? table.format === 'pdf' ? 'procountor-pdf-text' : 'procountor-csv' : kitsas ? 'kitsas-tsv' : table.format
  const has = (role: Role) => Number.isInteger(col[role]) && col[role]! >= 0
  const usesAccountSides = (labels: Columns, values: string[][]) => {
    if (manual || labels.account !== undefined || !splitMoney(labels) || labels.amount === undefined || labels.voucher === undefined) return false
    const accounts = values.flatMap(row => {
      if (!dateCell(row[labels.date!] ?? '', excel) || !cashValue(row[labels.amount!] ?? '')) return []
      const match = sidedAccount(row[labels.debit!]?.trim() ?? '', row[labels.credit!]?.trim() ?? '')
      return match ? [match] : []
    })
    return accounts.some(row => row.debit) && accounts.some(row => !row.debit)
  }
  let accountSides = usesAccountSides(layout.columns, inferred.candidates)
  const pairedAccounts = () => has('debitAccount') && has('creditAccount') && has('amount')
  const confidence = manual ? 1 : layout.strength >= 30 && !inferred.guessed ? 0.99 : inferred.guessed ? 0.8 : 0
  const profile: ReadProfile = {
    confidence, encoding, separator, headerRow, decimal: decimalFor(inferred.candidates, col.amount ?? col.debit ?? col.credit ?? -1),
    sign: splitMoney(col) ? 'separate' : has('side') ? 'flag' : pc ? 'debit-positive' : 'unverified',
  }
  const ledger: Ledger = { format, rows: [], issues: {}, period, profile }
  const pages = new Set<number>()
  let pageCount = 0
  for (const row of rows) {
    const page = /\b(?:sivu|page|sida)\s+(\d+)\s*(?:\(\s*(\d+)\s*\)|\/\s*(\d+))/i.exec(row.join(' '))
    if (!page) continue
    const number = Number(page[1]), total = Number(page[2] ?? page[3])
    if (number <= 0 || number > total) continue
    pages.add(number)
    pageCount = Math.max(pageCount, total)
  }
  const incomplete = pageCount > pages.size
  if (incomplete) ledger.notices = ['incomplete-file']
  const preHeader = rows.slice(0, Math.max(0, headerRow))
  const hasPostingHeader = postingHeader(layout.columns)
  const reportTitle = table.format === 'pdf' && !preHeader.some(row => row.some(isJournalTitle)) &&
    preHeader.some(row => row.some(cell => /^(?:tase|tuloslaskelma|balance sheet|income statement)(?=$|\s|[,.:])/i.test(cell.trim())))
  const detail = table.format === 'pdf' && hasPostingHeader && !reportTitle && !preHeader.some(row => row.some(isJournalTitle))
    && preHeader.some(row => row.some(cell => /^(?:vastaavaa|vastattavaa)$/i.test(cell.trim())))
  const document = manual ? undefined : documentType(hasPostingHeader ? preHeader : rows) ?? (detail ? 'balance-sheet-specification' : undefined)
  const statement = !manual && document !== 'balance-sheet-specification' &&
    (!hasPostingHeader || excel || reportTitle || document === 'financial-statement-contents') ? readStatementTable(rows) : undefined
  if (statement?.rows.length && (!hasPostingHeader || reportTitle && statement.rows.some(row => row.line))) {
    return { ...ledger, statement, profile: { ...profile, confidence: 0.9 } }
  }
  if (!manual && reportTitle && !document) return nonLedger(ledger, 'financial-statement')
  if (document && document !== 'balance-sheet-specification' && document !== 'bank-statement') return nonLedger(ledger, document)
  const accountBalances = manual || hasPostingHeader && document !== 'balance-sheet-specification' ? [] : readBalances(rows, options.accountNames)
  if (document === 'balance-sheet-specification') {
    const fiscalYear = period ? Number(period.to.slice(0, 4)) : undefined
    for (const balance of readBalanceDetails(rows, fiscalYear)) {
      if (!accountBalances.some(row => row.account === balance.account)) accountBalances.push(balance)
    }
  }
  if (accountBalances.length) return { ...ledger, balances: accountBalances }
  if (document && (document !== 'bank-statement' || !hasPostingHeader)) return nonLedger(ledger, document)
  const periodAccounts = manual ? undefined : readPeriodAccounts(rows)
  if (periodAccounts?.length) return { ...ledger, balances: periodAccounts }
  if (!manual && !postingHeader(layout.columns) && looksLikeAccountList(rows)) return nonLedger(ledger, 'account-list')
  if (!manual && has('category') && !has('account')) {
    return { ...ledger, question: { code: 'cash-categories' }, issues: { 'cash categories have no account codes': 1 } }
  }
  if (!manual && !postingHeader(layout.columns) && rows.slice(0, Math.max(100, headerRow + 1)).some(row => {
    const col = headerColumns(row)
    return col.date === undefined && col.voucher === undefined
      && (col.opening !== undefined && col.balance !== undefined || col.account !== undefined && col.accountName !== undefined)
  })) return { ...ledger, question: { code: 'no-postings' }, issues: { 'account summary has no posting rows': 1 } }
  const headers = Math.max(header.length, ...inferred.candidates.map(row => row.length))
  const roleIndices = [col.date, col.voucher, col.account, col.amount, col.debit, col.credit, col.side, col.debitAccount, col.creditAccount].filter(i => i !== undefined)
  const groupedJournal = () => !has('date') && has('voucher') && has('account') && splitMoney(col)
  const usable = () => (has('date') || groupedJournal()) && (has('account') || sections || accountSides || pairedAccounts())
    && (splitMoney(col) || has('amount'))
  const journal = usable() && new Set(roleIndices).size === roleIndices.length && roleIndices.every(i => i < headers)
  const unmappablePdf = () => !manual && table.format === 'pdf' && (headerRow < 0
    ? rows.some(row => row.some(cell => /\btositenro\b/i.test(cell))) && rows.some(row => row.some(cell => /\bkp-arvo\b/i.test(cell)))
    : !inferred.candidates.some(row => row.some(cell => dateCell(cell, excel) || splitAccount(cell))))
  const preview = { header: Array.from({ length: headers }, (_, i) => header[i]?.trim() ?? ''), rows: inferred.candidates.slice(0, 6), suggested: col, source, headerRow }
  if (!journal && document === 'bank-statement') return nonLedger(ledger, document)
  if (!journal) return {
    // In a PDF the column choice cannot help when a Procountor journal's text could not be
    // aligned into a header, or when a header has no dated or account line beneath it.
    ...ledger, question: headers > 1 ? { code: unmappablePdf() ? 'no-postings' : 'columns', mapping: preview } : { code: 'unreadable' },
    issues: { 'choose the date, account and amount columns or export a journal': 1 },
  }

  const opening = new Map<string, OpeningBalance>()
  const uncheckedOpening = new Map<string, OpeningBalance>()
  const closing = new Map<string, OpeningBalance>()
  const printedTotals: { account?: string; end: number; debit?: number; credit?: number; amount?: number }[] = []
  let sectionPostings = false
  let lastMovement: Ledger['rows'][number] | undefined
  let previous: Ledger['rows'][number] | undefined
  let voucherContext: { date: string; voucher: string; series: string; description: string; header?: boolean } | undefined
  let section: RegExpExecArray | null = null
  let sectionBanner = false
  const sectionCodeLengths = new Set<number>()
  let separated = splitMoney(col)
  let signed = has('amount') && !separated
  let signedWithoutSide = signed && !has('side') && !pairedAccounts()
  let inTable = true
  let beforeHeader = false

  // Some account sections put the opening and account title immediately above the first movement header.
  const preamble = rows.slice(0, Math.max(0, headerRow))
  let start = headerRow + 1
  if (sections) {
    const title = preamble.findLastIndex(row => row.some(isLedgerTitle))
    for (let i = Math.max(title + 1, headerRow - 8, 0); i < headerRow; i++) {
      if (sectionHeading(rows[i], col)) { start = i; beforeHeader = true; break }
    }
  }
  for (let index = start; index < rows.length; index++) {
    if ((index & 511) === 0) progress?.('rows', index, rows.length)
    const cells = rows[index]
    const value = (role: Role) => cells[col[role]!]?.trim() ?? ''
    const parse = (role: Role) => parseMoney(value(role), header[col[role]!])
    if (table.pageStarts?.has(index)) {
      previous = undefined
      beforeHeader = true
    }
    if (!cells.some(present)) { previous = undefined; continue }

    const names = cells.filter(present).map(norm)
    const nextHeader = headerColumns(cells)
    if (index === headerRow || isNewHeader(nextHeader) && !cells.some(cell => dateISO(cell) || /\d[,.]\d{2}[+-]?\s*$/.test(cell) && cashValue(cell))) {
      previous = undefined
      beforeHeader = false
      inTable = true
      if (index === headerRow || manual || header.every((cell, i) => key(cell) === key(cells[i] ?? ''))) continue
      const next = inferHeader(index, nextHeader)
      col = next.columns
      accountSides = usesAccountSides(nextHeader, next.candidates)
      header = cells
      if (!voucherContext?.header) voucherContext = undefined
      inTable = usable()
      if (inTable) {
        separated ||= splitMoney(col)
        signed ||= has('amount') && !splitMoney(col)
        signedWithoutSide ||= has('amount') && !splitMoney(col) && !has('side') && !pairedAccounts()
      }
      continue
    }
    if (!inTable || (!manual && names.length <= 2 && nextHeader.account !== undefined && nextHeader.accountName !== undefined)) continue
    if (bilingual && names.length === 1 && /^(?:tili\s*\/\s*account)\s*:?$/.test(names[0])) {
      sectionBanner = true
      section = null
      continue
    }

    const rawDate = value('date')
    const explicitDate = dateCell(rawDate, excel || Boolean(manual) || layout.columns.date !== undefined)
      ?? (groupedJournal() && !value('debit') && !value('credit')
        ? cells.map(cell => dateISO(cell.trim())).find(Boolean) : undefined)
    const voucherCell = value('voucher')
    const identity = /^(?:tl\/tos|tunnusnro)$/.test(key(header[col.voucher!] ?? ''))
      ? /^(.+?)[\s/]+(#?\d+)$/.exec(voucherCell) : null
    const explicitVoucher = identity?.[2] ?? voucherCell
    const sideAccount = accountSides ? sidedAccount(value('debit'), value('credit')) : undefined
    const accountPair = pairedAccounts() ? [splitAccount(value('debitAccount')), splitAccount(value('creditAccount'))] : undefined
    const accountValue = sideAccount?.code ?? (accountPair ? value('debitAccount') : value('account'))
    const code = splitAccount(accountValue)
    const combinedAccount = /^(?:tili\/selite|tilijaselite|account\/description)$/.test(key(header[col.account!] ?? ''))
      ? code?.[2]?.split(/\s+-\s+/, 2) : undefined
    const description = value('description') || value('voucherDescription') || combinedAccount?.[1] || ''
    const hasMoney = accountSides || pairedAccounts() || !splitMoney(col) ? value('amount') : value('debit') || value('credit')
    if ((!explicitDate || !hasMoney) && (cells.some(isLedgerTitle) || names.some(cell => pageLabel.test(cell)))) {
      previous = undefined
      continue
    }
    const openingRow = names.some(isOpening)
    const accountTotal: boolean = Boolean(sections && section && !explicitDate && !explicitVoucher && !hasMoney && opening.has(section[1])
      && key(header[col.balance!] ?? '') === 'yhteensä' && names.some(cell => /^tili yhteensä\s*:?$/.test(cell)))
    const closingRow: boolean = names.some(cell => closingLabel.test(cell)) || accountTotal
    const grandTotal = !code && !explicitDate && !explicitVoucher && names.some(cell => /^kaikki yhteensä\s*:?$/.test(cell))
    const total = grandTotal || names.some(cell => totalLabel.test(cell)) && (!explicitDate || !hasMoney)
    const carryRow = names.some(cell => carry.test(cell)) && !code && !explicitVoucher && !(explicitDate && hasMoney)
    if (total || carryRow) {
      if (total && !closingRow && !pairedAccounts() && !accountSides && !explicitDate && !explicitVoucher
        && (grandTotal || names.some(cell => /^(?:tili\s+|account\s+)?(?:\d{3,8}\s+(?:.*\s+)?)?yhteensä\s*:?$/.test(cell)))) {
        const sum = splitMoney(col) ? { debit: parse('debit'), credit: parse('credit') } : { amount: parse('amount') }
        if (hasMoney && Object.values(sum).every(value => value !== undefined)) {
          printedTotals.push({ account: grandTotal ? undefined : code?.[1] ?? section?.[1], end: ledger.rows.length, ...sum })
        }
      }
      previous = undefined
      if (total && !sections) voucherContext = undefined
      if (!closingRow) continue
    }
    if (sections && ((!explicitDate && (!hasMoney || openingRow || beforeHeader)) || (openingRow && !/^#?\d+$/.test(explicitVoucher)))) {
      const candidate = sectionBanner ? accountHeading(cells, col) : sectionHeading(cells, col)
      // Right after a movement, a wrapped description may start with a long reference number
      // ("1929567 (18.1.2024) ..."). It opens no section when its length is far from the
      // account codes already seen.
      const heading: RegExpExecArray | null = candidate && previous && !openingRow && !closingRow && sectionCodeLengths.size
        && [...sectionCodeLengths].every(length => Math.abs(length - candidate[1].length) > 1) ? null : candidate
      if (heading) {
        sectionCodeLengths.add(heading[1].length)
        sectionBanner = false
        section = heading
        previous = voucherContext = undefined
        if (!openingRow && !closingRow) continue
      }
    }
    const match = (bilingual && layout.columns.account === undefined ? undefined : code) ?? section
    const [, account, inlineName] = match ?? []
    const knownName = combinedAccount?.[0] || inlineName || (section && section[1] === account ? section[2] : '')
    const accountName = (openingRow || closingRow ? knownName : value('accountName')) || knownName || options.accountNames?.[account] || ''
    const balanceValue = (role: 'opening' | 'balance' | 'amount' | 'closing' | 'net') => value(role) ? parse(role) : undefined
    const loneAmount = () => {
      const amounts = cells.filter(cell => cashValue(cell) && cell.trim() !== account && cell !== accountValue && (!explicitDate || cell !== voucherCell))
      return amounts.length === 1 ? cents(currencyAmount(amounts[0])) : undefined
    }
    if (match && (openingRow || !closingRow && has('opening')) && !opening.has(account)) {
      const inline = cells.map(cell => labelledOpening.exec(cell.trim())).find(Boolean)
      const trailing = cells.map(cell => trailingOpen.exec(cell.trim())?.[1]).find(cell => cell && printedBalance(cell))
      const splitValue = (value('debit') || value('credit')) && parse('debit') !== undefined && parse('credit') !== undefined
        ? parse('debit')! - parse('credit')! : undefined
      const openingValue = balanceValue('opening') ?? (openingRow
        ? (inline ? cents(currencyAmount(inline[1])) : undefined) ?? balanceValue('balance') ?? balanceValue('amount')
          ?? splitValue ?? loneAmount()
        : undefined)
      if (trailing) {
        uncheckedOpening.set(account, { account, accountName, cents: cents(currencyAmount(trailing))! })
      } else if (openingValue !== undefined) opening.set(account, { account, accountName, cents: openingValue })
    }
    if (closingRow && (!explicitDate || !hasMoney)) {
      const inline = cells.map(cell => labelledClosing.exec(cell.trim())).find(Boolean)
      const value = balanceValue('closing') ?? balanceValue('balance')
        ?? (inline ? cents(currencyAmount(inline[1])) : undefined) ?? loneAmount()
      if (match && value !== undefined) closing.set(account, { account, accountName, cents: value })
      previous = undefined
      continue
    }
    if (openingRow || beforeHeader) {
      previous = undefined
      continue
    }

    if (!hasMoney) {
      // A voucher line may print its number one column off, e.g. under "Tapnro" next to "Tositenro".
      const between = has('voucher') && has('date') ? cells.slice(Math.min(col.voucher!, col.date!) + 1, Math.max(col.voucher!, col.date!)) : []
      const headingVoucher = explicitVoucher || (explicitDate && !code ? between.map(cell => cell.trim()).filter(Boolean) : []).find((cell, _, all) => all.length === 1 && /^#?\d+$/.test(cell))
      if (explicitDate && headingVoucher && !code) {
        voucherContext = { date: explicitDate, voucher: headingVoucher, series: identity?.[1] || value('series'), description: value('voucherDescription') || description, header: true }
        previous = undefined
      } else if (previous && !explicitDate && !code && !explicitVoucher) {
        const name = value('accountName') || accountValue
        if (description && cells.filter(present).length === 1) previous.description = [previous.description, description].filter(Boolean).join(' ')
        if (name && cells.filter(present).length === 1) previous.accountName = [previous.accountName, name].filter(Boolean).join(' ')
      }
      continue
    }
    if (!rawDate && !explicitVoucher && !code) {
      if ([value('debit'), value('credit'), value('amount')].some(cashValue)) issue(ledger, 'movement without date, voucher or account')
      previous = undefined
      continue
    }
    if (!match || accountSides && !sideAccount || accountPair && !accountPair[1] || (accountValue && !code && !explicitDate)) {
      if (explicitDate || explicitVoucher) issue(ledger, 'missing account')
      previous = undefined
      continue
    }
    const context = voucherContext ?? previous
    const date = explicitDate ?? (!rawDate && (!explicitVoucher || explicitVoucher === context?.voucher) ? context?.date : undefined)
    const voucher = explicitVoucher || (!explicitDate || voucherContext?.header && explicitDate === voucherContext.date ? context?.voucher : undefined)
      || (date ? '@' + (index + 1) : '')
    if (!date || !voucher || (rawDate && !explicitDate)) {
      issue(ledger, 'missing date or voucher')
      previous = voucherContext = undefined
      continue
    }
    const side = sideValue(value('side'))
    const amount = parse('amount')
    const rawDebit = parse('debit'), rawCredit = parse('credit')
    const split = splitMoney(col)
    if (split && !accountSides ? (rawDebit === undefined || rawCredit === undefined)
      : (amount === undefined || (has('side') && !side))) {
      issue(ledger, 'invalid amount')
      previous = undefined
      continue
    }
    const sums = sideAccount ? { debit: sideAccount.debit ? amount! : 0, credit: sideAccount.debit ? 0 : amount! }
      : split ? { debit: rawDebit!, credit: rawCredit! } : signedPosting(has('side') ? side * Math.abs(amount!) : amount!)
    if (sections && voucher === '#0' && opening.get(account)?.cents === sums.debit - sums.credit) continue
    const series = identity?.[1] || value('series') || (voucher === context?.voucher ? context.series : '')
    const balanceCents = balanceValue('balance')
    if (!code && balanceCents !== undefined && lastMovement?.balanceCents === balanceCents
      && lastMovement.account === account && lastMovement.date === date && lastMovement.voucher === voucher
      && lastMovement.series === series && lastMovement.debit === sums.debit && lastMovement.credit === sums.credit
      && /^siirto\s*:?$/i.test(description)) continue
    const vatCents = value('vatCents') ? parse('vatCents') : undefined
    const rate = value('vatRate').trim().replace(/\s*%$/, '')
    const vatRateBp = /^\d{1,2}(?:[,.]\d{1,2})?$/.test(rate) ? cents(rate) : undefined
    if (value('vatCents') && vatCents === undefined) issue(ledger, 'invalid source VAT amount')
    previous = {
      date, voucher, series, account, accountName, ...sums, vatCents, vatRateBp,
      netCents: balanceValue('net'), balanceCents,
      vatCode: value('vatCode') || undefined, description: description || (voucher === voucherContext?.voucher ? voucherContext.description : ''),
      counterparty: value('counterparty'),
      opening: /^(?:tilinavaustosite|tilinavaus|opening)$/.test(norm(series))
        || /^(?:alkusaldot|avaavat saldot)\b/i.test(description || value('counterparty')),
    }
    ledger.rows.push(previous)
    if (accountPair?.[1]) {
      const [, creditAccount, creditName] = accountPair[1]
      previous.debit = amount!
      previous.credit = 0
      ledger.rows.push({ ...previous, account: creditAccount, accountName: creditName || options.accountNames?.[creditAccount] || '',
        debit: 0, credit: amount!, vatCents: undefined })
    }
    lastMovement = previous
    sectionPostings ||= Boolean(section)
    if (voucher !== voucherContext?.voucher || date !== voucherContext?.date || series !== voucherContext?.series) {
      voucherContext = { date, voucher, series, description: '' }
    }
  }
  progress?.('rows', rows.length, rows.length)
  progress?.('checks', 0, 4)
  if (opening.size) ledger.opening = [...opening.values()]
  if (ledger.rows.length) {
    if (separated && !signed) normalizeCredit(ledger)
    if (signedWithoutSide && !separated && balancedSign(ledger, pc)) {
      for (const balance of closing.values()) balance.cents *= -1
    }
  }
  const reconcileSource = !incomplete && !Object.keys(ledger.issues).some(key => /invalid amount|movement without|missing date|missing account/.test(key))
  if (reconcileSource && uncheckedOpening.size) {
    const movements = new Map<string, number>()
    const firstBalance = new Map<string, { cents: number; movement: number }>()
    for (const row of ledger.rows) {
      if (row.opening) continue
      const movement = (movements.get(row.account) ?? 0) + row.debit - row.credit
      movements.set(row.account, movement)
      if (row.balanceCents !== undefined && !firstBalance.has(row.account)) firstBalance.set(row.account, { cents: row.balanceCents, movement })
    }
    for (const [account, candidate] of uncheckedOpening) {
      const expected = closing.get(account)
      if (opening.has(account) || !expected) continue
      const movement = movements.get(account) ?? 0
      const change = expected.cents - candidate.cents
      if (movement !== change && movement !== -change) continue
      const first = firstBalance.get(account)
      const signs = [1, -1].filter(sign => movement === change * sign &&
        (change || !candidate.cents || first && first.cents * sign === candidate.cents * sign + first.movement))
      if (!signs.length || signs.length > 1 && candidate.cents) continue
      const sign = signs[0]
      opening.set(account, { ...candidate, cents: candidate.cents * sign || 0 })
      expected.cents = expected.cents * sign || 0
    }
  }
  if (opening.size && closing.size && ledger.rows.length) creditPositiveClasses(ledger.rows, opening, closing)
  if (opening.size) ledger.opening = [...opening.values()]
  if (closing.size || opening.size && !ledger.rows.length) {
    ledger.balances = [...new Set([...opening.keys(), ...closing.keys()])].map(account => ({
      account, accountName: opening.get(account)?.accountName || closing.get(account)?.accountName || '',
      openingCents: opening.get(account)?.cents, closingCents: closing.get(account)?.cents,
    }))
  }
  if (!ledger.rows.length) {
    if (statement?.rows.length) return { ...ledger, statement, profile: { ...profile, confidence: 0.9 } }
    if (ledger.balances?.length) return ledger
    if (document === 'bank-statement') return nonLedger(ledger, document)
    return { ...ledger, question: { code: 'no-postings', mapping: preview }, issues: { ...ledger.issues, 'no posting rows': 1 } }
  }
  if (statement?.rows.length && excel) ledger.statement = statement
  progress?.('checks', 1, 4)
  if ((sectionPostings || document === 'bank-statement') && new Set(ledger.rows.map(row => row.account)).size === 1) {
    (ledger.notices ??= []).push('selected-accounts')
  }
  if (reconcileSource) {
    let index = 0
    const sums = new Map<string | undefined, { debit: number; credit: number }>()
    for (const printed of printedTotals) {
      for (; index < printed.end; index++) {
        const row = ledger.rows[index]
        for (const account of [row.account, undefined]) {
          const sum = sums.get(account) ?? { debit: 0, credit: 0 }
          sum.debit += row.debit
          sum.credit += row.credit
          sums.set(account, sum)
        }
      }
      const actual = sums.get(printed.account)
      if (actual && (printed.amount !== undefined ? actual.debit - actual.credit !== printed.amount
        : actual.debit !== printed.debit || actual.credit !== printed.credit && -actual.credit !== printed.credit)) {
        (ledger.notices ??= []).push('source-totals-differ')
        break
      }
    }
  }
  progress?.('checks', 2, 4)
  if (closing.size) {
    const balances = new Map([...opening].map(([account, balance]) => [account, balance.cents]))
    for (const row of ledger.rows) {
      if (row.opening && opening.has(row.account)) continue
      balances.set(row.account, (balances.get(row.account) ?? 0) + row.debit - row.credit)
    }
    for (const [account, expected] of closing) {
      if (opening.has(account) && balances.get(account) !== expected.cents) {
        issue(ledger, 'closing balance differs from postings')
        if (reconcileSource && !ledger.notices?.includes('source-totals-differ')) (ledger.notices ??= []).push('source-totals-differ')
      }
    }
  }
  progress?.('checks', 3, 4)
  return ledger
}
