import type { ProgressReporter } from './progress.ts'

const END_SIZE = 22
const CENTRAL_LIMIT = 16 * 1024 * 1024
const ENTRY_LIMIT = 32 * 1024 * 1024
const crcTable = Uint32Array.from({ length: 256 }, (_, value) => {
  for (let bit = 0; bit < 8; bit++) value = (value >>> 1) ^ ((value & 1) ? 0xedb88320 : 0)
  return value
})

function crc32(data: Uint8Array) {
  let value = 0xffffffff
  for (const byte of data) value = (value >>> 8) ^ crcTable[(value ^ byte) & 0xff]
  return (value ^ 0xffffffff) >>> 0
}

/** Read only the ZIP directory and selected ledger entries, even for gigabyte archives. */
export async function zipLedgers(file: Blob, progress?: ProgressReporter, pause?: () => Promise<void>) {
  const tailOffset = Math.max(0, file.size - END_SIZE - 65535)
  const tail = new DataView(await file.slice(tailOffset).arrayBuffer())
  let end = tail.byteLength - END_SIZE
  while (end >= 0 && (tail.getUint32(end, true) !== 0x06054b50 || end + END_SIZE + tail.getUint16(end + 20, true) !== tail.byteLength)) end--
  if (end < 0) throw new Error('Invalid ZIP directory')
  const size = tail.getUint32(end + 12, true)
  const offset = tail.getUint32(end + 16, true)
  const count = tail.getUint16(end + 10, true)
  if (tail.getUint32(end + 4, true) || tail.getUint16(end + 8, true) !== count || count === 0xffff || size > CENTRAL_LIMIT || offset + size > tailOffset + end) {
    throw new Error('Unsupported ZIP directory')
  }
  const directory = new DataView(await file.slice(offset, offset + size).arrayBuffer())
  const results: { name: string; data: Uint8Array }[] = []
  let total = 0
  let workbook: 'xlsx' | 'ods' | undefined
  let odfContent = false, odfManifest = false
  let expanded = 0
  progress?.('open', 0, count, 'file')
  for (let i = 0, pos = 0; i < count; i++) {
    if ((i & 31) === 0) {
      progress?.('open', i, count, 'file')
      if (pause) await pause()
    }
    if (pos + 46 > size || directory.getUint32(pos, true) !== 0x02014b50) throw new Error('Invalid ZIP entry')
    const flag = directory.getUint16(pos + 8, true)
    const method = directory.getUint16(pos + 10, true)
    const checksum = directory.getUint32(pos + 16, true)
    const compressed = directory.getUint32(pos + 20, true)
    const bytes = directory.getUint32(pos + 24, true)
    const length = directory.getUint16(pos + 28, true)
    const localOffset = directory.getUint32(pos + 42, true)
    const start = pos + 46
    pos = start + length + directory.getUint16(pos + 30, true) + directory.getUint16(pos + 32, true)
    if (pos > size) throw new Error('Invalid ZIP entry length')
    const path = new TextDecoder().decode(new Uint8Array(directory.buffer, start, length))
    expanded += bytes
    if (path === 'xl/workbook.xml') workbook = 'xlsx'
    if (path === 'META-INF/manifest.xml') odfManifest = true
    if (path === 'content.xml') odfContent = true
    const name = path.split('/').at(-1)!
    if (!/^ledger_.+\.csv$/i.test(name)) continue
    if ((flag & 1) || bytes + total > ENTRY_LIMIT || compressed > ENTRY_LIMIT || localOffset + 30 > offset) throw new Error('Unsupported ZIP ledger entry')
    const local = new DataView(await file.slice(localOffset, localOffset + 30).arrayBuffer())
    if (local.getUint32(0, true) !== 0x04034b50) throw new Error('Invalid ZIP local header')
    const dataStart = localOffset + 30 + local.getUint16(26, true) + local.getUint16(28, true)
    if (dataStart + compressed > offset) throw new Error('Invalid ZIP data range')
    const entry = file.slice(dataStart, dataStart + compressed)
    let data: Uint8Array
    if (method === 0) data = new Uint8Array(await entry.arrayBuffer())
    else if (method === 8) {
      data = new Uint8Array(bytes)
      const reader = entry.stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader()
      let written = 0
      try {
        for (let part = await reader.read(); !part.done; part = await reader.read()) {
          if (written + part.value.length > bytes) throw new Error('ZIP entry exceeds declared size')
          data.set(part.value, written)
          written += part.value.length
        }
      } finally {
        await reader.cancel()
      }
      if (written !== bytes) throw new Error('Truncated ZIP ledger entry')
    } else throw new Error('Unsupported ZIP compression')
    if (data.length !== bytes || crc32(data) !== checksum) throw new Error('Invalid ZIP ledger entry checksum or size')
    total += bytes
    results.push({ name, data })
  }
  progress?.('open', count, count, 'file')
  if (!workbook && odfManifest && odfContent) workbook = 'ods'
  if (workbook && expanded > 128 * 1024 * 1024) throw new Error('Spreadsheet archive is too large')
  return { workbook, members: results }
}
