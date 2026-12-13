import { hasVoucherNumber, norm, voucherKey } from './model.ts'
import type { OpeningBalance, Posting } from './model.ts'

export function checkLedger(rows: readonly Posting[], closing: readonly OpeningBalance[]) {
  const vouchers = new Map<string, { first: Posting; debit: number; credit: number; counterparty?: string; description?: string }>()
  const sequences = new Map<string, Set<number>>()
  for (const row of rows) {
    if (row.opening || row.inferred || !hasVoucherNumber(row)) continue
    const key = voucherKey(row)
    const group = vouchers.get(key) ?? { first: row, debit: 0, credit: 0 }
    group.debit += row.debit
    group.credit += row.credit
    group.counterparty ||= row.counterparty
    group.description ||= row.description
    vouchers.set(key, group)
    if (!/^\d+$/.test(row.voucher) || !Number.isSafeInteger(Number(row.voucher))) continue
    const series = sequences.get(row.series) ?? new Set<number>()
    series.add(Number(row.voucher))
    sequences.set(row.series, series)
  }
  const fingerprints = new Map<string, Posting[]>()
  for (const group of vouchers.values()) {
    const description = norm(group.counterparty || group.description || '')
    const amount = Math.max(Math.abs(group.debit), Math.abs(group.credit))
    if (!description || !amount) continue
    const key = JSON.stringify([group.first.date, amount, description])
    const matches = fingerprints.get(key) ?? []
    matches.push(group.first)
    fingerprints.set(key, matches)
  }
  const gaps: { series: string; from: number; to: number }[] = []
  for (const [series, numbers] of sequences) {
    const sorted = [...numbers].sort((a, b) => a - b)
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i] - sorted[i - 1] > 1) gaps.push({ series, from: sorted[i - 1] + 1, to: sorted[i] - 1 })
    }
  }
  return {
    duplicateGroups: [...fingerprints.values()].filter(matches => matches.length > 1)
      .map(matches => matches.map(({ date, voucher, series }) => ({ date, voucher, series }))),
    gaps,
    negativeBanks: closing.filter(row => row.cents < 0 && (/^19[1-8]\d+$/.test(row.account) || /pankkitil|pankkisaami/.test(norm(row.accountName)))),
    vatBalances: closing.filter(row => row.cents && (row.account === '@input-vat' || /^(1763|2930|2939|29204\d|29205\d|292060)$/.test(row.account) || /arvonlisävero|\balv\b/.test(norm(row.accountName)))),
    clearingBalances: closing.filter(row => row.cents && (row.account === '1777' || /selvittely/.test(norm(row.accountName)))),
  }
}
