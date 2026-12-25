import { useState } from 'react'
import { useData, evidence, forget } from '../lib/store'
import Gaps from '../Gaps'
import Galaxy from '../Galaxy'
import Replay from '../Replay'
import { lookup } from '../lib/bank'
import { CHUNKS } from '../lib/content'
import { dueItems, containsChunk, DAY, type Item } from '../lib/memory'

export default function Memory() {
  const d = useData(), items = Object.values(d.items)
  const [find, setFind] = useState('')
  const due = dueItems(items.filter(i => i.meaning))
  const read = d.readings.filter(r => r.wpm !== undefined), quiz = d.readings.filter(r => r.asked)
  const asked = quiz.reduce((n, r) => n + r.asked!, 0)
  return (
    <div className="space-y-3">
      <h1 className="py-3 text-4xl font-black">Memory Galaxy</h1>
      <Galaxy />
      {due[0] ? <Review key={due[0].id + due[0].lastSeen} item={due[0]} left={due.length} />
        : <p className="card text-sm text-mute">{items.length ? 'Nothing is due. Go use these somewhere.' : 'Empty for now. Read or Echo something and it shows up here.'}</p>}
      <Gaps />
      <Replay />
      <div className="grid grid-cols-2 gap-3">
        <div className="card"><span className="label">Reading pace</span><b className="block text-3xl">{read.length ? read.at(-1)!.wpm : '—'}</b><span className="text-xs text-mute">{read.length ? `words/min, latest of ${read.length}` : 'no recordings yet'}</span></div>
        <div className="card"><span className="label">Comprehension</span><b className="block text-3xl">{asked ? `${quiz.reduce((n, r) => n + r.correct!, 0)}/${asked}` : '—'}</b><span className="text-xs text-mute">{asked ? (asked < 15 ? 'too little data for a trend' : 'answers correct') : 'no answers yet'}</span></div>
      </div>
      <input aria-label="Search your words" className="w-full rounded-full border-2 border-line bg-ink px-4 py-3" placeholder="Search your words" value={find} onChange={e => setFind(e.target.value)} />
      {items.filter(i => i.text.toLowerCase().includes(find.trim().toLowerCase())).sort((a, b) => b.lastSeen - a.lastSeen).map(i => (
        <details key={i.id} className="card !py-3">
          <summary className="flex cursor-pointer justify-between gap-3"><b>{i.text}</b><span className="shrink-0 text-xs text-accent">{i.state}</span></summary>
          <p className="mt-2 text-sm text-mute">{i.meaning || 'Heard in a chat. Tap it there to get its meaning.'}</p>
          {lookup(i.text) && <p className="text-xs text-mute">{lookup(i.text)!.register} · week {lookup(i.text)!.week}</p>}
          <p className="mt-2 text-xs text-mute">Seen {i.exposures} · recalled {i.recallOk} · missed {i.recallFail} · prompted {i.prompted} · spontaneous {i.spontaneous} · contexts {i.contexts.length} · next {i.due <= Date.now() ? 'now' : `in ${Math.max(1, Math.ceil((i.due - Date.now()) / DAY))}d`}</p>
          {i.observed && <p className="mt-1 text-xs text-lime">First seen in your own words. Source unknown.</p>}
          <button className="btn mt-2 !min-h-9 text-xs" onClick={() => confirm(`Delete “${i.text}” and its history?`) && forget(i.id)}>Delete</button>
        </details>))}
    </div>)
}

function Review({ item, left }: { item: Item; left: number }) {
  const [guess, setGuess] = useState(''), [shown, setShown] = useState<boolean | null>(null)
  const check = () => setShown(containsChunk(guess, item.text))
  return (
    <form className="card space-y-3 !border-accent/50" onSubmit={e => { e.preventDefault(); check() }}>
      <span className="label">Pull it from memory · {left} due</span>
      <p className="text-lg font-bold">{CHUNKS.some(c => c.text === item.text) ? `How do you ${item.meaning}?` : `Which expression means: ${item.meaning}`}</p>
      <input aria-label="Your answer" autoCapitalize="off" value={guess} onChange={e => setGuess(e.target.value)} disabled={shown !== null} className="w-full rounded-full border border-line bg-ink px-4 py-3" />
      {shown === null ? <button className="btn btn-lime" type="submit">Check</button> : <>
        <p className="text-sm">{shown ? 'Got it.' : <>It was <b className="text-accent">{item.text}</b>.</>}</p>
        <button type="button" className="btn" onClick={() => { evidence(item.text, shown ? 'recall' : 'fail', 'review') }}>Next</button>
      </>}
    </form>)
}
