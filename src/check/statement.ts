import { cents, norm } from './model.ts'
import { lines } from './schema.ts'
import type { AccountAnchor, Leaf } from './schema.ts'
import { reportSection } from './report.ts'
import type { ReportLine, Section } from './report.ts'

export const statementLabels: Partial<Record<ReportLine, string[]>> = {
  tangible: ['aineelliset hyödykkeet yhteensä','aineelliset hyödykkeet'], fixedAssets: ['pysyvät vastaavat yhteensä','pysyvät vastaavat'], inventory: ['vaihto-omaisuus yhteensä','vaihto-omaisuus'],
  cash: ['bank'],
  ltReceivables: ['pitkäaikaiset saamiset yhteensä','pitkäaikaiset saamiset'], shortReceivables: ['lyhytaikaiset saamiset yhteensä','lyhytaikaiset saamiset'], receivables: ['saamiset yhteensä','saamiset'],
  currentAssets: ['vaihtuvat vastaavat yhteensä','vaihtuvat vastaavat'], assets: ['vastaavaa yhteensä','vastaavaa'],
  otherEquity: ['muut rahastot','muut rahastot yhteensä'], periodResult: ['tilikauden tulos','tilikauden voitto','tilikauden voitto (tappio)','tilikauden voitto/tappio'],
  equity: ['oma pääoma yhteensä','oma pääoma'], valuationReserves: ['tilinpäätössiirtojen kertymä yhteensä','tilinpäätössiirtojen kertymä'],
  longDebt: ['pitkäaikainen vieras pääoma yhteensä','pitkäaikaiset velat yhteensä','pitkäaikainen vieras pääoma'], shortDebt: ['lyhytaikainen vieras pääoma yhteensä','lyhytaikaiset velat yhteensä','lyhytaikainen vieras pääoma'],
  debt: ['vieras pääoma yhteensä','vieras pääoma'], liabilities: ['vastattavaa yhteensä','vastattavaa'],
  supplies: ['aineet, tarvikkeet ja tavarat yhteensä','aineet, tarvikkeet ja tavarat'], materialAndServices: ['materiaalit ja palvelut yhteensä','materiaalit ja palvelut'],
  employmentExtras: ['henkilösivukulut'], employment: ['henkilöstökulut yhteensä','henkilöstökulut'],
  depreciationAndImpairment: ['poistot ja arvonalentumiset yhteensä','poistot ja arvonalentumiset'],
  grossProfit: ['bruttotulos'], operatingProfit: ['liikevoitto (-tappio)','liikevoitto (-tappio) yhteensä','liikevoitto (tappio)','liikevoitto'],
  finance: ['rahoitustuotot ja -kulut yhteensä','rahoitustuotot ja -kulut','rahoitustuotot (-kulut) yhteensä','rahoitustuotot ja -kulut + (-)'],
  beforeAdjustmentsAndTaxes: ['tulos ennen tilinpäätössiirtoja ja veroja','voitto (tappio) ennen tilinpäätössiirtoja ja veroja','voitto ennen tilinpäätössiirtoja ja veroja'],
  adjustments: ['tilinpäätössiirrot yhteensä','tilinpäätössiirrot'], profit: ['tilikauden tulos','tilikauden voitto','tilikauden voitto (tappio)','tilikauden voitto/tappio'],
  shareCapital: ['osake-, osuus- tai muu vastaava pääoma'], retained: ['edellisten tilikausien voitto'],
  ltBankDebt: ['pitkäaikaiset lainat rahoituslaitoksilta'],
  interestIncome: ['muilta','muut korko- ja rahoitustuotot','korkotuotot','rahoitustuotot'], interestExpense: ['muille','korkokulut ja muut rahoituskulut','korkokulut'],
  finished: ['valmiit tuotteet'], taxReserves: ['verotusperäiset varaukset'],
  productionInventoryChange: ['valmiiden ja keskeneräisten tuotteiden varastojen lisäys (vähennys)'],
  purchaseInventoryChange: ['varastojen lisäys (vähennys)'], services: ['palvelujen ostot'],
  depreciationChange: ['poistoeron lisäys (vähennys)','poistoeron lisäys tai (vähennys)'],
  taxReserveChange: ['verotusperusteisten varausten lisäys (vähennys)'], groupContribution: ['konserniavustukset'],
  incomeTax: ['tuloverot yhteensä'],
}
const leafEntries = Object.entries(lines) as [Leaf, string][]
const aliasEntries = Object.entries(statementLabels) as [ReportLine, string[]][]

export function identifyStatementLine(label: string, section: Section, long: boolean | undefined): ReportLine | undefined {
  const name = norm(label).replace(/^(?:[a-z][.)]\s+|\d+\.\s+)/,'')
  const aliases = aliasEntries.filter(([key, names]) => reportSection(key) === section && names.includes(name))
  if (aliases.length === 1) return aliases[0][0]
  const exact = leafEntries.filter(([key, value]) => reportSection(key) === section && norm(value) === name)
  if (exact.length === 1) return exact[0][0]
  if (exact.length === 2 && long !== undefined) return exact.find(([key]) => key.startsWith('lt') === long)?.[0]
  return undefined
}

export interface StatementRow {
  section: Section
  line?: ReportLine
  label: string
  expected: number
  comparative?: number
  comparativePeriod?: string
  account?: string
  series?: { period: string; cents: number }[]
}

const money = '[+−-]?(?:\\d{1,3}(?:[ .\\u00a0\\u202f]\\d{3})+|\\d+)[,.]\\d{2}'
const amountColumns = new RegExp(`(?:^|\\s{2,})(${money})(?=\\s{2,}|\\s*$)`, 'g')

function columns(line: string) {
  return [...line.matchAll(amountColumns)].map(match => ({
    start: match.index, end: match.index + match[0].length, value: cents(match[1])!,
  }))
}

/** Parse amount columns and account detail from the statement's own text layer. */
export function readStatement(text: string) {
  const rows: StatementRow[] = []
  const anchors: AccountAnchor[] = []
  for (const page of text.split('\f')) {
    const pageLines = page.split(/\r?\n/)
    if (!pageLines.some(line => /^(?:tase|tuloslaskelma|vastaavaa|vastattavaa)$/i.test(line.trim()))) continue
    const parsed = pageLines.map(textLine => ({ textLine, amounts: columns(textLine) }))
    const paired = parsed.filter(({ textLine, amounts }) => amounts.length === 2 && /[a-zäöå]/i.test(textLine.slice(0, amounts[0].start)))
    if (!paired.length) continue
    const currentEnd = paired.reduce((sum, { amounts }) => sum + amounts[0].end, 0) / paired.length
    const priorEnd = paired.reduce((sum, { amounts }) => sum + amounts[1].end, 0) / paired.length
    let section: Section | undefined, previous: ReportLine | undefined, long: boolean | undefined
    for (let index = 0; index < parsed.length; index++) {
      const { textLine, amounts } = parsed[index]
      const heading = norm(textLine)
      if (/^(tase|vastaavaa)$/.test(heading)) { section = 'assets'; continue }
      if (heading === 'vastattavaa') { section = 'liabilities'; continue }
      if (heading === 'tuloslaskelma') { section = 'income'; continue }
      if (/^pitkäaikai/.test(heading)) long = true
      if (/^lyhytaikai/.test(heading)) long = false
      if (!section) continue
      if (/^osake-, osuus- tai muu vastaava$/.test(heading) && /^pääoma$/i.test(parsed[index + 2]?.textLine.trim() || '') && parsed[index + 1].amounts.length === 2) {
        const [current, comparative] = parsed[index + 1].amounts
        rows.push({ section, line: 'shareCapital', label: 'Osake-, osuus- tai muu vastaava pääoma', expected: current.value, comparative: comparative.value })
        previous = 'shareCapital'
        index += 2
        continue
      }
      if (!amounts.length) {
        const line = identifyStatementLine(textLine, section, long)
        if (line && line in lines) previous = line
        continue
      }
      const label = textLine.slice(0, amounts[0].start).trim()
      if (!/[a-zäöå]/i.test(label) || /^(?:euroa|.*\|.*\d\.\d\.)$/i.test(label)) continue
      if (norm(label) === 'vastattavaa') { section = 'liabilities'; long = undefined }
      const account = /^(\d{3,8})\s+(.+)$/.exec(label)
      if (account && previous && previous in lines) {
        anchors.push({ account: account[1], accountName: account[2], line: previous as Leaf })
        continue
      }
      const line = identifyStatementLine(label, section, long)
      const [first, second] = amounts
      const priorOnly = !second && Math.abs(first.end - priorEnd) < Math.abs(first.end - currentEnd)
      rows.push({ section, line, label, expected: priorOnly ? 0 : first.value, comparative: priorOnly ? first.value : second?.value ?? 0 })
      previous = line
    }
  }
  return { rows, anchors }
}

export function compareStatement(values: Record<ReportLine, number>, statement: StatementRow[], comparative = false) {
  return statement.map(row => {
    const expected = comparative ? row.comparative : row.expected
    const actual = row.line === undefined ? undefined : values[row.line]
    return { ...row, expected, actual, difference: actual === undefined || expected === undefined ? undefined : actual - expected }
  })
}

export function hasIncomeStatementLabels(input: string[][]) {
  const labels = new Set(input.map(row => norm(row[0] ?? '')))
  return labels.has('liikevaihto')
    && (labels.has('henkilöstökulut') || labels.has('liiketoiminnan muut kulut'))
    && statementLabels.profit!.some(label => labels.has(label))
}

export function readStatementTable(input: string[][]) {
  const rows: StatementRow[] = []
  const anchors: AccountAnchor[] = []
  let section: Section | undefined, previous: ReportLine | undefined, long: boolean | undefined
  let periods: string[] = []
  let levelColumn = -1, previousLevel: number | undefined
  let currencyColumns: Set<number> | undefined
  let balanceComparison = false
  let comparisonHeader: string[][] = []
  const untitledIncome = hasIncomeStatementLabels(input)
  for (const cells of input) {
    const first = cells[0]?.trim() ?? ''
    const label = norm(first)
    if (label === 'rivi' && cells.slice(1).some(cell => norm(cell) === 'taso')) {
      levelColumn = cells.findIndex(cell => norm(cell) === 'taso')
      periods = cells.map((cell, index) => index === levelColumn ? '' : cell.trim())
      continue
    }
    if (/\.{3,}\s*\d*\s*$/.test(cells.join(' '))) continue
    if (cells.some(cell => /^(?:tase-erittely|päiväkirja|pääkirja|journal|general ledger|huvudbok)(?:\s|$)/i.test(cell.trim()))) {
      section = previous = long = undefined
      continue
    }
    if (label === 'balance') {
      balanceComparison = true
      comparisonHeader = []
      section = undefined
      continue
    }
    if (balanceComparison && !currencyColumns) {
      const eur = cells.flatMap((cell, index) => /^eur$/i.test(cell.trim()) ? [index] : [])
      if (eur.length >= 2 && comparisonHeader.length) {
        currencyColumns = new Set(eur)
        periods = cells.map((_, index) => comparisonHeader.map(row => row[index]?.trim()).filter(Boolean).join(' · '))
        section = 'assets'
      } else if (comparisonHeader.length < 6) comparisonHeader.push(cells)
      continue
    }
    if (cells.some(cell => /^(?:tase|balance sheet|balansräkning)(?:[\s,:]|$)/i.test(cell.trim())) || /^(?:vastaavaa)(?: yhteensä)?$/.test(label)) {
      section = 'assets'; previous = undefined; long = undefined
      if (!/^vastaavaa(?: yhteensä)?$/.test(label)) {
        if (cells.slice(1).some(value => /\b\d{1,2}[./]\d{1,2}[./]\d{4}\b/.test(value))) periods = cells
        if (/^tase vastattavaa$/.test(label)) section = 'liabilities'
        continue
      }
    }
    if (/^(vastattavaa|liabilities|passiva)(\s+yhteensä)?$/.test(label)) { section = 'liabilities'; previous = undefined; long = undefined }
    if (cells.some(cell => /^(?:tuloslaskelma|income statement|resultaträkning)(?:[\s,:]|$)/i.test(cell.trim()))) {
      section = 'income'; previous = undefined; long = undefined
      if (cells.slice(1).some(value => /\b\d{1,2}[./]\d{1,2}[./]\d{4}\b/.test(value))) periods = cells
      continue
    }
    if (!section && untitledIncome && label === 'liikevaihto') section = 'income'
    if (/^(pitkäaikai|långfristig|long-term)/.test(label)) { long = true; previous = undefined }
    if (/^(lyhytaikai|kortfristig|short-term)/.test(label)) { long = false; previous = undefined }
    if (!section) continue
    if (!label && cells.slice(1).some(value => /\d{1,2}[./]\d{2,4}|\b20\d\d\b|^(?:yhteensä|total)$/i.test(value))) {
      if (periods.some(period => /^(?:yhteensä|total)$/i.test(period)) && cells.slice(1).every(value => !value || /^\d{4}$/.test(value))) {
        periods = periods.map((period, i) => period && cells[i] ? period + ' ' + cells[i] : period)
      } else periods = cells
      continue
    }
    const name = first || (currencyColumns && cells[1]?.trim()) || ''
    if (!name) continue
    const level = levelColumn < 0 ? undefined : Number(cells[levelColumn])
    const path = level === undefined ? [name] : name.split(':').map(part => part.trim())
    const maturity = norm(path.at(-2) ?? '')
    const line = identifyStatementLine(path.at(-1)!, section,
      /^pitkäaikai/.test(maturity) ? true : /^lyhytaikai/.test(maturity) ? false : long)
    const account = /^(\d{3,8})(?:\s*[-–,]\s*|\s+)(\D.+)$/.exec(name)
    const entries = cells.slice(1).flatMap((value, index) => {
      if (index + 1 === levelColumn || currencyColumns && !currencyColumns.has(index + 1) || /%/.test(periods[index + 1] ?? '')) return []
      const amount = cents(value)
      return value.trim() && amount !== undefined ? [{ index: index + 1, period: periods[index + 1] || String(index + 1), cents: amount }] : []
    })
    if (account && previous && previous in lines && (level === undefined || previousLevel !== undefined && level > previousLevel)) {
      anchors.push({ account: account[1], accountName: account[2], line: previous as Leaf })
    } else if (line) { previous = line; previousLevel = level }
    else if (!account) previous = undefined
    if (!entries.length) continue
    const printed = periods.flatMap((period, index) => index > 0 && period && !/%/.test(period) ? [index] : [])
    const total = periods.findIndex(period => /yhteensä|total/.test(norm(period))
      || printed.length > 2 && /^\s*\d[^-]*\s+-\s+/.test(period))
    const current = total > 0 ? total : printed[0]
    const expected = current === undefined ? entries[0].cents : entries.find(entry => entry.index === current)?.cents ?? 0
    const comparative = printed.length > 1 && total <= 0 ? entries.find(entry => entry.index === printed[1])?.cents : undefined
    rows.push({ section, line, label: name, account: account?.[1], expected, comparative, comparativePeriod: periods[printed[1]],
      series: entries.map(({ period, cents }) => ({ period, cents })) })
  }
  // Statements need an actual scheme heading, rather than a coincidental numeric table.
  return { rows, anchors }
}
