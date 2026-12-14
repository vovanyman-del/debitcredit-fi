// Minimal, offline SBR table reader for synthetic fixtures, not a taxonomy downloader.
// Relationships are resolved only against XML roots supplied by the test.
import { identifyStatementLine } from '../src/check/statement.ts'
import { taxonomyKey } from '../src/check/xbrl.ts'

export function decodeSbrXml(bytes) {
  const marker = bytes[0] * 256 + bytes[1]
  const encoding = marker === 0xfffe || bytes[1] === 0 ? 'utf-16le'
    : marker === 0xfeff || bytes[0] === 0 ? 'utf-16be' : 'utf-8'
  return new TextDecoder(encoding, { fatal: true }).decode(bytes).trimStart()
}

const link = (node, field) => node.getAttributeNS('http://www.w3.org/1999/xlink', field) || ''
const all = (node, type) => [...node.getElementsByTagNameNS('*', type)]
const local = text => text.trim().split(':').at(-1)
const qname = node => node && local(all(node, 'qname')[0]?.textContent || '')
const target = (href, uri) => uri ? new URL(href, uri).href : href.slice(href.lastIndexOf('#'))

function indexLabels(documents) {
  const index = new Map()
  for (const { root, uri } of documents) {
    for (const labels of all(root, 'labelLink')) {
      const byId = new Map(all(labels, 'loc').map(node => [link(node, 'label'), link(node, 'href')]))
      const names = new Map(all(labels, 'label').filter(node => node.getAttribute('xml:lang') === 'fi')
        .map(node => [link(node, 'label'), node.textContent.trim()]))
      for (const arc of all(labels, 'labelArc')) {
        const href = byId.get(link(arc, 'from'))
        const name = names.get(link(arc, 'to'))
        if (href && name) index.set(target(href, uri), name)
      }
    }
  }
  return index
}

function axisNodes(definition, axis) {
  const trees = all(definition, 'breakdownTreeArc')
  const ids = new Set(all(definition, 'tableBreakdownArc')
    .filter(arc => arc.getAttribute('axis') === axis).map(arc => link(arc, 'to')))
  return new Set(trees.filter(arc => ids.has(link(arc, 'from'))).map(arc => link(arc, 'to')))
}

export function buildSbrIndex(input) {
  const documents = input.map(item => item.root ? item : { root: item })
  const labels = indexLabels(documents)
  const index = {}
  for (const { root, uri } of documents) {
    for (const definition of all(root, 'definitionLink')) {
      const role = link(definition, 'role')
      const sections = /tuloslaskelma/i.test(role) ? ['income'] : ['assets', 'liabilities']
      const columns = axisNodes(definition, 'x')
      const rows = axisNodes(definition, 'y')
      const rules = all(definition, 'ruleNode')
      const metrics = rules.filter(node => columns.has(link(node, 'label')))
        .map(node => qname(all(node, 'concept')[0])).filter(Boolean)
      for (const node of rules) {
        if (rows.size && !rows.has(link(node, 'label'))) continue
        const title = labels.get(target('#' + node.getAttribute('id'), uri))
        if (!title) continue
        const line = sections.map(section => identifyStatementLine(title, section)).find(Boolean)
        if (!line) continue
        const dimensions = all(node, 'explicitDimension').map(dimension => {
          const member = qname(all(dimension, 'member')[0])
          if (!member) throw new Error('Missing explicit member')
          return local(dimension.getAttribute('dimension')) + '=' + member
        })
        const concept = qname(all(node, 'concept')[0])
        for (const metric of concept ? [concept] : metrics) {
          const key = taxonomyKey(metric, dimensions)
          if (index[key] && index[key].line !== line) throw new Error('Conflicting rule for ' + key)
          index[key] = { line }
        }
      }
    }
  }
  return index
}
