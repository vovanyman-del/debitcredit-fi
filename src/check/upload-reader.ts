import type { Ledger, Period } from './model.ts'
import { progressReporter, yieldToBrowser } from './progress.ts'
import type { ReadProgress } from './progress.ts'
import { readLedger } from './read.ts'
import { buildReports } from './report.ts'
import { dateISO, sourcePeriod } from './model.ts'
import type { ManualMapping } from './table.ts'
import { reviewLedgerActivity } from './upload-checks.ts'
import { reconcileUpload, reviewBalanceSheet, type UploadReview } from './upload-review.ts'
import { compareUploadStatements } from './upload-statements.ts'

type Report = Pick<ReturnType<typeof buildReports>, 'values' | 'questionRows' | 'unbalancedVouchers' | 'summary' | 'balanceDifference'> & {
  rowCount: number; unverifiedLines: ('assets' | 'liabilities' | 'profit')[]; unverifiedStatements: boolean
}
export type UploadBook = Pick<Ledger, 'format' | 'transactions' | 'balances' | 'statement' | 'notices' | 'issues' | 'summary' | 'question'>
  & { period?: Period; report?: Report; review?: UploadReview }
export interface UploadResult { name: string; books: UploadBook[] }

function statementMatches(book: Ledger, period: Period) {
  const isIncome = book.statement?.rows.every(row => row.section === 'income')
  if (book.period) return book.period.to === period.to && (!isIncome || book.period.from === period.from)
  const heading = book.statement?.rows.find(row => row.series?.length)?.series?.[0].period ?? ''
  const range = sourcePeriod(heading)
  if (range && range.from !== range.to) return range.to === period.to && (!isIncome || range.from === period.from)
  const date = dateISO(heading)
  if (date) return !isIncome && date === period.to
  const year = /^(?:kausi_)?(20\d\d)$/.exec(heading)?.[1]
  return Boolean(year && period.to === year + '-12-31' && (!isIncome || period.from === year + '-01-01'))
}

export type UploadRequest = { type: 'load'; files: File[] }
  | { type: 'map'; fileIndex: number; bookIndex: number; mapping: ManualMapping }

export type UploadMessage = { type: 'ready' } | { type: 'error' }
  | { type: 'progress'; index: number; event: ReadProgress }
  | { type: 'result'; uploads: UploadResult[] }

export function createUploadTask(send: (message: UploadMessage) => void, signal?: AbortSignal) {
  let files: File[] = []
  let books: Ledger[][] = []
  const pause = signal && yieldToBrowser(signal)

  return async (request: UploadRequest) => {
    if (request.type === 'load') {
      files = request.files
      books = []
    }
    const active = request.type === 'load' ? files.map((_, index) => index) : [request.fileIndex]
    const publish = (index: number, event: ReadProgress) => send({ type: 'progress', index, event })
    for (const index of active) {
      const read = await readLedger(files[index], {
        mapping: request.type === 'map' ? request.mapping : undefined,
        mainThreadSignal: signal,
        onProgress: event => {
          if (event.phase === 'done') return
          // Source validation occupies the first half of the checks phase.
          publish(index, event.phase === 'checks' ? { ...event, total: event.total * 2 } : event)
        },
      })
      if (request.type === 'load') books[index] = read
      else if (read[request.bookIndex]) books[index][request.bookIndex] = read[request.bookIndex]
    }

    const allBooks = books.flat()
    const statements = books.flatMap((group, index) => group.flatMap(book =>
      book.statement && !book.statement.partial ? [{ book, file: files[index].name }] : []))
    const bankRegisters = books.flatMap((group, index) => group.flatMap(book =>
      book.question?.documentType === 'bank-statement' && book.transactions?.length && !Object.keys(book.issues).some(issue => issue !== 'source is not a posting ledger')
        ? [{ book, file: files[index].name }] : []))
    const oneJournal = allBooks.filter(book => book.rows.length).length === 1
    const uploads: UploadResult[] = []
    for (const [index, group] of books.entries()) {
      const file = files[index].name
      const progress = active.includes(index) ? progressReporter(file, event => publish(index, event)) : undefined
      progress?.('checks', 4, 8, 'file')
      if (pause) await pause()
      const prepared = group.map((book, bookIndex): UploadBook => {
        const { format, transactions, balances, statement, notices, issues, summary, question } = book
        const display = { format, transactions, balances, statement, notices, issues, summary, question }
        if (question?.mapping) return display
        const dates = book.period ? [] : book.rows.map(row => row.date).sort()
        const period = book.period ?? (dates.length ? { from: dates[0], to: dates.at(-1)! } : undefined)
        if (!period || !book.rows.length) {
          const review = statement && reviewBalanceSheet(file, statement.rows)
          return { ...display, period, review }
        }
        const complete = !notices?.length && !Object.keys(issues).length
        const references = oneJournal && complete
          ? statements.filter(item => item.book !== book && statementMatches(item.book, period)) : []
        const anchors = references.flatMap(({ book }) => book.statement!.anchors)
        const built = buildReports(book, period, {
          anchors,
          onSection: progress && (done => progress('checks', 4 * group.length + 4 * bookIndex + done, 8 * group.length, 'file')),
        })
        const { rows, values, questionRows, unbalancedVouchers, summary: reportSummary, balanceDifference } = built
        const { closing, opening, equity, unverifiedLines, unverifiedStatements } = compareUploadStatements(built, period,
          references.map(({ book, file }) => ({ rows: book.statement!.rows, file })))
        const report = { values, questionRows, unbalancedVouchers, summary: reportSummary, balanceDifference,
          rowCount: rows.length, unverifiedLines, unverifiedStatements }
        const review = reconcileUpload(file, built, closing, opening, complete ? equity : undefined)
        if (complete) reviewLedgerActivity(review, file, built, period, format,
          oneJournal && bankRegisters.length === 1 ? bankRegisters[0] : undefined)
        review.checked = [...new Set(review.checked)]
        progress?.('checks', 4 * group.length + 4 * (bookIndex + 1), 8 * group.length, 'file')
        return { ...display, period, report, review }
      })
      progress?.('checks', 8, 8, 'file')
      progress?.('done', 1, 1, 'file')
      uploads.push({ name: file, books: prepared })
    }
    signal?.throwIfAborted()
    send({ type: 'result', uploads })
  }
}
