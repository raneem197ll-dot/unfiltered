/** Split a long course file on paragraph breaks and pick the part for this question. */
export function chunks(text: string, size = 3000) {
  const out: string[] = []
  let cur = ''
  for (const para of text.split(/\n\s*\n|(?<=\.)\n/)) for (let i = 0; i < para.length; i += size) {
    const bit = para.slice(i, i + size)
    if (cur && cur.length + bit.length > size) { out.push(cur); cur = '' }
    cur += (cur ? '\n\n' : '') + bit
  }
  if (cur.trim()) out.push(cur)
  return out
}
export function pickChunk(text: string, topic: string, n = Math.random()) {
  const all = chunks(text), hit = all.filter(c => c.toLowerCase().includes(topic.toLowerCase())), pool = hit.length ? hit : all
  const part = pool[Math.floor(n * pool.length)] ?? ''
  return { part, index: all.indexOf(part) + 1, total: all.length }
}
