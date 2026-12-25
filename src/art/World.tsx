import { useEffect, type ReactNode } from 'react'

export const WORLDS: Record<string, [string, string, string]> = {
  home: ['#3b1d7a', '#ff497d', '#ffce45'], talk: ['#6a1747', '#ff793f', '#35d7f3'], explore: ['#07405c', '#35d7f3', '#c3f73a'],
  memory: ['#1d1466', '#8155ff', '#ff497d'], evolution: ['#1f4a2c', '#c3f73a', '#ffce45'], read: ['#43260f', '#ff793f', '#ffce45'],
}
export const MOOD_WORLDS: Record<string, [string, string, string]> = {
  talk: ['#6a1747', '#ff497d', '#ffce45'], bored: ['#3a1670', '#8155ff', '#c3f73a'], locked: ['#0c2b3d', '#35d7f3', '#8155ff'], funny: ['#6b3205', '#ff793f', '#ffce45'],
  weird: ['#123d2a', '#c3f73a', '#ff497d'], tired: ['#1b1b4a', '#6f7bff', '#f8f1ff'], surprise: ['#5a0f3c', '#ff4141', '#35d7f3'],
}
export const daypart = (h = new Date().getHours()) => h >= 5 && h < 12 ? 'morning' : h < 18 && h >= 12 ? 'day' : 'night'
const SHAPES: ReactNode[] = [
  <path d="M20 2l5 13 13 5-13 5-5 13-5-13-13-5 13-5Z" />, <path d="M3 22q7-18 14 0t14 0t8-4" fill="none" strokeWidth="6" strokeLinecap="round" />,
  <circle cx="20" cy="20" r="14" fill="none" strokeWidth="7" />, <path d="M20 4L37 34H3Z" />, <path d="M6 6l28 28M34 6L6 34" strokeWidth="8" strokeLinecap="round" />,
]
const SPOTS = [[6, 9, 34], [82, 14, 26], [70, 42, 18], [4, 55, 22], [88, 70, 40], [18, 82, 28], [52, 4, 16]]
/** The place behind the page. Each destination and mood has its own weather. */
export default function World({ name, colors }: { name: string; colors: [string, string, string] }) {
  const [base, a, b] = colors, time = daypart()
  useEffect(() => {
    const f = () => document.documentElement.classList.toggle('paused', document.hidden)
    document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f)
  }, [])
  return (
    <div aria-hidden className="world pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-colors duration-700" style={{ background: `radial-gradient(90% 55% at 15% 0%, ${a}55, transparent 70%), radial-gradient(80% 60% at 100% 45%, ${b}33, transparent 70%), linear-gradient(175deg, ${base}, #161020 70%)` }}>
      <div className="absolute inset-0 opacity-20" style={{ backgroundImage: `radial-gradient(${name === 'memory' ? '#fff' : a} 1.5px, transparent 1.6px)`, backgroundSize: name === 'memory' ? '46px 46px' : '22px 22px' }} />
      {time === 'night' && name === 'home' && <div className="float absolute right-6 top-20 size-16 rounded-full" style={{ boxShadow: '-14px 8px 0 0 #ffce45', opacity: .7 }} />}
      {time === 'morning' && name === 'home' && <div className="float absolute -right-10 top-10 size-40 rounded-full opacity-40" style={{ background: '#ffce45' }} />}
      {SPOTS.map(([x, y, s], i) => <svg key={i} viewBox="0 0 40 40" width={s} height={s} className="float absolute opacity-60" style={{ left: `${x}%`, top: `${y}%`, fill: i % 2 ? b : a, stroke: i % 2 ? b : a, ['--t' as string]: `${8 + i}s`, animationDelay: `-${i * 1.3}s` }}>{SHAPES[(i + name.length) % SHAPES.length]}</svg>)}
    </div>)
}
export const Kinetic = ({ text, className = '' }: { text: string; className?: string }) =>
  <h1 className={`kinetic ${className}`} aria-label={text}>{text.split(' ').map((w, i) => <span key={i} aria-hidden style={{ animationDelay: `${i * 0.09}s` }}>{w}&nbsp;</span>)}</h1>
