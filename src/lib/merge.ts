import { STATES, migrate, type Item } from './memory'
import type { Data } from './store'

const union = <T,>(a: T[], b: T[], key: (x: T) => string, max: number, at?: (x: T) => number) => {
  const m = new Map<string, T>()
  for (const x of [...b, ...a]) m.set(key(x), x)
  const out = [...m.values()]
  if (at) out.sort((x, y) => at(x) - at(y))
  return out.slice(-max)
}
function item(x: Item, y: Item): Item {
  const [n, o] = x.lastSeen >= y.lastSeen ? [x, y] : [y, x]
  const both = (a: string[] = [], b: string[] = []) => [...new Set([...a, ...b])]
  const max = (k: 'exposures' | 'recallOk' | 'recallFail' | 'prompted' | 'spontaneous' | 'lastRecallOk' | 'lastTransfer') => Math.max(n[k], o[k])
  // the newer record decides the state, so a fresh failure is not undone by an older success
  return { ...o, ...n, state: STATES.includes(n.state) ? n.state : o.state, firstSeen: Math.min(n.firstSeen, o.firstSeen),
    contexts: both(n.contexts, o.contexts), produced: both(n.produced, o.produced), spontaneousDays: both(n.spontaneousDays, o.spontaneousDays),
    exposures: max('exposures'), recallOk: max('recallOk'), recallFail: max('recallFail'), prompted: max('prompted'), spontaneous: max('spontaneous'), lastRecallOk: max('lastRecallOk'), lastTransfer: max('lastTransfer') }
}
/** Join two copies of her record without letting an older device erase newer work. `mine` wins ties and settings. */
export function merge(mine: Data, other: Data): Data {
  const deleted = { ...other.deleted }
  for (const [k, v] of Object.entries(mine.deleted ?? {})) deleted[k] = Math.max(v, deleted[k] ?? 0)
  const items: Record<string, Item> = {}
  for (const [id, i] of [...Object.entries(other.items ?? {}), ...Object.entries(mine.items)]) items[id] = items[id] ? item(migrate(i), items[id]) : migrate(i)
  for (const [id, at] of Object.entries(deleted)) if (items[id] && items[id].lastSeen <= at) delete items[id]
  const cleared = Math.max(mine.chatsCleared ?? 0, other.chatsCleared ?? 0)
  // after "delete conversations", a copy that never heard about it contributes no conversation data
  const talk = (d: Data) => ((d.chatsCleared ?? 0) >= cleared ? d : { ...d, chats: {}, said: [], series: {}, mistakes: [], gaps: [], missions: [] })
  const a = talk(mine), b = talk({ ...mine, ...other, chatsCleared: other.chatsCleared })
  const chats = { ...b.chats }
  for (const [k, v] of Object.entries(a.chats)) if (!chats[k] || v.length >= chats[k].length) chats[k] = v
  const asked = { ...b.asked }
  for (const [k, v] of Object.entries(a.asked)) asked[k] = Math.max(v, asked[k] ?? 0)
  return { ...b, ...a, items, deleted, chatsCleared: cleared, chats, asked,
    grammar: { ...b.grammar, ...a.grammar }, series: { ...b.series, ...a.series }, sounds: { ...b.sounds, ...a.sounds }, taste: { ...b.taste, ...a.taste },
    events: union(a.events, b.events, e => `${e.at}|${e.id}|${e.ev}`, 1500, e => e.at).filter(e => !(e.at <= (deleted[e.id] ?? -1))),
    log: union(a.log, b.log, l => `${l.at}|${l.skill}`, 600, l => l.at),
    readings: union(a.readings, b.readings, r => `${r.at}|${r.passage}`, 400, r => r.at),
    mistakes: union(a.mistakes, b.mistakes, x => `${x.at}|${x.said}`, 80, x => x.at),
    missions: union(a.missions, b.missions, x => `${x.at}|${x.mission}`, 100, x => x.at),
    gaps: union(a.gaps, b.gaps, x => String(x.id), 30, x => x.id),
    outside: union(a.outside, b.outside, x => String(x.at), 100, x => x.at),
    songs: union(a.songs, b.songs, x => x, 200),
    said: a.said.length ? a.said : b.said,
    start: Math.min(a.start || Infinity, b.start || Infinity) === Infinity ? 0 : Math.min(a.start || Infinity, b.start || Infinity) }
}
