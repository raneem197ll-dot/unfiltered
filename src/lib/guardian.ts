import { OBJECTIVES } from './bank'
import { current, retention } from './plan'
import { normalize } from './memory'
import type { Data } from './store'

export interface Check { name: string; status: 'ok' | 'act' | 'none'; detail: string; action?: string }
const WEEK = 7 * 86_400_000
/** Weekly curriculum audit. Missing evidence is reported as missing, never as fine. */
export function audit(d: Data, now = Date.now()): Check[] {
  const t = current(d, now), recent = d.log.filter(l => l.at >= now - WEEK)
  const due = OBJECTIVES.filter(o => o.week < t.week || (o.week === t.week && o.day <= t.day))
  const met = due.filter(o => d.items[normalize(o.text)]).length
  const ret = retention(d), items = Object.values(d.items)
  const prompted = items.reduce((n, i) => n + i.prompted, 0), free = items.reduce((n, i) => n + i.spontaneous, 0)
  const events = d.events.filter(e => e.at >= now - WEEK)
  const scored = recent.length, chatted = Object.values(d.chats).flat().filter(m => m.role === 'user').length
  const out: Check[] = []
  const add = (name: string, has: boolean, good: boolean, detail: string, action: string) => out.push({ name, status: !has ? 'none' : good ? 'ok' : 'act', detail, action: has && good ? undefined : action })
  const own = due.filter(o => (d.items[normalize(o.text)]?.spontaneous ?? 0) > 0).length
  add('Planned exposure', true, met >= due.length * 0.6, `${met} of ${due.length} planned expressions seen. Seen is not learned`, 'Read a series episode or take a call; they carry the missing ones')
  add('Used on your own', met > 0, own >= due.length * 0.3, `${own} of ${due.length} planned expressions produced without help`, 'Use them in a mission or a chat without tapping them first')
  add('Cumulative retention', ret !== null, ret !== null && ret >= 0.7, ret === null ? 'Fewer than 10 recall tries' : `${Math.round(ret * 100)}% recalled`, 'Do the reviews in Memory before new words')
  add('Independent production', events.length > 0, events.some(e => e.ev === 'spontaneous'), `${events.filter(e => e.ev === 'spontaneous').length} unprompted uses this week`, 'Talk without tapping for help first')
  add('Authentic listening', true, d.outside.some(o => o.at >= now - WEEK), `${d.outside.filter(o => o.at >= now - WEEK).length} real videos reported this week`, 'Watch one video in Rabbit Hole and report it')
  add('Unseen reading', d.readings.length > 0, d.readings.some(r => r.at >= now - WEEK && !d.readings.some(x => x.passage === r.passage && x.at < now - WEEK)), 'A text you had not read before', 'Open a new passage')
  add('Assistance dependency', prompted + free >= 5, free >= prompted, `${free} unprompted, ${prompted} after hearing it`, 'Use review cards and missions, where nothing is shown first')
  add('Generalization', recent.length > 0 || d.missions.length > 0, recent.some(l => /^(Exam|Mission|Replay)/.test(l.skill)), 'Exam, mission or new-situation replay', 'Do one mission or an Examiner task')
  add('Entertainment vs progress', chatted > 0, scored >= 3, `${scored} scored activities this week`, 'Three scored activities before more free chat')
  return out
}
