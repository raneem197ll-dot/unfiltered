import { containsChunk, normalize, DAY, type Item } from './memory'
import type { Data } from './store'

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
/** Matches inflections too (overwhelm, overwhelmed, overwhelming) so one expression stays one entry. */
export function containsForm(text: string, chunk: string) {
  const words = normalize(chunk).split(' ').map(w => {
    if (w.length < 3) return esc(w)
    const stem = w.endsWith('e') ? w.slice(0, -1) : w
    return `(?:${esc(w)}(?:s|es|d|ed|ing)?|${esc(stem)}(?:ed|ing))`
  })
  return new RegExp(`(^| )${words.join(' ')}( |$)`).test(normalize(text))
}

// Surface patterns only: a match is a "possible" structure, not a grade.
const PATTERNS: [string, RegExp][] = [
  ['Present perfect continuous', /\b(?:have|has|'ve|'s) been \w+ing\b/i],
  ['Present perfect', /\b(?:have|has|'ve)(?: \w+ly| never| ever| just| already)? (?:been|done|gone|seen|had|made|got|gotten|taken|\w{3,}ed)\b/i],
  ['Conditional', /\bif\b[^.?!]{2,80}\b(?:would|will|could|might|'d|'ll)\b|\b(?:would|could)\b[^.?!]{2,80}\bif\b/i],
  ['Relative clause', /\b\w+ (?:who|which|whose) \w+/i],
  ['Passive', /\b(?:is|are|was|were|been|being) (?:\w+ly )?(?:\w{3,}ed|made|done|taken|given|seen|built|told)\b(?! (?:to|about)\b)/i],
  ['Reported speech', /\b(?:said|told (?:me|her|him|them)|asked (?:me|her|him|them)) (?:that|if|whether)\b/i],
]
export const grammarIn = (text: string) => PATTERNS.filter(([, re]) => re.test(text.replace(/’/g, "'"))).map(([n]) => n)

export interface Found { text: string; meaning: string; example: string }
/** Keep only what she really typed herself, that nobody had just said to her and that is not already tracked. */
export function verifyFound(found: unknown, said: string[], heard: string[], items: Record<string, Item>): Found[] {
  if (!Array.isArray(found)) return []
  const seen = new Set<string>()
  return found.filter((f): f is Found => {
    const t = typeof f?.text === 'string' ? normalize(f.text) : ''
    if (!t || t.split(' ').length > 6 || t.length < 4 || seen.has(t) || items[t]) return false
    seen.add(t)
    return said.some(s => containsChunk(s, t)) && !heard.some(h => containsForm(h, t))
  }).slice(0, 4).map(f => ({ text: f.text.trim(), meaning: String(f.meaning ?? ''), example: String(f.example ?? '') }))
}

/** Fewer new targets when reviews pile up. */
export const newBudget = (due: number) => (due > 20 ? 2 : due > 10 ? 4 : 8)

/** Roughly 50% curriculum, 25% things she asked about, 15% words seen in her own writing, 10% error fixes. */
export function allocate(d: Pick<Data, 'items' | 'mistakes' | 'asked'> & Partial<Pick<Data, 'chats'>>, curriculum: string[], now = Date.now(), earlier: string[] = []) {
  const items = Object.values(d.items)
  // many "I'm lost" moments in recent chats means fewer new words for now
  const recent = Object.values(d.chats ?? {}).flatMap(c => c.slice(-10)).filter(m => m.role === 'user')
  const lost = recent.filter(m => /what (do you mean|does)|i.?m lost|you lost me|not following|say that again|don.t get/i.test(m.content)).length
  const due = newBudget(items.filter(i => i.meaning && i.due <= now).length)
  const budget = lost >= 4 ? Math.min(due, 4) : due
  const weak = (i: Item) => i.spontaneous < 2 && now - i.firstSeen < 30 * DAY
  const personal = items.filter(i => d.asked[i.id] && weak(i)).map(i => i.text)
  const observed = items.filter(i => i.observed && weak(i)).map(i => i.text)
  const gaps = d.mistakes.slice(-5).map(m => m.better).filter(b => b.split(' ').length <= 6)
  const out: string[] = []
  const take = (list: string[], n: number) => { for (const w of list) if (n > 0 && !out.includes(w)) { out.push(w); n-- } }
  take(personal, Math.round(budget * 0.25)); take(observed, Math.ceil(budget * 0.15)); take(gaps, budget >= 8 ? 1 : 0)
  // older language gets a bigger share while recall is shaky
  const ok = items.reduce((n, i) => n + i.recallOk, 0), tries = ok + items.reduce((n, i) => n + i.recallFail, 0)
  take(earlier, Math.round(budget * (tries >= 10 && ok / tries < 0.7 ? 0.5 : 0.25)))
  take(curriculum, budget - out.length)
  return out
}
