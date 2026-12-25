import { useState } from 'react'
import { useData, type Data } from './lib/store'
import { weekly } from './lib/stats'
import { click } from './lib/audio'
import Mascot from './art/Mascot'

export function wrapped(d: Data, now = Date.now()) {
  const from = now - 30 * 86_400_000
  const events = d.events.filter(e => e.at >= from), log = d.log.filter(l => l.at >= from)
  const own = [...new Set(events.filter(e => e.ev === 'spontaneous').map(e => d.items[e.id]?.text).filter(Boolean))] as string[]
  const met = new Set(events.map(e => e.id)).size
  const recalls = events.filter(e => e.ev === 'recall').length, misses = events.filter(e => e.ev === 'fail').length
  const slides: { big: string; small: string; color: string }[] = []
  if (met) slides.push({ big: String(met), small: met === 1 ? 'expression crossed your path' : 'expressions crossed your path', color: '#a8cfdc' })
  if (own.length) slides.push({ big: String(own.length), small: `you said on your own: ${own.slice(0, 4).join(', ')}`, color: '#bcd6b0' })
  if (recalls + misses) slides.push({ big: `${recalls}/${recalls + misses}`, small: 'pulled back from memory', color: '#eed9a8' })
  if (log.length) slides.push({ big: String(log.length), small: 'scored attempts, right or wrong', color: '#eabda3' })
  const weak = weekly(d, now).weakest
  if (weak) slides.push({ big: weak, small: 'is the next thing to work on', color: '#eeadc0' })
  return slides
}
/** The last 30 days as a little show. Private, and only what was recorded. */
export default function Wrapped() {
  const d = useData(), slides = wrapped(d), [i, setI] = useState<number | null>(null)
  if (i === null) return <button className="pop flex w-full items-center gap-4 text-left" style={{ ['--a' as string]: '#eeadc0' }} onClick={() => setI(0)}><Mascot size={70} mood="excited" /><span><b className="display block text-2xl font-black">English Wrapped</b><span className="text-sm font-semibold">Your last 30 days</span></span></button>
  const s = slides[i]
  return (
    <div role="dialog" aria-label="English Wrapped" className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 p-8 text-center text-ink" style={{ background: s?.color ?? '#a99bd6' }}>
      {s ? <div key={i} className="kinetic"><span className="display block text-7xl font-black break-words">{s.big}</span><br /><span className="text-xl font-bold" style={{ animationDelay: '.2s' }}>{s.small}</span></div> : <p className="display text-3xl font-black">Nothing recorded yet. Go cause some English.</p>}
      <Mascot size={110} mood={i % 2 ? 'happy' : 'excited'} />
      <div className="flex gap-3"><button className="btn !border-ink !text-dream" onClick={() => setI(null)}>Close</button>{i < slides.length - 1 && <button className="btn !border-ink !text-dream" onClick={() => { click(700); setI(i + 1) }}>Next</button>}</div>
    </div>)
}
