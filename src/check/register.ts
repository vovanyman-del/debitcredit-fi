import { nonLedger } from './documents.ts'
import { cents, dateISO, issue, norm } from './model.ts'
import type { Format, Ledger } from './model.ts'

const gross = /^(?:total|gross amount|amount incl\.? vat|yhteensä|brutto|bruttosumma|summa sis\.? alv)(?:\s*\(?(?:€|eur)\)?)?$/i
const dateLabel = /^(?:(?:booking|posting|payment|transaction) date|date|pvm|päivämäärä|kirjauspäivä|maksupäivä|tapahtumapäivä)$/i
const valueDateLabel = /^(?:value date|arvopäivä)$/i
const money = (input = '') => input.trim() ? cents(input.trim().replace(/^(\s*[+-]?)\s*€\s*|\s*€$/g, '$1')) : undefined

function registerDate(input = '', english = false) {
  const date = input.trim().replace(/,?\s+\d{1,2}[:.]\d{2}(?::\d{2})?$/, '')
  const slash = english && /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(date)
  return slash ? dateISO(`${slash[1]}.${slash[2]}.${slash[3]}`) : dateISO(date)
}

export function readBankRegister(rows: string[][], format: Format): Ledger | undefined {
  const [header, ...detail] = rows
  if (header?.map(cell => norm(cell).replace(/[ _-]/g, '').replace(/ä/g, 'a')).join(';')
    !== 'kirjauspaiva;summa;saajamaksaja;viesti;saldo') return
  const ledger: Ledger = { format, rows: [], issues: {}, transactions: [] }
  for (const [booked, amount, counterparty, description, balance] of detail) {
    if (![booked, amount, counterparty, description, balance].some(cell => cell?.trim())) continue
    const date = registerDate(booked)
    const value = money(amount), balanceCents = money(balance)
    if (!date || value === undefined || balanceCents === undefined) { issue(ledger, 'invalid bank transaction'); continue }
    ledger.transactions!.push({ date, cents: value, category: counterparty, description, balanceCents })
  }
  return nonLedger(ledger, 'bank-statement')
}

/** Grouped transaction exports use account-like names for categories and print their subtotals above the detail. */
export function readGroupedRegister(rows: string[][], format: Format): Ledger | undefined {
  const meta = rows.slice(0, 10)
  const title = norm(meta[0]?.[0] ?? '')
  const finnish = title === 'pääkirja'
  if (!finnish && title !== 'general ledger' && title !== 'account ledger' && title !== 'account statement') return
  if (!meta.some(row => /^(?:y-tunnus|business id|company id|registration number|vat id|vat number)$/.test(norm(row[0] ?? '')))) return
  const headerRow = meta.findIndex(row => !row[0]?.trim() && row.slice(1).filter(cell => cell.trim()).length >= 7)
  if (headerRow < 0) return
  const header = rows[headerRow]
  const width = header.findLastIndex(cell => cell.trim()) + 1
  const vatPercent = header.findIndex(cell => /^(?:alv|vat)\s*%$/i.test(cell.trim()))
  const explicitAmount = header.findIndex(cell => gross.test(cell.trim()))
  const namedAccount = meta.some(row => /^(?:account name|tilin nimi)$/.test(norm(row[0] ?? '')) && row[1]?.trim())
  if (!namedAccount && !(explicitAmount >= 0 && /^(?:luokka|category)$/i.test(header[1]?.trim()))) return
  const amount = explicitAmount >= 0 ? explicitAmount : vatPercent === 7 || vatPercent === 8 ? vatPercent + 4
    : width === 9 || width === 11 ? 8 : -1
  if (amount < 0 || !header[amount]?.trim()) return
  const date = header.findIndex((cell, index) => index >= 2 && dateLabel.test(cell.trim()))
  const valueDate = header.findIndex((cell, index) => index >= 2 && valueDateLabel.test(cell.trim()))
  const description = header.findIndex(cell => /^(?:description|selite|kuvaus)$/i.test(cell.trim()))
  const ledger: Ledger = { format, rows: [], issues: {}, transactions: [], profile: { confidence: 0.9 } }
  let category = ''
  for (const row of rows.slice(headerRow + 1)) {
    if (row[0]?.trim() && row.slice(1).every(cell => !cell.trim())) { category = ''; continue }
    if (row[1]?.trim() && !row[2]?.trim()) {
      category = money(row[amount]) === undefined ? '' : row[1].trim()
      continue
    }
    if (!category || !row[2]?.trim() || row[0]?.trim() || row[1]?.trim()) continue
    const booked = registerDate(row[date >= 0 ? date : valueDate >= 0 ? valueDate : 2], !finnish)
    const value = money(row[amount])
    if (!booked || value === undefined) { issue(ledger, 'invalid register transaction'); continue }
    ledger.transactions!.push({ date: booked, category, cents: value, description: row[description]?.trim() || undefined })
  }
  if (ledger.transactions!.length || ledger.issues['invalid register transaction']) return nonLedger(ledger, 'transaction-register')
}
