import type { ReadProgress } from './progress.ts'

const MB = 1_000_000
export const initialRates = {
  pdfPagesPerSecond: 240,
  pdfBytesPerPage: 24_000,
  csvMBPerSecond: 2,
  workbookMBPerSecond: 5,
  jsonMBPerSecond: 32,
  zipMBPerSecond: 2,
  otherMBPerSecond: 3,
}

type Kind = 'pdf' | 'zip' | 'workbook' | 'csv' | 'json' | 'other'
interface FileEstimate {
  kind: Kind
  weight: number
  prior: number
  fraction: number
  measured?: number
  evidence: number
  sample?: ReadProgress
  advancedAt: number
}

export interface BatchEstimate {
  files: FileEstimate[]
  active?: number
}

function fileKind(name: string): Kind {
  if (/\.pdf$/i.test(name)) return 'pdf'
  if (/\.zip$/i.test(name)) return 'zip'
  if (/\.(?:xlsx?|ods)$/i.test(name)) return 'workbook'
  if (/\.(?:csv|tsv)$/i.test(name)) return 'csv'
  if (/\.json$/i.test(name)) return 'json'
  return 'other'
}

function pdfPrior(pages: number) {
  return 0.45 + pages / initialRates.pdfPagesPerSecond
}

export function startEstimate(files: readonly { name: string; size: number }[], now: number): BatchEstimate {
  return { files: files.map(({ name, size }) => {
    const kind = fileKind(name)
    const prior = kind === 'pdf' ? pdfPrior(Math.max(1, size / initialRates.pdfBytesPerPage))
      : 0.15 + size / MB / initialRates[`${kind}MBPerSecond`]
    return { kind, prior, weight: prior, fraction: 0, evidence: 0, advancedAt: now }
  }) }
}

function phaseFraction(event: ReadProgress, kind: Kind) {
  const ratio = event.total > 0 ? Math.min(1, Math.max(0, event.done / event.total)) : 0
  switch (event.phase) {
    case 'open': return (kind === 'zip' && event.unit === 'file' ? 0.50 : 0.025) * ratio
    case 'pages': return 0.025 + 0.725 * ratio
    case 'rows': {
      const start = kind === 'pdf' ? 0.75 : kind === 'zip' ? 0.50 : 0.025
      return start + (0.95 - start) * ratio
    }
    case 'checks': return 0.95 + 0.045 * ratio
    case 'done': return 1
  }
}

export function observeProgress(state: BatchEstimate, index: number, event: ReadProgress, now: number): BatchEstimate {
  const files = state.files.slice()
  const file = files[index]
  const kind = event.phase === 'pages' ? 'pdf' : file.kind
  const prior = event.phase === 'pages' ? pdfPrior(event.total) : file.prior
  const fraction = Math.max(file.fraction, phaseFraction(event, kind))
  let { measured, evidence } = file
  const previous = file.sample
  const timed = event.phase === 'pages' || kind !== 'pdf' && event.phase === 'rows'
  if (timed && previous?.phase === event.phase && previous.total === event.total && previous.unit === event.unit && fraction > file.fraction) {
    const elapsed = (now - file.advancedAt) / 1000
    if (elapsed >= 0.025) {
      const implied = elapsed / (fraction - file.fraction)
      measured = measured === undefined ? implied : 0.7 * measured + 0.3 * implied
      evidence = Math.max(evidence, Math.min(0.98, 10 * event.done / event.total))
    }
  }
  files[index] = { ...file, kind, prior, fraction, measured, evidence, sample: event, advancedAt: now }
  return { files, active: event.phase === 'done' ? undefined : index }
}

export function remainingTime(state: BatchEstimate, now: number, previous?: number) {
  if (state.files.every(file => file.fraction === 1)) return 0
  const projected = state.files.reduce((sum, file, index) => {
    const duration = file.prior * (1 - file.evidence) + (file.measured ?? file.prior) * file.evidence
    const remaining = duration * (1 - file.fraction)
    const idle = state.active === index ? Math.max(0, (now - file.advancedAt) / 1000) : 0
    return sum + Math.max(remaining / 4, remaining - idle)
  }, 0)
  const smoothed = previous === undefined ? projected : Math.min(previous * 1.2, 0.25 * previous + 0.75 * projected)
  return Math.max(1, smoothed)
}

export function completedPercent(state: BatchEstimate) {
  if (state.files.every(file => file.fraction === 1)) return 100
  const weighted = state.files.reduce((sum, file) => sum + file.weight * file.fraction, 0)
  const total = state.files.reduce((sum, file) => sum + file.weight, 0)
  return Math.min(99, Math.floor(100 * weighted / total))
}
