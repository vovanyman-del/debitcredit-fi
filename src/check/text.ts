// The DOS code pages are absent from the browser Encoding API.
const cp850 = 'ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜø£Ø×ƒáíóúñÑªº¿®¬½¼¡«»░▒▓│┤ÁÂÀ©╣║╗╝¢¥┐└┴┬├─┼ãÃ╚╔╩╦╠═╬¤ðÐÊËÈıÍÎÏ┘┌█▄¦Ì▀ÓßÔÒõÕµþÞÚÛÙýÝ¯´­±‗¾¶§÷¸°¨·¹³²■ '
const cp437 = 'ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜ¢£¥₧ƒáíóúñÑªº¿⌐¬½¼¡«»░▒▓│┤╡╢╖╕╣║╗╝╜╛┐└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀αßΓπΣσµτΦΘΩδ∞φε∩≡±≥≤⌠⌡÷≈°∙·√ⁿ²■ '

export function decodeText(bytes: Uint8Array) {
  function decode(encoding: string) {
    return { text: new TextDecoder(encoding, { fatal: true }).decode(bytes), encoding }
  }
  if (bytes[0] === 255 && bytes[1] === 254) return decode('utf-16le')
  if (bytes[0] === 254 && bytes[1] === 255) return decode('utf-16be')
  const sample = bytes.subarray(0, 2048)
  const zeroes = [0, 0]
  sample.forEach((byte, i) => { if (!byte) zeroes[i % 2]++ })
  if (sample.length >= 8 && Math.max(...zeroes) > sample.length / 5 && Math.min(...zeroes) === 0) {
    return decode(zeroes[1] ? 'utf-16le' : 'utf-16be')
  }
  const sie = /^\s*#(?:FLAGGA|PROGRAM|FORMAT|SIETYP|GEN)\b/.test(new TextDecoder().decode(sample))
  const dos = (page: string) => {
    const chunks: string[] = []
    for (let offset = 0; offset < bytes.length; offset += 16384) {
      chunks.push(Array.from(bytes.subarray(offset, offset + 16384), byte => byte < 128 ? String.fromCharCode(byte) : page[byte - 128]).join(''))
    }
    return chunks.join('')
  }
  if (sie && /#FORMAT\s+PC8\b/i.test(new TextDecoder().decode(sample))) return { text: dos(cp437), encoding: 'cp437' }
  try { return decode('utf-8') } catch { /* Legacy single-byte encodings are ranked below. */ }
  const windows = new TextDecoder('windows-1252').decode(sample)
  const dosSample = Array.from(sample, byte => byte < 128 ? String.fromCharCode(byte) : cp850[byte - 128]).join('')
  const score = (value: string) =>
    (value.match(/[a-zäöåé][äöåé]|[äöåé][a-zäöåé]/gi)?.length ?? 0)
    - 2 * (value.match(/(?:\p{L}[^\p{L}\p{N}\s.,;:'"()-]\p{L}|[\u0080-\u009f�])/gu)?.length ?? 0)
  if (score(dosSample) > score(windows)) return { text: dos(cp850), encoding: 'cp850' }
  if (sample.includes(0xa4)) {
    const latin15: Record<string, string> = { '¤': '€', '¦': 'Š', '¨': 'š', '´': 'Ž', '¸': 'ž', '¼': 'Œ', '½': 'œ', '¾': 'Ÿ' }
    return { text: decode('windows-1252').text.replace(/[¤¦¨´¸¼½¾]/g, cell => latin15[cell]), encoding: 'iso-8859-15' }
  }
  return decode('windows-1252')
}

export function* records(text: string, separator: string) {
  let row: string[] = [], cell = '', quoted = false
  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (quoted) {
      if (char !== '"') cell += char
      else if (text[i + 1] === '"') { cell += '"'; i++ }
      else quoted = false
    } else if (char === '"' && !cell) quoted = true
    else if (char === separator) { row.push(cell); cell = '' }
    else if (char === '\r' || char === '\n') {
      row.push(cell)
      yield row
      row = []
      cell = ''
      if (char === '\r' && text[i + 1] === '\n') i++
    } else cell += char
  }
  if (quoted) throw new Error('Unclosed quoted field')
  if (row.length || cell) yield [...row, cell]
}

export function separators(text: string) {
  const punctuation = new Set(text.slice(0, 16000).match(/[^\w\p{L}\p{N}\s"–—−]/gu))
  return [...new Set([';', '\t', ',', '|', ':', '=', ...punctuation])].slice(0, 24)
}
