import { cents, dateISO, hasVoucherNumber, issue, norm, signedPosting, summarizeLedger, voucherKey } from './model.ts'
import type { Ledger, OpeningBalance, Posting } from './model.ts'

const amount = /^[+−-]?[\d.]+,\d{2}$/
const accountNumber = /^\d{4,8}$/
const status = /^(?:Kotimaa|EU |Ei ALV|Ei alv|Ulkopuol|Maahantuonti|Käännetty)/i

export function readProcountorText(text: string): Ledger {
  const ledger: Ledger = { format: 'procountor-pdf-text', rows: [], issues: {} }
  const coordinates = text.startsWith('level\tpage_num\t')

  type Field = 'voucher' | 'date' | 'series' | 'account' | 'accountName' | 'amount' | 'vatCents' | 'vatCode' | 'description'
  function posting(words: string[], fields?: (Field | undefined)[]): Posting | null | undefined {
    const dateIndex = words.findIndex((word, i) => i > 0 && /^\d{1,2}\.\d{1,2}\.\d{4}$/.test(word)
      && (fields ? fields[i] === 'date' : /^\d+$/.test(words[i - 1])))
    if (dateIndex < 1) return
    const date = dateISO(words[dateIndex])
    const field = (role: Field) => words.filter((_, i) => fields?.[i] === role).join(' ')
    const voucher = fields ? field('voucher').split(/\s+/).at(-1)! : words[dateIndex - 1]
    const numberIndex = words.findIndex((word, i) => i > dateIndex + 1 && accountNumber.test(word)
      && (fields ? fields[i] === 'account' : i <= dateIndex + 5))
    const amountIndex = words.findIndex((word, i) => i > numberIndex && amount.test(word) && (!fields || fields[i] === 'amount'))
    const value = amountIndex < 0 ? undefined : cents(words[amountIndex])
    if (!date || !/^\d+$/.test(voucher) || numberIndex < 0 || value === undefined) {
      issue(ledger, 'unreadable posting')
      return null
    }
    const series = fields ? field('series') : words.slice(dateIndex + 1, numberIndex).filter(word => !dateISO(word)).join(' ')
    let next = amountIndex + 1
    let vatCents: number | undefined
    if (words[next]?.endsWith('%')) {
      next++
      if (amount.test(words[next] ?? '')) vatCents = cents(words[next++])
      if (words[next]?.endsWith('%')) next++
      if (amount.test(words[next] ?? '')) next++
    }
    const remainder = words.slice(next).join(' ')
    if (fields) vatCents = field('vatCents') ? cents(field('vatCents')) : undefined
    const vatCode = fields ? field('vatCode') : undefined
    const description = fields ? field('description') : remainder
    const row = {
      date, voucher, series, account: words[numberIndex], accountName: fields ? field('accountName') : words.slice(numberIndex + 1, amountIndex).join(' '),
      ...signedPosting(value), vatCents, vatCode: vatCode || (status.test(remainder) ? remainder.split(/\s/)[0] : undefined),
      description, counterparty: words.slice(0, dateIndex - 1).join(' '), opening: norm(series) === 'tilinavaustosite',
    }
    ledger.rows.push(row)
    return row
  }

  if (coordinates) {
    let page = ''
    const lines = new Map<number, { x: number; word: string }[]>()
    function finishPage() {
      const required = ['Tositenro', 'Tositepvm', 'Tili', 'Kp-arvo']
      const header = [...lines].find(([, cells]) => required.every(label => cells.some(cell => cell.word === label)))
      if (!header) return
      const [top, cells] = header
      const roles: Record<string, Field> = {
        Tositenro: 'voucher', Tositepvm: 'date', Tositelaji: 'series', Tili: 'account', Tilin: 'accountName',
        'Kp-arvo': 'amount', ALV: 'vatCents', 'ALV-status': 'vatCode', Vientiselite: 'description',
      }
      const columns = cells.sort((a, b) => a.x - b.x).filter((cell, index) => cell.word !== 'nimi' || cells[index - 1]?.word !== 'Tilin')
      let previous: Posting | undefined
      for (const [y, line] of [...lines].sort(([a], [b]) => a - b)) {
        if (y <= top + 2) continue
        line.sort((a, b) => a.x - b.x)
        const words = line.map(cell => cell.word)
        const fields = line.map(cell => roles[columns.findLast(column => column.x <= cell.x + 3)?.word ?? ''])
        const row = posting(words, fields)
        if (row !== undefined) {
          previous = row ?? undefined
          continue
        }
        if (!previous || words.some(word => /jatkoa|sivulla\.\.\.|yhteensä|sivu/i.test(word))) continue
        for (const role of ['accountName', 'description'] as const) {
          const part = words.filter((_, i) => fields[i] === role).join(' ')
          if (part) previous[role] = `${previous[role] || ''} ${part}`.trim()
        }
      }
    }
    for (const line of text.split('\n')) {
      if (!line.startsWith('5\t')) continue
      const fields = line.trimEnd().split('\t')
      const [, nextPage, , , , , x, y, , , , word] = fields
      if (!word) continue
      if (nextPage !== page) {
        finishPage()
        lines.clear()
        page = nextPage
      }
      const top = Math.round(Number(y))
      const row = lines.get(top) ?? []
      row.push({ x: Number(x), word })
      lines.set(top, row)
    }
    finishPage()
  } else {
    let table = false
    for (const line of text.split(/\r?\n|\f/)) {
      if (/Tositenro.*Tositepvm.*Tili.*Kp-arvo/.test(line)) { table = true; continue }
      if (!table || !line.trim()) continue
      // Use column whitespace to avoid treating dates in the narrative as postings.
      if (!/\d+\s+\d{1,2}\.\d{1,2}\.\d{4}\s+\D/.test(line)) continue
      posting(line.trim().split(/\s+/))
    }
  }
  if (!ledger.rows.length) throw new Error('Unsupported or empty Procountor PDF text layout')
  return ledger
}

/** Reconstruct VAT only from source VAT columns or a one-sided VAT settlement. */
export function procountorVat(rows: Posting[]) {
  const vouchers = new Map<string, Posting[]>()
  for (const row of rows) {
    if (!hasVoucherNumber(row)) continue
    const key = voucherKey(row)
    const group = vouchers.get(key) ?? []
    group.push(row)
    vouchers.set(key, group)
  }
  const added: Posting[] = []
  for (const group of vouchers.values()) {
    const net = group.reduce((sum, row) => sum + row.debit - row.credit, 0)
    if (!net) continue
    const sourceVat = group.reduce((sum, row) => sum + (row.vatCents ?? 0), 0)
    const add = (row: Posting, value: number) => added.push({
      date: row.date, series: row.series, voucher: row.voucher, account: '@input-vat', accountName: 'Vähennettävä arvonlisävero',
      ...signedPosting(value), inferred: true,
    })
    if (sourceVat === -net) {
      for (const row of group) if (row.vatCents) add(row, row.vatCents)
    } else if (norm(group[0].series) === 'alv-laskelma') add(group[0], -net)
  }
  return added
}

/**
 * Procountor prints net amounts with a VAT column. Some exports also print the VAT
 * account postings; when the printed rows already balance, nothing is reconstructed.
 */
export function missingProcountorVat(rows: Posting[], opening: readonly OpeningBalance[] = []) {
  return summarizeLedger(rows, opening).balanced ? [] : procountorVat(rows)
}
