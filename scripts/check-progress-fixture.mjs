// In-memory, fictional vouchers. The normal PDF, workbook, text and JSON
// decoders process these files, including cancellation after a page boundary.
import { utils, write } from 'xlsx'
import { account } from './check-reader-prh.mjs'

export function journalRows(count) {
  if (!Number.isSafeInteger(count) || count < 0 || count % 2) throw new RangeError('Expected pairs of postings')
  const rows = []
  for (let voucher = 1; voucher <= count / 2; voucher++) {
    const date = new Date(Date.UTC(2024, 0, 1 + (voucher - 1) % 366)).toISOString().slice(0, 10)
    const cents = 100 + (voucher * 47) % 30000
    const [left, right] = voucher % 2 ? ['cash', 'revenue'] : ['purchases', 'cash']
    rows.push({ date, voucher, ...account(left), debit: cents, credit: 0 },
      { date, voucher, ...account(right), debit: 0, credit: cents })
  }
  return rows
}

export function decimal(cents, point = '.') {
  if (!Number.isSafeInteger(cents)) throw new TypeError('Expected integer cents')
  const digits = String(Math.abs(cents)).padStart(3, '0')
  return (cents < 0 ? '-' : '') + digits.slice(0, -2) + point + digits.slice(-2)
}

// PDF object construction as in src/check/reader-layouts.test.mjs, with 80 rows per page.
function pdf(pages) {
  const literal = text => [...String(text)].map(char => {
    const code = char === '€' ? 128 : char.charCodeAt(0)
    return code >= 127 ? '\\' + code.toString(8).padStart(3, '0') : char.replace(/[\\()]/g, '\\$&')
  }).join('')
  const streams = pages.map(rows => rows.map((row, i) => row.map(([x, value]) =>
    `BT /F1 8 Tf ${x} ${812 - i * 9.5} Td (${literal(value)}) Tj ET`).join('\n')).join('\n'))
  const font = pages.length + 3
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${3 + i} 0 R`).join(' ')}] >>`,
    ...pages.map((_, i) => `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 ${font} 0 R >> >> /Contents ${font + 1 + i} 0 R >>`),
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


function documentPages(table) {
  const x = [25, 115, 182, 241, 423, 503]
  const pages = []
  for (let start = 1; start < table.length; start += 80) {
    const page = [table[0], ...table.slice(start, start + 80)]
    pages.push(page.map(row => row.flatMap((cell, i) => cell === '' ? [] : [[x[i], cell]])))
  }
  return pdf(pages)
}

function kitsas(rows) {
  const groups = new Map()
  for (const { date, voucher, number, name, debit, credit } of rows) {
    if (!groups.has(voucher)) groups.set(voucher, { tunniste: voucher, pvm: date, viennit: [] })
    groups.get(voucher).viennit.push({ tili: number, tilinimi: name, debet: decimal(debit), kredit: decimal(credit) })
  }
  return JSON.stringify({ tositteet: [...groups.values()] })
}

export function journalFile(format, rows) {
  const table = [['Pvm', 'Tosite', 'Tili', 'Tilin nimi', 'Debet', 'Kredit'],
    ...rows.map(({ date, voucher, number, name, debit, credit }) =>
      [date, String(voucher), number, name, debit ? decimal(debit, ',') : '', credit ? decimal(credit, ',') : ''])]
  let body
  if (format === 'pdf') body = documentPages(table)
  else if (format === 'csv') body = table.map(row => row.join(';')).join('\n')
  else if (format === 'json') body = kitsas(rows)
  else if (['xlsx', 'xls', 'ods'].includes(format)) {
    const workbook = utils.book_new()
    utils.book_append_sheet(workbook, utils.aoa_to_sheet(table), 'Päiväkirja')
    body = write(workbook, { type: 'array', bookType: format === 'xls' ? 'biff8' : format })
  } else throw new RangeError('Unknown format ' + format)
  return new File([body], 'paivakirja.' + format)
}
