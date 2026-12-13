import { cents, dateISO, norm } from './model.ts'
import { documentType, looksLikeAccountList } from './documents.ts'
import { headerColumns, postingHeader, splitAccount } from './table.ts'
import type { Table } from './table.ts'
import { hasIncomeStatementLabels } from './statement.ts'

export type Cell = { x: number; end: number; text: string }
type Page = Cell[][]

const headerWords = /\b(?:saldo|debet|debit|kredit|credit|summa|belopp|amount|kp[ -]?arvo|tosite\w*|voucher|tili|account|pvm|datum|date|päivämäärä|selite|alkusaldo|loppusaldo)\b/i
const moneyPrefix = /^(?:(?:[+−-]\s*)?(?:\d{1,3}(?:[ .\u00a0\u202f]\d{3})+|\d+)\s*(?:,\s?|\.)\d{2}[+-]?|\([\d.,\s]+\))(?:\s*€|\s+EUR)?(?=\s|$)/i
const amount = (text: string) => {
  const match = moneyPrefix.exec(text)
  return match && !/^\s*%/.test(text.slice(match[0].length))
    && cents(match[0].replace(/\s*(?:€|EUR)\s*$/i, '')) !== undefined ? match[0] : undefined
}

function part(cell: Cell, start: number, end: number): Cell {
  const unit = (cell.end - cell.x) / cell.text.length
  return { x: cell.x + start * unit, end: cell.x + end * unit, text: cell.text.slice(start, end) }
}

function headerCells(row: Cell[]) {
  const separated = row.flatMap(cell => {
    const split = /kp-arvo(?=kumulatiivinen)/i.exec(cell.text)
    if (!split) return [cell]
    const end = split.index + split[0].length
    return [part(cell, 0, end), part(cell, end, cell.text.length)]
  })
  return separated.flatMap(cell => {
    const words = [...cell.text.matchAll(/\S+/g)]
    const result: Cell[] = []
    let index = 0
    while (index < words.length) {
      // Prefer full labels, e.g. "Tilin nimi", over their individual words.
      let end = Math.min(index + 5, words.length)
      while (end > index + 1) {
        const text = cell.text.slice(words[index].index, words[end - 1].index + words[end - 1][0].length)
        if (Object.keys(headerColumns([text])).length) break
        end--
      }
      result.push(part(cell, words[index].index, words[end - 1].index + words[end - 1][0].length))
      index = end
    }
    const recognized = result.filter(item => Object.keys(headerColumns([item.text])).length)
    return recognized.length ? result : [cell]
  })
}

const wordsOf = (cell: Cell) => [...cell.text.matchAll(/\S+/g)].map(word => part(cell, word.index, word.index + word[0].length))
const datesOf = (cell: Cell) => [...cell.text.matchAll(/(?<!\S)(?:\d{1,2}\s*\.\s*\d{1,2}\s*\.\s*\d{2,4}|\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}\/\d{1,2}\/\d{4})(?!\S)/g)]
  .filter(word => dateISO(word[0])).map(word => part(cell, word.index, word.index + word[0].length))

function completeJournalHeader(cells: Cell[], following: Page, tolerance: number) {
  const labels = headerColumns(cells.map(cell => cell.text))
  const titles = cells.map(cell => norm(cell.text))
  const procountor = titles.includes('tositenro') && (titles.includes('nimi') || labels.amount !== undefined)
    && (titles.includes('alv') || labels.balance !== undefined || labels.amount !== undefined)
  const split = labels.debit !== undefined && labels.credit !== undefined
  if ((!procountor && !split) || labels.opening !== undefined && labels.closing !== undefined) return cells
  const namedPostingDate = titles.some(title => /^(?:tositepvm|tositepäivä|tositteen pvm|posting date)$/.test(title))
  if (labels.date !== undefined && (!procountor || namedPostingDate && labels.amount !== undefined)) return cells

  const samples = []
  for (const body of following) {
    // A repeated column header ends the sample; a wrapped label such as "tunnus nro" does not.
    const repeated = headerColumns(body.map(cell => cell.text))
    if (repeated.voucher !== undefined && (repeated.date !== undefined || repeated.debit !== undefined || repeated.credit !== undefined || repeated.amount !== undefined)) break
    const words = body.flatMap(wordsOf)
    const firstAmount = body.flatMap(cell => {
      const positions = [0, ...[...cell.text.matchAll(/\s+(?=[+−-]?\d)/g)].map(gap => gap.index + gap[0].length)]
      const index = positions.find(start => amount(cell.text.slice(start)))
      return index === undefined ? [] : [part(cell, index, index + amount(cell.text.slice(index))!.length)]
    })[0]
    if (!firstAmount) continue
    const dates = body.flatMap(datesOf).filter(word => word.x < firstAmount.x)
    const date = dates[0]
    if (!date) continue
    if (procountor) {
      const voucher = words.findLast(word => word.x < date.x)
      if (!voucher || !/^#?\d+$/.test(voucher.text) || voucher.x < cells[labels.voucher!].x - tolerance * 3) continue
    }
    samples.push({ date, amount: firstAmount })
  }
  if (!samples.length) return cells

  function add(text: string, match: Cell, candidates: Cell[]) {
    // Unknown labels provide alignment when they occupy the same column as the body.
    const closest = candidates.sort((a, b) => Math.abs(a.x - match.x) - Math.abs(b.x - match.x))[0]
    const nearby = closest && Math.abs(closest.x - match.x) <= (match.end - match.x) / 2
    const index = nearby ? cells.indexOf(closest) : -1
    if (index >= 0) cells[index] = { ...closest, text }
    else cells.push({ ...match, text })
  }
  const unknown = () => cells.filter(cell => !Object.keys(headerColumns([cell.text])).length)
  const sortedDates = samples.map(sample => sample.date).sort((a, b) => a.x - b.x)
  if (labels.date === undefined || procountor && !namedPostingDate) {
    if (labels.date !== undefined) cells[labels.date] = { ...cells[labels.date], text: 'Arvopäivä' }
    add(procountor ? 'Tositepvm' : 'Pvm', sortedDates[Math.floor(sortedDates.length / 2)], unknown())
  }
  if (procountor && labels.amount === undefined) {
    const sortedAmounts = samples.map(sample => sample.amount).sort((a, b) => a.end - b.end)
    add('Kp-arvo', sortedAmounts[Math.floor(sortedAmounts.length / 2)], unknown())
  }
  // An amount header may have been wrapped across two rows. Preserve the existing
  // unknown anchors, since those columns determine where the known values end.
  return cells.sort((a, b) => a.x - b.x)
}

function detectHeader(row: Cell[], previous: Cell[], following: Page, tolerance: number) {
  if (!row.some(cell => headerWords.test(cell.text))) return
  if (row.some(cell => datesOf(cell).length || moneyIn(cell))) return
  const cells = headerCells(row)
  let labels = headerColumns(cells.map(cell => cell.text))
  const procountor = cells.some(cell => /^tositenro$/i.test(cell.text))
    && (labels.amount !== undefined || cells.some(cell => /^nimi$/i.test(cell.text))
      && cells.some(cell => /^(?:alv|kumulatiivinen)$/i.test(cell.text)))
  const prev = headerColumns(headerCells(previous).map(cell => cell.text))
  if (labels.balance !== undefined && Object.keys(labels).length === 1 && prev.voucher !== undefined) return
  if (labels.debit === undefined && labels.credit === undefined && labels.amount === undefined && labels.balance === undefined
    && labels.closing === undefined && labels.opening === undefined && !procountor) return
  if ((labels.opening !== undefined && labels.closing !== undefined
    || labels.account !== undefined && (labels.opening !== undefined || labels.closing !== undefined))
    && labels.date === undefined && labels.voucher === undefined) {
    // Keep multiword period totals intact. Their label edges align with the following row.
    return row
  }
  let header = cells
  if (labels.date === undefined || labels.voucher === undefined || procountor && labels.amount === undefined) {
    const parent = headerCells(previous).filter(cell => {
      const col = headerColumns([cell.text])
      return labels.date === undefined && col.date !== undefined
        || labels.voucher === undefined && (col.voucher !== undefined || col.series !== undefined)
        || procountor && labels.amount === undefined && col.amount !== undefined
        || labels.account === undefined && col.account !== undefined
        || col.voucherDescription !== undefined || labels.description === undefined && col.description !== undefined
    })
    if (parent.some(cell => {
      const top = headerColumns([cell.text])
      return top.voucher !== undefined || top.date !== undefined || procountor && top.amount !== undefined
    })) {
      header = cells.filter(cell => !parent.some(top => Math.abs(top.x - cell.x) <= tolerance)).concat(parent).sort((a, b) => a.x - b.x)
      labels = headerColumns(header.map(cell => cell.text))
    }
  }
  const subhead = following.slice(0, 3).filter(line => !line.some(cell => datesOf(cell).length || moneyIn(cell))).flatMap(line => line.flatMap(wordsOf))
  const series = subhead.find(word => /^tunnus$/i.test(word.text))
  const number = subhead.find(word => /^(?:nro|n:o)$/i.test(word.text))
  if (series && number && labels.debit !== undefined && labels.credit !== undefined) {
    if (number.x > series.x + tolerance) {
      const from = series.x - tolerance, to = number.end + tolerance
      header = header.filter(cell => cell.x < from || cell.x > to).concat({ ...series, text: 'Tositelaji' }, { ...number, text: 'Tosite' })
    } else {
      header = header.filter(cell => cell.x !== header[labels.series!]?.x && cell.x !== header[labels.voucher!]?.x
        && Math.abs(cell.x - series.x) > tolerance).concat({ ...series, text: 'Tunnus nro' })
    }
  }
  if (labels.date !== undefined && labels.debit !== undefined && labels.credit !== undefined && labels.net !== undefined
    && labels.voucher === undefined) {
    const type = header[labels.series!] ?? subhead.find(word => /^type$/i.test(word.text))
    const debit = header.find(cell => headerColumns([cell.text]).debit !== undefined)
    const voucher = type && debit && subhead.find(word => /^(?:number|no\.?|er)$/i.test(word.text) && word.x > type.x + tolerance && word.x < debit.x)
    if (type && voucher) {
      header = header.filter(cell => Math.abs(cell.x - type.x) > tolerance && Math.abs(cell.x - voucher.x) > tolerance)
        .concat({ ...type, text: 'Voucher type' }, { ...voucher, text: 'Voucher number' })
    }
  }
  if (procountor && labels.balance === undefined && subhead.some(word => /^saldo$/i.test(word.text))) {
    const upper = cells.find(word => /^kumulatiivinen$/i.test(word.text)) ?? previous.flatMap(wordsOf).find(word => /^kumulatiivinen$/i.test(word.text))
    if (upper) header = header.filter(cell => cell.x !== upper.x).concat({ ...upper, text: 'Kumulatiivinen saldo' })
  }
  if (!procountor && labels.date === undefined && labels.voucher === undefined && labels.account === undefined
    && labels.description === undefined) return
  header = completeJournalHeader(header.sort((a, b) => a.x - b.x), following, tolerance)
  labels = headerColumns(header.map(cell => cell.text))
  if (!postingHeader(labels)) return
  // A journal header is confirmed by its body. Account sections with only printed
  // balances also have a table, even when no movements were exported.
  const body = following.filter(line => line.some(moneyIn) || line.some(cell => datesOf(cell).length))
  const date = body.some(line => line.some(cell => datesOf(cell).length))
  const movement = body.some(line => line.some(moneyIn) && (line.some(cell => datesOf(cell).length)
    || labels.account !== undefined && line.some(cell => splitAccount(cell.text))))
  const balanceOnly = body.some(line => line.some(cell => /\b(?:alkusaldo|alkava saldo|loppusaldo|tili yhteensä)\b/i.test(cell.text)))
  const integerMovement = date && !movement && following.some(line => {
    const values = place(line, header, labels, tolerance)
    return (dateISO(values[labels.date!] ?? '') || splitAccount(values[labels.account!] ?? '')) &&
      [labels.debit, labels.credit, labels.amount].some(index => /^[-+]?\s*\d+$/.test(values[index!] ?? ''))
  })
  // A grouped journal prints the date once on the voucher line, so a page may continue
  // a voucher with account lines only. A header naming both voucher and account is
  // confirmed by such lines too.
  const groupedContinuation = labels.voucher !== undefined && labels.account !== undefined
    && body.some(line => line.some(moneyIn) && line.some(cell => splitAccount(cell.text)?.[2]))
  return date && movement || groupedContinuation || integerMovement || balanceOnly ? header : undefined
}

const moneyIn = (cell: Cell) => Boolean(amount(cell.text) || /(?:^|\s)[+−-]?\s*\d[\d .]*(?:,\s?|\.)\d{2}[+-]?(?=\s|$)(?!\s*%)/.test(cell.text))

function place(row: Cell[], anchors: Cell[], labels: ReturnType<typeof headerColumns>, tolerance: number) {
  const values = anchors.map(() => '')
  const numeric = new Set([labels.debit, labels.credit, labels.amount, labels.net, labels.balance, labels.opening, labels.closing, labels.vatCents])
  let placedIdentity = false
  // A page may start with a centered account title or a line of opening balances.
  const text = row.map(cell => cell.text)
  const explicit = /^(?:tili\s*\/\s*account|tili|account)\s*:?\s*(?=\d|$)/i
  const first = text[0]?.replace(explicit, '').trim() ?? ''
  if (!row.some(cell => datesOf(cell).length)) {
    const opening = text.findIndex(value => /\b(?:tilinavaussaldo|alkusaldo|opening balance|start balance)\b/i.test(value))
    const prefix = first ? [first, ...text.slice(1)] : text.slice(1)
    if (splitAccount(prefix[0] ?? '') && !text.some(value => /\byhteensä\b/i.test(value))) {
      const name = opening >= 0 ? text.slice(0, opening).map((value, i) => i ? value : first).filter(Boolean).join(' ') : prefix.join(' ')
      if (opening >= 0 && !row.slice(0, opening).some(moneyIn)) return [explicit.test(text[0]) ? 'Tili ' + name : name, ...text.slice(opening)]
      if (opening < 0 && !row.some(moneyIn) && splitAccount(name)?.[2]) return [explicit.test(text[0]) ? 'Tili ' + name : name]
    }
  }

  function indexOf(cell: Cell, isMoney: boolean) {
    const left = Math.max(0, anchors.findLastIndex(anchor => anchor.x <= cell.x + tolerance))
    let index = left
    // A wide, right-aligned amount may start to the left of its column header.
    if (isMoney) {
      for (let next = left + 1; next < anchors.length && anchors[next].x <= cell.end + tolerance; next++) {
        if (!values[next] && Math.abs(anchors[next].end - cell.end) + tolerance < Math.abs(anchors[index].end - cell.end)) index = next
      }
    }
    return index
  }

  function add(cell: Cell, value: string, isMoney: boolean) {
    let index = indexOf(cell, isMoney)
    if (!isMoney && placedIdentity) {
      if (index === labels.date || index === labels.voucher) index++
      if (labels.account !== undefined && index + 1 === labels.account && splitAccount(value)
        && cell.end >= anchors[labels.account].x - tolerance) index = labels.account
      if (index === labels.account && labels.accountName !== undefined && values[index]
        && !splitAccount(value) && cell.end >= anchors[labels.accountName].x - tolerance) index = labels.accountName
    }
    if (!isMoney && dateISO(value) && labels.date !== undefined && !values[labels.date] &&
      (index === labels.date || index + 1 === labels.date && Math.abs(anchors[labels.date].x - cell.x) <= cell.end - cell.x
        && ![labels.account, labels.voucher, labels.series].includes(index))) index = labels.date
    values[index] += (values[index] ? ' ' : '') + value
  }

  const procountor = labels.date !== undefined && labels.voucher !== undefined && labels.amount !== undefined
    && /^tositenro$/i.test(anchors[labels.voucher].text) && /^kp[ -]?arvo$/i.test(anchors[labels.amount].text)
  let remainder = row
  if (procountor) {
    const words = row.flatMap(cell => wordsOf(cell).map(word => ({ word, cell })))
    const dateIndex = words.findIndex(({ word }, i) => i > 0 && word.x < anchors[labels.amount!].x
      && Math.abs(word.x - anchors[labels.date!].x) <= Math.max(tolerance * 4, word.end - word.x)
      && dateISO(word.text)
      && /^#?\d+$/.test(words[i - 1].word.text))
    if (dateIndex > 0) {
      const { word: date, cell: dateCell } = words[dateIndex]
      const { word: voucher, cell: voucherCell } = words[dateIndex - 1]
      if (voucher.x >= anchors[labels.voucher!].x - tolerance * 4) {
        placedIdentity = true
        values[labels.date!] = date.text
        values[labels.voucher!] = voucher.text
        remainder = row.flatMap(cell => {
          if (cell !== voucherCell && cell !== dateCell) return [cell]
          const before = cell === voucherCell && cell.x < voucher.x
            ? [part(cell, 0, cell.text.indexOf(voucher.text)).text.trimEnd()] : []
          const after = cell === dateCell ? cell.text.slice(cell.text.indexOf(date.text) + date.text.length) : ''
          const left = before[0] ? [part(cell, 0, before[0].length)] : []
          return after.trim() ? left.concat(part(cell, cell.text.length - after.trimStart().length, cell.text.length)) : left
        })
      }
    }
  }

  for (const cell of remainder) {
    let rest = cell
    if (procountor && labels.balance !== undefined && labels.amount !== undefined && !values[labels.amount]) {
      const first = amount(cell.text)
      const tail = first && cell.text.slice(first.length).trim()
      if (first && tail && amount(tail) === tail && cell.x < anchors[labels.balance].x
        && cell.end >= anchors[labels.balance].x - tolerance && indexOf(part(cell, 0, first.length), true) === labels.amount) {
        values[labels.amount] = first
        values[labels.balance] = tail
        continue
      }
    }
    if (labels.date !== undefined) {
      const date = !values[labels.date] && datesOf(cell).find(word =>
        cell.x <= anchors[labels.date!].end + tolerance && word.x <= anchors[labels.date!].end + tolerance
        && word.end >= anchors[labels.date!].x - tolerance)
      if (date && date.text !== cell.text) {
        const choice = (x: number) => Math.max(0, anchors.findLastIndex(anchor => anchor.x <= x + tolerance))
        const start = cell.text.indexOf(date.text)
        const suffix = cell.text.slice(start + date.text.length).trimStart()
        const before = start ? part(cell, 0, cell.text.slice(0, start).trimEnd().length) : undefined
        if (choice(date.x) === labels.date || before && cell.x < anchors[labels.date].x && cell.end > anchors[labels.date].x) {
          if (before) {
            const voucher = labels.voucher
            const prefixWords = wordsOf(before)
            const identity = /^#?[\p{L}\d.-]*\d$/u
            const sequence = prefixWords.find(word => choice(word.x) === voucher && identity.test(word.text))
            const last = prefixWords.at(-1)!
            const adjacent = voucher !== undefined && choice(last.x) + 1 === voucher
              && last.end >= anchors[voucher].x - tolerance && /^#?\d+$/.test(last.text)
            if (voucher !== undefined && !values[voucher] && (sequence || adjacent)
              && !/^(?:tl\/tos\.?|tunnus nro)$/i.test(anchors[voucher].text)) {
              const found = sequence ?? last
              values[voucher] = found.text
              for (const word of prefixWords) {
                if (word === found) continue
                const index = choice(word.x)
                if (index !== voucher && index !== labels.date) add(word, word.text, false)
                else if (labels.description !== undefined) values[labels.description] = [values[labels.description], word.text].filter(Boolean).join(' ')
              }
            } else if (choice(before.x) === labels.date && labels.voucher !== undefined && /^#?[\p{L}\d.-]+$/u.test(before.text)) {
              values[labels.voucher] = before.text
            } else add(before, before.text, false)
          }
          values[labels.date] = date.text
          if (!suffix) continue
          rest = part(cell, cell.text.length - suffix.length, cell.text.length)
          if (choice(rest.x) === labels.date) {
            const next = anchors[labels.description ?? labels.date + 1]
            if (next) rest = { ...rest, x: next.x, end: Math.max(next.x, rest.end) }
          }
        }
      }
    }
    if (labels.account !== undefined && labels.voucher !== undefined) {
      const identity = /^(#?[\p{L}\d-]*\d)\s+(\d{3,8}(?:\s+\D.*)?)$/u.exec(rest.text)
      if (identity) {
        const account = part(rest, rest.text.indexOf(identity[2], identity[1].length), rest.text.length)
        const choice = (x: number) => anchors.findLastIndex(anchor => anchor.x <= x + tolerance)
        if (choice(rest.x) === labels.voucher && choice(account.x) === labels.account) {
          add(part(rest, 0, identity[1].length), identity[1], false)
          add(account, account.text, false)
          continue
        }
      }
    }
    if (labels.voucher !== undefined && labels.series !== undefined && indexOf(rest, false) === labels.series && !values[labels.voucher]) {
      const voucher = wordsOf(rest).at(-1)!
      const prefix = rest.text.slice(0, rest.text.lastIndexOf(voucher.text)).trimEnd()
      if (prefix && /^#?\d+$/.test(voucher.text)
        && (indexOf(voucher, false) === labels.voucher || voucher.end >= anchors[labels.voucher].x - tolerance)) {
        values[labels.voucher] = voucher.text
        rest = part(rest, 0, prefix.length)
      }
    }
    let value = amount(rest.text)
    if (!value) {
      const split = [...rest.text.matchAll(/\s+(?=[+−-]?\d)/g)].find(gap => {
        const start = gap.index + gap[0].length
        const suffix = amount(rest.text.slice(start))
        if (!suffix) return false
        const candidate = part(rest, start, start + suffix.length)
        const index = indexOf(candidate, true)
        return index !== indexOf(rest, false) && numeric.has(index) && !values[index]
      })
      if (split) {
        const prefix = part(rest, 0, split.index)
        add(prefix, prefix.text, false)
        rest = part(rest, split.index + split[0].length, rest.text.length)
        value = amount(rest.text)
      }
    }
    while (value && value.length < rest.text.length) {
      add(part(rest, 0, value.length), value, true)
      const start = value.length + rest.text.slice(value.length).search(/\S/)
      rest = part(rest, start, rest.text.length)
      value = amount(rest.text)
    }
    add(rest, rest.text, Boolean(value))
  }
  return values
}

function statementRows(page: Page, tolerance: number) {
  const isPeriodHeader = (row: Cell[]) => row.length > 1 && row.some(cell => /^(?:yhteensä|total)$/i.test(cell.text))
    && !row.some(cell => amount(cell.text) === cell.text)
  const periodCells = (row: Cell[]) => row.flatMap(cell =>
    [...cell.text.matchAll(/(?:\d{1,2}\.\d{1,2}\.(?:\d{4})?\s*[-–—]\s*)?\d{1,2}\.\d{1,2}\.\d{4}|%/g)]
      .map(value => part(cell, value.index, value.index + value[0].length)))
  const isDateHeader = (row: Cell[]) => periodCells(row).filter(cell => cell.text !== '%').length >= 2
    && !row.some(cell => amount(cell.text) === cell.text)
  const header = page.find(isPeriodHeader) ?? page.find(isDateHeader)
  const periods = header ? isPeriodHeader(header) ? header : periodCells(header) : []
  const edges = periods.filter(cell => cell.text !== '%').map(cell => cell.end)
  const percentEdges = periods.filter(cell => cell.text === '%').map(cell => cell.end)
  if (!edges.length) {
    for (const row of page) {
      for (const cell of row.slice(1)) {
        if (amount(cell.text) !== cell.text || edges.some(edge => Math.abs(edge - cell.end) <= tolerance)) continue
        edges.push(cell.end)
        if (edges.length > 64) return page.map(line => line.map(cell => cell.text))
      }
    }
  }
  edges.sort((a, b) => a - b)
  return page.map(raw => {
    if (header === raw && isDateHeader(raw)) {
      const labels = periods.filter(cell => cell.text !== '%').map(cell => cell.text)
      const firstPeriod = labels[0]
      const title = (raw[0]?.text.split(firstPeriod)[0] ?? '').trim()
      return [/^(?:tase|tuloslaskelma|vastaavaa|vastattavaa)\b/i.test(title) ? title : '', ...labels]
    }
    const row = percentEdges.length ? raw.flatMap(cell => {
      const first = amount(cell.text)
      if (!first || first === cell.text) return [cell]
      const start = first.length + cell.text.slice(first.length).search(/\S/)
      return [part(cell, 0, first.length), part(cell, start, cell.text.length)]
    }) : raw
    const firstAmount = row.findIndex(cell => amount(cell.text) === cell.text)
    const periodHeader = isPeriodHeader(row)
    const yearHeader = row.length > 0 && row.every(cell => /^\d{4}$/.test(cell.text))
    if (firstAmount <= 0 && !periodHeader && !yearHeader) return row.map(cell => cell.text)
    const prefix = periodHeader || yearHeader ? 0 : firstAmount
    const values = Array<string>(edges.length + 1).fill('')
    values[0] = row.slice(0, prefix).map(cell => cell.text).join(' ')
    let last = -1
    for (const cell of row.slice(prefix)) {
      if (!periodHeader && !yearHeader && (amount(cell.text) !== cell.text || percentEdges.some(edge =>
        Math.abs(edge - cell.end) <= tolerance && Math.abs(edge - cell.end) < Math.min(...edges.map(end => Math.abs(end - cell.end)))))) continue
      let index = last + 1
      for (let i = last + 2; i < edges.length; i++) {
        if (Math.abs(edges[i] - cell.end) < Math.abs((edges[index] ?? Infinity) - cell.end)) index = i
      }
      values[index + 1] = cell.text
      last = index
    }
    return values
  })
}

/** Normalize PDF coordinates or fixed-width text, keeping blank money cells in place. */
export function positionedTable(pages: Page[], tolerance: number): Table {
  const rows: string[][] = []
  const pageStarts = new Set<number>()
  let anchors: Cell[] | undefined
  let labels: ReturnType<typeof headerColumns> = {}
  let statement = false
  let balanceDetails = false
  for (const page of pages) {
    const headers = page.map((row, i) => detectHeader(row, page[i - 1] ?? [], page.slice(i + 1, i + 12), tolerance))
    if (headers.some(Boolean)) pageStarts.add(rows.length)
    if (!anchors && !headers.some(Boolean)) {
      balanceDetails ||= page.some(row => row.some(cell => /^(?:tase-erittelyt?|balance sheet specification)\b/i.test(cell.text)))
      statement ||= page.some(row => row.some(cell => /^(?:tase|vastaavaa|vastattavaa|tuloslaskelma)(?:[\s,:]|$)/i.test(cell.text)))
        || hasIncomeStatementLabels(page.map(row => row.map(cell => cell.text)))
      const prepared = statement && !balanceDetails ? statementRows(page, tolerance * 2) : page.map(row => row.map(cell => cell.text))
      rows.push(...prepared)
      continue
    }
    const first = headers.findIndex(Boolean)
    if (!anchors && headers[first]) {
      anchors = headers[first]
      labels = headerColumns(anchors.map(cell => cell.text))
    }
    for (const [index, row] of page.entries()) {
      const header = headers[index]
      if (header) {
        anchors = header
        labels = headerColumns(anchors.map(cell => cell.text))
        rows.push(header.map(cell => cell.text))
      } else {
        const metadata = (index < first || first < 0) && row.some(cell => /(?:\b(?:page|sivu|sida)\s+\d+|^(?:pääkirja|päiväkirja)$|^tilikausi\s*:)/i.test(cell.text))
        rows.push(anchors && !metadata ? place(row, anchors, labels, tolerance) : row.map(cell => cell.text))
      }
    }
  }
  return { format: 'pdf', rows, pageStarts }
}

export function fixedWidthTable(text: string) {
  const pages = text.split('\f').map(page => page.split(/\r?\n/).map(line =>
    [...line.matchAll(/\S+(?: \S+)*/g)].map(match => ({
      x: match.index, end: match.index + match[0].length, text: match[0],
    }))))
  if (pages.length === 1 && !pages[0].some(row => row.some(cell =>
    /^(?:tase|tuloslaskelma|vastaavaa|vastattavaa)(?:[\s,:]|$)/.test(norm(cell.text))
    || row.length >= 3 && headerWords.test(cell.text)))) {
    const rows = pages[0].map(row => row.map(cell => cell.text))
    if (!documentType(rows) && !looksLikeAccountList(rows) && !hasIncomeStatementLabels(rows)) return undefined
  }
  return positionedTable(pages, 1)
}
