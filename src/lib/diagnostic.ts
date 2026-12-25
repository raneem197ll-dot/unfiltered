import type { Data } from './store'
import type { Go } from '../App'
export interface Step { name: string; go: Parameters<Go>[0]; arg?: string; done: boolean }
/** First week: one short real task per area. Ticked only by what she actually did. */
export function diagnostic(d: Data): Step[] {
  const logged = (re: RegExp) => d.log.some(l => re.test(l.skill))
  return [
    { name: 'Read one text out loud', go: 'read', done: d.readings.some(r => r.wpm !== undefined) },
    { name: 'Answer the reading questions', go: 'read', done: d.readings.some(r => r.asked) },
    { name: 'Ear check: ship or sheep', go: 'sounds', done: Object.keys(d.sounds).length > 0 },
    { name: 'Listen and answer', go: 'listen', done: logged(/^Listening$/) },
    { name: 'Send 5 messages to Jade', go: 'talk', arg: 'jade', done: (d.chats.jade ?? []).filter(m => m.role === 'user').length >= 5 },
    { name: 'Write, then say it', go: 'write', done: logged(/^Writing/) },
    { name: 'Independent check', go: 'gym', arg: 'Examiner', done: logged(/^Exam/) },
  ]
}
