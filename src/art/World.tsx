import { useEffect } from 'react'

// three jewel lights per place
export const WORLDS: Record<string, [string, string, string]> = {
  home: ['#a899e6', '#eba6c6', '#93c3e8'], talk: ['#eda4c2', '#ab9ae4', '#efb9a0'], explore: ['#90cdd8', '#9dabe6', '#9bd6bf'],
  memory: ['#9dabe6', '#c3a2e4', '#eba6c6'], evolution: ['#99d3bd', '#93c3e8', '#ab9ae4'], read: ['#efb6a0', '#eda4c2', '#bda0e2'],
}
export const MOOD_WORLDS: Record<string, [string, string, string]> = {
  talk: WORLDS.talk, bored: WORLDS.memory, locked: WORLDS.explore, funny: WORLDS.read, weird: WORLDS.evolution, tired: ['#8a93c4', '#a393c0', '#86aec6'], surprise: ['#eba6c6', '#eecca0', '#90cdd8'],
}
export const daypart = (h = new Date().getHours()) => h >= 5 && h < 12 ? 'morning' : h < 18 && h >= 12 ? 'day' : 'night'
export default function World({ colors: [one, two, three] }: { name?: string; colors: [string, string, string] }) {
  useEffect(() => {
    const f = () => document.documentElement.classList.toggle('paused', document.hidden)
    document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f)
  }, [])
  return (
    <div aria-hidden className="world pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-ink">
      <i className="silk silk-a" style={{ background: one }} />
      <i className="silk silk-b" style={{ background: two }} />
      <i className="silk silk-c" style={{ background: three }} />
      <i className="veil" />
    </div>)
}
export const Kinetic = ({ text, className = '' }: { text: string; className?: string }) =>
  <h1 className={`kinetic ${className}`} aria-label={text}>{text.split(' ').map((w, i) => <span key={i} aria-hidden style={{ animationDelay: `${i * 0.14}s` }}>{w}&nbsp;</span>)}</h1>
