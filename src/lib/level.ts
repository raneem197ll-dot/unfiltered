import type { Data } from './store'
const LOST = /what (do you mean|does)|i.?m lost|you lost me|not following|say that again|don.t get/i
/** How hard the characters talk, from what she actually typed lately. Too little evidence keeps the middle. */
export function levelOf(d: Pick<Data, 'chats' | 'events'>, now = Date.now()): 1 | 2 | 3 {
  const mine = Object.values(d.chats).flatMap(c => c.slice(-20)).filter(m => m.role === 'user').slice(-30)
  if (mine.length < 10) return 2
  const lost = mine.filter(m => LOST.test(m.content)).length / mine.length
  const words = mine.reduce((n, m) => n + m.content.trim().split(/\s+/).length, 0) / mine.length
  const own = d.events.filter(e => e.ev === 'spontaneous' && e.at >= now - 14 * 86_400_000).length
  if (lost >= 0.2 || words < 4) return 1
  return words >= 12 && lost < 0.05 && own >= 3 ? 3 : 2
}
