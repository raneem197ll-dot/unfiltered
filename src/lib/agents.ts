import type { Data } from './store'
import { weekly } from './stats'
export const OPTIONAL = ['Memory', 'Correction', 'Curriculum', 'Reading', 'Examiner', 'Auditor']
export interface Note { agent: string; decision: string; evidence: string }
const WEEK = 7 * 86_400_000
/** Rule-based "team": each one reads the same learning record and reports only what it can show. */
export function team(d: Data, now = Date.now()): { notes: Note[]; boost: 'read' | 'talk' | 'memory' | 'sounds' | null } {
  const wk = weekly(d, now), items = Object.values(d.items), notes: Note[] = []
  const add = (agent: string, decision: string, evidence: string) => notes.push({ agent, decision, evidence })
  const due = items.filter(i => i.meaning && i.due <= now).length
  if (due) add('Memory', 'Review before adding new words', `${due} item${due > 1 ? 's' : ''} due`)
  const helped = items.filter(i => i.prompted > 0 && i.spontaneous === 0)
  if (helped.length) add('Auditor', 'Do not count these as learned yet', `Only used after hearing them: ${helped.slice(0, 3).map(i => i.text).join(', ')}`)
  const counts: Record<string, number> = {}
  for (const m of d.mistakes.filter(m => m.at >= now - WEEK)) counts[m.target] = (counts[m.target] ?? 0) + 1
  const repeat = Object.entries(counts).find(([, n]) => n >= 3)
  if (repeat) add('Correction', `Train “${repeat[0]}” in the Gym`, `${repeat[1]} corrections this week`)
  const recent = new Set(d.log.filter(l => l.at >= now - WEEK).map(l => l.skill.split(':')[0]))
  const missing = ['Listening', 'Writing to speaking', 'Exam (AI estimate)'].filter(s => !recent.has(s))
  if (missing.length) add('Curriculum', 'Cover the neglected skills', `Not practised in 7 days: ${missing.join(', ')}`)
  if (!recent.has('Exam (AI estimate)')) add('Examiner', 'No independent check this week', 'Open Gym, then Examiner')
  const read = d.readings.filter(r => r.at >= now - WEEK)
  if (!read.length) add('Reading', 'Add one new text', 'No reading this week')
  else if (new Set(read.map(r => r.passage)).size === 1 && read.length > 2) add('Reading', 'Try an unseen text', 'Re-reading one passage can look like progress')
  const said = d.said.length + Object.values(d.chats).flat().filter(m => m.role === 'user').length
  const rate = (from: number, to: number) => { const l = d.log.filter(x => x.at >= from && x.at < to); const t = l.reduce((n, x) => n + x.total, 0); return t >= 5 ? l.reduce((n, x) => n + x.ok, 0) / t : null }
  const before = rate(now - 2 * WEEK, now - WEEK), after = rate(now - WEEK, now + 1)
  if (said >= 40 && before !== null && after !== null && after <= before) add('Auditor', 'Possible stagnation: change the method', `Lots of chat, but scored answers went ${Math.round(before * 100)}% to ${Math.round(after * 100)}%`)
  const lab = d.log.filter(l => l.skill.startsWith('Listening')), outside = d.outside.slice(-5)
  const labRate = lab.reduce((n, l) => n + l.ok, 0) / (lab.reduce((n, l) => n + l.total, 0) || 1)
  if (lab.length >= 3 && outside.length >= 3 && labRate >= 0.7 && outside.reduce((n, o) => n + o.got, 0) / outside.length < 2) add('Examiner', 'Transfer gap: practise with real speakers', 'You follow the AI episodes better than real videos')
  const boost = due >= 5 ? 'memory' : !read.length ? 'read' : missing.includes('Listening') ? 'sounds' : repeat ? 'talk' : null
  add('Chief', boost ? `Give more time to ${boost === 'sounds' ? 'listening' : boost === 'talk' ? 'conversation' : boost}` : 'Keep today’s plan', wk.weakest ? `Weakest measured: ${wk.weakest}` : 'Not enough scored attempts to rank skills')
  // paused helpers stay quiet; their advice no longer moves the plan
  const source = boost === 'memory' ? 'Memory' : boost === 'read' ? 'Reading' : boost === 'sounds' ? 'Curriculum' : boost === 'talk' ? 'Correction' : ''
  return { notes: notes.filter(n => !d.off.includes(n.agent)), boost: d.off.includes(source) ? null : boost }
}
