import assert from 'node:assert/strict'
import { test } from 'node:test'
import { utils, write } from 'xlsx'
import { buildReports, readLedger, readLedgerText } from './index.ts'

const period = { from: '2024-01-01', to: '2024-12-31' }
const csv = rows => rows.map(row => row.join(';')).join('\n')
const fixed = rows => rows.map(row => row.reduce((line, [x, value]) => line.padEnd(x) + value, '')).join('\n')
const pdf = async (...pages) => (await readLedger(new Blob(['%PDF-1.4']), {
  extractPdfText: async () => pages.map(page => typeof page === 'string' ? page : fixed(page)).join('\f'),
}))[0]
const entries = book => book.rows.map(row => [row.account, row.series, row.voucher, row.debit, row.credit])

function balanced(book, expected) {
  assert.deepEqual(entries(book), expected)
  assert.equal(book.summary.balanced, true)
  assert.equal(book.summary.unbalancedVouchers, 0)
  assert.deepEqual(book.issues, {})
}

test('TILI / ACCOUNT sections exclude postal codes and keep Net, VAT and Balance separate', async () => {
  const book = await pdf([
    [[0, '64530 VANTAA'], [125, 'Pääkirja']],
    [[0, 'Date'], [16, 'TL'], [23, 'Tos.'], [61, 'Debit'], [77, 'Credit'], [96, 'Net'], [112, 'VAT'], [124, 'Description'], [152, 'Balance']],
    [[0, 'TILI / ACCOUNT 5706'], [45, 'Myyntisaamiset'], [152, 'Opening balance: 0,00']],
    [[0, '5.3.2024'], [16, 'PA'], [23, '415'], [61, '335,83'], [77, '5,04'], [96, '300,00'], [112, '30,79'], [124, 'Maksu'], [152, '330,79']],
    [[0, 'ACCOUNT 3000'], [45, 'Myynti'], [152, 'Opening balance: 0,00']],
    [[0, '5.3.2024'], [16, 'PA'], [23, '415'], [77, '330,79'], [96, '-300,00'], [112, '-30,79'], [124, 'Myynti'], [152, '-330,79']],
  ])
  balanced(book, [['5706', 'PA', '415', 33583, 504], ['3000', 'PA', '415', 0, 33079]])
  assert.equal(book.rows[0].accountName, 'Myyntisaamiset')
  assert.deepEqual(book.rows.map(({ netCents, vatCents, balanceCents }) => [netCents, vatCents, balanceCents]),
    [[30000, 3079, 33079], [-30000, -3079, -33079]])
})

test('bilingual journal reads combined TL/Tos. alongside the movement account', async () => {
  const book = await pdf([
    [[0, '64530 VANTAA'], [105, 'Journal']],
    [[0, 'Pvm'], [16, 'TL/Tos.'], [35, 'Account'], [63, 'Debit'], [79, 'Credit'], [95, 'Net'], [108, 'VAT']],
    [[0, '5.3.2024'], [16, 'PA 415'], [35, '1910 Pankkitili'], [63, '205,22']],
    [[0, '5.3.2024'], [16, 'PA 415'], [35, '3000 Myynti'], [79, '205,22']],
  ])
  balanced(book, [['1910', 'PA', '415', 20522, 0], ['3000', 'PA', '415', 0, 20522]])
})

test('Procountor account sections combine a wrapped amount header and two monetary values', async () => {
  const header = [[0, 'Nimi'], [19, 'Tositenro'], [32, 'Tositepvm'], [47, 'Tositelaji'], [71, 'Kp-arvoKumulatiivinen'],
    [102, 'Tila'], [118, 'ALV'], [134, 'Vientiselite']]
  const book = await pdf([
    [[0, 'Pääkirja']],
    [[50, '1910'], [62, 'Rahat ja'], [75, 'pankkisaamiset']],
    header, [[165, 'Tase-erätunniste']], [[78, 'saldo']],
    [[19, '112023  01.01.2024'], [47, 'Tilinavaustosite'], [70, '55265,12 55265,12'], [134, 'Tilinavaus']],
    [[19, '112024  02.01.2024'], [47, 'Tiliote'], [70, '125,00 55390,12'], [134, 'Maksu']],
    [[50, '2251'], [62, 'Edellisten tilikausien'], [88, 'voitto']],
    header, [[165, 'Tase-erätunniste']], [[78, 'saldo']],
    [[19, '112023  01.01.2024'], [47, 'Tilinavaustosite'], [70, '-55265,12 -55265,12'], [134, 'Tilinavaus']],
    [[19, '112024  02.01.2024'], [47, 'Tiliote'], [70, '-125,00 -55390,12'], [134, 'Maksu']],
  ])
  balanced(book, [
    ['1910', 'Tilinavaustosite', '112023', 5526512, 0], ['1910', 'Tiliote', '112024', 12500, 0],
    ['2251', 'Tilinavaustosite', '112023', 0, 5526512], ['2251', 'Tiliote', '112024', 0, 12500],
  ])
  assert.equal(book.rows[0].accountName, 'Rahat ja pankkisaamiset')
  assert.deepEqual(book.rows.map(row => row.balanceCents), [5526512, 5539012, -5526512, -5539012])
})

test('Procountor journal uses Tositepvm and explains the source and VAT-adjusted totals', async () => {
  const book = await pdf([
    [[0, 'Päiväkirja']],
    [[0, 'Nimi'], [18, 'Tositenro'], [31, 'Tositepvm'], [47, 'Laskun pvm'], [63, 'Tositelaji'], [78, 'Tili'],
      [86, 'Tilin nimi'], [108, 'Kp-arvo'], [126, 'ALV'], [141, 'Vientiselite']],
    [[0, 'Malli Oy'], [18, '42'], [31, '2.1.2024'], [47, '1.1.2024'], [63, 'Tiliote'], [78, '4000'], [86, 'Ostot'], [108, '100,00'], [126, '24,00']],
    [[0, 'Malli Oy'], [18, '42'], [31, '2.1.2024'], [47, '1.1.2024'], [63, 'Tiliote'], [78, '2870'], [86, 'Ostovelat'], [108, '-124,00']],
  ])
  balanced(book, [['4000', 'Tiliote', '42', 10000, 0], ['2870', 'Tiliote', '42', 0, 12400]])
  assert.deepEqual(book.rows.map(row => row.date), ['2024-01-02', '2024-01-02'])
  assert.deepEqual(book.summary.source, { debit: 10000, credit: 12400, difference: -2400 })
  assert.deepEqual(buildReports(book, period).summary, book.summary)
})

test('annual report skips the cover and contents and preserves two amount columns around percentages', async () => {
  const book = await pdf('Tilinpäätös\nMalli Oy',
    'Sisällysluettelo\nTase vastaavaa .................. 4\nTase vastattavaa ................... 5\nTuloslaskelma .................... 6',
    [
      [[0, 'TASE VASTAAVAA'], [56, '31.12.2024'], [78, '31.12.2023']],
      [[0, 'Rahat ja pankkisaamiset'], [61, '62,10'], [83, '41,04']],
      [[0, 'Myyntisaamiset'], [84, '3,50']],
      [[0, 'Vastaavaa yhteensä'], [61, '62,10'], [83, '41,04']],
      [[0, 'VASTATTAVAA']],
      [[0, 'Vastattavaa yhteensä'], [61, '62,10'], [83, '41,04']],
    ], [
      [[0, 'TULOSLASKELMA']],
      [[48, '1.1. - 31.12.2024'], [69, '% 1.1. - 31.12.2023'], [101, '%']],
      [[0, 'Liikevaihto'], [59, '62,10'], [66, '100,00'], [91, '41,04'], [98, '100,00']],
      [[0, 'Tilikauden voitto'], [59, '62,10'], [66, '100,00'], [91, '41,04'], [98, '100,00']],
    ])
  assert.equal(book.question, undefined)
  assert.deepEqual(book.rows, [])
  for (const line of ['assets', 'liabilities', 'revenue', 'profit']) {
    assert.deepEqual(book.statement.rows.find(row => row.line === line).series.map(entry => entry.cents), [6210, 4104])
  }
  const priorOnly = book.statement.rows.find(row => row.label === 'Myyntisaamiset')
  assert.deepEqual([priorOnly.expected, priorOnly.comparative], [0, 350])
})

test('short Tase survives the signature of Tilitoimisto Debit Credit', async () => {
  const book = await pdf([
    [[0, 'Malli Oy'], [45, 'Tase']],
    [[0, 'VASTAAVAA']],
    [[0, 'Rahat ja pankkisaamiset'], [58, '245,67'], [75, '0,00']],
    [[0, 'Vastaavaa yhteensä'], [58, '245,67'], [75, '0,00']],
    [[0, 'VASTATTAVAA']],
    [[0, 'Vastattavaa yhteensä'], [58, '245,67'], [75, '0,00']],
    [[0, 'Tilitoimisto Debit Credit']],
  ])
  assert.deepEqual(book.rows, [])
  assert.equal(book.statement.rows.find(row => row.line === 'assets').expected, 24567)
  assert.equal(book.statement.rows.find(row => row.line === 'liabilities').expected, 24567)
})

test('Tase and Tuloslaskelma JSON fragments retain exact amounts and periods', () => {
  for (const [type, rows, line] of [
    ['Tase', { VASTAAVAA: '', 'Vastaavaa yhteensä': '2,35', VASTATTAVAA: '', 'Vastattavaa yhteensä': '2,35' }, 'assets'],
    ['Tuloslaskelma', { Liikevaihto: '2,35', 'Tilikauden voitto': '2,35' }, 'revenue'],
  ]) {
    const book = readLedgerText(JSON.stringify({ type, period: '1.1.2024 - 31.12.2024', path: '/exports/report.csv', report_rows: 45,
      metadata: { 'Raportin valuutta': 'EUR', 'Tositepvm': '1.1.2024 - 31.12.2024', '': '12/2024', ...rows } }))
    assert.deepEqual(book.period, period)
    assert.equal(book.statement.partial, true)
    assert.deepEqual(book.rows, [])
    assert.deepEqual(book.statement.rows.find(row => row.line === line).series, [{ period: '12/2024', cents: 235 }])
  }
})

test('a Tiliote account card keeps dated movements, split Fivaldi cells and the trailing sign', async () => {
  const book = await pdf([
    [[0, 'Tilitoimisto Malli'], [65, 'Tiliote']],
    [[0, 'Tili'], [14, 'Nimi']],
    [[0, 'Päiväys'], [16, 'Laji'], [25, 'Numero'], [42, 'Selite'], [77, 'Debet'], [95, 'Kredit'], [114, 'Saldo']],
    [[0, '8204'], [14, 'Velat osakkaille'], [114, '100,00+ Alkusaldo']],
    [[0, '31.12 .2024'], [16, 'PA'], [25, '415'], [42, 'Maksu'], [77, '975 ,83'], [114, '1075,83+']],
    [[42, 'Loppusaldo'], [114, '1075,83+']],
    [[0, '3000'], [14, 'Myynti'], [114, '100,00- Alkusaldo']],
    [[0, '31.12 .2024'], [16, 'PA'], [25, '415'], [42, 'Vastakirjaus'], [95, '-975 ,83'], [114, '1075,83-']],
    [[42, 'Loppusaldo'], [114, '1075,83-']],
  ])
  balanced(book, [['8204', 'PA', '415', 97583, 0], ['3000', 'PA', '415', 0, 97583]])
  assert.equal(book.rows[0].date, '2024-12-31')
  assert.deepEqual(book.rows.map(row => row.balanceCents), [107583, -107583])
  assert.deepEqual(book.opening.map(row => row.cents), [10000, -10000])
})

test('vertical tunnus and nro identify series and preserve the section account', async () => {
  const book = await pdf([
    [[0, 'Pääkirja']],
    [[0, 'Tili'], [8, 'Tilin nimi'], [24, 'Tositelaji'], [44, 'Tositepvm'], [63, 'Vientiselite'], [94, 'Debet'], [112, 'Kredit']],
    [[24, 'tunnus']], [[24, 'nro']],
    [[0, '5059'], [8, 'Lainasaamiset'], [63, 'Alkusaldo'], [94, '0,00']],
    [[24, 'xx 73'], [44, '5.3.2024'], [63, 'Lainasaaminen'], [94, '205,22']],
    [[0, '3000'], [8, 'Myynti'], [63, 'Alkusaldo'], [94, '0,00']],
    [[24, 'xx 73'], [44, '5.3.2024'], [63, 'Myynti'], [112, '205,22']],
  ])
  balanced(book, [['5059', 'xx', '73', 20522, 0], ['3000', 'xx', '73', 0, 20522]])
})

test('Tase-erittely reads only unambiguous amounts in the balance sections', async () => {
  const book = await pdf([
    [[0, 'TASE-ERITTELY'], [34, 'Tilikausi 1.1.2024-31.12.2024']],
    [[0, '9910 Aloittava otsikko'], [100, '382,20']],
    [[0, 'Vastaavaa']],
    [[0, '9925'], [15, 'Verosaamiset'], [100, '382,20']],
    [[0, '9924 Muut saamiset'], [80, '1,00'], [100, '382,20']],
    [[0, '9923 Katkennut'], [89, '19 .  82'], [100, '382,20']],
    [[0, 'Vastattavaa']],
    [[0, '2351 Osakepääoma'], [100, '382,20']],
  ])
  assert.deepEqual(book.rows, [])
  assert.deepEqual(book.balances, [
    { account: '9925', accountName: 'Verosaamiset', closingCents: 38220, fiscalYear: 2024 },
    { account: '2351', accountName: 'Osakepääoma', closingCents: 38220, fiscalYear: 2024 },
  ])
})

test('JSON manifests and reconciliation counts do not produce postings', () => {
  for (const [payload, type] of [
    [{ company: 'Malli Oy', type: 'Tase-erittely', source_file: '/export/balance.xlsx', sha256: 'a'.repeat(64), account_rows: 312 }, 'export-metadata'],
    [{ type: 'Tase', report_rows: 312, path: '/reports/balance.csv', metadata: { year: 2024 } }, 'export-metadata'],
    [{ original_rows: 18, exported_rows: 18, missing_in_source: [], mismatches: {} }, 'reconciliation'],
    [{ journal_rows: 18, imported_rows: 18, imported_columns: ['ALV', 'ALV-status'], summary: { 2023: 9, 2024: 9 } }, 'reconciliation'],
    [[{ original_rows: 18, exported_rows: 18, only_in_current: [] }], 'reconciliation'],
  ]) {
    const book = readLedgerText(JSON.stringify(payload))
    assert.deepEqual(book.question, { code: 'not-ledger', documentType: type })
    assert.deepEqual(book.rows, [])
    assert.equal(book.statement, undefined)
  }
})

test('Holvi extracts booking dates and gross operations, excluding category subtotals', async () => {
  const workbook = utils.book_new()
  utils.book_append_sheet(workbook, utils.aoa_to_sheet([
    ['Pääkirja'], ['Yhtiön nimi', 'Malli Oy'], ['Y-tunnus', '0123456-7'],
    ['', 'Luokka', 'Arvopäivä', 'Kirjauspäivä', 'Alaluokka', 'Maksaja / Maksun saaja', 'Kuvaus', 'Lisätiedot', 'Brutto'],
    ['Tuloluokat'], ['', 'Luokittelemattomat', '', '', '', '', '', '', '€383.32'],
    ['', '', '5.6.2024', '4.6.2024', 'iban_payment', 'Malli Oy', 'Palvelu', '', '€383.32'],
    ['Menoluokat'], ['', 'Ostot', '', '', '', '', '', '', '-€383.32'],
    ['', '', '5.6.2024', '4.6.2024', 'iban_payment', 'Malli Oy', 'Osto', '', '-€383.32'],
  ]), 'Pääkirja')
  const [book] = await readLedger(new Blob([write(workbook, { type: 'array', bookType: 'xlsx' })]))
  assert.equal(book.question.documentType, 'transaction-register')
  assert.deepEqual(book.rows, [])
  assert.deepEqual(book.transactions.map(row => [row.date, row.category, row.cents]), [
    ['2024-06-04', 'Luokittelemattomat', 38332], ['2024-06-04', 'Ostot', -38332],
  ])
})

test('Pääkirjatilit contains period amounts, with no closing balances', () => {
  const book = readLedgerText(csv([
    ['Kirjanpitoraportin tyyppi', 'Pääkirjatilit'], ['Tositepvm', '1.1.2024 - 31.12.2024'],
    ['', '1.1.2024 - 31.12.2024'], ['0233, Koneet ja kalusto', '7,42'], ['2400, Velat', '-7,42'],
  ]))
  assert.deepEqual(book.period, period)
  assert.deepEqual(book.rows, [])
  assert.deepEqual(book.balances.map(row => [row.account, row.periodCents, row.closingCents]), [
    ['0233', 742, undefined], ['2400', -742, undefined],
  ])
})

test('BALANCE keeps three named EUR columns', async () => {
  const workbook = utils.book_new()
  utils.book_append_sheet(workbook, utils.aoa_to_sheet([
    ['BALANCE'], ['Year', '', '2024', '2023', '2022'], ['', '', 'Finland', 'Estonia', 'Finland'], ['', '', 'EUR', 'EUR', 'EUR'],
    ['Bank', '', 6.41, 2, 1.55, 'Other information'], ['Equity', '', 6.41, 2, 1.55],
  ]), 'Balances')
  const [book] = await readLedger(new Blob([write(workbook, { type: 'array', bookType: 'xlsx' })]))
  assert.deepEqual(book.rows, [])
  assert.deepEqual(book.statement.rows[0].series, [
    { period: '2024 · Finland', cents: 641 }, { period: '2023 · Estonia', cents: 200 }, { period: '2022 · Finland', cents: 155 },
  ])
})

test('amounts and dates inside PDF rows and a one-cell Debit Credit continuation cannot change the header', async () => {
  const book = await pdf([
    [[0, 'Päiväkirja']],
    [[0, 'Nimi'], [18, 'Tositenro'], [32, 'Tositepvm'], [48, 'Tositelaji'], [61, 'Tili'], [82, 'Debet'], [96, 'Kredit'], [112, 'Selite']],
    [[0, 'Firma Oy'], [18, '12'], [32, '05.03.2020'], [48, 'Muistio'], [61, '1910'], [82, '163,20'], [96, '1800,90'], [112, 'Hyväksytty Debit Credit 24% 39,17']],
    [[112, 'Debit Credit']],
    [[0, 'Firma Oy'], [18, '12'], [32, '05.03.2020'], [48, 'Muistio'], [61, '3000'], [82, '1637,70']],
  ])
  balanced(book, [['1910', 'Muistio', '12', 16320, 180090], ['3000', 'Muistio', '12', 163770, 0]])
  assert.match(book.rows[0].description, /39,17 Debit Credit$/)
})

test('EmCe verifies credit-positive trailing opening balances against Loppusaldo', async () => {
  const book = await pdf([
    [[0, 'Pääkirja']],
    [[0, 'Tili'], [13, 'Tilin nimi'], [38, 'Tosite'], [54, 'Pvm'], [72, 'Selite'], [97, 'Debet'], [113, 'Kredit']],
    [[0, '1702'], [13, 'Pankkitili'], [72, 'Tilinavaussaldo'], [97, '80,00']],
    [[38, '1'], [54, '5.3.2024'], [72, 'Maksu'], [97, '20,00']],
    [[72, 'Loppusaldo'], [97, '100,00']],
    [[0, '2251'], [13, 'Edellisten tilikausien voitto'], [72, '80,00 Alkusaldo']],
    [[38, '1'], [54, '5.3.2024'], [72, 'Myynti'], [113, '20,00']],
    [[0, 'Tili 2251 yhteensä'], [72, 'Loppusaldo'], [113, '100,00']],
    [[0, '2280'], [13, 'Muut velat'], [72, '90,00 Alkusaldo']],
  ])
  balanced(book, [['1702', '', '1', 2000, 0], ['2251', '', '1', 0, 2000]])
  assert.deepEqual(book.opening.map(row => [row.account, row.cents]), [['1702', 8000], ['2251', -8000]])
  assert.equal(book.balances.find(row => row.account === '2251').closingCents, -10000)
})

test('a late date in a merged PDF cell is recovered and a money-only row gets a question', async () => {
  const book = await pdf([
    [[0, 'Pääkirja']],
    [[0, 'Tosite'], [28, 'Pvm'], [40, 'Selite'], [95, 'Debet'], [112, 'Kredit']],
    [[0, '1910 Pankkitili']],
    [[0, 'IN.414 EU-palvelut (0%) - 31.10.2022 22175 - Asiakas'], [95, '341,55']],
    [[0, '3000 Myynti']],
    [[0, 'IN.414 EU-palvelut (0%) - 31.10.2022 22175 - Asiakas'], [112, '341,55']],
    [[95, '11,22']],
  ])
  assert.equal(book.rows.length, 2)
  assert.deepEqual(book.rows.map(row => [row.date, row.voucher]), [['2022-10-31', 'IN.414'], ['2022-10-31', 'IN.414']])
  assert.ok(book.summary.balanced)
  assert.equal(book.issues['movement without date, voucher or account'], 1)
})

test('negative credit signs and a space after the sign are read on both sides', () => {
  const book = readLedgerText(csv([
    ['Tosite', 'Pvm', 'Tili', 'Debet', 'Kredit', 'Selite'],
    ['163', '31.12.2017', '1910 Pankkitili', '233.67', '', 'telia'],
    ['163', '31.12.2017', '3000 Myynti', '', '- 233.67', 'telia'],
  ]))
  balanced(book, [['1910', '', '163', 23367, 0], ['3000', '', '163', 0, 23367]])
})

test('HTML exported as xls preserves decimal commas at workbook read time', async () => {
  const rows = [
    ['Tosite', 'Pvm', 'Tili', 'Debet', 'Kredit'],
    ['1', '31.12.2024', '1910', '71,56', ''], ['1', '31.12.2024', '3000', '', '71,56'],
  ]
  const html = '<html><body><table>' + rows.map(row => '<tr>' + row.map(value => '<td>' + value + '</td>').join('') + '</tr>').join('') + '</table></body></html>'
  const [book] = await readLedger(new Blob([html], { type: 'application/vnd.ms-excel' }))
  balanced(book, [['1910', '', '1', 7156, 0], ['3000', '', '1', 0, 7156]])
})

test('Siirto with an explicit posting identity is a movement', () => {
  const book = readLedgerText(csv([
    ['Tili', 'Tosite', 'Pvm', 'Debet', 'Kredit', 'Saldo', 'Selite'],
    ['1702', '1', '31.12.2018', '1 000,00', '', '1 000,00', 'Siirto'],
    ['3000', '1', '31.12.2018', '', '1 000,00', '-1 000,00', 'Siirto'],
  ]))
  balanced(book, [['1702', '', '1', 100000, 0], ['3000', '', '1', 0, 100000]])
})

test('selected accounts, source totals and incomplete files have separate notices', async () => {
  const rows = [
    [[0, 'Pääkirja']],
    [[0, 'Pvm'], [16, 'Tosite'], [29, 'Selite'], [60, 'Debet'], [79, 'Kredit']],
    [[0, '1910 Pankkitili']],
    [[0, '5.3.2024'], [16, '41'], [29, 'Maksu'], [60, '245,67']],
    [[29, 'Yhteensä'], [60, '245,68']],
  ]
  const complete = await pdf(rows)
  assert.equal(complete.rows.length, 1)
  assert.deepEqual(complete.notices, ['selected-accounts', 'source-totals-differ'])
  assert.equal(complete.summary.difference, 24567)
  assert.deepEqual(complete.issues, {})
  const partial = await pdf([[[0, 'Sivu 19(252)']], ...rows])
  assert.deepEqual(partial.notices, ['incomplete-file', 'selected-accounts'])
})

test('the voucher in a merged PDF cell is located by its own column', async () => {
  const book = await pdf([
    [[0, 'Pääkirja']],
    [[0, 'Laji'], [7, 'Selite'], [21, 'Tosite'], [34, 'Pvm'], [95, 'Debet'], [112, 'Kredit']],
    [[0, '1910 Pankkitili']],
    [[0, '202209 Autom.kirjauks 17160900001 01.09.16 Tilikauden tulos'], [95, '574,26']],
    [[0, '3000 Myynti']],
    [[0, '202209 Autom.kirjauks 17160900001 01.09.16 Tilikauden tulos'], [112, '574,26']],
  ])
  balanced(book, [['1910', '202209', '17160900001', 57426, 0], ['3000', '202209', '17160900001', 0, 57426]])
  assert.equal(book.rows[0].date, '2016-09-01')
  assert.match(book.rows[0].description, /Autom.kirjauks.*Tilikauden tulos/)
})

test('explicit debit and credit account columns form two postings per journal line', () => {
  const book = readLedgerText(csv([
    ['Pvm', 'Tosite', 'Debet-tili', 'Kredit-tili', 'Summa'],
    ['31.12.2024', '44', '1910 Pankkitili', '3000 Myynti', '245,67'],
  ]))
  balanced(book, [['1910', '', '44', 24567, 0], ['3000', '', '44', 0, 24567]])
  assert.equal(book.rows[1].accountName, 'Myynti')
})

test('document postings continue after repeated PDF headers on a new page', async () => {
  const header = [[0, 'Tosite'], [30, 'Pvm'], [51, 'Tili'], [89, 'Debet'], [106, 'Kredit'], [123, 'Selite']]
  const book = await pdf([
    [[0, 'Päiväkirja'], [150, 'Sivu 1(2)']],
    header,
    [[0, '44'], [30, '5.3.2024'], [123, 'Asiakas']],
    [[51, '1910 Pankkitili'], [89, '245,67']],
  ], [
    [[0, 'Päiväkirja'], [150, 'Sivu 2(2)']],
    header,
    [[51, '3000 Myynti'], [106, '245,67']],
    [[89, '245,67'], [106, '245,67'], [123, 'Tosite yhteensä']],
  ])
  balanced(book, [['1910', '', '44', 24567, 0], ['3000', '', '44', 0, 24567]])
  assert.equal(book.rows[1].description, 'Asiakas')
})

test('a balance heading takes precedence over two apparent posting rows', async () => {
  const book = await pdf([
    [[0, 'Tase']],
    [[0, 'Pvm'], [16, 'Tosite'], [34, 'Tili'], [70, 'Debet'], [92, 'Kredit']],
    [[0, '5.3.2024'], [16, '44'], [34, '1910'], [70, '245,67']],
    [[0, '5.3.2024'], [16, '44'], [34, '3000'], [92, '245,67']],
  ])
  assert.deepEqual(book.rows, [])
  assert.equal(book.question.documentType, 'financial-statement')
})

test('the English two-line voucher header preserves type and number', async () => {
  const book = await pdf([
    [[0, '64530 VANTAA'], [125, 'General ledger']],
    [[0, 'Date'], [16, 'Doc.'], [27, 'Numb'], [61, 'Debit'], [77, 'Credit'], [96, 'Net'], [112, 'VAT'], [126, 'Description'], [152, 'Balance']],
    [[16, 'Type'], [27, 'er']],
    [[0, 'TILI / ACCOUNT']],
    [[0, '5706 Receivables']],
    [[0, '5.3.2024'], [16, 'PA'], [27, '415'], [61, '335,83'], [77, '5,04'], [96, '330,79']],
    [[0, 'ACCOUNT 3000 Sales']],
    [[0, '5.3.2024'], [16, 'PA'], [27, '415'], [77, '330,79'], [96, '-330,79']],
  ])
  balanced(book, [['5706', 'PA', '415', 33583, 504], ['3000', 'PA', '415', 0, 33079]])
})
