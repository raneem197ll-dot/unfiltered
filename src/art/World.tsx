import { useEffect } from 'react'

export const WORLDS: Record<string, [string, string, string]> = {
  home: ['#322c4a', '#eeadc0', '#eed9a8'], talk: ['#3f2b39', '#eabda3', '#a8cfdc'], explore: ['#22333f', '#a8cfdc', '#bcd6b0'],
  memory: ['#27253f', '#a99bd6', '#eeadc0'], evolution: ['#26362f', '#bcd6b0', '#eed9a8'], read: ['#3a2e29', '#eabda3', '#eed9a8'],
}
export const MOOD_WORLDS: Record<string, [string, string, string]> = {
  talk: ['#3f2b39', '#eeadc0', '#eed9a8'], bored: ['#302b46', '#a99bd6', '#bcd6b0'], locked: ['#202e39', '#a8cfdc', '#a99bd6'], funny: ['#3d2f28', '#eabda3', '#eed9a8'],
  weird: ['#24352e', '#bcd6b0', '#eeadc0'], tired: ['#232338', '#aab4e6', '#f4f0f3'], surprise: ['#3a2734', '#e0a0a0', '#a8cfdc'],
}
export const daypart = (h = new Date().getHours()) => h >= 5 && h < 12 ? 'morning' : h < 18 && h >= 12 ? 'day' : 'night'
const SPOTS = [[-12, 8, 190], [68, 34, 230], [4, 68, 170]]
/** The place behind the page. Each destination and mood has its own weather. */
export default function World({ name, colors }: { name: string; colors: [string, string, string] }) {
  const [base, a, b] = colors, time = daypart()
  useEffect(() => {
    const f = () => document.documentElement.classList.toggle('paused', document.hidden)
    document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f)
  }, [])
  return (
    <div aria-hidden className="world pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-colors duration-700" style={{ background: `radial-gradient(90% 55% at 15% 0%, ${a}2e, transparent 70%), radial-gradient(80% 60% at 100% 45%, ${b}1c, transparent 70%), linear-gradient(175deg, ${base}, #1a1824 70%)` }}>
      {name === 'memory' && <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1.2px)', backgroundSize: '46px 46px' }} />}
      {time === 'night' && name === 'home' && <div className="float absolute right-6 top-20 size-16 rounded-full" style={{ boxShadow: '-14px 8px 0 0 #eed9a8', opacity: .7 }} />}
      {time === 'morning' && name === 'home' && <div className="float absolute -right-10 top-10 size-40 rounded-full opacity-40" style={{ background: '#eed9a8' }} />}
      {SPOTS.map(([x, y, s], i) => <div key={i} className="float absolute rounded-full opacity-20 blur-3xl" style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, background: i % 2 ? b : a, ['--t' as string]: `${16 + i * 3}s` }} />)}
    </div>)
}
export const Kinetic = ({ text, className = '' }: { text: string; className?: string }) =>
  <h1 className={`kinetic ${className}`} aria-label={text}>{text.split(' ').map((w, i) => <span key={i} aria-hidden style={{ animationDelay: `${i * 0.09}s` }}>{w}&nbsp;</span>)}</h1>
