import { useState } from 'react'
import { ExternalLink } from 'lucide-react'
import { update } from './lib/store'
import { chime } from './lib/audio'
import Character from './art/Cast'
import type { Go } from './App'

const HOLES = [
  { q: 'Why do humans dream?', color: '#8155ff', trail: ['sleep stages', 'lucid dreaming', 'why we forget dreams'] },
  { q: 'Can a robot feel tired?', color: '#35d7f3', trail: ['humanoid robots', 'robot batteries', 'machine learning from mistakes'] },
  { q: 'Why is the ocean so unexplored?', color: '#c3f73a', trail: ['deep sea creatures', 'how submarines survive pressure', 'bioluminescence'] },
  { q: 'Who decides what is funny?', color: '#ff793f', trail: ['why we laugh', 'how sarcasm works', 'history of memes'] },
  { q: 'Why do prices keep rising?', color: '#ffce45', trail: ['inflation explained', 'supply and demand', 'how central banks work'] },
]
const link = (base: string, q: string) => base + encodeURIComponent(q)
/** A question, then a trail: watch, read, talk it over, explain it back. Links open real searches. */
export default function Portals({ go }: { go: Go }) {
  const [open, setOpen] = useState<number | null>(null)
  const h = open === null ? null : HOLES[open]
  function talk() {
    const content = `Okay, rabbit hole time. ${h!.q} Give me your wildest guess before you look anything up.`
    update(x => ({ chats: { ...x.chats, sam: [...(x.chats.sam ?? []), { role: 'assistant' as const, content, by: 'sam' }].slice(-60) } })); go('talk', 'sam')
  }
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap justify-center gap-3">{HOLES.map((x, i) => <button key={x.q} aria-pressed={open === i} onClick={() => { chime('discover'); setOpen(open === i ? null : i) }} className={`float display grid size-28 place-items-center rounded-full border-4 p-3 text-center text-sm font-black leading-tight text-ink ${open === i ? 'border-dream' : 'border-ink'}`} style={{ background: `repeating-radial-gradient(circle, ${x.color} 0 9px, #f8f1ff 9px 11px)`, ['--t' as string]: `${7 + i}s` }}><span className="rounded-xl bg-dream/90 px-1">{x.q}</span></button>)}</div>
      {h && <div className="pop space-y-2" style={{ ['--a' as string]: h.color }}>
        <h2 className="text-2xl font-black">{h.q}</h2>
        {h.trail.map((s, i) => <p key={s} className="flex items-center gap-2 text-sm font-bold"><span className="grid size-6 place-items-center rounded-full bg-ink text-xs text-dream">{i + 1}</span><span className="flex-1">{s}</span>
          <a className="btn !min-h-9 !px-3 text-xs !text-dream" target="_blank" rel="noreferrer" href={link('https://www.youtube.com/results?search_query=', s)}>Watch <ExternalLink size={12} /></a>
          <a className="btn !min-h-9 !px-3 text-xs !text-dream" target="_blank" rel="noreferrer" href={link('https://en.wikipedia.org/w/index.php?search=', s)}>Read</a></p>)}
        <button className="btn w-full !text-dream" onClick={talk}><Character id="sam" size={24} /> Discuss it with Sam</button>
        <p className="text-xs font-semibold">Then explain it back in the mission below. Check facts at the source; the characters can be wrong.</p>
      </div>}
    </section>)
}
