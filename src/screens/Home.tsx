import { BookOpen, Repeat, MessageCircle, Brain, Ear, Puzzle, ArrowUpRight } from 'lucide-react'
import type { CSSProperties } from 'react'
import { useData } from '../lib/store'
import { dueItems } from '../lib/memory'
import { PASSAGES } from '../lib/content'
import { COLORS, type Go } from '../App'

export default function Home({ go }: { go: Go }) {
  const d = useData(), due = dueItems(Object.values(d.items)).length
  const next = PASSAGES.find(p => !d.readings.some(r => r.passage === p.id)) ?? PASSAGES[d.readings.length % PASSAGES.length]
  const tiles = [
    ['read', 'Read', 'Out loud or silently', BookOpen], ['echo', 'Echo', 'Say it until it’s yours', Repeat],
    ['talk', 'Talk', 'Jade, Alex, Ryan (AI)', MessageCircle], ['memory', 'Memory', `${Object.keys(d.items).length} tracked`, Brain],
    ['sounds', 'Sound Lab', 'Ship or sheep?', Ear], ['decoder', 'Decoder', 'Crack long words', Puzzle],
  ] as const
  const tile = 'card tint flex min-h-36 flex-col justify-between text-left transition duration-300 hover:-translate-y-0.5 active:scale-[0.97]'
  return (
    <div className="space-y-3">
      <h1 className="py-3 text-4xl font-black tracking-tight">Hey <span className="bg-gradient-to-r from-lime via-cyan to-violet bg-clip-text text-transparent">Raneem.</span></h1>
      <button className="block w-full rounded-3xl bg-gradient-to-br from-lime via-cyan to-violet p-6 text-left text-ink transition active:scale-[0.98]" onClick={() => go(due ? 'memory' : 'read', due ? undefined : next.id)}>
        <span className="text-[11px] font-bold uppercase tracking-[0.18em]">{due ? 'Worth a comeback' : 'Up next'}</span>
        <span className="mt-8 flex items-end justify-between gap-3 text-2xl font-black">{due ? `${due} expression${due > 1 ? 's' : ''} to pull from memory` : next.title}<ArrowUpRight className="shrink-0" /></span>
      </button>
      <div className="grid grid-cols-2 gap-3">
        {tiles.map(([id, name, sub, Icon]) => <button key={id} style={{ '--a': COLORS[id] } as CSSProperties} className={tile} onClick={() => go(id)}><Icon size={28} style={{ color: COLORS[id] }} /><span><b className="text-lg">{name}</b><span className="block text-xs text-mute">{sub}</span></span></button>)}
      </div>
    </div>)
}
