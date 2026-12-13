import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import { makeFixtures, fixturePeriod } from '../../scripts/check-reader-fixtures.mjs'
import { buildReports, readLedger, readLedgerText } from './index.ts'

export function summarize(books, options = {}) {
  const values = {}, statement = {}, anchors = []
  let questions = 0, postings = 0, unbalanced = 0, invalid = 0
  for (const book of books) {
    if (book.rows.length) {
      const report = buildReports(book, options.period ?? book.period ?? fixturePeriod)
      for (const [line, value] of Object.entries(report.values)) values[line] = (values[line] ?? 0) + value
      postings += report.rows.length
      questions += report.questionRows
      unbalanced += report.unbalancedVouchers
      invalid += (book.issues['invalid amount'] ?? 0) + (book.issues['missing account'] ?? 0) + (book.issues['missing date or voucher'] ?? 0)
    }
    for (const row of book.statement?.rows ?? []) if (row.line) statement[row.line] = row.expected
    anchors.push(...(book.statement?.anchors ?? []).map(anchor => anchor.account))
  }
  return { values, statement, anchors, questions, postings, unbalanced, invalid }
}

function expectedValues(actual, expected) {
  assert.deepEqual(Object.fromEntries(Object.keys(expected).map(line => [line, actual[line]])), expected)
}

test('generated reader corpus, including the 36 Kitsas CSV options', async t => {
  for (const fixture of await makeFixtures()) {
    await t.test(fixture.id, async () => {
      const [book, ...other] = await readLedger(fixture.file)
      const result = summarize([book, ...other])
      if (fixture.question) assert.equal(book.question?.code, fixture.question)
      else assert.equal(book.question, undefined)
      if (fixture.expected) {
        expectedValues(result.values, fixture.expected)
        assert.equal(result.invalid, 0)
        if (!fixture.id.startsWith('Easor')) assert.equal(result.unbalanced, 0)
      }
      if (fixture.format) assert.equal(book.format, fixture.format)
      if (fixture.encoding) assert.equal(book.profile?.encoding, fixture.encoding)
      if (fixture.statement) expectedValues(result.statement, fixture.statement)
      if (fixture.anchor) assert.ok(result.anchors.includes(fixture.anchor))
      if (fixture.manual) {
        const { source, headerRow } = book.question.mapping
        assert.ok(book.question.mapping.rows.length > 0)
        const mapped = await readLedger(fixture.file, { mapping: { source, headerRow, columns: fixture.manual } })
        expectedValues(summarize(mapped).values, fixture.mappedExpected)
      }
    })
  }
})

test('maturity and group require a statement breakdown and honor matching account evidence', () => {
  const book = readLedgerText('Date;Voucher;Account;Debit;Credit\n2024-01-03;1;1910 Pankkitili;10;\n2024-01-03;1;265001 Lainat rahoituslaitoksilta;;10')
  const baseline = buildReports(book, fixturePeriod)
  assert.equal(baseline.mapping.get('265001').line, undefined)
  assert.equal(baseline.questionRows, 1)
  const anchored = buildReports(book, fixturePeriod, { anchors: [{ account: '265001', line: 'ltBankDebt' }] })
  assert.equal(anchored.values.ltBankDebt, 1000)
  assert.equal(anchored.balanceDifference, 0)
  const revised = buildReports(book, fixturePeriod, { anchors: [{ account: '265001', line: 'groupDebt' }, { account: '265001', line: 'ltBankDebt' }] })
  assert.equal(revised.questionRows, 1)
})

test('posting dates and monetary punctuation survive vendor-neutral imports', () => {
  const book = readLedgerText('Datum|Verifikation|Konto|Belopp\n3.4.24|1|191 Pankkitili|1\u202f234,56\n3.4.24|1|30000000 Myynti|−1234,56')
  assert.deepEqual(book.rows.map(({ date, debit, credit }) => [date, debit, credit]), [
    ['2024-04-03', 123456, 0], ['2024-04-03', 0, 123456],
  ])
})

test('no file upload or request primitives in the client reader or upload form', async () => {
  const files = ['read', 'pdf', 'table', 'containers', 'text', 'zip', 'xbrl'].map(name => new URL('./' + name + '.ts', import.meta.url))
  files.push(new URL('../components/check/CheckUpload.tsx', import.meta.url))
  for (const file of files) assert.doesNotMatch(await readFile(file, 'utf8'), /\b(?:fetch|XMLHttpRequest|sendBeacon|WebSocket)\s*\(/)
})

test('dimensional XBRL rule keys retain the period, sign and line', async () => {
  const { DOMParser } = await import('@xmldom/xmldom')
  const { buildSbrIndex } = await import('../../scripts/check-reader-sbr.mjs')
  const xmlns = 'xmlns:link="http://www.xbrl.org/2003/linkbase" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:table="http://xbrl.org/2014/table" xmlns:m="urn:fixture"'
  const document = new DOMParser().parseFromString(`<link:linkbase ${xmlns}>
    <link:labelLink><link:loc xlink:label="r" xlink:href="table.xml#row"/>
      <link:label xml:lang="fi" xlink:label="label">Liikevaihto</link:label>
      <link:labelArc xlink:from="r" xlink:to="label"/></link:labelLink>
    <link:definitionLink xlink:role="Tuloslaskelma"><table:table/>
      <table:ruleNode id="row" xlink:label="row">
        <table:concept><table:qname>m:mi53</table:qname></table:concept>
        <table:explicitDimension dimension="m:dim"><table:member><table:qname>m:revenue</table:qname></table:member></table:explicitDimension>
      </table:ruleNode></link:definitionLink></link:linkbase>`, 'application/xml')
  const taxonomy = buildSbrIndex([document.documentElement])
  assert.deepEqual(taxonomy, { 'mi53|dim=revenue': { line: 'revenue' } })
  const xml = `<xbrl xmlns="http://www.xbrl.org/2003/instance" xmlns:m="urn:fixture" xmlns:xbrldi="http://xbrl.org/2006/xbrldi">
    <context id="p"><entity><identifier>fictional</identifier><segment>
      <xbrldi:explicitMember dimension="m:dim">m:revenue</xbrldi:explicitMember></segment></entity>
      <period><startDate>2024-01-01</startDate><endDate>2024-12-31</endDate></period></context>
    <unit id="u"><measure>EUR</measure></unit>
    <m:mi53 contextRef="p" unitRef="u">3.45</m:mi53></xbrl>`
  const [book] = await readLedger(new Blob([xml]), { taxonomy })
  assert.equal(book.statement.rows[0].expected, 345)
  assert.deepEqual(book.period, fixturePeriod)
  assert.equal(book.question, undefined)
  const [unmapped] = await readLedger(new Blob([xml]))
  assert.equal(unmapped.question.code, 'unsupported-taxonomy')
})

test('SBR joins the column metric and row member and reads the declared fiscal year from instant contexts', async () => {
  const { DOMParser } = await import('@xmldom/xmldom')
  const { buildSbrIndex, decodeSbrXml } = await import('../../scripts/check-reader-sbr.mjs')
  const xmlns = 'xmlns:link="http://www.xbrl.org/2003/linkbase" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:table="http://xbrl.org/2014/table" xmlns:m="http://www.suomi.fi/xbrl/crr/dict/met"'
  const table = `<link:linkbase ${xmlns}><link:definitionLink xlink:role="Tuloslaskelma">
    <table:table xlink:label="t"/>
    <table:tableBreakdownArc xlink:from="t" xlink:to="cols" axis="x"/>
    <table:tableBreakdownArc xlink:from="t" xlink:to="rows" axis="y"/>
    <table:breakdownTreeArc xlink:from="cols" xlink:to="current"/>
    <table:breakdownTreeArc xlink:from="rows" xlink:to="income"/>
    <table:ruleNode xlink:label="current"><table:concept><table:qname>m:md103</table:qname></table:concept></table:ruleNode>
    <table:ruleNode id="income" xlink:label="income"><table:explicitDimension dimension="m:MCY">
      <table:member><table:qname>m:x111</table:qname></table:member>
    </table:explicitDimension></table:ruleNode>
  </link:definitionLink></link:linkbase>`
  const labels = `\uFEFF \n<?xml version="1.0" encoding="UTF-16"?>
    <link:linkbase ${xmlns}><link:labelLink>
      <link:loc xlink:label="r" xlink:href="../table.xml#income"/>
      <link:label xml:lang="fi" xlink:label="fi">Liikevoitto (-tappio)</link:label>
      <link:labelArc xlink:from="r" xlink:to="fi"/>
    </link:labelLink></link:linkbase>`
  const parse = (xml, uri) => ({ root: new DOMParser().parseFromString(xml, 'application/xml').documentElement, uri })
  const taxonomy = buildSbrIndex([
    parse(table, 'file:///package/table.xml'),
    parse(decodeSbrXml(Buffer.from(labels, 'utf16le')), 'file:///package/labels/fi.xml'),
  ])
  assert.deepEqual(taxonomy, { 'md103|MCY=x111': { line: 'operatingProfit' } })
  const xml = `<xbrl xmlns="http://www.xbrl.org/2003/instance" ${xmlns} xmlns:xbrldi="http://xbrl.org/2006/xbrldi">
    <context id="p"><entity><identifier>fictional</identifier></entity><period><instant>2024-12-31</instant></period></context>
    <context id="d"><entity><identifier>fictional</identifier></entity><period><instant>2024-12-31</instant></period>
      <scenario><xbrldi:explicitMember dimension="m:MCY">m:x111</xbrldi:explicitMember></scenario></context>
    <unit id="u"><measure>EUR</measure></unit>
    <m:di120 contextRef="p">2024-03-01</m:di120><m:di121 contextRef="p">2024-12-31</m:di121>
    <m:md103 contextRef="d" unitRef="u">-3.45</m:md103></xbrl>`
  const [book] = await readLedger(new Blob([xml]), { taxonomy })
  assert.deepEqual(book.period, { from: '2024-03-01', to: fixturePeriod.to })
  assert.deepEqual(book.statement.rows.map(({ line, expected }) => [line, expected]), [['operatingProfit', -345]])
  assert.equal(book.question, undefined)
  const [wrongMetric] = await readLedger(new Blob([xml.replaceAll('m:md103', 'm:mi53')]), { taxonomy })
  assert.equal(wrongMetric.issues['SBR income fact uses balance metric'], 1)
  assert.equal(wrongMetric.statement.rows.length, 0)
})

test('the PRH harness generates cent-balanced ledgers across both families and formats', async () => {
  const { synthesize } = await import('../../scripts/check-reader-prh.mjs')
  const { encodeJournal } = await import('../../scripts/check-reader-fixtures.mjs')
  const expected = { assets: 600, liabilities: 600, profit: 153, revenue: 200, purchases: -47,
    tradeReceivables: 75, cash: 525, shareCapital: 347, tradeDebt: 100 }
  const statement = Object.entries(expected).map(([line, cents]) => ({ line, expected: cents }))
  for (const family of [0, 1]) {
    const journal = synthesize(statement, fixturePeriod, () => 0.6, family)
    assert.ok(journal?.length)
    for (let variant = 0; variant < 6; variant++) {
      const { file } = encodeJournal(journal, () => (variant + 0.5) / 6, family)
      const parsed = summarize(await readLedger(file))
      expectedValues(parsed.values, expected)
      assert.equal(parsed.unbalanced, 0)
      assert.equal(parsed.questions, 0)
    }
  }
})

test('a debit flag remains an indicator when a separate amount column is present', () => {
  const book = readLedgerText('Date;Voucher;Account;Amount;Debit\n2024-02-01;1;1910 Pankkitili;17;1\n2024-02-01;1;3000 Myynti;17;0')
  assert.equal(book.profile.sign, 'flag')
  assert.deepEqual(book.rows.map(({ debit, credit }) => [debit, credit]), [[1700, 0], [0, 1700]])
})
