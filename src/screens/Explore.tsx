import { ArrowUpRight } from 'lucide-react'
import { COLORS, type Go } from '../App'
import { Kinetic } from '../art/World'
const ROOMS = [['discover', 'Rabbit Hole', 'Strange things to chase'], ['listen', 'On Air', 'Episodes and listening'], ['read', 'Reading Beast', 'Stories and pages'], ['games', 'Arcade', 'Rescue and remix words'], ['gym', 'Arena', 'Debate, grammar, exam'], ['write', 'Write to Speak', 'Write it, then say it'], ['sounds', 'Sound Lab', 'Ship or sheep?'], ['echo', 'Echo', 'Say it until it’s yours'], ['decoder', 'Decoder', 'Crack long words']] as const
export default function Explore({ go }: { go: Go }) {
  return (
    <div className="space-y-6">
      <div className="pt-8"><span className="label">Explore</span><Kinetic text="Choose a room." className="mt-2 text-5xl leading-none" /></div>
      <div>{ROOMS.map(([id, name, sub], i) => <button key={id} onClick={() => go(id)} className="group flex w-full items-center gap-5 border-t border-line py-5 text-left transition duration-500 last:border-b active:bg-white/[.03]">
        <span className="display w-7 text-lg" style={{ color: COLORS[id] }}>{String(i + 1).padStart(2, '0')}</span>
        <span className="flex-1"><b className="display block text-2xl">{name}</b><span className="text-xs tracking-wide text-mute">{sub}</span></span><ArrowUpRight size={18} strokeWidth={1.25} className="text-mute" /></button>)}</div>
    </div>)
}
