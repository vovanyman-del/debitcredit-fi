import assert from 'node:assert/strict'
import { test } from 'node:test'
import { utils, write } from 'xlsx'
import { buildReports, readLedger, readLedgerText } from './index.ts'

const period = { from: '2024-01-01', to: '2024-12-31' }
const first = '4.3.2024'
const second = '14.7.2024'
const open = 20003
const revenue = 123456
const costs = 12345
const profit = revenue - costs
const csv = rows => rows.map(row => row.join(';')).join('\n')

function checkBook(book, entries, { opening = 0, sales = revenue, expenses = costs } = {}) {
  assert.equal(book.question, undefined)
  assert.deepEqual(book.rows.map(({ voucher, account, debit, credit }) => [voucher, account, debit, credit]), entries)
  const report = buildReports(book, period)
  assert.equal(report.rawDebitCredit, 0)
  assert.equal(report.unbalancedVouchers, 0)
  assert.equal(report.balanceDifference, 0)
  assert.equal(report.values.profit, sales - expenses)
  assert.equal(report.values.assets, opening + sales - expenses)
  assert.equal(report.values.liabilities, opening + sales - expenses)
  assert.equal(report.values.revenue, sales)
  assert.equal(report.values.purchases, -expenses || 0)
  assert.equal(book.issues['closing balance differs from postings'], undefined)
  return report
}

const byVoucher = [
  ['1', '1910', revenue, 0], ['1', '3000', 0, revenue],
  ['2', '4000', costs, 0], ['2', '1910', 0, costs],
]
const byAccount = [byVoucher[0], byVoucher[3], byVoucher[1], byVoucher[2]]

function headerJournal(header) {
  const values = [
    { date: first, voucher: '1', account: '1910 Pankkitili', debit: '1 234,56', balance: '1 234,56', description: 'Maksu' },
    { date: first, voucher: '1', account: '3000 Myynti', credit: '1 234,56', balance: '-1 234,56', description: 'Myynti' },
    { date: second, voucher: '2', account: '4000 Ostot', debit: '123,45', balance: '123,45', description: 'Osto' },
    { date: second, voucher: '2', account: '1910 Pankkitili', credit: '123,45', balance: '-123,45', description: 'Maksu' },
  ]
  return [header.map(([title]) => title), ...values.map(row => header.map(([, role]) => row[role] ?? ''))]
}

const basic = [['Pvm', 'date'], ['Tosite', 'voucher'], ['Tili', 'account'], ['Debet', 'debit'], ['Kredit', 'credit']]

for (const [name, header] of [
  ['Tili Tosite ALV Selite Debet Kredit Yhteensä', [basic[2], basic[1], ['ALV', 'vat'], basic[0], ['Selite', 'description'], ...basic.slice(3), ['Yhteensä', 'balance']]],
  ['Tosite Tili Selite', [basic[1], basic[2], ['Selite', 'description'], basic[0], ...basic.slice(3)]],
  ['Pvm Debet Kredit ALV Alv% Selite Saldo', [basic[0], ...basic.slice(3), ['ALV', 'vat'], ['Alv%', 'vatPercent'], basic[1], basic[2], ['Selite', 'description'], ['Saldo', 'balance']]],
  ['Pvm Tosite Selite Debet € Kredit € Saldo €', [basic[0], basic[1], ['Selite', 'description'], ['Debet €', 'debit'], ['Kredit (€)', 'credit'], ['Saldo €', 'balance'], basic[2]]],
  ['Tosite Pvm / / Debet Kredit Alv Saldo', [basic[1], ['Pvm.', 'date'], ['Osasto', 'division'], ['Projekti', 'project'], ...basic.slice(3), ['Alv', 'vat'], ['Saldo', 'balance'], basic[2]]],
  ['signed Saldo as movement', [basic[0], basic[1], basic[2], ['Saldo', 'balance']]],
]) {
  test(name, () => {
    const book = readLedgerText(csv(headerJournal(header)))
    checkBook(book, byVoucher)
  })
}

test('section headers, opening, closing and page carry rows in an account ledger', () => {
  const header = ['Tosite', 'Pvm', 'Selite', 'Debet', 'Kredit', 'Saldo']
  const rows = [
    ['Pääkirja'], ['Tili', 'Tilin nimi'], header,
    ['1910 Pankkitili', '', 'Alkusaldo', '', '', '200,03'],
    ['#0', '1.1.2024', 'Alkusaldo: Pankkitili', '200,03', '', '200,03'],
    ['1', first, 'Maksu', '1 234,56', '', '1 434,59'],
    ['', '', 'eritelty selite'],
    ['', '', 'Siirto seur. sivulle', '1 234,56', '', '1 434,59'],
    ['Asiakas Oy', 'Pääkirja', 'Sivu 2 (2)'], header,
    ['1', first, 'Siirto', '1 234,56', '', '1 434,59'],
    ['2', second, 'Pankkisiirto', '', '123,45', '1 311,14'],
    ['Tili 1910 yhteensä', '', 'Loppusaldo', '1 234,56', '123,45', '1 311,14'],
    ['2251 Edellisten tilikausien voitto', '', 'Alkusaldo', '', '', '-200,03'],
    ['', '', 'Loppusaldo', '', '', '-200,03'],
    ['3000 Myynti'], ['1', first, 'Myynti', '', '1 234,56', '-1 234,56'],
    ['4000 Ostot'], ['2', second, 'Osto', '123,45', '', '123,45'],
  ]
  const book = readLedgerText(csv(rows))
  const report = checkBook(book, byAccount, { opening: open })
  assert.deepEqual(book.opening.map(({ account, cents }) => [account, cents]), [['1910', open], ['2251', -open]])
  assert.equal(book.rows[0].description, 'Maksu eritelty selite')
  assert.equal(book.rows[1].description, 'Pankkisiirto')
  assert.equal(report.openingBasis, 'source balances')
  assert.equal(report.closing.find(row => row.account === '1910').cents, 131114)
  const wrong = readLedgerText(csv(rows).replace('1 234,56;123,45;1 311,14', '1 234,56;123,45;1 311,13'))
  assert.equal(wrong.issues['closing balance differs from postings'], 1)
})

test('negative reversals retain their side, while signed credits require matching voucher evidence', () => {
  for (const [debit, credit, expected] of [['1 234,56-', '(1 234,56)', -revenue], ['1 234,56', '−1 234,56', revenue]]) {
    const book = readLedgerText(csv([
      basic.map(([label]) => label), [first, '1', '1910 Pankkitili', debit, ''], [first, '1', '3000 Myynti', '', credit],
    ]))
    checkBook(book, [['1', '1910', expected, 0], ['1', '3000', 0, expected]], { sales: expected, expenses: 0 })
  }
})

test('Kp-arvo is distinct from cumulative saldo in account sections', () => {
  const header = ['Nimi', 'Tositenro', 'Tositepvm', 'Tositelaji', 'Tili', 'Kp-arvo', 'Kumulatiivinen saldo', 'ALV', 'Vientiselite']
  const book = readLedgerText(csv([
    ['Kirjanpitoraportin tyyppi', 'Pääkirja'],
    ['1910 Pankkitili'], header,
    ['', '112024', '1.1.2024', '', '1910', '200,03', '200,03', '', 'Alkusaldo'],
    ['Asiakas Oy', '1', first, 'Myyntilasku', '1910', '1 234,56', '1 434,59', '', 'Maksu'],
    ['Asiakas Oy', '2', second, 'Ostolasku', '1910', '-123,45', '1 311,14', '', 'Osto'],
    ['2250 Edellisten tilikausien voitto'], header, ['', '112024', '1.1.2024', '', '2250', '-200,03', '-200,03', '', 'Alkusaldo'],
    ['3000 Myynti'], header, ['', '1', first, 'Myyntilasku', '3000', '-1 234,56', '-1 234,56'],
    ['4000 Ostot'], header, ['', '2', second, 'Ostolasku', '4000', '123,45', '123,45'],
  ]))
  checkBook(book, byAccount, { opening: open })
  assert.equal(book.format, 'procountor-csv')
  assert.deepEqual(book.rows.map(row => row.accountName), ['Pankkitili', 'Pankkitili', 'Myynti', 'Ostot'])
})

function pdf(pages) {
  const literal = text => [...String(text)].map(char => {
    const code = char === '€' ? 128 : char.charCodeAt(0)
    return code >= 127 ? '\\' + code.toString(8).padStart(3, '0') : char.replace(/[\\()]/g, '\\$&')
  }).join('')
  const streams = pages.map(rows => rows.map((row, i) => row.map(([x, value]) =>
    `BT /F1 8 Tf ${x} ${560 - i * 18} Td (${literal(value)}) Tj ET`).join('\n')).join('\n'))
  const font = pages.length + 3
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${3 + i} 0 R`).join(' ')}] >>`,
    ...pages.map((_, i) => `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /Font << /F1 ${font} 0 R >> >> /Contents ${font + 1 + i} 0 R >>`),
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    ...streams.map(stream => `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`),
  ]
  let content = '%PDF-1.4\n'
  const offsets = [0]
  for (const [i, body] of objects.entries()) {
    offsets.push(content.length)
    content += `${i + 1} 0 obj\n${body}\nendobj\n`
  }
  const xref = content.length
  content += `xref\n0 ${offsets.length}\n0000000000 65535 f \n`
  content += offsets.slice(1).map(offset => `${String(offset).padStart(10, '0')} 00000 n \n`).join('')
  return new Blob([content + `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`])
}

test('PDF Pääkirja has repeated pages, a centered account and sparse right-aligned currency', async () => {
  const axes = [30, 115, 210, 500, 595, 700]
  const header = axes.map((x, i) => [x, ['Pvm', 'Tosite', 'Selite', 'Debet €', 'Kredit €', 'Saldo €'][i]])
  const line = (date, voucher, text, debit, credit, balance) =>
    [date, voucher, text, debit, credit, balance].flatMap((value, i) => value ? [[axes[i] - (i >= 3 && value.length > 6 ? 14 : 0), value]] : [])
  const [book] = await readLedger(pdf([
    [[[30, 'Malliyhtiö Oy'], [361, 'Pääkirja'], [750, 'Sivu 1 (2)']],
      [[280, '1910 Pankkitili']], header,
      line('', '', 'Alkusaldo', '', '', '200,03'),
      line(first, '1', 'Maksu', '1 234,56', '', '1 434,59'), [[210, 'tilaus 42']],
      line('', '', 'Siirto seur. sivulle', '1 234,56', '', '1 434,59')],
    [[[30, 'Yhtiön yhteystiedot'], [350, 'Pääkirja'], [750, 'Sivu 2 (2)']],
      header, line(second, '2', 'Maksu', '', '123,45', '1 311,14'),
      line('', '', 'Loppusaldo', '', '', '1 311,14'),
      [[280, '2251 Edellisten tilikausien voitto']], line('', '', 'Alkusaldo', '', '', '-200,03'),
      [[280, '3000 Myynti']], line(first, '1', 'Myynti', '', '1 234,56', '-1 234,56'),
      [[280, '4000 Ostot']], line(second, '2', 'Osto', '123,45', '', '123,45')],
  ]))
  checkBook(book, byAccount, { opening: open })
  assert.equal(book.rows[0].description, 'Maksu tilaus 42')
})

function fixed(rows) {
  return rows.map(row => row.reduce((line, [x, value]) => line.padEnd(x) + value, '')).join('\n')
}

test('two-level PDF Päiväkirja with Tositenro and Tositteen selite', async () => {
  const rows = [
    [[0, 'Malliyhtiö Oy'], [45, 'Päiväkirja'], [113, 'Sivu 1 (2)']],
    [[0, 'Tositenro'], [17, 'Pvm'], [54, 'Tositteen selite']],
    [[31, 'Tili'], [44, 'Tilin nimi'], [83, 'Debet'], [96, 'Kredit'], [110, 'Selite']],
    [[0, '1'], [17, first], [54, 'Maksutosite']],
    [[31, '1910'], [44, 'Pankkitili'], [83, '1 234,56'], [110, 'Maksu']],
    [[31, '3000'], [44, 'Myynti'], [96, '1 234,56']],
    [[0, 'Yhteensä'], [83, '1 234,56'], [96, '1 234,56']],
    [[0, '2'], [17, second], [54, 'Ostotosite']],
    [[31, '4000'], [44, 'Ostot'], [83, '123,45']],
    [[31, '1910'], [44, 'Pankkitili'], [96, '123,45']],
  ]
  const [book] = await readLedger(new Blob(['%PDF-1.4']), { extractPdfText: async () => fixed(rows) })
  checkBook(book, byVoucher)
  assert.equal(book.rows[1].description, 'Maksutosite')
  assert.equal(book.rows[3].description, 'Ostotosite')
})

test('fixed PDF Kausi report keeps monthly amounts and the Yhteensä column', async () => {
  const firstPage = fixed([
    [[0, 'Malliyhtiö Oy'], [39, 'Tuloslaskelma']],
    [[0, 'Kausi 9/2024 - Kausi 10/2024'], [100, 'Sivu 1 (2)']],
    [[49, 'Syyskuu'], [65, 'Lokakuu'], [86, 'Yhteensä']],
    [[52, '2024'], [68, '2024']],
    [[0, 'LIIKEVAIHTO'], [50, '100,01'], [66, '200,02'], [88, '300,03']],
    [[2, '3000 Myynti'], [50, '100,01'], [66, '200,02'], [88, '300,03']],
    [[0, 'Palvelujen ostot'], [65, '-10,01'], [87, '-10,01']],
  ])
  const secondPage = fixed([
    [[0, 'Malliyhtiö Oy'], [39, 'Tuloslaskelma']],
    [[0, 'Kausi 9/2024 - Kausi 10/2024'], [100, 'Sivu 2 (2)']],
    [[49, 'Syyskuu'], [65, 'Lokakuu'], [86, 'Yhteensä']],
    [[52, '2024'], [68, '2024']],
    [[0, 'Tilikauden voitto'], [66, '190,01'], [88, '290,02']],
  ])
  const [book] = await readLedger(new Blob(['%PDF-1.4']), { extractPdfText: async () => firstPage + '\f' + secondPage })
  assert.equal(book.question, undefined)
  assert.equal(book.rows.length, 0)
  assert.deepEqual(book.statement.rows.filter(row => row.line).map(row => [row.line, row.expected]),
    [['revenue', 30003], ['services', -1001], ['profit', 29002]])
  assert.deepEqual(book.statement.rows.find(row => row.line === 'revenue').series, [
    { period: 'Syyskuu 2024', cents: 10001 }, { period: 'Lokakuu 2024', cents: 20002 }, { period: 'Yhteensä', cents: 30003 },
  ])
  assert.deepEqual(book.statement.rows.find(row => row.line === 'profit').series, [
    { period: 'Lokakuu 2024', cents: 19001 }, { period: 'Yhteensä', cents: 29002 },
  ])
})

test('legacy account TSV with voucher, date, signed movement and closing rows', () => {
  const rows = [
    ['1910  Pankkitili'], ['1', first, 'Maksu', '1234,56', '', '', '', 'viite-123'],
    ['2', second, 'Maksu', '-123,45', '', '', '', 'viite-456'], ['', 'Loppusaldo', '1111,11'],
    ['3000  Myynti'], ['1', first, 'Myynti', '-1234,56', '', '', '', 'viite-123'], ['', 'Loppusaldo', '-1234,56'],
    ['4000  Ostot'], ['2', second, 'Osto', '123,45', '', '', '', 'viite-456'], ['', 'Loppusaldo', '123,45'],
  ]
  checkBook(readLedgerText(rows.map(row => row.join('\t')).join('\n')), byAccount)
})

for (const type of ['xlsx', 'biff8']) {
  test(`${type} deep merged header, relayout and totals sheet`, async () => {
    const work = utils.book_new()
    const preamble = Array.from({ length: 175 }, (_, i) => ['Raportin tiedot', String(i)])
    const source = utils.aoa_to_sheet([...preamble,
      ['Pvm', 'Tosite', 'Viennit'],
      ['', '', 'Tili', 'Debet €', 'Kredit €'],
      [new Date('2024-03-04Z'), '1', '1910 Pankkitili', 1234.56],
      ['', '', '3000 Myynti', '', 1234.56],
      ['Tili', 'Kredit', 'Tosite', 'Pvm', 'Debet'],
      ['4000 Ostot', '', '2', new Date('2024-07-14Z'), 123.45],
      ['1910 Pankkitili', 123.45],
      ['Yhteensä', 1358.01, '', '', 1358.01],
    ], { cellDates: true })
    source['!merges'] = ['A176:A177', 'B176:B177', 'C176:E176'].map(utils.decode_range)
    if (type === 'xlsx') source['!ref'] = 'A1:E1048576'
    utils.book_append_sheet(work, source, 'Viennit')
    utils.book_append_sheet(work, utils.aoa_to_sheet([['Tili', 'Alkusaldo', 'Debet', 'Kredit', 'Saldo', 'Loppusaldo'],
      ['1910 Pankkitili', 0, 1234.56, 123.45, 1111.11, 1111.11]]), 'Tilien saldot')
    const [journal, totals] = await readLedger(new Blob([write(work, { type: 'array', bookType: type })]))
    checkBook(journal, byVoucher)
    assert.equal(journal.profile.headerRow, 176)
    assert.equal(totals.rows.length, 0)
    assert.equal(totals.question.code, 'no-postings')
  })
}

test('parallel Excel tables keep their separate vouchers and a neighbouring report', async () => {
  const work = utils.book_new()
  const left = headerJournal(basic)
  const right = headerJournal(basic)
  const report = [['Tuloslaskelma'], ['Liikevaihto', 1234.56], ['Tilikauden voitto', 1111.11]]
  const rows = left.map((row, i) => [...row, '', ...right[i], '', ...(report[i] ?? [])])
  utils.book_append_sheet(work, utils.aoa_to_sheet(rows), 'Kirjanpito')
  const [a, b, statement] = await readLedger(new Blob([write(work, { type: 'array', bookType: 'xlsx' })]))
  checkBook(a, byVoucher)
  checkBook(b, byVoucher)
  assert.equal(statement.statement.rows.at(-1).expected, profit)
})

test('Kitsas-compatible JSON envelope and unknown JSON', async () => {
  const payload = { tositteet: [{ tunniste: 1, pvm: '2024-03-04', viennit: [
    { tili: 1910, tilinimi: 'Pankkitili', debet: '1234,56' }, { tili: 3000, tilinimi: 'Myynti', kredit: '1234,56' },
  ] }] }
  const [book] = await readLedger(new Blob([JSON.stringify(payload)]))
  checkBook(book, byVoucher.slice(0, 2), { expenses: 0 })
  const unknown = readLedgerText(JSON.stringify({ records: [{ debit: 123456, account: '1910' }] }))
  assert.equal(unknown.question.code, 'unreadable')
  assert.equal(unknown.rows.length, 0)
})

test('account chart, cumulative-only balance and no PDF text stay questions', async () => {
  assert.equal(readLedgerText('Tili;Tilin nimi\n1910;Pankkitili\n3000;Myynti').question.code, 'no-postings')
  assert.equal(readLedgerText('Pvm;Tosite;Tili;Kumulatiivinen saldo\n4.3.2024;1;1910;1234,56').rows.length, 0)
  const [scan] = await readLedger(new Blob(['%PDF-1.4']), { extractPdfText: async () => ' \f\n ' })
  assert.equal(scan.question.code, 'pdf-text-missing')
})

test('Nro Tili PDF with a voucher number touching the date and Siirto rows', async () => {
  const rows = [
    [[0, 'Malliyhtiö Oy'], [55, 'Pääkirja']],
    [[0, 'Nro'], [13, 'Tili']],
    [[13, 'Nro'], [18, 'Päivämäärä'], [49, 'Debet'], [67, 'Kredit'], [83, 'Saldo'], [99, 'Selite']],
    [[0, '1910'], [13, 'Pankkitili'], [83, '200,03'], [99, 'Alkusaldo']],
    [[13, '1234 ' + first], [49, '1 234,56'], [82, '1 434,59'], [99, 'Maksu']],
    [[13, '1234 ' + first], [49, '1 234,56'], [82, '1 434,59'], [99, 'Siirto']],
    [[13, '1235 ' + second], [67, '123,45'], [82, '1 311,14'], [99, 'Osto']],
    [[0, '2251'], [13, 'Edellisten tilikausien voitto'], [83, '-200,03'], [99, 'Alkusaldo']],
    [[0, '3000'], [13, 'Myynti']],
    [[13, '1234 ' + first], [67, '1 234,56']],
    [[0, '4000'], [13, 'Ostot']],
    [[13, '1235 ' + second], [49, '123,45']],
  ]
  const [book] = await readLedger(new Blob(['%PDF-1.4']), { extractPdfText: async () => fixed(rows) })
  checkBook(book, byAccount.map(([voucher, ...row]) => [voucher === '1' ? '1234' : '1235', ...row]), { opening: open })
})

test('Kausi and Alkusaldo columns when the source prints opening only on the first row', () => {
  const header = ['Kausi', 'Tosite', 'Pvm', 'Selite', 'Debet', 'Kredit', 'Saldo', 'Alkusaldo']
  const rows = [
    ['Pääkirja'], ['1910 Pankkitili'], header,
    ['202403', '1', first, 'Maksu', '1234,56', '', '1434,59', '200,03'],
    ['202407', '2', second, 'Osto', '', '123,45', '1311,14'],
    ['2251 Edellisten tilikausien voitto'], header, ['', '', '', '', '', '', '-200,03', '-200,03'],
    ['3000 Myynti'], header, ['202403', '1', first, 'Myynti', '', '1234,56', '-1234,56'],
    ['4000 Ostot'], header, ['202407', '2', second, 'Osto', '123,45', '', '123,45'],
  ]
  checkBook(readLedgerText(csv(rows)), byAccount, { opening: open })
})

test('Viennit account summary followed by a duplicate opening voucher', () => {
  const book = readLedgerText(csv([
    ['PÄÄKIRJA'], ['Viennit'], ['1910 Pankkitili'],
    ['Alkusaldo: 200,03 | Tilikauden debet: 1 234,56 EUR | Tilikauden kredit: 123,45 EUR | Loppusaldo: 1 311,14'],
    ['Pvm', 'Tosite', 'Selite', 'Debet EUR', 'Kredit EUR', 'Saldo'],
    ['1.1.2024', '#0', 'Avaus', '200,03', '', '200,03'],
    [first, '1', 'Maksu', '1234,56'],
    [second, '2', 'Osto', '', '123,45'],
    ['2251 Edellisten tilikausien voitto'], ['Alkusaldo: -200,03 | Loppusaldo: -200,03'],
    ['3000 Myynti'], [first, '1', 'Myynti', '', '1234,56'],
    ['4000 Ostot'], [second, '2', 'Osto', '123,45'],
  ]))
  checkBook(book, byAccount, { opening: open })
})

test('Päiväkirja with account numbers in Debet and Kredit and amounts in Summa', () => {
  const book = readLedgerText(csv([
    ['Päiväkirja'], ['Tos.nro', 'Pvm', 'Selite', 'Debet', 'Kredit', 'Summa'],
    ['1', first, 'Maksu', '1910', '****', '1234,56'],
    ['1', first, 'Myynti', '****', '3000', '1234,56'],
    ['2', second, 'Osto', '4000', '****', '123,45'],
    ['2', second, 'Maksu', '****', '1910', '123,45'],
  ]), { accountNames: { 1910: 'Pankkitili', 3000: 'Myynti', 4000: 'Ostot' } })
  checkBook(book, byVoucher)
})

test('Procountor account sections and combined balances survive PDF.js text extraction', async () => {
  const header = [[30, 'Nimi'], [110, 'Tositenro'], [173, 'Tositepvm'], [251, 'Tositelaji'],
    [350, 'Kp-arvoKumulatiivinen'], [459, 'Tila'], [530, 'ALV'], [660, 'Vientiselite']]
  const [book] = await readLedger(pdf([[
    [[30, 'Pääkirja']],
    [[290, '1910'], [320, 'Rahat ja'], [360, 'pankkisaamiset']],
    header, [[760, 'Tase-erätunniste']], [[378, 'saldo']],
    [[110, '112023'], [173, '01.01.2024'], [251, 'Tilinavaustosite'], [350, '55265,12 55265,12'], [660, 'Tilinavaus']],
    [[290, '2251'], [320, 'Edellisten tilikausien'], [403, 'voitto']],
    header, [[760, 'Tase-erätunniste']], [[378, 'saldo']],
    [[110, '112023'], [173, '01.01.2024'], [251, 'Tilinavaustosite'], [350, '-55265,12 -55265,12'], [660, 'Tilinavaus']],
  ]]))
  assert.equal(book.format, 'procountor-pdf-text')
  assert.deepEqual(book.rows.map(({ account, accountName, debit, credit, balanceCents }) => [account, accountName, debit, credit, balanceCents]), [
    ['1910', 'Rahat ja pankkisaamiset', 5526512, 0, 5526512],
    ['2251', 'Edellisten tilikausien voitto', 0, 5526512, -5526512],
  ])
  assert.equal(book.summary.balanced, true)
  assert.deepEqual(book.issues, {})
})
