import { positionedTable } from './positioned.ts'
import type { Cell } from './positioned.ts'
import type { ProgressReporter } from './progress.ts'

type Fragment = { x: number; y: number; text: string; width: number; height: number }
type Page = Fragment[][]

function group(items: Fragment[]): Page {
  const result: Page = []
  for (const item of items.sort((a, b) => a.y - b.y || a.x - b.x)) {
    const row = result.at(-1)
    if (row && item.y - row[0].y <= 1.8) row.push(item)
    else result.push([item])
  }
  for (const row of result) row.sort((a, b) => a.x - b.x)
  return result
}

export async function pdfText(data: Uint8Array, progress?: ProgressReporter, pause?: () => Promise<void>) {
  const byteLength = data.byteLength
  const pdf = await import('pdfjs-dist/legacy/build/pdf.mjs')
  if (typeof location !== 'undefined' && !pdf.GlobalWorkerOptions.workerSrc) {
    pdf.GlobalWorkerOptions.workerSrc = (await import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url')).default
  }
  // PDF.js normally creates its port using window.location. Supply the port inside our worker.
  // For a file: preview PDF.js cannot resolve an HTTP worker relative to
  // window.location. Vite inlines its module in the portable file instead.
  const port = typeof Worker !== 'undefined' && (typeof window === 'undefined' || location.protocol === 'file:')
    ? new Worker(new URL(pdf.GlobalWorkerOptions.workerSrc, location.href), { type: 'module' }) : undefined
  const worker = port && pdf.PDFWorker.create({ port })
  const pages: Page[] = []
  try {
    const task = pdf.getDocument({
      data, worker, disableAutoFetch: true, disableStream: true, useWorkerFetch: false,
      disableFontFace: true, useSystemFonts: false, isEvalSupported: false, enableXfa: false,
    })
    try {
      const document = await task.promise
      progress?.('pages', 0, document.numPages, 'page')
      for (let number = 1; number <= document.numPages; number++) {
        const page = await document.getPage(number)
        const content = await page.getTextContent()
        pages.push(group(content.items.flatMap(item => {
          if (!('str' in item) || !item.str.trim()) return []
          return [{ x: item.transform[4], y: page.view[3] - item.transform[5] - item.height, text: item.str.trim(), height: item.height, width: item.width }]
        })))
        page.cleanup()
        progress?.('pages', number, document.numPages, 'page')
        if (pause) await pause()
      }
    } finally { await task.destroy() }
  } finally {
    worker?.destroy()
    port?.terminate()
  }

  const extracted: Cell[][][] = []
  let procountor = false
  progress?.('rows', 0, byteLength, 'byte')
  for (const page of pages) {
    const lines: Cell[][] = []
    extracted.push(lines)
    for (const row of page) {
      const blocks: Fragment[] = []
      for (const cell of row) {
        const previous = blocks.at(-1)
        if (previous && cell.x - previous.x - previous.width <= Math.max(2, cell.height * 0.55)) {
          previous.text += ' ' + cell.text
          previous.width = cell.x + cell.width - previous.x
        } else blocks.push({ ...cell })
      }
      lines.push(blocks.map(cell => ({ x: cell.x, end: cell.x + cell.width, text: cell.text })))
      if (blocks.some(cell => /\bTositenro\b/.test(cell.text)) && blocks.some(cell => /\bKp-arvo\b/.test(cell.text))) procountor = true
    }
    if (pause) await pause()
  }
  const table = positionedTable(extracted, 4)
  if (!procountor) return { table }
  const positional = ['level\tpage_num\t']
  for (const [pageIndex, page] of pages.entries()) {
    for (const row of page) {
      for (const cell of row) {
        const matches = [...cell.text.matchAll(/\S+/g)]
        for (const word of matches) {
          const x = cell.x + cell.width * (word.index ?? 0) / cell.text.length
          positional.push(['5', pageIndex + 1, 0, 0, 0, 0, x, row[0].y, 0, 0, 0, word[0]].join('\t'))
        }
      }
    }
    if (pause) await pause()
  }
  return { table, positional: positional.join('\n') }
}
