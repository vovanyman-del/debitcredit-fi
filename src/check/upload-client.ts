import type { UploadMessage, UploadRequest } from './upload-reader.ts'

export function createUploadReader() {
  const controller = new AbortController()
  let worker: Worker | undefined
  let ready = false
  let runLocal: ReturnType<typeof import('./upload-reader.ts').createUploadTask> | undefined
  let receive: (message: UploadMessage) => void

  async function fallback(request: UploadRequest) {
    const { createUploadTask } = await import('./upload-reader.ts')
    controller.signal.throwIfAborted()
    runLocal ??= createUploadTask(message => receive(message), controller.signal)
    await runLocal(request)
  }

  // The portable HTML has no companion JS chunks. Reuse the reader's
  // cooperative fallback there, which still honours cancellation and progress.
  if (import.meta.env?.MODE !== 'portable') try {
    worker = new Worker(new URL('./upload.worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = ({ data }: MessageEvent<UploadMessage>) => {
      if (data.type === 'ready') ready = true
      else receive(data)
    }
  } catch { /* The same task can run cooperatively in the browser. */ }

  return {
    run(request: UploadRequest, listener: typeof receive) {
      receive = listener
      const failed = () => { if (!controller.signal.aborted) receive({ type: 'error' }) }
      if (!worker) {
        void fallback(request).catch(failed)
        return
      }
      worker.onerror = event => {
        event.preventDefault()
        worker?.terminate()
        worker = undefined
        if (ready) failed()
        else void fallback(request).catch(failed)
      }
      worker.postMessage(request)
    },
    close() {
      controller.abort()
      worker?.terminate()
    },
  }
}
