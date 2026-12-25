import type { Data } from './store'

export const NEEDED = 10
/** Does recall go better for words first met in one activity? Says nothing until there is enough data. */
export function learningDNA(d: Pick<Data, 'items'>) {
  const groups: Record<string, { ok: number; total: number }> = {}
  for (const i of Object.values(d.items)) {
    const source = (i.contexts[0] ?? 'other').split(':')[0]
    const g = (groups[source] ??= { ok: 0, total: 0 })
    g.ok += i.recallOk; g.total += i.recallOk + i.recallFail
  }
  return Object.entries(groups).filter(([, g]) => g.total > 0).map(([source, g]) => ({ source, ...g, enough: g.total >= NEEDED }))
}

const HABITS = ['i think', 'like', 'because', 'seriously', 'so yeah', 'and', 'very']
export function habits(d: Pick<Data, 'chats'>) {
  const text = Object.values(d.chats).flat().filter(m => m.role === 'user').map(m => m.content.toLowerCase()).join(' ')
  const words = text.split(/\s+/).filter(Boolean).length
  if (words < 100) return []
  return HABITS.map(h => ({ h, per100: (text.match(new RegExp(`\\b${h}\\b`, 'g'))?.length ?? 0) / words * 100 })).filter(x => x.per100 >= 1.5).sort((a, b) => b.per100 - a.per100).slice(0, 3)
}

type Area = [name: string, evidence: number, where: string]
/** Baseline areas, each backed by a count of real attempts or "Not assessed". */
export function baseline(d: Data): Area[] {
  const log = (p: string) => d.log.filter(l => l.skill.startsWith(p)).length
  const items = Object.values(d.items)
  const said = Object.values(d.chats).flat().filter(m => m.role === 'user').length
  return [
    ['Spontaneous conversation', said, 'talk'], ['Listening without captions', log('Listening'), 'listen'],
    ['Silent reading', d.readings.filter(r => r.silent).length, 'read'], ['Oral reading', d.readings.filter(r => r.total).length, 'read'],
    ['Reading comprehension', d.readings.filter(r => r.asked).length, 'read'], ['Word decoding', Object.values(d.sounds).reduce((n, s) => n + s.total, 0), 'sounds'],
    ['Independent writing', log('Writing') + log('Exam'), 'write'], ['Grammar production', d.log.filter(l => !/^(Listening|Writing|Exam)/.test(l.skill)).length, 'gym'],
    ['Vocabulary recognition', items.filter(i => i.state !== 'Exposed').length, 'memory'], ['Vocabulary retrieval', items.reduce((n, i) => n + i.recallOk + i.recallFail, 0), 'memory'],
    ['Social expressions', items.filter(i => i.spontaneous > 0).length, 'talk'], ['Connected speech', log('Listening'), 'listen'],
  ]
}

export function milestones(d: Data) {
  const items = Object.values(d.items)
  const all: [string, boolean][] = [
    ['First word you used on your own', items.some(i => i.spontaneous > 0)],
    ['First delayed recall', items.some(i => i.recallOk > 0 && i.state !== 'Exposed')],
    ['10 expressions used by you', items.filter(i => i.spontaneous > 0).length >= 10],
    ['First word you brought from outside', items.some(i => i.observed)],
    ['First word kept for 14 days', items.some(i => i.state === 'Retained')],
    ['First independent exam', d.log.some(l => l.skill.startsWith('Exam'))],
  ]
  return all
}

export interface Dimension { name: string; observed: string | null; hypothesis?: string }
/** The learner model: many dimensions, never one score. Observed numbers and starting guesses stay apart. */
export function genome(d: Data): Dimension[] {
  const items = Object.values(d.items)
  const ratio = (prefix: RegExp) => { const l = d.log.filter(x => prefix.test(x.skill)); const t = l.reduce((n, x) => n + x.total, 0); return t ? `${l.reduce((n, x) => n + x.ok, 0)}/${t}` : null }
  const sum = (k: 'recallOk' | 'recallFail' | 'prompted' | 'spontaneous') => items.reduce((n, i) => n + i[k], 0)
  const recall = sum('recallOk') + sum('recallFail'), use = sum('prompted') + sum('spontaneous')
  const read = d.readings.filter(r => r.asked), sounds = Object.values(d.sounds)
  const grammar = Object.keys(d.grammar).length, text = Object.values(d.chats).flat().filter(m => m.role === 'user')
  const words = new Set(text.flatMap(m => m.content.toLowerCase().match(/[a-z']+/g) ?? []))
  return [
    { name: 'Vocabulary retrieval', observed: recall ? `${sum('recallOk')}/${recall} recalls` : null },
    { name: 'Grammar activation', observed: grammar ? `${grammar} structures seen in your messages` : null, hypothesis: 'You rated most tenses 2 of 3' },
    { name: 'Reading', observed: read.length ? `${read.reduce((n, r) => n + r.correct!, 0)}/${read.reduce((n, r) => n + r.asked!, 0)} answers` : null, hypothesis: 'A–B, weaker on detail and inference' },
    { name: 'Decoding', observed: sounds.length ? `${sounds.reduce((n, s) => n + s.ok, 0)}/${sounds.reduce((n, s) => n + s.total, 0)} sound checks` : null },
    { name: 'Listening', observed: ratio(/^Listening$/), hypothesis: 'A–B, not assessed' },
    { name: 'Pronunciation evidence', observed: null, hypothesis: 'Needs acoustic scoring' },
    { name: 'Writing', observed: ratio(/^(Writing|Exam)/) },
    { name: 'Conversational repair', observed: text.filter(m => /what (do you mean|does)|lost|say that|don.t get/i.test(m.content)).length ? `${text.filter(m => /what (do you mean|does)|lost|say that|don.t get/i.test(m.content)).length} times you asked` : null },
    { name: 'Expression diversity', observed: text.length >= 10 ? `${words.size} different words in chats` : null },
    { name: 'Humor comprehension', observed: d.log.some(l => l.skill === 'Listening: Missed the joke') ? 'You reported a missed joke' : null },
    { name: 'Assistance dependency', observed: use ? `${Math.round(sum('prompted') / use * 100)}% of uses followed a hint` : null },
  ]
}
