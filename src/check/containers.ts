import { cents, dateISO, issue, signedPosting } from './model.ts'
import type { Ledger } from './model.ts'
import type { Table } from './table.ts'
import { headerColumns, postingHeader } from './table.ts'
import { readStatementTable } from './statement.ts'

function adjacentTables(rows: string[][], width: number) {
  const occupied = new Set<number>()
  for (const row of rows) for (const [index, cell] of row.entries()) if (cell.trim()) occupied.add(index)
  const regions: string[][][] = []
  for (let start = 0; start < width; start++) {
    if (!occupied.has(start)) continue
    let end = start + 1
    while (occupied.has(end)) end++
    regions.push(rows.map(row => row.slice(start, end)).filter(row => row.some(Boolean)))
    start = end
  }
  const journals = regions.filter(region => region.some(row => {
    const header = headerColumns(row)
    return postingHeader(header) && header.date !== undefined && header.account !== undefined
  }))
  const recognized = regions.filter(region => journals.includes(region) || readStatementTable(region).rows.some(row => row.line))
  return journals.length && recognized.length > 1 ? recognized : [rows]
}

export async function spreadsheet(bytes: Uint8Array | string, format: 'html' | 'xlsx' | 'xls' | 'ods'): Promise<(Table | undefined)[]> {
  const xlsx = await import('xlsx')
  const book = xlsx.read(bytes, { type: typeof bytes === 'string' ? 'string' : 'array', cellDates: true, dense: true, raw: format === 'html' })
  return book.SheetNames.flatMap(name => {
    const sheet = book.Sheets[name]
    if (!sheet['!ref']) return [{ format, rows: [], excelDates: true }]
    const range = xlsx.utils.decode_range(sheet['!ref'])
    if (sheet['!data']) {
      // Some used ranges include formatting down to Excel's last row. Bound the rectangular
      // conversion by populated cells so trailing empty formatting does not hide a journal.
      let lastRow = -1, lastColumn = -1
      sheet['!data'].forEach((row, r) => row?.forEach((cell, c) => {
        if (!cell || cell.v === undefined || cell.v === '') return
        lastRow = r
        lastColumn = Math.max(lastColumn, c)
      }))
      if (lastRow < 0) return [{ format, rows: [], excelDates: true }]
      range.e.r = Math.min(range.e.r, lastRow)
      range.e.c = Math.min(range.e.c, lastColumn)
    }
    const height = range.e.r - range.s.r + 1, width = range.e.c - range.s.c + 1
    if (height > 500_000 || width > 1024 || height * width > 5_000_000) return [undefined]
    const rows = xlsx.utils.sheet_to_json<unknown[]>(sheet, { header: 1, raw: true, defval: '', blankrows: true, range })
      .map(row => row.map(cell => cell instanceof Date ? cell.toISOString().slice(0, 10) : String(cell ?? '')))
    for (const { s, e } of sheet['!merges'] ?? []) {
      const column = s.c - range.s.c, top = s.r - range.s.r
      const value = rows[top]?.[column]
      if (!value || !Object.keys(headerColumns([value])).length || e.r - s.r > 4) continue
      // Carry only named headings down through the merged band. Horizontal groups such
      // as "Tosite" must not overwrite subheadings or create identical role columns.
      for (let r = top + 1; r <= Math.min(e.r - range.s.r, rows.length - 1); r++) rows[r][column] ||= value
    }
    return adjacentTables(rows.filter(row => row.some(Boolean)), width).map(rows => ({ format, rows, excelDates: true }))
  })
}

type SqlValue = string | number | Uint8Array | null
export type SqlDatabase = {
  exec(sql: string): { values: SqlValue[][] }[]
  run(sql: string, values?: (string | number)[]): void
  close(): void
  export(): Uint8Array<ArrayBuffer>
}

let engine: Promise<{ Database: new (bytes?: Uint8Array) => SqlDatabase }> | undefined

export function sqliteEngine() {
  engine ??= (async () => {
    const init = (await import('sql.js')).default
    if (typeof location === 'undefined') return init()
    const { default: asset } = await import('sql.js/dist/sql-wasm.wasm?url&inline')
    const inline = Uint8Array.from(atob(asset.slice(asset.indexOf(',') + 1)), char => char.charCodeAt(0))
    return init({ wasmBinary: inline })
  })().catch(error => { engine = undefined; throw error })
  return engine
}

export async function tilitin(bytes: Uint8Array): Promise<Ledger> {
  const { Database } = await sqliteEngine()
  const db = new Database(bytes)
  const ledger: Ledger = { format: 'tilitin-sqlite', rows: [], issues: {}, profile: { confidence: 1, sign: 'flag' } }
  try {
    const names = db.exec("SELECT name FROM sqlite_master WHERE type = 'table'")[0]?.values.flat()
    if (!['document', 'account', 'entry'].every(name => names?.includes(name))) throw new Error('SQLite needs the Tilitin schema')
    const result = db.exec(`
      SELECT d.date, d.number, d.period_id, a.number, a.name, e.debit, e.amount, e.description
      FROM entry e JOIN document d ON d.id = e.document_id JOIN account a ON a.id = e.account_id
      ORDER BY d.date, d.number, e.row_number
    `)
    for (const [rawDate, voucher, series, account, name, debit, amount, description] of result[0]?.values ?? []) {
      const date = dateISO(String(rawDate)), value = cents(typeof amount === 'number' || typeof amount === 'string' ? amount : undefined)
      if (!date || voucher === null || !/^\d{3,8}$/.test(String(account)) || value === undefined || amount === null || !/^[01]$/.test(String(debit))) {
        issue(ledger, 'unreadable posting')
        continue
      }
      ledger.rows.push({
        date, voucher: String(voucher), series: String(series ?? ''), account: String(account), accountName: String(name ?? ''),
        ...signedPosting(debit === 1 || debit === '1' ? value : -value), description: String(description ?? ''),
      })
    }
    return ledger
  } finally { db.close() }
}

const tokenize = (line: string) => [...line.matchAll(/"((?:[^"\\]|\\.)*)"|\{[^}]*\}|([^\s]+)/g)]
  .map(match => match[1]?.replace(/\\(["\\])/g, '$1') ?? match[2] ?? '{}')
const sieDate = (input = '') => dateISO(input.replace(/^(\d{4})(\d{2})(\d{2})$/, '$1-$2-$3'))

export function sie4(text: string): Ledger {
  const ledger: Ledger = { format: 'sie4', rows: [], issues: {}, profile: { confidence: 1, sign: 'debit-positive' }, opening: [] }
  const names = new Map<string, string>()
  const balances: { account: string; cents: number; closing: boolean }[] = []
  let voucher = '', series = '', date: string | undefined
  for (const line of text.split(/\r\n|\n|\r/)) {
    const [tag, ...fields] = tokenize(line)
    if (tag === '#KONTO') names.set(fields[0], fields[1] ?? '')
    if (tag === '#RAR' && fields[0] === '0') {
      const from = sieDate(fields[1]), to = sieDate(fields[2])
      if (from && to && from < to) ledger.period = { from, to }
    }
    if (tag === '#VER') {
      ;[series = '', voucher = ''] = fields
      date = sieDate(fields[2])
    }
    if (['#IB', '#UB', '#RES'].includes(tag) && fields[0] === '0') {
      const value = cents(fields[2])
      if (value !== undefined && fields[2] && /^\d{3,8}$/.test(fields[1])) {
        if (tag === '#IB') ledger.opening!.push({ account: fields[1], accountName: '', cents: value })
        else balances.push({ account: fields[1], cents: value, closing: tag === '#UB' })
      }
    }
    if (tag !== '#TRANS') continue
    const [account, , raw, transactionDate, description] = fields
    const value = cents(raw)
    const postingDate = sieDate(transactionDate) ?? date
    if (!postingDate || !voucher || !/^\d{3,8}$/.test(account) || !raw || value === undefined) { issue(ledger, 'unreadable posting'); continue }
    ledger.rows.push({ date: postingDate, series, voucher, account, accountName: '', ...signedPosting(value), description })
  }
  if (balances.length && ledger.rows.length) {
    const current = new Map<string, number>()
    for (const row of ledger.rows) {
      if (ledger.period && (row.date < ledger.period.from || row.date > ledger.period.to)) continue
      current.set(row.account, (current.get(row.account) ?? 0) + row.debit - row.credit)
    }
    const opening = new Map(ledger.opening!.map(row => [row.account, row.cents]))
    for (const balance of balances) {
      const actual = (current.get(balance.account) ?? 0) + (balance.closing ? opening.get(balance.account) ?? 0 : 0)
      if (actual !== balance.cents) issue(ledger, 'SIE balance differs from postings')
    }
  }
  for (const row of [...ledger.rows, ...ledger.opening!]) row.accountName = names.get(row.account) ?? ''
  return ledger
}
