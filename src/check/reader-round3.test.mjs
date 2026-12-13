import assert from 'node:assert/strict'
import { test } from 'node:test'
import { utils, write } from 'xlsx'
import { buildReports, readLedger, readLedgerText } from './index.ts'

const period = { from: '2024-01-01', to: '2024-12-31' }
const date = '2024-04-15'
const later = '2024-05-04'
const amount = 24567
const csv = rows => rows.map(row => row.join(';')).join('\n')
const fixed = rows => rows.map(row => {
  let line = ''
  for (const [x, value] of row) line += ' '.repeat(Math.max(0, x - line.length)) + value
  return line
}).join('\n')
const pdf = async input => (await readLedger(new Blob(['%PDF-1.4']), {
  extractPdfText: async () => typeof input === 'string' ? input : fixed(input),
}))[0]
const xlsx = async (rows, bookType = 'xlsx') => {
  const workbook = utils.book_new()
  utils.book_append_sheet(workbook, utils.aoa_to_sheet(rows), 'Kirjanpito')
  return (await readLedger(new Blob([write(workbook, { type: 'array', bookType })])))[0]
}
const entries = book => book.rows.map(({ voucher, account, debit, credit }) => [voucher, account, debit, credit])
const expected = [['41', '1910', amount, 0], ['41', '3000', 0, amount]]

function assertBook(book, postings = expected) {
  assert.equal(book.question, undefined)
  assert.deepEqual(entries(book), postings)
  assert.equal(book.summary.difference, 0)
  assert.equal(book.summary.unbalancedVouchers, 0)
  const report = buildReports(book, period)
  assert.equal(report.rawDebitCredit, 0)
  assert.equal(report.balanceDifference, 0)
  assert.equal(report.values.profit, amount)
}

test('account ledger without voucher numbers reconciles across dates and includes openings', async () => {
  const book = await pdf([
    [[0, 'Pääkirja']],
    [[0, 'Pvm'], [20, 'Selite'], [54, 'Debet'], [72, 'Kredit'], [90, 'Saldo']],
    [[0, 'TILI 1910'], [20, 'Pankkitili'], [84, 'Alkusaldo: 62,10']],
    [[0, date], [20, 'Suoritus'], [54, '245,67'], [90, '307,77']],
    [[0, 'TILI 2251'], [20, 'Edellisten tilikausien voitto'], [84, 'Alkusaldo: -62,10']],
    [[0, 'TILI 3000'], [20, 'Myynti']],
    [[0, later], [20, 'Suoritus'], [72, '245,67'], [90, '-245,67']],
  ])
  assert.deepEqual(book.rows.map(({ account, debit, credit }) => [account, debit, credit]), [['1910', amount, 0], ['3000', 0, amount]])
  assert.deepEqual(book.opening.map(({ account, cents }) => [account, cents]), [['1910', 6210], ['2251', -6210]])
  assert.deepEqual(book.summary, {
    debit: 30777, credit: 30777, difference: 0, balanced: true, vouchersWithoutNumbers: true, unbalancedVouchers: 0,
  })
  const report = buildReports(book, period)
  assert.deepEqual(report.summary, book.summary)
  assert.equal(report.values.assets, 30777)
})

test('numbered discrepancies remain visible alongside a blank voucher on the same day', () => {
  const book = readLedgerText(csv([
    ['Pvm', 'Tosite', 'Tositelaji', 'Tili', 'Debet', 'Kredit'],
    [date, '41', 'Myynti', '1910 Pankkitili', '245,67', ''],
    [date, '', '', '3000 Myynti', '', '245,67'],
  ]))
  assert.deepEqual(book.rows.map(row => row.voucher.startsWith('@') ? null : row.voucher), ['41', null])
  assert.equal(book.summary.balanced, true)
  assert.equal(book.summary.vouchersWithoutNumbers, true)
  assert.equal(book.summary.unbalancedVouchers, 1)
  assert.equal(buildReports(book, period).unbalancedVouchers, 1)
})

test('opening balances reconcile once when also present as an opening voucher', () => {
  const book = readLedgerText(csv([
    ['Pvm', 'Tosite', 'Tositelaji', 'Tili', 'Debet', 'Kredit', 'Alkusaldo'],
    [period.from, '1', 'Tilinavaus', '1910 Pankkitili', '62,10', '', '62,10'],
    [period.from, '1', 'Tilinavaus', '2251 Edellisten tilikausien voitto', '', '62,10', '-62,10'],
    [date, '41', 'Myynti', '1910 Pankkitili', '245,67', '', ''],
    [date, '41', 'Myynti', '3000 Myynti', '', '245,67', ''],
  ]))
  assert.equal(book.summary.debit, 30777)
  assert.equal(book.summary.credit, 30777)
  assert.deepEqual(buildReports(book, period).summary, book.summary)
  const offByOne = readLedgerText(csv([
    ['Pvm', 'Tili', 'Debet', 'Kredit', 'Alkusaldo'],
    [date, '1910 Pankkitili', '245,67', '', '62,10'],
    [date, '3000 Myynti', '', '245,67', '-62,09'],
  ]))
  assert.equal(offByOne.summary.difference, 1)
  assert.equal(offByOne.summary.balanced, false)
})

test('credit-positive account sections normalize printed closing balances with the postings', () => {
  const book = readLedgerText(csv([
    ['Pääkirja'], ['Tosite', 'Pvm', 'Selite', 'Summa', 'Saldo'],
    ['1910 Pankkitili'], ['', '', 'Alkusaldo', '', '-62,10'],
    ['41', date, 'Lasku', '-245,67', '-307,77'], ['42', later, 'Maksu', '62,10', '-245,67'],
    ['', '', 'Loppusaldo', '', '-245,67'],
    ['2251 Edellisten tilikausien voitto'], ['', '', 'Alkusaldo', '', '62,10'],
    ['', '', 'Loppusaldo', '', '62,10'],
    ['3000 Myynti'], ['41', date, 'Lasku', '245,67', '245,67'],
    ['4000 Ostot'], ['42', later, 'Maksu', '-62,10', '-62,10'],
  ]))
  assert.equal(book.profile.sign, 'credit-positive')
  assert.equal(book.summary.difference, 0)
  assert.equal(book.summary.unbalancedVouchers, 0)
  assert.equal(book.issues['closing balance differs from postings'], undefined)
  assert.deepEqual(book.balances.map(row => [row.account, row.openingCents, row.closingCents]), [
    ['1910', 6210, 24567], ['2251', -6210, -6210],
  ])
})

test('snapshot preserves account balances in integer cents by fiscal year', async () => {
  const snapshot = { snapshot: { documents: 34, annual_accounts: [
    { tili: 1910, tilinimi: 'Pankkitili', fiscal_year: 2023, opening_cents: 0, cents: 6210 },
    { tili: 2251, fiscal_year: 2023, opening_cents: 0, cents: -6210 },
    { tili: 1910, fiscal_year: 2024, opening_cents: 6210, cents: 30777 },
    { tili: 3000, fiscal_year: 2024, opening_cents: -6210, cents: -30777 },
  ] } }
  const [book] = await readLedger(new Blob([JSON.stringify([snapshot])]), { accountNames: { 3000: 'Myynti' } })
  assert.equal(book.format, 'vaavo-snapshot')
  assert.equal(book.question, undefined)
  assert.deepEqual(book.rows, [])
  assert.equal(book.summary, undefined)
  assert.deepEqual(book.balances.map(row => [row.account, row.fiscalYear, row.openingCents, row.closingCents]), [
    ['1910', 2023, 0, 6210], ['2251', 2023, 0, -6210], ['1910', 2024, 6210, 30777], ['3000', 2024, -6210, -30777],
  ])
  assert.equal(book.balances[3].accountName, 'Myynti')
  const removed = readLedgerText(JSON.stringify({ snapshot: { annual_accounts: [{ tili: 1910, cents: 12.34 }] } }))
  assert.deepEqual(removed.balances, [])
  assert.equal(removed.issues['invalid annual account balance'], 1)
})

test('JSON receipts reconciliation and export metadata expose their document types', () => {
  const reconciliation = readLedgerText(JSON.stringify({ journal_rows: 12, receipt_register_rows: 13, missing_in_journal: ['14'] }))
  assert.deepEqual(reconciliation.question, { code: 'not-ledger', documentType: 'reconciliation' })
  const reportMetadata = readLedgerText(JSON.stringify({ type: 'Tase', path: 'report.xlsx', metadata: { Raportti: 'Tase' }, report_rows: 42 }))
  assert.deepEqual(reportMetadata.question, { code: 'not-ledger', documentType: 'export-metadata' })
})

for (const type of ['xlsx', 'biff8']) {
  test(`${type} account worksheet reads opening and closing totals`, async () => {
    const book = await xlsx([
      ['Tilien saldot'],
      ['Tili', 'Tilin nimi', 'Alkusaldo', 'Debet', 'Kredit', 'Saldo', 'Loppusaldo'],
      ['1910', 'Pankkitili', 62.10, 245.67, '', 245.67, 307.77],
      ['2251', 'Edellisten tilikausien voitto', -62.10, '', '', 0, -62.10],
      ['3000', 'Myynti', 0, '', 245.67, -245.67, -245.67],
      ['Yhteensä', '', 0, 245.67, 245.67, 0, 0],
    ], type)
    assert.equal(book.question, undefined)
    assert.deepEqual(book.rows, [])
    assert.deepEqual(book.balances.map(row => [row.account, row.openingCents, row.closingCents]), [
      ['1910', 6210, 30777], ['2251', -6210, -6210], ['3000', 0, -24567],
    ])
    assert.equal(book.balances.reduce((sum, row) => sum + row.closingCents, 0), 0)
  })
}

test('printed account summaries read by section and fiscal year', async () => {
  const header = [[4, 'Tilikausi'], [24, 'Alkusaldo'], [42, 'Tilikauden debet'], [63, 'Tilikauden kredit'], [89, 'Saldo'], [105, 'Loppusaldo']]
  const book = await pdf([
    [[0, 'Pääkirja tilikausittain']], [[4, '1910 Pankkitili']], header,
    [[4, 'Tilikausi 2023'], [24, '0,00'], [42, '62,10'], [89, '62,10'], [105, '62,10']],
    header, [[4, 'Tilikausi 2024'], [24, '62,10'], [42, '245,67'], [89, '245,67'], [105, '307,77']],
    [[4, '2251 Edellisten tilikausien voitto']], header,
    [[4, 'Tilikausi 2023'], [24, '0,00'], [63, '62,10'], [89, '-62,10'], [105, '-62,10']],
    header, [[4, 'Tilikausi 2024'], [24, '-62,10'], [63, '245,67'], [89, '-245,67'], [105, '-307,77']],
  ])
  assert.equal(book.question, undefined)
  assert.deepEqual(book.rows, [])
  assert.deepEqual(book.balances.map(row => [row.account, row.fiscalYear, row.openingCents, row.closingCents]), [
    ['1910', 2023, 0, 6210], ['1910', 2024, 6210, 30777], ['2251', 2023, 0, -6210], ['2251', 2024, -6210, -30777],
  ])
})

test('CSV trial balance with explicit debit and credit sides and two monetary units', () => {
  const book = readLedgerText(csv([
    ['account_number', 'account_name', 'opening_balance_debit_cents', 'opening_balance_credit_cents', 'closing_debit_eur', 'closing_credit_eur'],
    ['1910', 'Pankkitili', '6210', '', '307,77', ''],
    ['2251', 'Edellisten tilikausien voitto', '', '6210', '', '62,10'],
    ['3000', 'Myynti', '0', '0', '', '245,67'],
  ]))
  assert.equal(book.question, undefined)
  assert.deepEqual(book.rows, [])
  assert.deepEqual(book.balances.map(row => [row.account, row.openingCents, row.closingCents]), [
    ['1910', 6210, 30777], ['2251', -6210, -6210], ['3000', 0, -24567],
  ])
})

test('PDF account pages with Alkava saldo and Tili yhteensä can contain only balances', async () => {
  const book = await pdf([
    [[0, 'Pääkirja']],
    [[0, 'Tili'], [25, 'Tosite'], [40, 'Selite'], [70, 'Debet'], [85, 'Kredit'], [102, 'Yhteensä']],
    [[0, '1910 Pankkitili']],
    [[40, 'Alkava saldo'], [102, '62,10']],
    [[40, 'Tili yhteensä'], [102, '62,10']],
    [[0, '2251 Edellisten tilikausien voitto']],
    [[40, 'Alkava saldo'], [102, '-62,10']],
    [[40, 'Tili yhteensä'], [102, '-62,10']],
  ])
  assert.equal(book.question, undefined)
  assert.deepEqual(book.rows, [])
  assert.deepEqual(book.balances.map(row => [row.account, row.openingCents, row.closingCents]), [
    ['1910', 6210, 6210], ['2251', -6210, -6210],
  ])
})

test('PDF English voucher labels and a separate amount column beside credit', async () => {
  const book = await pdf([
    [[0, 'Journal']],
    [[0, 'Voucher Date'], [20, 'Voucher No'], [39, 'Account'], [70, 'Debit'], [86, 'Credit'], [103, 'Currency amount'], [125, 'Description']],
    [[0, date], [20, '41'], [39, '1910 Pankkitili'], [69, '245,67'], [103, '863,21'], [125, 'Payment']],
    [[0, date], [20, '41'], [39, '3000 Myynti'], [85, '245,67'], [103, '863,21'], [125, 'Sale']],
  ])
  assertBook(book)
})

test('PDF combines Tili and Selite with account names retained', async () => {
  const book = await pdf([
    [[0, 'Päiväkirja']],
    [[0, 'PVM'], [20, 'TOSITE'], [39, 'TILI / SELITE'], [90, 'DEBET'], [105, 'KREDIT']],
    [[0, date], [20, '#41'], [39, '1910 Pankkitili - Suoritus'], [90, '245,67']],
    [[0, date], [20, '#41'], [39, '3000 Myynti - Lasku'], [105, '245,67']],
  ])
  assertBook(book, expected.map(([, ...row]) => ['#41', ...row]))
  assert.deepEqual(book.rows.map(row => [row.accountName, row.description]), [['Pankkitili', 'Suoritus'], ['Myynti', 'Lasku']])
})

test('stacked voucher heading with date on the voucher line and accounts below', async () => {
  const book = await pdf([
    [[0, 'Päiväkirja']],
    [[0, 'Tosite'], [24, 'Tili'], [65, 'Selite']],
    [[24, 'Tilinumero'], [49, 'ALV'], [85, 'Debet'], [100, 'Kredit']],
    [[0, '41'], [24, date], [65, 'Myynti']],
    [[24, '1910 Pankkitili'], [85, '245,67']],
    [[24, '3000 Myynti'], [100, '245,67']],
    [[65, 'Tosite yhteensä'], [85, '245,67'], [100, '245,67']],
  ])
  assertBook(book)
  assert.equal(book.rows[0].date, date)
})

test('PDF sections with a separate series and voucher number show debit and credit in euros', async () => {
  const book = await pdf([
    [[0, 'Pääkirja']],
    [[0, 'Tili'], [10, 'Tilin nimi'], [30, 'Tositelaji'], [46, 'Tositepvm'], [67, 'Selite'], [90, 'Debet'], [104, 'Kredit']],
    [[30, 'tunnus nro']],
    [[0, '1910'], [10, 'Pankkitili'], [67, 'Alkusaldo'], [90, '0,00']],
    [[30, 'ML     41'], [46, '15.4.2024'], [67, 'Suoritus'], [90, '245,67']],
    [[0, '3000'], [10, 'Myynti'], [67, 'Alkusaldo'], [90, '0,00']],
    [[30, 'ML     41'], [46, '15.4.2024'], [67, 'Lasku'], [104, '245,67']],
  ])
  assertBook(book)
  assert.deepEqual(book.rows.map(row => row.series), ['ML', 'ML'])
})

test('Procountor positioned voucher and booking date precede the value date and accounting amount', async () => {
  const book = await pdf([
    [[0, 'Päiväkirja']],
    [[0, 'Nimi'], [18, 'Tositenro'], [28, 'Tositepvm'], [43, 'Eräpäivä'], [59, 'Tositelaji'], [72, 'Tili'],
      [80, 'Tilin nimi'], [107, 'Kp-arvo'], [121, 'ALV %'], [133, 'ALV'], [148, 'Vientiselite']],
    [[0, 'Malli Oy'], [18, '41 15.4.2024'], [43, '16.4.2024'], [59, 'Myynti'], [72, '1910'], [80, 'Pankkitili'], [107, '245,67'], [148, 'Suoritus']],
    [[0, 'Malli Oy'], [18, '41 15.4.2024'], [43, '16.4.2024'], [59, 'Myynti'], [72, '3000'], [80, 'Myynti'], [107, '-245,67'], [148, 'Lasku']],
  ])
  assertBook(book)
  assert.equal(book.format, 'procountor-pdf-text')
  assert.deepEqual(book.rows.map(row => row.date), [date, date])
})

test('CSV with explicit cent units retains amount scale and separates voucher series', () => {
  const book = readLedgerText(csv([
    ['Kirjauspäivä', 'Tosite nro', 'Tos. laji', 'Tili', 'Debet (senttiä)', 'Kredit_cents', 'Selite'],
    [date, '41', 'ML', '1910 Pankkitili', '24567', '', 'Suoritus'],
    [date, '41', 'ML', '3000 Myynti', '', '24567', 'ALV-laskelma'],
  ]))
  assertBook(book)
  assert.deepEqual(book.rows.map(row => row.series), ['ML', 'ML'])
})

test('PDF report heading with punctuation, period amounts and detail', async () => {
  const book = await pdf([
    [[0, 'Malliyhtiö Oy'], [35, 'Tuloslaskelma, 12-2024'], [94, 'Sivu 1']],
    [[0, 'Liikevaihto'], [62, '245,67'], [86, '0,00']],
    [[4, '3000 Myynti'], [62, '245,67'], [86, '0,00']],
    [[0, 'Tilikauden voitto'], [62, '245,67'], [86, '0,00']],
  ])
  assert.equal(book.question, undefined)
  assert.deepEqual(book.rows, [])
  assert.equal(book.statement.rows.find(row => row.line === 'revenue').expected, amount)
  assert.equal(book.statement.rows.find(row => row.line === 'profit').expected, amount)
  assert.deepEqual(book.statement.anchors, [{ account: '3000', accountName: 'Myynti', line: 'revenue' }])
})

test('PDF income statement with missing title uses the printed report lines', async () => {
  const book = await pdf([
    [[0, 'Malliyhtiö Oy']],
    [[0, 'Liikevaihto'], [62, '307,77']],
    [[0, 'Henkilöstökulut'], [63, '-62,10']],
    [[0, 'Tilikauden voitto (tappio)'], [62, '245,67']],
  ])
  assert.equal(book.question, undefined)
  assert.deepEqual(book.rows, [])
  assert.equal(book.statement.rows.find(row => row.line === 'revenue').expected, 30777)
  assert.equal(book.statement.rows.find(row => row.line === 'employment').expected, -6210)
  assert.equal(book.statement.rows.find(row => row.line === 'profit').expected, amount)
})

test('PDF balance-sheet specification keeps printed account balances without importing partial movements', async () => {
  const book = await pdf([
    [[2, 'VASTAAVAA']],
    [[0, '1910 Pankkitili']], [[0, 'Alkusaldo'], [85, '62,10']],
    [[0, 'Tosite'], [16, 'Pvm'], [32, 'Selite'], [85, 'Summa']],
    [[0, '41'], [16, date], [32, 'Suoritus'], [85, '245,67']],
    [[0, 'Loppusaldo'], [85, '307,77']],
    [[2, 'VASTATTAVAA']],
    [[0, '2251 Edellisten tilikausien voitto']], [[0, 'Alkusaldo'], [85, '-62,10']],
    [[0, 'Loppusaldo'], [85, '-307,77']],
  ])
  assert.equal(book.question, undefined)
  assert.deepEqual(book.rows, [])
  assert.deepEqual(book.balances.map(row => [row.account, row.openingCents, row.closingCents]), [
    ['1910', 6210, 30777], ['2251', -6210, -30777],
  ])
})

test('PDF forms and the annual report contents identify the document', async () => {
  for (const [text, documentType] of [
    ['Tililuettelo\n1910 Pankkitili\n3000 Myynti', 'account-list'],
    ['Malliyhtiö Oy   Tilit 2024\nY-tunnus 0123456-7\n\n1910   Pankkitili\n2251   Edellisten tilikausien voitto\n3000   Myynti', 'account-list'],
    ['Tase-erittely\n1910 Pankkitili', 'balance-sheet-specification'],
    ['ALV-laskelma\nVerokauden vero: 62,10', 'vat-calculation'],
    ['Palkkalaskelma\nMaksettava palkka: 245,67', 'payslip'],
    ['Sisällysluettelo\nTase vastaavaa .................. 4\nTase vastattavaa ................... 5\nTuloslaskelma .................... 6', 'financial-statement-contents'],
  ]) {
    const book = await pdf(text)
    assert.deepEqual(book.rows, [])
    assert.deepEqual(book.question, { code: 'not-ledger', documentType })
  }
})

test('grouped Pääkirja workbook reads category details at gross EUR without doubling subtotals', async () => {
  const book = await xlsx([
    ['Pääkirja'], ['Account name', 'Malliyhtiö Oy'], ['Y-tunnus', '0123456-7'], ['Kausi', '1.1.2024 - 31.12.2024'],
    ['', 'Luokka', 'Päivämäärä', 'Tapahtuma', 'Maksaja / Saaja', 'Selite', 'Viite', 'ALV %', 'Summa', 'ALV myynnistä', 'ALV ostoista', 'Yhteensä'],
    ['Tulot'],
    ['', 'Palvelut', '', '', '', '', '', '', '€200.00', '€45.67', '', '€245.67'],
    ['', '', '15.4.2024 09.30', 'Tilisiirto', 'Malli Oy', 'Lasku', '', '22,835%', '€200.00', '€45.67', '', '€245.67'],
    ['Menot'],
    ['', 'Ostot', '', '', '', '', '', '', '-€200.00', '', '€45.67', '-€245.67'],
    ['', '', '4.5.2024 09.30', 'Tilisiirto', 'Malli Oy', 'Maksu', '', '22,835%', '-€200.00', '', '€45.67', '-€245.67'],
  ])
  assert.deepEqual(book.question, { code: 'not-ledger', documentType: 'transaction-register' })
  assert.deepEqual(book.rows, [])
  assert.deepEqual(book.transactions, [
    { date, category: 'Palvelut', cents: amount, description: 'Lasku' },
    { date: later, category: 'Ostot', cents: -amount, description: 'Maksu' },
  ])
  assert.equal(book.transactions.reduce((sum, row) => sum + row.cents, 0), 0)
})
