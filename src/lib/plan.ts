import { WEEKS, today } from './curriculum'
import { OBJECTIVES } from './bank'
import { normalize } from './memory'
import type { Data } from './store'

const used = (d: Pick<Data, 'items'>, text: string) => (d.items[normalize(text)]?.spontaneous ?? 0) > 0
/** Expressions from earlier study days that she has not yet produced on her own. */
export function backlog(d: Pick<Data, 'items'>, week: number, day: number) {
  return [...new Set(OBJECTIVES.filter(o => (o.week < week || (o.week === week && o.day < day)) && !used(d, o.text)).map(o => o.text))]
}
/** Retention: the share of recalls that worked. Null until there are ten. */
export function retention(d: Pick<Data, 'items'>) {
  const i = Object.values(d.items), ok = i.reduce((n, x) => n + x.recallOk, 0), all = ok + i.reduce((n, x) => n + x.recallFail, 0)
  return all >= 10 ? ok / all : null
}
/** Today's plan. After week 16 the next phase is built from her own record instead of starting over. */
export function current(d: Pick<Data, 'start' | 'items' | 'mistakes'>, now = Date.now()) {
  const t = today(d.start, now)
  const over = Math.floor((new Date(now).setHours(0, 0, 0, 0) - new Date(d.start).setHours(0, 0, 0, 0)) / 86_400_000) >= WEEKS.length * 7
  if (!over) {
    const old = backlog(d, t.week, t.day)
    // rotate through the backlog so it isn't always the same first words
    const from = old.length ? Math.floor(now / 86_400_000) * 4 % old.length : 0
    return { ...t, next: false, earlier: [...old.slice(from), ...old.slice(0, from)].slice(0, 12) }
  }
  const forgotten = Object.values(d.items).filter(i => i.recallFail > 0 && i.spontaneous < 2).map(i => i.text)
  const pool = [...new Set([...forgotten, ...backlog(d, WEEKS.length + 1, 1)])]
  const from = pool.length ? Math.floor(now / 86_400_000) * 8 % pool.length : 0
  const words = [...pool.slice(from), ...pool.slice(0, from)].slice(0, 8)
  const plan = { ...t.plan, title: 'Next phase: built from your results', grammar: d.mistakes.slice(-3).map(m => m.target).join(', ') || 'from your recurring errors', challenge: 'Use last month’s weakest expressions in a conversation without hints.' }
  return { ...t, week: WEEKS.length + 1, plan, words, earlier: pool.slice(0, 12), next: true }
}
