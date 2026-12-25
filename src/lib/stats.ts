import type { Data } from './store'
const day = (t: number) => new Date(t).toLocaleDateString('en-CA')
/** Days with real practice. One rest day between two practice days keeps the run alive. */
export function streak(d: Pick<Data, 'log' | 'events'>, now = Date.now()) {
  const days = new Set([...d.log.map(l => day(l.at)), ...d.events.filter(e => e.ev !== 'exposure').map(e => day(e.at))])
  let run = 0, gap = 0
  for (let i = 0; i < 400 && gap < 2; i++) {
    if (days.has(day(now - i * 86_400_000))) { run++; gap = 0 } else if (i > 0) gap++
  }
  return run
}
/** Game points. They measure effort, never proficiency. */
export const xp = (d: Pick<Data, 'log' | 'events'>) => d.log.reduce((n, l) => n + 5 + l.ok * 5, 0) + d.events.reduce((n, e) => n + (e.ev === 'recall' ? 10 : e.ev === 'spontaneous' ? 15 : e.ev === 'prompted' ? 5 : 0), 0)
export function weekly(d: Pick<Data, 'log' | 'events' | 'mistakes'>, now = Date.now()) {
  const since = now - 7 * 86_400_000
  const skills: Record<string, { ok: number; total: number }> = {}
  for (const l of d.log.filter(l => l.at >= since)) { const s = (skills[l.skill] ??= { ok: 0, total: 0 }); s.ok += l.ok; s.total += l.total }
  // three attempts minimum before calling anything weak
  const weakest = Object.entries(skills).filter(([, s]) => s.total >= 3).sort((a, b) => a[1].ok / a[1].total - b[1].ok / b[1].total)[0]?.[0]
  const ev = d.events.filter(e => e.at >= since)
  return { skills, weakest, used: [...new Set(ev.filter(e => e.ev === 'spontaneous').map(e => e.id))], forgot: [...new Set(ev.filter(e => e.ev === 'fail').map(e => e.id))], mistakes: d.mistakes.filter(m => m.at >= since).slice(-3) }
}
