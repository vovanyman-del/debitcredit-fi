import assert from 'node:assert/strict'
import test from 'node:test'
import { deflateRawSync, crc32 } from 'node:zlib'
import { buildReports, checkLedger, compareStatement, readLedger, readLedgerText, readStatement } from './index.ts'

const period = { from: '2024-01-01', to: '2024-12-31' }
const headers = 'Date;Voucher;Series;Account number;Account name;Debit;Credit;Description'

function zip(name, csv) {
  const filename = Buffer.from(name), body = Buffer.from(csv), compressed = deflateRawSync(body)
  const local = Buffer.alloc(30), central = Buffer.alloc(46), end = Buffer.alloc(22)
  local.writeUInt32LE(0x04034b50, 0)
  central.writeUInt32LE(0x02014b50, 0)
  central.writeUInt16LE(8, 10)
  central.writeUInt32LE(crc32(body), 16)
  central.writeUInt32LE(compressed.length, 20)
  central.writeUInt32LE(body.length, 24)
  local.writeUInt16LE(filename.length, 26)
  central.writeUInt16LE(filename.length, 28)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(1, 8)
  end.writeUInt16LE(1, 10)
  end.writeUInt32LE(central.length + filename.length, 12)
  end.writeUInt32LE(local.length + filename.length + compressed.length, 16)
  return new Blob([local, filename, compressed, central, filename, end])
}

test('CSV preserves quoted text and integer cents and reports invalid rows', () => {
  const book = readLedgerText(`${headers}\r\n29.2.2024;1;A;1910;Pankkitili;1 234,56;;"First; \"\"line\"\"\nsecond"\r\n30.2.2024;2;A;1910;Pankkitili;20,00;;Bad date`)
  assert.equal(book.format, 'csv')
  assert.equal(book.rows[0].date, '2024-02-29')
  assert.equal(book.rows[0].debit, 123456)
  assert.equal(book.rows[0].description, 'First; "line"\nsecond')
  assert.equal(book.issues['missing date or voucher'], 1)
})

test('Fennoa ZIP reads only ledger CSV and preserves the export period', async () => {
  const file = zip('ledger_01.10.2023-30.09.2024.csv', 'Account number;Account name;Date;Debit;Credit;Vat code;Description;Statement series;Statement number;Start balance;End balance\n1910;Pankkitili;2.10.2023;2,25;;A;Payment;BN;1;10,00;12,25')
  const [book] = await readLedger(file)
  assert.equal(book.format, 'fennoa-zip')
  assert.deepEqual(book.period, { from: '2023-10-01', to: '2024-09-30' })
  assert.equal(book.rows[0].vatCode, 'A')
  assert.equal(book.opening[0].cents, 1000)
  const [unreadable] = await readLedger(zip('attachment.txt', 'irrelevant'))
  assert.equal(unreadable.question?.code, 'unreadable')
})

test('Procountor recovers source VAT while retaining original postings', () => {
  const book = readLedgerText(['Kirjanpitoraportin tyyppi;Päiväkirja',
    'Tositenro;Tositepvm;Tositelaji;Tili;Tilin nimi;Kp-arvo;ALV;ALV-status;Vientiselite',
    '1;2.1.2024;Ostolasku;4000;Ostot;100,00;25,50;Kotimaa;Test',
    '1;2.1.2024;Ostolasku;2870;Ostovelat;-125,50;;;Test',
    '2;2.1.2024;Muistio;1910;Pankkitili;13,00;;;Test'].join('\n'))
  const report = buildReports(book, period)
  assert.equal(book.rows.length, 3)
  assert.equal(report.rawDebitCredit, -1250)
  assert.equal(report.inferred[0].debit, 2550)
  assert.equal(report.inferred[0].inferred, true)
  assert.equal(report.debitCredit, 1300)
  assert.equal(report.unbalancedVouchers, 1)
})

test('PDF text-layer adapter parses signed Procountor postings', async () => {
  const [book] = await readLedger(new Blob(['%PDF-1.7']), {
    extractPdfText: async () => 'Nimi  Tositenro  Tositepvm  Tositelaji  Tili  Tilin nimi  Kp-arvo\n   11  03.02.2024  Muistio  1910  Pankkitili  -12,34',
  })
  assert.equal(book.format, 'procountor-pdf-text')
  assert.equal(book.rows[0].credit, 1234)
})

test('Kitsas reads nested postings and distinguishes a voucher index from a ledger', () => {
  const ledger = readLedgerText('[{"tunniste":4,"tyyppi":1,"pvm":"2024-03-04","viennit":[{"tili":1910,"debet":"3.95","alvkoodi":0}]}]', { accountNames: { 1910: 'Pankkitili' } })
  assert.equal(ledger.rows[0].voucher, '4')
  assert.equal(ledger.rows[0].accountName, 'Pankkitili')
  assert.equal(ledger.rows[0].vatCode, '0')
  const tsv = readLedgerText('2\t42\t2024-03-04\t210\t100\t3.95\t\tTest\t2\t1')
  assert.equal(tsv.format, 'kitsas-tsv')
  assert.equal(tsv.rows.length, 0)
  assert.ok(tsv.issues['voucher index has no accounts or debit/credit'])
  const postings = readLedgerText('Tunniste\tPvm\tTili\tDebet\tKredit\tAlvkoodi\n4\t2024-03-04\t1910\t3.95\t\t0')
  assert.equal(postings.rows[0].debit, 395)
})

test('PMA report separates opening capital from period profit and uses source anchors', () => {
  const book = readLedgerText(`${headers}\n${[
    '2024-01-01;1;Opening;1910;Pankkitili;40;;Opening',
    '2024-01-01;1;Opening;2000;Osakepääoma;;40;Opening',
    '2024-01-02;2;Sales;1910;Pankkitili;10;;Sale',
    '2024-01-02;2;Sales;3145;Custom line;;10;Sale',
  ].join('\n')}`)
  const statement = readStatement('Tuloslaskelma\nLiikevaihto                        10,00      7,00\n  3145 Custom line                 10,00      7,00\nLiiketoiminnan muut tuotot                    5,00\nTilikauden voitto (tappio)         10,00     12,00')
  const report = buildReports(book, period, { anchors: statement.anchors })
  assert.equal(report.mapping.get('3145').confidence, 'anchor')
  assert.equal(report.values.profit, 1000)
  assert.equal(report.values.assets, 5000)
  assert.equal(report.values.liabilities, 5000)
  assert.equal(report.equityDifference, 0)
  const result = compareStatement(report.values, statement.rows)
  assert.deepEqual(result.map(row => row.difference), [0, 0, 0])
})

test('ledger checks use voucher groups and series and explicit closing balances', () => {
  const ledger = readLedgerText(`${headers}\n${[
    '2024-01-05;1;A;1910;Pankkitili;;5;Payment', '2024-01-05;1;A;1777;Selvittelytili;5;;Payment',
    '2024-01-05;3;A;1910;Pankkitili;;5;Payment', '2024-01-05;3;A;1777;Selvittelytili;5;;Payment',
    '2024-02-02;2;B;2939;Arvonlisävero;;1;VAT', '2024-02-02;2;B;1910;Pankkitili;1;;VAT',
  ].join('\n')}`)
  const report = buildReports(ledger, period)
  const checks = checkLedger(report.movements, report.closing)
  assert.equal(checks.duplicateGroups.length, 1)
  assert.deepEqual(checks.gaps, [{ series: 'A', from: 2, to: 2 }])
  assert.equal(checks.negativeBanks.length, 1)
  assert.equal(checks.vatBalances.length, 1)
  assert.equal(checks.clearingBalances.length, 1)
})

test('account-section Procountor CSV uses the account heading', () => {
  const book = readLedgerText('Kirjanpitoraportin tyyppi;Pääkirja\nTositenro;Tositepvm;Tositelaji;Kp-arvo\n1910;Pankkitili\n5;3.3.2024;Muistio;10,00\nYhteensä;;;10,00')
  assert.equal(book.format, 'procountor-csv')
  assert.equal(book.rows[0].account, '1910')
  assert.equal(book.rows[0].accountName, 'Pankkitili')
  assert.equal(book.rows.length, 1)
})
