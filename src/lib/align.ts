import { normalize } from './memory'
export interface Mark { word: string; status: 'ok'|'missed'|'changed'; heard?: string }
export interface Report { marks: Mark[]; extra: number; repeats: number; matched: number; total: number; wpm: number }

export function compare(reference: string, transcript: string, seconds: number): Report {
  const shown = reference.split(/\s+/).filter(w => normalize(w))
  const a = shown.map(normalize), b = normalize(transcript).split(' ').filter(Boolean)
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j * 1000 : j === 0 ? i * 1000 : 0)))
  // fewest edits first; among equal ones, the alignment with the most matching words
  const sub = (x: number, y: number) => (a[x] === b[y] ? -1 : 1000)
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i-1][j-1] + sub(i-1, j-1), d[i-1][j] + 1000, d[i][j-1] + 1000)
  const marks: Mark[] = []; let i = a.length, j = b.length, extra = 0
  while (i || j) {
    if (i && j && d[i][j] === d[i-1][j-1] + sub(i-1, j-1)) {
      marks.push(a[i-1] === b[j-1] ? { word: shown[i-1], status: 'ok' } : { word: shown[i-1], status: 'changed', heard: b[j-1] }); i--; j--
    } else if (i && d[i][j] === d[i-1][j] + 1000) { marks.push({ word: shown[i-1], status: 'missed' }); i-- }
    else { extra++; j-- }
  }
  marks.reverse()
  const refPairs = new Set(a.filter((w, k) => w === a[k+1]))
  const repeats = b.filter((w, k) => w === b[k+1] && !refPairs.has(w)).length
  return { marks, extra, repeats, matched: marks.filter(m => m.status === 'ok').length, total: a.length, wpm: seconds > 0 ? Math.round((b.length / seconds) * 60) : 0 }
}
