export const STATES = ['Exposed','Recognized','Understood','Recalled','Used','Transferred','Automated','Retained'] as const
export type State = (typeof STATES)[number]
export type Evidence = 'exposure'|'recognition'|'comprehension'|'repeat'|'recall'|'prompted'|'spontaneous'|'fail'
export interface Item {
  id: string; text: string; meaning: string; example: string
  state: State; exposures: number; recallOk: number; recallFail: number; prompted: number; spontaneous: number
  contexts: string[]; spontaneousDays: string[]; observed?: boolean
  firstSeen: number; lastSeen: number; lastRecallOk: number; lastTransfer: number
  interval: number; ease: number; due: number
  /** contexts where she produced it on her own; exposure places never count */
  produced?: string[]; heardAt?: number
}
export const DAY = 86_400_000
export const LADDER = [1, 3, 5, 7, 14, 30, 60, 90] // days; the same-day look is DELAY
export const DELAY = 60 * 60 * 1000 // recall sooner than this after seeing it is not evidence of memory

export const newItem = (text: string, meaning: string, example: string, now = Date.now()): Item => ({
  id: normalize(text), text, meaning, example, state: 'Exposed', exposures: 0, recallOk: 0, recallFail: 0, prompted: 0, spontaneous: 0,
  contexts: [], spontaneousDays: [], firstSeen: now, lastSeen: 0, lastRecallOk: 0, lastTransfer: 0, interval: 0, ease: 2.2, due: now, produced: [],
})
export const normalize = (s: string) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim()
export const containsChunk = (utterance: string, chunk: string) => ` ${normalize(utterance)} `.includes(` ${normalize(chunk)} `)

const atLeast = (cur: State, next: State): State => (STATES.indexOf(next) > STATES.indexOf(cur) ? next : cur)

export function record(item: Item, ev: Evidence, context: string, now = Date.now()): Item {
  const it: Item = { ...item, contexts: [...item.contexts], spontaneousDays: [...item.spontaneousDays], produced: [...(item.produced ?? [])] }
  // saying it straight after hearing it is an echo, whoever calls it independent
  if (ev === 'spontaneous' && it.heardAt !== undefined && now - it.heardAt < DELAY) ev = 'prompted'
  const delayed = it.lastSeen > 0 && now - it.lastSeen >= DELAY
  const gap = it.lastRecallOk ? now - it.lastRecallOk : 0
  const newContext = !it.contexts.includes(context)
  if (newContext) it.contexts.push(context)
  const schedule = () => { it.interval = LADDER.find(d => d > it.interval) ?? LADDER[LADDER.length - 1]; it.due = now + it.interval * DAY }
  switch (ev) {
    case 'exposure': it.exposures++; it.heardAt = now; if (!it.interval) it.due = now + DELAY; break
    case 'recognition': it.state = atLeast(it.state, 'Recognized'); break
    case 'comprehension': it.state = atLeast(it.state, 'Understood'); break
    case 'repeat': break // echoing right after hearing proves nothing about memory
    case 'recall':
      it.recallOk++
      if (delayed) {
        it.state = atLeast(it.state, 'Recalled')
        if (gap >= 14 * DAY) it.state = atLeast(it.state, 'Retained')
        it.lastRecallOk = now; it.ease = Math.min(2.8, it.ease + 0.1); schedule()
      } else it.due = Math.max(it.due, now + DELAY)
      break
    case 'prompted': it.prompted++; it.state = atLeast(it.state, 'Used'); break
    case 'spontaneous': {
      it.spontaneous++
      const day = new Date(now).toISOString().slice(0, 10)
      if (!it.spontaneousDays.includes(day)) it.spontaneousDays.push(day)
      if (!it.produced!.includes(context)) it.produced!.push(context)
      const moved = it.produced!.length > 1
      it.state = atLeast(it.state, moved ? 'Transferred' : 'Used')
      if (moved) it.lastTransfer = now
      if (it.spontaneousDays.length >= 3 && moved) it.state = atLeast(it.state, 'Automated')
      schedule()
      break
    }
    case 'fail':
      it.recallFail++
      // forgetting is allowed to undo progress
      if (STATES.indexOf(it.state) > STATES.indexOf('Recalled')) it.state = 'Recalled'
      else if (it.state === 'Recalled') it.state = 'Understood'
      it.ease = Math.max(1.3, it.ease - 0.2); it.interval = 0; it.due = now + DAY / 6; break
  }
  it.lastSeen = now
  return it
}
export const dueItems = (items: Item[], now = Date.now()) => items.filter(i => i.due <= now).sort((a, b) => a.due - b.due)
/** Records made before production places were tracked lose any transfer claim they cannot show. */
export function migrate(i: Item): Item {
  if (i.produced) return i
  return { ...i, produced: [], state: i.state === 'Transferred' || i.state === 'Automated' ? 'Used' : i.state }
}
