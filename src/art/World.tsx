import { useEffect } from 'react'

// three jewel lights per place
export const WORLDS: Record<string, [string, string, string]> = {
  home: ['#5b3fd6', '#b8336f', '#1f6f8b'], talk: ['#a92f6b', '#5b3fd6', '#b0453f'], explore: ['#0f7c86', '#2f4fc4', '#1f8a62'],
  memory: ['#2f45c4', '#6b35c9', '#a92f6b'], evolution: ['#13805a', '#0f7c86', '#4b3bb8'], read: ['#a83c4e', '#6b2f86', '#1f5f8b'],
}
export const MOOD_WORLDS: Record<string, [string, string, string]> = {
  talk: WORLDS.talk, bored: WORLDS.memory, locked: WORLDS.explore, funny: WORLDS.read, weird: WORLDS.evolution, tired: ['#2b3470', '#3b2a66', '#173f55'], surprise: ['#b02f5a', '#2f45c4', '#0f7c86'],
}
export const daypart = (h = new Date().getHours()) => h >= 5 && h < 12 ? 'morning' : h < 18 && h >= 12 ? 'day' : 'night'
export default function World({ colors: [one, two, three] }: { name?: string; colors: [string, string, string] }) {
  useEffect(() => {
    const f = () => document.documentElement.classList.toggle('paused', document.hidden)
    document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f)
  }, [])
  return (
    <div aria-hidden className="world pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-ink">
      <i className="drift absolute -left-1/3 -top-24 h-[55vh] w-[110%] rounded-full blur-3xl transition-colors duration-1000" style={{ background: one, opacity: .42 }} />
      <i className="drift absolute -right-1/2 top-1/3 h-[45vh] w-full rounded-full blur-3xl transition-colors duration-1000" style={{ background: two, opacity: .28, animationDelay: '-9s' }} />
      <i className="drift absolute -bottom-32 -left-1/4 h-[40vh] w-full rounded-full blur-3xl transition-colors duration-1000" style={{ background: three, opacity: .24, animationDelay: '-17s' }} />
    </div>)
}
export const Kinetic = ({ text, className = '' }: { text: string; className?: string }) =>
  <h1 className={`kinetic ${className}`} aria-label={text}>{text.split(' ').map((w, i) => <span key={i} aria-hidden style={{ animationDelay: `${i * 0.14}s` }}>{w}&nbsp;</span>)}</h1>
