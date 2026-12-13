export interface ReadProgress {
  file: string
  phase: 'open' | 'pages' | 'rows' | 'checks' | 'done'
  done: number
  total: number
  unit: 'page' | 'byte' | 'file'
}

export type ProgressReporter = (phase: ReadProgress['phase'], done: number, total: number, unit: ReadProgress['unit']) => void
export type RowProgress = (phase: 'rows' | 'checks', done: number, total: number) => void

export function progressReporter(file: string, send?: (event: ReadProgress) => void): ProgressReporter | undefined {
  if (!send) return
  let last: ReadProgress | undefined
  let lastAt = -Infinity
  return (phase, done, total, unit) => {
    if (last?.phase === phase && last.unit === unit && last.total === total && last.done === done) return
    const now = performance.now()
    if (last?.phase === phase && last.unit === unit && now - lastAt < 100 && done !== total) return
    lastAt = now
    last = { file, phase, done, total, unit }
    send(last)
  }
}

export function yieldToBrowser(signal: AbortSignal) {
  let last = performance.now()
  return async () => {
    signal.throwIfAborted()
    if (performance.now() - last >= 16) {
      await new Promise(resolve => setTimeout(resolve, 0))
      signal.throwIfAborted()
      last = performance.now()
    }
  }
}
