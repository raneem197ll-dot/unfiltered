import { BookOpen, Repeat, Ear, Puzzle, Headphones, PenLine, Dumbbell, Compass, Gamepad2 } from 'lucide-react'
import { COLORS, type Go } from '../App'
import { Kinetic } from '../art/World'
import Character from '../art/Cast'
const PORTALS = [['discover', 'Rabbit Hole', 'Strange things to chase', Compass], ['listen', 'On Air', 'Episodes and listening', Headphones], ['games', 'Arcade', 'Rescue and remix words', Gamepad2], ['read', 'Reading Beast', 'Stories and pages', BookOpen], ['gym', 'Arena', 'Debate, grammar, exam', Dumbbell], ['write', 'Write to Speak', 'Write it, then say it', PenLine], ['sounds', 'Sound Lab', 'Ship or sheep?', Ear], ['echo', 'Echo', 'Say it until it’s yours', Repeat], ['decoder', 'Decoder', 'Crack long words', Puzzle]] as const
export default function Explore({ go }: { go: Go }) {
  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between pt-3"><Kinetic text="Pick a portal." className="max-w-[9ch] text-5xl font-black leading-[0.95]" /><Character id="sam" size={92} mood="surprised" /></div>
      <div className="grid grid-cols-6 gap-3">
        {PORTALS.map(([id, name, sub, Icon], i) => <button key={id} onClick={() => go(id)} className={`relative flex min-h-36 flex-col items-center justify-center gap-1 overflow-hidden border border-white/10 p-4 text-center text-ink transition active:scale-95 ${i % 3 === 0 ? 'col-span-6 min-h-44' : 'col-span-3'}`} style={{ borderRadius: '2rem', background: `linear-gradient(150deg, color-mix(in srgb, ${COLORS[id]} 70%, #f4f0f3), ${COLORS[id]})`, boxShadow: '0 12px 30px rgb(0 0 0 / .22)' }}>
          <Icon size={i % 3 ? 28 : 40} /><b className="display text-xl leading-tight">{name}</b><span className="text-xs font-semibold">{sub}</span></button>)}
      </div>
    </div>)
}
