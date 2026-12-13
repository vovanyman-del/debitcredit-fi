import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildReports, readLedger, readLedgerText } from './index.ts'

// Regressions found on the real corpus after round 4. All values are synthetic.
const period = { from: '2024-01-01', to: '2024-12-31' }
const fixed = rows => rows.map(row => row.reduce((line, [x, value]) => line.padEnd(x) + value, '')).join('\n')
const pdf = async (...pages) => (await readLedger(new Blob(['%PDF-1.4']), {
  extractPdfText: async () => pages.map(page => typeof page === 'string' ? page : fixed(page)).join('\f'),
}))[0]
const entries = book => book.rows.map(row => [row.account, row.series, row.voucher, row.debit, row.credit])

test('Procountor VAT is not reconstructed when the printed VAT postings already balance the book', () => {
  const book = readLedgerText(['Kirjanpitoraportin tyyppi;Päiväkirja',
    'Tositenro;Tositepvm;Tositelaji;Tili;Tilin nimi;Kp-arvo;ALV;ALV-status;Vientiselite',
    '1;2.1.2024;Ostolasku;4000;Ostot;100,00;24,00;Kotimaa;Test',
    '1;2.1.2024;Ostolasku;2870;Ostovelat;-124,00;;;Test',
    '2;31.1.2024;Muistio;1763;ALV-saaminen;24,00;;;Test'].join('\n'))
  assert.equal(book.rows.length, 3)
  assert.equal(book.summary.balanced, true)
  assert.equal(book.summary.source, undefined)
  const report = buildReports(book, period)
  assert.deepEqual(report.inferred, [])
  assert.equal(report.summary.difference, 0)
})

test('a wrapped "tunnus nro" label does not stop the date column from being found', async () => {
  const book = await pdf([
    [[0, 'Pääkirja']],
    [[0, 'Tili'], [8, 'Osasto'], [18, 'Tositelaji'], [32, 'Tosite'], [50, 'Vientiselite'], [80, 'Debet'], [95, 'Kredit']],
    [[18, 'tunnus nro']],
    [[0, '1551 Ennakkomaksut'], [50, 'Alkusaldo'], [80, '0,00']],
    [[18, 'PA 5'], [32, '22.07.2024 5'], [50, 'Ennakkomaksu'], [80, '244,25'], [95, '0,00']],
    [[0, '1910 Pankkitili'], [50, 'Alkusaldo'], [80, '0,00']],
    [[18, 'PA 5'], [32, '22.07.2024 5'], [50, 'Ennakkomaksu'], [80, '0,00'], [95, '244,25']],
  ])
  assert.deepEqual(book.rows.map(row => [row.account, row.date, row.debit, row.credit]),
    [['1551', '2024-07-22', 24425, 0], ['1910', '2024-07-22', 0, 24425]])
  assert.equal(book.summary.balanced, true)
})

test('liability balances printed credit-positive are turned debit-positive by their movements', async () => {
  const book = await pdf([
    [[0, 'Pääkirja']],
    [[0, 'Tili'], [8, 'Osasto'], [18, 'Tositelaji'], [32, 'Päivämäärä'], [46, 'Tosite'], [56, 'Vientiselite'], [80, 'Debet'], [95, 'Kredit']],
    [[0, '1910 Pankkitili'], [56, 'Alkusaldo'], [80, '200,00']],
    [[18, 'PA'], [32, '5.3.2024'], [46, '1'], [56, 'Lyhennys'], [80, '0,00'], [95, '50,00']],
    [[56, 'Loppusaldo'], [80, '150,00']],
    [[0, '2721 Lainat'], [56, 'Alkusaldo'], [80, '200,00']],
    [[18, 'PA'], [32, '5.3.2024'], [46, '1'], [56, 'Lyhennys'], [80, '50,00'], [95, '0,00']],
    [[56, 'Loppusaldo'], [80, '150,00']],
  ])
  assert.deepEqual(entries(book), [['1910', 'PA', '1', 0, 5000], ['2721', 'PA', '1', 5000, 0]])
  assert.deepEqual(book.opening.map(row => [row.account, row.cents]), [['1910', 20000], ['2721', -20000]])
  assert.equal(book.summary.balanced, true)
  assert.equal(book.notices, undefined)
})

test('a description ending in Alkusaldo after a voucher number stays a posting', async () => {
  const book = await pdf([
    [[0, 'Pääkirja']],
    [[0, 'Tili'], [8, 'Osasto'], [18, 'Tositelaji'], [32, 'Päivämäärä'], [46, 'Tosite'], [56, 'Vientiselite'], [80, 'Debet'], [95, 'Kredit']],
    [[0, '2981 Velka'], [56, 'Alkusaldo'], [80, '0,00']],
    [[18, 'KU'], [32, '31.10.2024'], [46, '1 Alkusaldo'], [80, '309,16'], [95, '0,00']],
    [[0, '1910 Pankkitili'], [56, 'Alkusaldo'], [80, '0,00']],
    [[18, 'KU'], [32, '31.10.2024'], [46, '1'], [56, 'Maksu'], [80, '0,00'], [95, '309,16']],
  ])
  assert.deepEqual(entries(book).map(row => row.slice(0, 1).concat(row.slice(3))), [['2981', 30916, 0], ['1910', 0, 30916]])
  assert.equal(book.summary.balanced, true)
})

test('a grouped journal page that continues a voucher with account lines keeps its header', async () => {
  const header = [
    [[0, 'Päiväkirja']],
    [[0, 'Tosite'], [12, 'Tili'], [60, 'Selite']],
    [[12, 'Päiväys'], [40, 'ALV'], [60, 'Laskentakohde'], [90, 'Debet'], [102, 'Kredit']],
  ]
  const book = await pdf([
    ...header,
    [[0, 'GL.3'], [12, '2024-09-30'], [60, 'Avaus']],
    [[12, '1910 Pankkitili'], [90, '100.00']],
  ], [
    ...header,
    [[12, '2001 Osakepääoma'], [102, '100.00']],
  ])
  assert.deepEqual(entries(book), [['1910', '', 'GL.3', 10000, 0], ['2001', '', 'GL.3', 0, 10000]])
  assert.equal(book.summary.balanced, true)
})

test('a voucher line may print its number in the column next to the voucher column', async () => {
  const book = await pdf([
    [[0, 'Tositepäiväkirja']],
    [[0, 'Tositenro'], [12, 'Tapnro'], [20, 'Tappvm'], [30, 'Tositepvm'], [42, 'Tili'], [50, 'Tositteen selite'], [80, 'Debet'], [95, 'Kredit']],
    [[12, '7'], [30, '31.07.2024'], [50, 'Alv-laskelma']],
    [[42, '2939'], [50, 'Verotili'], [80, '15,00']],
    [[42, '2991'], [50, 'Ostojen ALV'], [95, '15,00']],
  ])
  assert.deepEqual(entries(book), [['2939', '', '7', 1500, 0], ['2991', '', '7', 0, 1500]])
  assert.equal(book.rows[0].date, '2024-07-31')
})

test('amounts printed with a space after the decimal comma are read', async () => {
  const book = await pdf([
    [[0, 'Pääkirja']],
    [[0, 'Tili'], [8, 'Osasto'], [18, 'Tositelaji'], [32, 'Päivämäärä'], [46, 'Tosite'], [56, 'Vientiselite'], [80, 'Debet'], [95, 'Kredit']],
    [[0, '1759 Lainasaamiset'], [56, 'Alkusaldo'], [80, '0, 00']],
    [[18, 'PÄ'], [32, '28. 6. 2024'], [46, '23'], [56, 'Laina'], [80, '100, 00'], [95, '0, 00']],
    [[0, '1910 Pankkitili'], [56, 'Alkusaldo'], [80, '0, 00']],
    [[18, 'PÄ'], [32, '28. 6. 2024'], [46, '23'], [56, 'Laina'], [80, '0, 00'], [95, '100, 00']],
  ])
  assert.deepEqual(entries(book), [['1759', 'PÄ', '23', 10000, 0], ['1910', 'PÄ', '23', 0, 10000]])
  assert.equal(book.summary.balanced, true)
})

test('an empty journal with only a zero total asks for another export, not for columns', async () => {
  const book = await pdf([
    [[0, 'Päiväkirja']],
    [[0, 'Tosite'], [12, 'Tili'], [60, 'Selite']],
    [[12, 'Päiväys'], [40, 'ALV'], [60, 'Laskentakohde'], [90, 'Debet'], [102, 'Kredit']],
    [[0, 'Kaikki tositelajit yhteensä'], [90, '0.00'], [102, '0.00']],
  ])
  assert.deepEqual(book.rows, [])
  assert.equal(book.question?.code, 'no-postings')
})

test('a Procountor journal whose PDF text comes column by column asks for another export', async () => {
  const columnWise = [
    [[0, 'Pääkirja'], [60, 'Malli Oy']],
    [[0, 'Nimi'], [30, 'Nimi']],
    [[0, 'Tositenro'], [30, 'Tositenro']],
    [[0, '44 45 46'], [30, '47 48']],
    [[0, 'Kp-arvo'], [30, 'Kp-arvo']],
    [[0, '1500,00 1200,00 -2700,00'], [30, '15,00 -15,00']],
  ]
  const book = await pdf(columnWise, columnWise)
  assert.deepEqual(book.rows, [])
  assert.equal(book.question?.code, 'no-postings')
})

test('a cross-reference line with an amount under a voucher does not end the voucher', async () => {
  const book = await pdf([
    [[0, 'Tositepäiväkirja']],
    [[0, 'Tositenro'], [12, 'Tapnro'], [20, 'Tappvm'], [30, 'Tositepvm'], [42, 'Tili'], [50, 'Tilin nimi'], [80, 'Debet'], [95, 'Kredit']],
    [[12, '7'], [30, '31.07.2024'], [50, 'Alv-laskelma']],
    [[42, '2939'], [50, 'Verotili'], [80, '15,00']],
    [[42, '2939'], [50, '*2 15,00 D']],
    [[42, '2991'], [50, 'Ostojen ALV'], [95, '15,00']],
  ])
  assert.deepEqual(entries(book), [['2939', '', '7', 1500, 0], ['2991', '', '7', 0, 1500]])
})

test('a wrapped description that starts with a long number does not open an account section', async () => {
  const book = await pdf([
    [[0, 'Pääkirja']],
    [[0, 'Tili'], [8, 'Osasto'], [18, 'Tositelaji'], [32, 'Päivämäärä'], [46, 'Tosite'], [56, 'Vientiselite'], [90, 'Debet'], [105, 'Kredit']],
    [[0, '1551 Ennakkomaksut'], [56, 'Alkusaldo'], [90, '0,00']],
    [[18, 'KA'], [32, '18.01.2024'], [46, '8'], [56, 'Ennakkomaksu'], [90, '0,00'], [105, '292,64']],
    [[56, '1929567 (18.1.2024) Vakuutus']],
    [[18, 'PA'], [32, '18.01.2024'], [46, '8'], [56, 'Ennakkomaksu'], [90, '292,64'], [105, '0,00']],
    [[56, 'Yhteensä'], [90, '292,64'], [105, '292,64']],
    [[56, 'Loppusaldo'], [90, '0,00']],
  ])
  assert.deepEqual(book.rows.map(row => row.account), ['1551', '1551'])
  assert.equal(book.notices?.includes('source-totals-differ'), false)
})
