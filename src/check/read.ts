import { cents, dateISO, issue, summarizeLedger } from './model.ts'
import type { Format, Ledger, ReaderQuestion } from './model.ts'
import { missingProcountorVat, readProcountorText } from './procountor.ts'
import { zipLedgers } from './zip.ts'
import { decodeText, records } from './text.ts'
import { delimitedTable, readTable, splitAccount } from './table.ts'
import type { ManualMapping } from './table.ts'
import { fixedWidthTable } from './positioned.ts'
import type { XbrlTaxonomy } from './xbrl.ts'
import { jsonDocument, nonLedger, object, readJsonStatement, readSnapshot } from './documents.ts'
import { progressReporter, yieldToBrowser } from './progress.ts'
import type { ProgressReporter, ReadProgress, RowProgress } from './progress.ts'

export interface ReadOptions {
  accountNames?: Readonly<Record<string, string>>
  extractPdfText?: (source: Blob) => Promise<string>
  mapping?: ManualMapping
  taxonomy?: XbrlTaxonomy
  onProgress?: (event: ReadProgress) => void
  /** Cooperatively yield when called from the browser without a Worker. */
  mainThreadSignal?: AbortSignal
}

const failure = (format: Format, code: ReaderQuestion, action: string): Ledger =>
  ({ format, rows: [], issues: { [action]: 1 }, profile: { confidence: 0 }, question: { code } })

function readJson(text: string, options: ReadOptions, progress?: RowProgress): Ledger {
  let parsed: unknown
  try { parsed = JSON.parse(text) }
  catch { return failure('unknown', 'unreadable', 'invalid JSON') }
  const snapshot = readSnapshot(parsed, options.accountNames)
  if (snapshot) return snapshot
  const statement = readJsonStatement(parsed)
  if (statement) return statement
  const document = jsonDocument(parsed)
  if (document) return nonLedger({ format: 'json', rows: [], issues: {} }, document)
  const nested = object(parsed)?.tositteet
  const vouchers = Array.isArray(parsed) ? parsed : Array.isArray(nested) ? nested : [parsed]
  if (!vouchers.some(voucher => Array.isArray(object(voucher)?.viennit))) {
    return failure('unknown', 'unreadable', 'unrecognized JSON layout. Export a journal as CSV or Excel')
  }
  const ledger: Ledger = { format: 'kitsas-json', rows: [], issues: {} }
  const string = (value: unknown) => typeof value === 'string' || typeof value === 'number' ? String(value) : ''
  let processed = 0
  for (const input of vouchers) {
    if (progress && (processed++ & 511) === 0) progress('rows', processed - 1, vouchers.length)
    const header = object(input)
    if (!header || !Array.isArray(header.viennit)) { issue(ledger, 'document has no posting array'); continue }
    const series = string(header.tyyppi)
    const voucher = string(header.tunniste) || string(header.id)
    for (const raw of header.viennit) {
      const row = object(raw)
      const date = dateISO(string(row?.pvm ?? header.pvm))
      const account = string(row?.tili)
      const debit = cents(string(row?.debet)), credit = cents(string(row?.kredit))
      if (!row || !date || !voucher || !/^\d{3,8}$/.test(account) || debit === undefined || credit === undefined || (row.debet == null && row.kredit == null)) {
        issue(ledger, 'unreadable posting')
        continue
      }
      const description = string(row.selite ?? header.selite)
      ledger.rows.push({
        date, voucher, series, account, debit, credit, accountName: string(row.tilinimi ?? row.tilinNimi) || options.accountNames?.[account] || '',
        vatCode: string(row.alvkoodi) || undefined, description, counterparty: string(object(row.kumppani ?? header.kumppani)?.nimi),
        opening: /^tilinavaus|^avaavat saldot|^alkusaldot/i.test(description),
      })
    }
  }
  progress?.('rows', vouchers.length, vouchers.length)
  return ledger
}

function ledgerPeriod(name: string) {
  const range = /(\d{1,2}\.\d{1,2}\.\d{4})\s*[-–]\s*(\d{1,2}\.\d{1,2}\.\d{4})/.exec(name)
  const from = range && dateISO(range[1]), to = range && dateISO(range[2])
  return from && to && from <= to ? { from, to } : undefined
}

function legacyAccountTable(text: string, encoding?: string): ReturnType<typeof delimitedTable> | undefined {
  const first = text.trimStart().split(/\r?\n/, 1)[0].split('\t')
  if (!text.includes('\t') || !splitAccount(first[0])?.[2] || first.slice(1).some(cell => cell.trim())) return
  const rows = records(text, '\t')
  const sample: string[][] = []
  for (let i = 0; i < 150; i++) {
    const row = rows.next()
    if (row.done) break
    sample.push(row.value)
  }
  if (!sample.some(row => /^loppusaldo$/i.test(row[1]?.trim())) || sample.filter(row =>
    /^\d+$/.test(row[0]) && dateISO(row[1] ?? '') && row[2]?.trim() && row[3]?.trim() && cents(row[3]) !== undefined).length < 2) return
  return { format: 'csv', separator: '\t', encoding, rows: [['Pääkirja'], ['Tosite', 'Pvm', 'Selite', 'Summa'], ...sample, ...rows] }
}

export function readLedgerText(text: string, options: ReadOptions = {}, encoding?: string, progress?: RowProgress): Ledger {
  const clean = text.replace(/^\uFEFF/, '')
  try {
    if (/^\s*(?:\[|\{)/.test(clean)) return finish(readJson(clean, options, progress), progress)
    if (/^level\tpage_num\t/.test(clean)) return finish(readProcountorText(clean))
    if (!/^[^\n]*[;\t]/.test(clean) && / {2,}/.test(clean)) {
      const fixed = fixedWidthTable(clean)
      if (fixed) {
        const book = finish(readTable({ ...fixed, encoding }, options, 0, progress), progress)
        if (book.rows.length || book.statement?.rows.length || book.balances?.length || book.question?.code === 'not-ledger' || options.mapping) return book
      }
      if (/^[^\n;]*Tositenro[^\n;]*Tositepvm[^\n;]*Kp-arvo/m.test(clean)) {
        try { return finish(readProcountorText(clean)) } catch { /* Continue with delimited text. */ }
      }
    }
    const first = clean.split(/\r?\n/, 1)[0].split('\t')
    if (first.length === 10 && /^\d+$/.test(first[0]) && /^\d+$/.test(first[1]) && dateISO(first[2]) && cents(first[5]) !== undefined) {
      return failure('kitsas-tsv', 'no-postings', 'voucher index has no accounts or debit/credit')
    }
    return finish(readTable(legacyAccountTable(clean, encoding) ?? delimitedTable(clean, encoding), options, 0, progress), progress)
  } catch {
    return failure('unknown', 'unreadable', 'export a journal as CSV or Excel and try again')
  }
}

function finish(book: Ledger, progress?: RowProgress): Ledger {
  progress?.('checks', 3, 4)
  if (!book.profile) book.profile = { confidence: book.rows.length || book.balances?.length ? 0.99 : 0 }
  if (book.rows.length && book.question?.code !== 'not-ledger') {
    const added = book.format.startsWith('procountor') ? missingProcountorVat(book.rows, book.opening) : []
    book.summary = summarizeLedger([...book.rows, ...added], book.opening)
    if (added.length) {
      const { debit, credit, difference } = summarizeLedger(book.rows, book.opening)
      book.summary.source = { debit, credit, difference }
    }
  }
  if (!book.rows.length && !book.statement?.rows.length && !book.balances?.length && !book.question) {
    book.question = { code: 'no-postings' }
    issue(book, 'export a journal with posting rows')
  }
  progress?.('checks', 4, 4)
  return book
}

/** Read all visitor data from a local Blob. Dependencies are static application assets. */
export async function readLedger(source: Blob, options: ReadOptions = {}): Promise<Ledger[]> {
  const progress = progressReporter('name' in source && typeof source.name === 'string' ? source.name : '', options.onProgress)
  const pause = options.mainThreadSignal && yieldToBrowser(options.mainThreadSignal)
  options.mainThreadSignal?.throwIfAborted()
  progress?.('open', 0, source.size, 'byte')
  const books = await readSource(source, options, progress, pause)
  options.mainThreadSignal?.throwIfAborted()
  progress?.('done', 1, 1, 'file')
  return books
}

// For tables, map completed rows onto the byte budget of their source or worksheet.
function rowProgress(progress: ProgressReporter | undefined, bytes: number, start = 0, amount = bytes, grouped = false): RowProgress | undefined {
  if (!progress) return
  return (phase, done, total) => {
    if (phase === 'checks' && !grouped) progress(phase, done, total, 'file')
    else {
      const ratio = total ? done / total : 0
      const fraction = grouped ? phase === 'rows' ? 0.9 * ratio : 0.9 + 0.1 * ratio : ratio
      progress('rows', Math.round(start + amount * fraction), bytes, 'byte')
    }
  }
}

async function readSource(source: Blob, options: ReadOptions, progress?: ProgressReporter, pause?: () => Promise<void>): Promise<Ledger[]> {
  let format: Format = 'unknown'
  const tableProgress = rowProgress(progress, source.size)
  async function bytes() {
    const data = new Uint8Array(await source.arrayBuffer())
    progress?.('open', data.length, data.length, 'byte')
    if (pause) await pause()
    return data
  }
  async function tablesToBooks(tables: (ReturnType<typeof delimitedTable> | undefined)[], encoding?: string) {
    const books: Ledger[] = []
    const sheetBudget = source.size / tables.length
    for (const [index, table] of tables.entries()) {
      const report = rowProgress(progress, source.size, index * sheetBudget, sheetBudget, true)
      const book = table && readTable(encoding ? { ...table, encoding } : table, options, index, report)
      progress?.('rows', Math.round((index + 1) * sheetBudget), source.size, 'byte')
      books.push(book ? finish(book, index === tables.length - 1 ? tableProgress : undefined)
        : failure(format, 'unreadable', encoding ? 'export the oversized table separately' : 'export the oversized worksheet separately'))
      if (pause) await pause()
    }
    return books
  }
  try {
    const signature = new Uint8Array(await source.slice(0, 1024).arrayBuffer())
    const magic = new TextDecoder().decode(signature)
    const zipped = signature[0] === 0x50 && signature[1] === 0x4b
    let workbook: 'xls' | 'ods' | 'xlsx' | undefined =
      signature[0] === 0xd0 && signature[1] === 0xcf && signature[2] === 0x11 && signature[3] === 0xe0 ? 'xls' : undefined
    if (zipped) {
      const zip = await zipLedgers(source, progress, pause)
      workbook = zip.workbook
      if (!workbook) {
        format = 'fennoa-zip'
        if (!zip.members.length) return [failure(format, 'unreadable', 'extract the journal CSV or Excel file from the archive')]
        const members = zip.members.map(member => ({ ...member, period: ledgerPeriod(member.name) }))
          .sort((a, b) => (a.period?.from ?? '').localeCompare(b.period?.from ?? ''))
        const totalBytes = progress ? members.reduce((sum, member) => sum + member.data.length, 0) : 0
        progress?.('rows', 0, totalBytes, 'byte')
        let parsedBytes = 0
        const books: Ledger[] = []
        for (const [index, member] of members.entries()) {
          try {
            const decoded = decodeText(member.data)
            const table = { ...delimitedTable(decoded.text, decoded.encoding), period: member.period }
            const report = rowProgress(progress, totalBytes, parsedBytes, member.data.length, true)
            const book = readTable(table, options, index, report)
            progress?.('rows', parsedBytes + member.data.length, totalBytes, 'byte')
            books.push(finish({ ...book, format: 'fennoa-zip' }, index === members.length - 1 ? tableProgress : undefined))
          } catch {
            progress?.('rows', parsedBytes + member.data.length, totalBytes, 'byte')
            books.push(failure(format, 'unreadable', 're-export the unreadable journal from the archive'))
          }
          parsedBytes += member.data.length
          if (pause) await pause()
        }
        return books
      }
    }
    if (source.size > 64 * 1024 * 1024) return [failure(format, 'unreadable', 'export the journal in smaller periods')]
    if (workbook) {
      format = workbook
      const { spreadsheet } = await import('./containers.ts')
      const data = await bytes()
      progress?.('rows', 0, source.size, 'byte')
      const tables = await spreadsheet(data, workbook)
      const books = await tablesToBooks(tables)
      if (!books.length) return [failure(format, 'no-postings', 'export a workbook with posting rows')]
      if (books.some(book => book.rows.length)) {
        for (const book of books) if (!book.question && !book.rows.length && book.balances?.length === 1) {
          book.question = { code: 'no-postings' }
        }
      }
      return books
    }
    if (magic.includes('%PDF-')) {
      format = 'pdf'
      if (options.extractPdfText) {
        const text = await options.extractPdfText(source)
        if (!text.trim()) return [failure(format, 'pdf-text-missing', 'export a text PDF, CSV or Excel journal')]
        const table = fixedWidthTable(text)
        if (table) {
          const book = finish(readTable(table, options, 0, tableProgress), tableProgress)
          if (book.rows.length || book.statement?.rows.length || book.balances?.length || book.question?.code === 'not-ledger' || options.mapping) return [book]
          const legacy = readLedgerText(text, options, undefined, tableProgress)
          return legacy.rows.length || legacy.statement?.rows.length || legacy.balances?.length || legacy.question?.code === 'not-ledger' ? [legacy] : [book]
        }
        return [finish(readLedgerText(text, options, undefined, tableProgress))]
      }
      const { pdfText } = await import('./pdf.ts')
      const { table, positional } = await pdfText(await bytes(), progress, pause)
      if (!table.rows.some(row => row.some(Boolean))) return [failure(format, 'pdf-text-missing', 'export a text PDF, CSV or Excel journal')]
      const book = finish(readTable(table, options, 0, tableProgress), tableProgress)
      if (positional && !options.mapping && !book.balances?.length && !book.statement?.rows.length && book.question?.code !== 'not-ledger') {
        try {
          const legacy = finish(readProcountorText(positional))
          if (legacy.rows.length > book.rows.length) return [{ ...legacy, period: book.period, notices: book.notices }]
        } catch { /* Continue with the generic table. */ }
      }
      return [book]
    }
    const data = await bytes()
    if (magic.startsWith('SQLite format 3\0')) {
      format = 'tilitin-sqlite'
      const { tilitin } = await import('./containers.ts')
      return [finish(await tilitin(data), tableProgress)]
    }
    progress?.('rows', 0, source.size, 'byte')
    const { text, encoding } = decodeText(data)
    if (/<(?:[\w-]+:)?xbrl[\s>]|xmlns(?::[\w-]+)?=["'][^"']*inlineXBRL/i.test(text)) {
      format = 'xbrl'
      const { parseXbrl } = await import('./xbrl.ts')
      return [parseXbrl(text, options.taxonomy)]
    }
    if (/^\s*</.test(text) && /<table[\s>]|urn:schemas-microsoft-com:office:spreadsheet/i.test(text)) {
      format = 'html'
      const { spreadsheet } = await import('./containers.ts')
      const tables = await spreadsheet(text, 'html')
      return tables.length ? await tablesToBooks(tables, encoding)
        : [failure(format, 'no-postings', 'export a table with posting rows')]
    }
    if (/^#(?:VER|SIETYP|KONTO)\s/m.test(text)) {
      format = 'sie4'
      const { sie4 } = await import('./containers.ts')
      const parsed = sie4(text)
      parsed.profile!.encoding = encoding
      return [finish(parsed, tableProgress)]
    }
    return [finish(readLedgerText(text, options, encoding, tableProgress))]
  } catch {
    return [failure(format, 'unreadable', 're-export the journal as CSV or Excel and try again')]
  }
}
