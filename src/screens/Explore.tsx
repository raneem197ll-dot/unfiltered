import type { CSSProperties } from 'react'
import { BookOpen, Repeat, Ear, Puzzle, Headphones, PenLine, Dumbbell, Compass } from 'lucide-react'
import { COLORS, type Go } from '../App'
const TILES = [['listen', 'On Air', 'Episodes and listening', Headphones], ['write', 'Write to Speak', 'Write it, then say it', PenLine], ['gym', 'Gym', 'Grammar, debate, exam, money', Dumbbell], ['discover', 'Rabbit Hole', 'YouTube, music, Reddit', Compass], ['read', 'Reading Beast', 'Out loud or silently', BookOpen], ['echo', 'Echo', 'Say it until it’s yours', Repeat], ['sounds', 'Sound Lab', 'Ship or sheep?', Ear], ['decoder', 'Decoder', 'Crack long words', Puzzle]] as const
export default function Explore({ go }: { go: Go }) {
  return (
    <div className="space-y-3">
      <h1 className="py-3 text-3xl font-black">Explore</h1>
      <div className="grid grid-cols-2 gap-3">
        {TILES.map(([id, name, sub, Icon]) => <button key={id} style={{ '--a': COLORS[id] } as CSSProperties} className="card tint flex min-h-40 flex-col justify-between text-left transition active:scale-[0.97]" onClick={() => go(id)}><Icon size={28} style={{ color: COLORS[id] }} /><span><b className="text-lg">{name}</b><span className="block text-xs text-mute">{sub}</span></span></button>)}
      </div>
    </div>)
}
