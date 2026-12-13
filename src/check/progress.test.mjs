import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import { crc32 } from 'node:zlib'
import { journalFile, journalRows } from '../../scripts/check-progress-fixture.mjs'
import { makeFixtures } from '../../scripts/check-reader-fixtures.mjs'
import { readLedger } from './index.ts'
import { progressReporter } from './progress.ts'
import { createUploadTask } from './upload-reader.ts'

const rows = journalRows(160)

async function zip(csv) {
  const name = Buffer.from('ledger_01.01.2024-31.12.2024.csv')
  const body = Buffer.from(await csv.arrayBuffer())
  const header = Buffer.alloc(30), directory = Buffer.alloc(46), end = Buffer.alloc(22)
  header.writeUInt32LE(0x04034b50, 0)
  header.writeUInt16LE(name.length, 26)
  directory.writeUInt32LE(0x02014b50, 0)
  directory.writeUInt32LE(crc32(body), 16)
  directory.writeUInt32LE(body.length, 20)
  directory.writeUInt32LE(body.length, 24)
  directory.writeUInt16LE(name.length, 28)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(1, 8)
  end.writeUInt16LE(1, 10)
  end.writeUInt32LE(directory.length + name.length, 12)
  end.writeUInt32LE(header.length + name.length + body.length, 16)
  return new File([header, name, body, directory, name, end], 'journals.zip')
}

for (const format of ['pdf', 'zip', 'csv', 'json', 'xlsx']) {
  test(`reader publishes progress for ${format} and preserves its results`, async () => {
    const file = format === 'zip' ? await zip(journalFile('csv', rows)) : journalFile(format, rows)
    const events = []
    const books = await readLedger(file, { onProgress: event => events.push(event) })
    assert.deepEqual(books, await readLedger(file))
    assert.equal(books[0].rows.length, rows.length)
    assert.deepEqual(events[0], { file: file.name, phase: 'open', done: 0, total: file.size, unit: 'byte' })
    assert.deepEqual(events.at(-1), { file: file.name, phase: 'done', done: 1, total: 1, unit: 'file' })
    assert.ok(events.every(event => event.file === file.name && event.done >= 0 && event.done <= event.total))
    const rowEvents = events.filter(event => event.phase === 'rows' && event.unit === 'byte')
    assert.ok(rowEvents.some(event => event.done === event.total && event.total > 0))
    if (format === 'pdf') {
      assert.ok(events.some(event => event.phase === 'pages' && event.unit === 'page' && event.done === 0 && event.total === 2))
      assert.ok(events.some(event => event.phase === 'pages' && event.done === 2 && event.total === 2))
    }
    if (format === 'zip') assert.ok(events.some(event => event.phase === 'open' && event.unit === 'file' && event.done === 1))
    assert.ok(events.some(event => event.phase === 'checks'))
  })
}

test('throttling publishes phase boundaries and terminal counts', () => {
  const events = []
  const report = progressReporter('journal.pdf', event => events.push(event))
  for (let count = 0; count <= 1000; count++) report('pages', count, 1000, 'page')
  report('checks', 0, 3, 'file')
  report('done', 1, 1, 'file')
  assert.ok(events.length <= 6)
  assert.deepEqual(events.slice(-3).map(event => [event.phase, event.done]), [['pages', 1000], ['checks', 0], ['done', 1]])
})

test('the upload task retains the batch and applies a manual remap with report progress', async () => {
  const manual = (await makeFixtures()).find(fixture => fixture.manual)
  const messages = []
  const load = createUploadTask(message => messages.push(message))
  await load({ type: 'load', files: [new File([manual.file], manual.name), journalFile('csv', rows)] })
  assert.deepEqual(messages.filter(message => message.event?.phase === 'done').map(message => message.index), [0, 1])
  const [book] = messages.at(-1).uploads[0].books
  const { source, headerRow } = book.question.mapping
  await load({ type: 'map', fileIndex: 0, bookIndex: 0, mapping: { source, headerRow, columns: manual.manual } })
  const [remapped, unchanged] = messages.at(-1).uploads
  assert.equal(unchanged.books[0].report.rowCount, rows.length)
  for (const [line, value] of Object.entries(manual.mappedExpected)) assert.equal(remapped.books[0].report.values[line], value)
})

test('Procountor statement levels are not amounts and both years are retained', async () => {
  for (const [file, line, expected, comparative, periods] of [
    ['tase.csv', 'equity', -552693, 1157228, ['31.12.2025', '31.12.2024']],
    ['tuloslaskelma.csv', 'profit', -1709921, 615000, ['kausi_2025', 'kausi_2024']],
  ]) {
    const [book] = await readLedger(await procountorFile(file))
    const row = book.statement.rows.find(row => row.line === line)
    assert.equal(row.expected, expected)
    assert.equal(row.comparative, comparative)
    assert.deepEqual(row.series, [{ period: periods[0], cents: expected }, { period: periods[1], cents: comparative }])
    assert.ok(book.statement.rows.every(row => row.series.length === 2))
  }
})

async function procountorFile(name) {
  const contents = await readFile(new URL('../../fixtures/check/procountor/loydot/' + name, import.meta.url))
  return new File([contents], name)
}

test('a joint upload reports specific ledger and statement findings with their sources', async () => {
  const files = await Promise.all(['paakirja.csv', 'tase.csv', 'tuloslaskelma.csv'].map(procountorFile))
  const messages = []
  await createUploadTask(message => messages.push(message))({ type: 'load', files })
  const [ledger, balance, income] = messages.at(-1).uploads.map(upload => upload.books[0])
  assert.deepEqual(new Set(ledger.review.checked), new Set(['bank', 'sales', 'purchases', 'payroll', 'closing', 'vat']))
  const findings = ledger.review.findings
  assert.ok(findings.some(finding => finding.kind === 'duplicate' && finding.section === 'purchases' && finding.date === '2025-06-10'))
  assert.ok(findings.some(finding => finding.kind === 'clearing' && finding.amount === -414150))
  assert.ok(findings.some(finding => finding.kind === 'openingMismatch' && finding.reference === 'tase.csv' && finding.expected - finding.actual === 50000))
  assert.ok(findings.every(finding => finding.kind !== 'comparison'))
  assert.deepEqual(balance.review.findings, [{ section: 'closing', kind: 'negativeEquity', file: 'tase.csv', amount: -552693 }])
  assert.deepEqual(income.review.checked, [])
})

test('the main-thread fallback stops sending a result after cancellation', async () => {
  const controller = new AbortController()
  const run = createUploadTask(message => {
    assert.notEqual(message.type, 'result')
    if (message.event?.phase === 'pages') controller.abort()
  }, controller.signal)
  await assert.rejects(run({ type: 'load', files: [journalFile('pdf', rows)] }), { name: 'AbortError' })
})
