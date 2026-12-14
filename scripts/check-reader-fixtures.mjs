// Reconstructed synthetic corpus. The production reader is never invoked when
// creating fixtures. Amounts and expected totals are separate, integer-cent inputs.
import { account } from './check-reader-prh.mjs'
import { decimal, journalFile } from './check-progress-fixture.mjs'

export const fixturePeriod = { from: '2024-01-01', to: '2024-12-31' }

export function encodeJournal(rows, random = Math.random, family = 0) {
  const format = ['csv', 'json', 'xlsx', 'xls', 'ods', 'pdf'][Math.floor(random() * 6)]
  const file = journalFile(format, rows)
  return { file, format: format === 'json' ? 'kitsas-json' : format, name: file.name, family }
}

const entries = [
  ['2024-03-19', 1, 'cash', 2599], ['2024-03-19', 1, 'revenue', -2599],
  ['2024-05-04', 2, 'purchases', 601], ['2024-05-04', 2, 'cash', -601],
].map(([date, voucher, line, amount]) => ({
  date, voucher, ...account(line), debit: Math.max(amount, 0), credit: Math.max(-amount, 0),
}))
const expected = { assets: 1998, liabilities: 1998, cash: 1998, revenue: 2599, purchases: -601, profit: 1998 }

function kitsas(separator, encoding, point, split) {
  const header = ['Tunniste', 'Pvm', 'Tili', 'Tilinimi', ...(split ? ['Debet', 'Kredit'] : ['Summa']), 'Selite']
  const rows = entries.map(({ date, voucher, number, name, debit, credit }) => [
    voucher, date, number, name,
    ...(split ? [debit ? decimal(debit, point) : '', credit ? decimal(credit, point) : ''] : [decimal(debit - credit, point)]),
    'Päiväkirja, erä ' + voucher,
  ])
  const quote = value => '"' + String(value).replaceAll('"', '""') + '"'
  const text = [header, ...rows].map(row => row.map(quote).join(separator)).join('\r\n')
  // Only letters in the Latin-1 subset are used for the single-byte sample.
  const bytes = encoding === 'utf-16le' ? Buffer.from('\uFEFF' + text, 'utf16le')
    : Buffer.from(text, encoding === 'windows-1252' ? 'latin1' : 'utf8')
  return {
    id: ['Kitsas', JSON.stringify(separator), encoding, point, split ? 'two columns' : 'signed'].join(' '),
    file: new File([bytes], 'viennit.csv'), expected, encoding,
    format: separator === '\t' ? 'kitsas-tsv' : 'csv',
  }
}

function textFixture(id, name, rows, checks) {
  return { id, name, file: new File([rows.join('\r\n')], name), ...checks }
}

export function makeFixtures() {
  const files = []
  // 3 delimiters × 3 encodings × 2 decimal marks × 2 posting layouts.
  for (const separator of [';', ',', '\t']) {
    for (const encoding of ['utf-8', 'utf-16le', 'windows-1252']) {
      for (const point of ['.', ',']) for (const split of [true, false]) {
        files.push(kitsas(separator, encoding, point, split))
      }
    }
  }
  for (let variant = 0; variant < 6; variant++) {
    const encoded = encodeJournal(entries, () => (variant + 0.5) / 6)
    files.push({ id: 'Posting rows in ' + encoded.format, ...encoded, expected })
  }
  const amount = row => decimal(row.debit - row.credit, ',')
  const revenue = account('revenue')
  files.push(textFixture('Statement with comparative period and supporting account', 'tuloslaskelma.csv', [
    'Tuloslaskelma;31.12.2024;31.12.2023',
    'Liikevaihto;25,99;24,40',
    revenue.number + ' ' + revenue.name + ';25,99;24,40',
    'Ostot tilikauden aikana;-6,01;-8,40',
    'Tilikauden voitto (tappio);19,98;16,00',
  ], { anchor: revenue.number, statement: { revenue: 2599, purchases: -601, profit: 1998 } }))
  const sie = ['#FLAGGA 0', '#FORMAT PC8', '#SIETYP 4', '#RAR 0 20240101 20241231']
  for (const { number, name } of [account('cash'), revenue, account('purchases')]) {
    sie.push('#KONTO ' + number + ' "' + name + '"')
  }
  for (let index = 0; index < entries.length; index += 2) {
    const { voucher, date } = entries[index]
    sie.push('#VER A ' + voucher + ' ' + date.replaceAll('-', ''), '{')
    for (const row of entries.slice(index, index + 2)) {
      sie.push('#TRANS ' + row.number + ' {} ' + decimal(row.debit - row.credit))
    }
    sie.push('}')
  }
  files.push(textFixture('SIE4 voucher groups', 'synthetic.se', sie, { format: 'sie4', encoding: 'cp437', expected }))
  files.push(textFixture('Procountor signed postings', 'paivakirja.csv', [
    'Kirjanpitoraportin tyyppi;Päiväkirja',
    'Tositenro;Tositepvm;Tositelaji;Tili;Tilin nimi;Kp-arvo',
    ...entries.map(row => [row.voucher, row.date, 'Muistio', row.number, row.name, amount(row)].join(';')),
  ], { format: 'procountor-csv', expected }))
  files.push(textFixture('Fennoa journal', 'ledger_01.01.2024-31.12.2024.csv', [
    'Account number;Account name;Date;Debit;Credit;Statement series;Statement number;Start balance',
    ...entries.map(row => [row.number, row.name, row.date, decimal(row.debit), decimal(row.credit), 'A', row.voucher, ''].join(';')),
  ], { format: 'fennoa-csv', expected }))
  files.push(textFixture('Manual choice between three amount fields', 'ambiguous.csv', [
    'Date;Voucher;Account;Local;Gross;Converted',
    ...entries.map(row => [row.date, row.voucher, row.number + ' ' + row.name, amount(row),
      decimal(2 * (row.debit - row.credit)), decimal(3 * (row.debit - row.credit))].join(';')),
  ], { question: 'columns', manual: { date: 0, voucher: 1, account: 2, amount: 3 }, mappedExpected: expected }))
  files.push(textFixture('Kitsas voucher index without postings', 'tositteet.tsv', [
    '2\t42\t2024-03-04\t210\t100\t3.95\t\tTest\t2\t1',
  ], { format: 'kitsas-tsv', question: 'no-postings' }))
  files.push(textFixture('Unknown JSON', 'unrelated.json', ['{"document":"fictional"}'], { question: 'unreadable' }))
  files.push(textFixture('XBRL named concepts, current year', 'example.xbrl', [
    '<xbrl xmlns="http://www.xbrl.org/2003/instance" xmlns:m="urn:synthetic">',
    '<context id="p"><entity><identifier>fictional</identifier></entity><period>',
    '<startDate>2024-01-01</startDate><endDate>2024-12-31</endDate></period></context>',
    '<unit id="u"><measure>EUR</measure></unit>',
    '<m:Revenue contextRef="p" unitRef="u">25.99</m:Revenue>',
    '<m:ProfitLoss contextRef="p" unitRef="u">19.98</m:ProfitLoss></xbrl>',
  ], { format: 'xbrl', statement: { revenue: 2599, profit: 1998 } }))
  return files
}
