import { useEffect } from 'react'

// three jewel lights per place
export const WORLDS: Record<string, [string, string, string]> = {
  home: ['#8f6bff', '#ff74b4', '#48b8ff'], talk: ['#ff6fae', '#9a6bff', '#ff9a6b'], explore: ['#2fd0e6', '#6f86ff', '#48e0ae'],
  memory: ['#6f86ff', '#c06bff', '#ff74b4'], evolution: ['#3fdca8', '#48b8ff', '#9a6bff'], read: ['#ff946b', '#ff6fae', '#b06bff'],
}
export const MOOD_WORLDS: Record<string, [string, string, string]> = {
  talk: WORLDS.talk, bored: WORLDS.memory, locked: WORLDS.explore, funny: WORLDS.read, weird: WORLDS.evolution, tired: ['#5566d6', '#8a63c9', '#3f8fc4'], surprise: ['#ff74b4', '#ffb65c', '#2fd0e6'],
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
