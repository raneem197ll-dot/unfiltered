import { BookOpen, Repeat, MessageCircle, Brain, ArrowUpRight } from 'lucide-react'
import { useData } from '../lib/store'
import { dueItems } from '../lib/memory'
import { PASSAGES } from '../lib/content'
import type { Go } from '../App'

export default function Home({ go }: { go: Go }) {
  const d = useData(), due = dueItems(Object.values(d.items)).length
  const next = PASSAGES.find(p => !d.readings.some(r => r.passage === p.id)) ?? PASSAGES[d.readings.length % PASSAGES.length]
  const tile = 'card flex min-h-36 flex-col justify-between text-left transition hover:border-lime active:scale-[0.98]'
  return (
    <div className="space-y-3">
      <h1 className="py-3 text-3xl font-black tracking-tight">Hey Raneem<span className="text-lime">.</span></h1>
      <button className={`${tile} w-full`} onClick={() => go(due ? 'memory' : 'read', due ? undefined : next.id)}>
        <span className="label">{due ? 'Worth a comeback' : 'Up next'}</span>
        <span className="flex items-end justify-between text-2xl font-bold">{due ? `${due} expression${due > 1 ? 's' : ''} to pull from memory` : next.title}<ArrowUpRight className="shrink-0 text-lime" /></span>
      </button>
      <div className="grid grid-cols-2 gap-3">
        <button className={tile} onClick={() => go('read')}><BookOpen className="text-lime" /><span><b>Read</b><span className="block text-xs text-mute">Out loud or silently</span></span></button>
        <button className={tile} onClick={() => go('echo')}><Repeat className="text-lime" /><span><b>Echo</b><span className="block text-xs text-mute">Say it until it’s yours</span></span></button>
        <button className={tile} onClick={() => go('talk')}><MessageCircle className="text-lime" /><span><b>Talk</b><span className="block text-xs text-mute">Jade, Alex, Ryan (AI)</span></span></button>
        <button className={tile} onClick={() => go('memory')}><Brain className="text-lime" /><span><b>Memory</b><span className="block text-xs text-mute">{Object.keys(d.items).length} tracked</span></span></button>
      </div>
    </div>)
}
