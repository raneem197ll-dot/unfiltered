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
