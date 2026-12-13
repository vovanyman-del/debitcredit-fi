import { createUploadTask } from './upload-reader.ts'
import type { UploadMessage, UploadRequest } from './upload-reader.ts'

const send = (message: UploadMessage) => self.postMessage(message)
const run = createUploadTask(send)
self.onmessage = ({ data }: MessageEvent<UploadRequest>) => {
  void run(data).catch(() => send({ type: 'error' }))
}
send({ type: 'ready' })
