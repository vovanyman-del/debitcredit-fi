import { DOMParser } from '@xmldom/xmldom'
import type { Element } from '@xmldom/xmldom'
import { dateISO, issue, norm } from './model.ts'
import type { Ledger, Period } from './model.ts'
import { reportSection } from './report.ts'
import type { ReportLine, Section } from './report.ts'
import { lines, totals } from './schema.ts'
import { identifyStatementLine } from './statement.ts'
import type { StatementRow } from './statement.ts'

type TaxonomyRow = { line: ReportLine; component?: true; within?: string[] } | { section: Section; label: string }
export type XbrlTaxonomy = Record<string, TaxonomyRow & { sign?: 1 | -1 }>
const xbrli = 'http://www.xbrl.org/2003/instance'
const xbrldi = 'http://xbrl.org/2006/xbrldi'
const sbrMetrics = 'http://www.suomi.fi/xbrl/crr/dict/met'
const inline = new Set(['http://www.xbrl.org/2013/inlineXBRL', 'http://www.xbrl.org/2008/inlineXBRL'])
const local = (value: string) => value.split(':').at(-1) ?? ''
const elements = (node: Element, ns: string, name: string) => Array.from(node.getElementsByTagNameNS(ns, name))
const content = (node: Element | undefined) => node?.textContent?.trim() ?? ''
const canonical = (concept: string) => norm(concept).replace(/[^\p{L}\p{N}]/gu, '')
const named = new Map<string, ReportLine>()
for (const name of [...Object.keys(lines), ...Object.keys(totals), 'periodResult', 'otherEquity']) {
  named.set(canonical(name), name as ReportLine)
}
// Standard named concepts from other statement taxonomies. SBR uses a separate dimensional index.
const familiar: XbrlTaxonomy = {
  cashandcashequivalents: { line: 'cash' }, assets: { line: 'assets' },
  equityandliabilities: { line: 'liabilities' }, stockholdersequity: { line: 'equity' },
  profitloss: { line: 'profit' }, profitlossfortheperiod: { line: 'profit' },
  operatingprofitloss: { line: 'operatingProfit' }, revenue: { line: 'revenue' },
  tradeandothercurrentreceivables: { line: 'shortReceivables' },
}

function monetary(text: string, scale: number, sign: number, transform: string) {
  let value = text.trim().replace(/\s/g, '').replace(/−/g, '-')
  if (/^(?:zero|fixed-zero|zerodash)$/i.test(transform) && /^[-–—]$/.test(value)) value = '0'
  if (/comma[-]?decimal|num-comma/i.test(transform)) value = value.replace(/\./g, '').replace(',', '.')
  else if (/dot[-]?decimal|num-dot/i.test(transform)) value = value.replace(/,/g, '')
  const match = /^([+-]?)(\d*)(?:\.(\d*))?$/.exec(value)
  if (!match || !(match[2] || match[3]) || !Number.isInteger(scale) || Math.abs(scale) > 12 || value.length > 50) return undefined
  const digits = (match[2] || '0') + (match[3] || '')
  const exponent = scale + 2 - (match[3]?.length ?? 0)
  const base = BigInt(digits)
  const divisor = 10n ** BigInt(Math.abs(exponent))
  const rounded = exponent >= 0 ? base * divisor : (base + divisor / 2n) / divisor
  const result = Number(rounded) * (match[1] === '-' ? -sign : sign)
  return Number.isSafeInteger(result) ? result : undefined
}

export function taxonomyKey(concept: string, dimensions: readonly string[]) {
  return [local(concept), ...[...dimensions].sort()].join('|')
}

function visibleLine(node: Element, duration: boolean): ReportLine | undefined {
  let row = node.parentNode
  while (row && row.nodeType === 1 && (row as Element).localName !== 'tr') row = row.parentNode
  if (!row || row.nodeType !== 1) return undefined
  const cells = Array.from((row as Element).childNodes).filter(cell => cell.nodeType === 1) as Element[]
  const text = cells.find(cell => !elements(cell, '*', 'nonFraction').length && /\p{L}/u.test(content(cell)))
  const label = content(text)
  if (!label) return undefined
  const long = /^(pitkäaika|långfrist|long.term)/i.test(label) ? true
    : /^(lyhytaika|kortfrist|short.term)/i.test(label) ? false : undefined
  const normalized = label.replace(/^(pitkäaikainen|lyhytaikainen)\s+/i, '')
  if (duration) return identifyStatementLine(normalized, 'income', long)
  const asset = identifyStatementLine(normalized, 'assets', long)
  const liability = identifyStatementLine(normalized, 'liabilities', long)
  return asset && liability ? undefined : asset ?? liability
}

export function parseXbrl(text: string, taxonomy: XbrlTaxonomy = {}): Ledger {
  const ledger: Ledger = { format: 'xbrl', rows: [], issues: {}, profile: { confidence: 0 }, statement: { rows: [], anchors: [] } }
  if (/<!DOCTYPE|<!ENTITY/i.test(text)) throw new Error('XBRL document entities are unsupported')
  const root = new DOMParser().parseFromString(text.trimStart(), 'application/xml').documentElement
  if (!root) throw new Error('Missing XBRL document')
  const all = Array.from(root.getElementsByTagName('*'))
  const ix = all.some(node => node.localName === 'nonFraction' && inline.has(node.namespaceURI ?? ''))
  if (ix) ledger.format = 'ixbrl'
  const contexts = new Map(elements(root, xbrli, 'context').map(node => {
    const from = dateISO(content(elements(node, xbrli, 'startDate')[0]))
    const to = dateISO(content(elements(node, xbrli, 'endDate')[0] ?? elements(node, xbrli, 'instant')[0]))
    const dimensions = elements(node, xbrldi, 'explicitMember').map(member => local(member.getAttribute('dimension') ?? '') + '=' + local(content(member)))
    return [node.getAttribute('id'), { from, to, dimensions, entity: content(elements(node, xbrli, 'identifier')[0]) }]
  }))
  const euros = new Set(elements(root, xbrli, 'unit').filter(node => {
    const measures = elements(node, xbrli, 'measure')
    return measures.length === 1 && local(content(measures[0])) === 'EUR'
  }).map(node => node.getAttribute('id')))
  // SBR's md103 uses an instant context. The filing declares both fiscal dates in t00.
  const sbrPeriods = new Map<string, Period>()
  const endDates = elements(root, sbrMetrics, 'di121')
  for (const node of elements(root, sbrMetrics, 'di120')) {
    const ref = node.getAttribute('contextRef')
    const start = dateISO(content(node))
    const context = contexts.get(ref)
    if (!start || !context?.to || start > context.to || context.dimensions.length) continue
    const ends = endDates.filter(end => end.getAttribute('contextRef') === ref)
    if (ends.length === 1 && dateISO(content(ends[0])) === context.to) {
      sbrPeriods.set(context.entity + '|' + context.to, { from: start, to: context.to })
    }
  }
  const isSbr = sbrPeriods.size > 0
  const facts = new Map<string, { row: StatementRow; period: Period; scope: string; key: string; component?: true; within?: string[] }>()
  const conflicts = new Set<string>()
  const issuesByDate = new Map<string, string[]>()
  let hasEuroFact = false
  function factIssue(date: string, reason: string) {
    const entries = issuesByDate.get(date) ?? []
    entries.push(reason)
    issuesByDate.set(date, entries)
  }
  for (const node of all) {
    const context = contexts.get(node.getAttribute('contextRef'))
    const unit = node.getAttribute('unitRef')
    if (!context?.to || !unit || !euros.has(unit) || (ix && !(node.localName === 'nonFraction' && inline.has(node.namespaceURI ?? '')))) continue
    hasEuroFact = true
    const concept = ix ? node.getAttribute('name') ?? '' : node.localName || ''
    const dimensions = context.dimensions
    const key = taxonomyKey(concept, dimensions)
    const entry = taxonomy[key]
      ?? (!dimensions.length ? taxonomy[local(concept)] ?? familiar[canonical(local(concept))] : undefined)
    const mapped = entry && 'line' in entry ? entry : undefined
    const unsupported = entry && 'section' in entry ? entry : undefined
    const line = mapped?.line ?? (!dimensions.length ? named.get(canonical(local(concept))) : undefined)
      ?? (ix ? visibleLine(node, Boolean(context.from)) : undefined)
    if ((!line || !named.has(canonical(line))) && !unsupported) {
      const income = isSbr && node.namespaceURI === sbrMetrics && concept === 'mi53' && taxonomy[taxonomyKey('md103', dimensions)]
      const wrongMetric = income && ('line' in income ? reportSection(income.line) === 'income' : income.section === 'income')
      factIssue(context.to, wrongMetric ? 'SBR income fact uses balance metric' : 'unmapped XBRL fact')
      continue
    }
    const value = monetary(content(node), Number(node.getAttribute('scale') || 0),
      (node.getAttribute('sign') === '-' ? -1 : 1) * (entry?.sign ?? 1), local(node.getAttribute('format') ?? ''))
    if (value === undefined) { factIssue(context.to, 'unreadable XBRL fact'); continue }
    const section = unsupported?.section ?? reportSection(line!)
    const sbrPeriod = sbrPeriods.get(context.entity + '|' + context.to)
    const sbrIncome = !ix && node.namespaceURI === sbrMetrics && concept === 'md103' && entry && !context.from
    if (section === 'income' ? !context.from && !sbrIncome : context.from && line !== 'periodResult') continue
    const row: StatementRow = { line, section, label: unsupported?.label ?? lines[line as keyof typeof lines] ?? line!, expected: value }
    const period = { from: context.from ?? sbrPeriod?.from ?? context.to.slice(0, 4) + '-01-01', to: context.to }
    const scope = context.entity + '|' + dimensions.filter(dimension => /(?:group|consolidat|consern|konsern)/i.test(dimension)).sort().join('|')
    const factKey = [scope, period.from, period.to, mapped?.component || !line ? key : line].join('|')
    if (facts.has(factKey) && facts.get(factKey)!.row.expected !== value) conflicts.add(factKey)
    else facts.set(factKey, { row, period, scope, key, component: mapped?.component, within: mapped?.within })
  }
  if (new Set([...facts.values()].map(fact => fact.scope)).size > 1) issue(ledger, 'multiple XBRL reporting scopes')
  const latest = [...(isSbr ? sbrPeriods.values() : [...facts.values()].map(fact => fact.period))].map(period => period.to).sort().at(-1)
  if (isSbr && !hasEuroFact) issue(ledger, 'no XBRL monetary facts in EUR')
  for (const [date, reasons] of issuesByDate) {
    if (!isSbr || date === latest) for (const reason of reasons) issue(ledger, reason)
  }
  for (const key of conflicts) {
    if (!isSbr || facts.get(key)?.period.to === latest) issue(ledger, 'conflicting XBRL facts')
  }
  const latestFacts = [...facts].filter(([key, fact]) => fact.period.to === latest && !conflicts.has(key))
  const scope = latestFacts[0]?.[1].scope
  const selected = latestFacts.filter(([, fact]) => fact.scope === scope).map(([, fact]) => fact)
  ledger.period = selected.filter(fact => fact.row.section === 'income').map(fact => fact.period).sort((a, b) => a.from.localeCompare(b.from))[0] ?? selected[0]?.period
  const current = selected.filter(fact => fact.row.section !== 'income' || fact.period.from === ledger.period?.from)
  const rows = current.filter(fact => !fact.component).map(fact => fact.row)
  const present = new Set(current.map(fact => fact.key))
  const directLines = new Set(rows.map(row => row.line))
  const rolledUp = new Map<ReportLine, StatementRow>()
  for (const fact of current) {
    const line = fact.row.line
    if (!fact.component || !line || directLines.has(line) || fact.within?.some(key => present.has(key))) continue
    const existing = rolledUp.get(line)
    if (existing) existing.expected += fact.row.expected
    else rolledUp.set(line, { ...fact.row })
  }
  rows.push(...rolledUp.values())
  for (const row of rows) if (!row.line) issue(ledger, 'unsupported XBRL statement line')
  ledger.statement!.rows = rows
  if (!ledger.statement!.rows.length || Object.keys(ledger.issues).length) ledger.question = { code: 'unsupported-taxonomy' }
  ledger.profile!.confidence = ledger.statement!.rows.length ? ledger.question ? 0.65 : 0.99 : 0
  return ledger
}
