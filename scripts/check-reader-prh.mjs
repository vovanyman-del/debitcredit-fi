// Synthetic double-entry journals for the reader tests only. No PRH downloads.
// The small fixture is a direct snapshot by Finnish label from DCPRO_ACCOUNTS.
import { readFileSync } from 'node:fs'

const numbers = JSON.parse(readFileSync(new URL('../fixtures/check/dcpro-accounts.json', import.meta.url), 'utf8'))
const names = {
  cash: ['Pankkitili 1', 'Pankkitili 2'],
  tradeReceivables: ['Myyntisaamiset', 'Myyntisaamiset 2'],
  tradeDebt: ['Ostovelat', 'Ostovelat 2'],
  shareCapital: ['Osakepääoma', 'Osakepääoma'],
  revenue: ['Myynti', 'Myynti 2'],
  purchases: ['Ostot', 'Ostot 2'],
}

export function account(line, family = 0) {
  const name = names[line]?.[family]
  if (!numbers[name]) throw new RangeError('Missing test account for ' + line)
  // The secondary series has no unique chart signal. Spell out maturity as in a report.
  return { number: numbers[name], name: family && line === 'tradeDebt' ? 'Lyhytaikainen ' + name : name }
}

const assets = new Set(['cash', 'tradeReceivables'])
const date = day => new Date(day).toISOString().slice(0, 10)

// Reconstruct one possible journal from a balanced set of leaf values. The control
// totals are never posted. Each voucher pairs one debit with exactly one credit.
export function synthesize(statement, period, random = Math.random, family = 0) {
  const begin = Date.parse(period.from)
  const days = (Date.parse(period.to) - begin) / 86400000
  if (!Number.isInteger(days) || days < 0) throw new RangeError('Invalid period')
  const debit = [], credit = []
  const rows = []
  for (const { line, expected } of statement) {
    if (!Number.isSafeInteger(expected)) throw new TypeError('Expected integer cents')
    if (['assets', 'liabilities', 'profit'].includes(line) || !expected) continue
    const signed = assets.has(line) ? expected : -expected
    const queue = signed > 0 ? debit : credit
    queue.push({ ...account(line, family), remaining: Math.abs(signed) })
  }
  while (debit.length && credit.length) {
    const value = Math.min(debit[0].remaining, credit[0].remaining)
    const voucher = 1 + rows.length / 2
    const day = date(begin + Math.floor(random() * (days + 1)) * 86400000)
    for (const side of [debit, credit]) {
      const first = side[0]
      rows.push({ date: day, voucher, number: first.number, name: first.name,
        debit: side === debit ? value : 0, credit: side === credit ? value : 0 })
      first.remaining -= value
      if (!first.remaining) side.shift()
    }
  }
  if (debit.length || credit.length) throw new RangeError('Unbalanced synthetic statement')
  return rows
}
