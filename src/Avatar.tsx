import type { Look } from './lib/store'

export const SKIN = ['#ffe0c7', '#f2c29b', '#dca174', '#b97a50', '#8a5636', '#5c3826']
export const COLOR = ['#1c1a1f', '#4a2c1d', '#a86b32', '#d9b36c', '#9d8cff', '#ff6fb5', '#4fe3ff', '#9d8cff', '#e8e4da', '#8c2f39']
export const BG = ['#9d8cff', '#ff6fb5', '#4fe3ff', '#ffc24b', '#9d8cff', '#ff7a6b']
export const STYLES = ['Hijab', 'Long', 'Curly', 'Bun', 'Bob', 'Short']
export const EXTRAS = ['None', 'Glasses', 'Shades', 'Headphones']
export const MOUTHS = ['Smile', 'Smirk', 'Laugh', 'Unbothered']

/** Original flat portraits drawn in code. */
export default function Avatar({ look, size = 48, label = 'avatar' }: { look: Look; size?: number; label?: string }) {
  const skin = SKIN[look.skin], c = COLOR[look.color], st = STYLES[look.style], ex = EXTRAS[look.extra], m = MOUTHS[look.mouth]
  const ink = '#1c1a1f'
  return (
    <svg role="img" aria-label={label} viewBox="0 0 100 100" width={size} height={size} className="shrink-0 rounded-full">
      <rect width="100" height="100" fill={BG[look.bg]} />
      {st === 'Long' && <path d="M22 45Q22 14 50 14T78 45L83 88H17Z" fill={c} />}
      {st === 'Curly' && [[28,32],[40,20],[58,19],[72,31],[77,48],[23,48],[26,64],[74,64]].map(([x,y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="14" fill={c} />)}
      {st === 'Bun' && <circle cx="50" cy="15" r="12" fill={c} />}
      {st === 'Bob' && <path d="M22 46Q22 16 50 16T78 46L80 68H20Z" fill={c} />}
      <path d="M18 100Q20 76 50 76T82 100Z" fill={ink} />
      {st === 'Hijab' && <path d="M50 11C24 11 19 35 21 55C23 74 16 84 12 100H88C84 84 77 74 79 55C81 35 76 11 50 11Z" fill={c} stroke="#fff" strokeOpacity=".18" />}
      {st !== 'Hijab' && <rect x="43" y="66" width="14" height="14" rx="6" fill={skin} />}
      <ellipse cx="50" cy="49" rx="21" ry="24" fill={skin} />
      {st === 'Hijab' && <path d="M29 44Q33 24 50 24T71 44Q60 32 50 32T29 44Z" fill={c} stroke="#000" strokeOpacity=".15" />}
      {st !== 'Hijab' && <path d={st === 'Short' ? 'M28 44Q26 20 50 21T72 44Q64 31 52 32T28 44Z' : 'M29 45Q28 22 50 22T71 45Q62 30 46 33Q36 36 29 45Z'} fill={c} />}
      <path d="M37 42q4-3 9 0M54 42q5-3 9 0" stroke={ink} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <circle cx="41.5" cy="49" r="2.6" fill={ink} /><circle cx="58.5" cy="49" r="2.6" fill={ink} />
      <circle cx="35" cy="57" r="3.5" fill="#ff6f7d" opacity=".3" /><circle cx="65" cy="57" r="3.5" fill="#ff6f7d" opacity=".3" />
      {m === 'Smile' && <path d="M43 61q7 6 14 0" stroke={ink} strokeWidth="2.2" fill="none" strokeLinecap="round" />}
      {m === 'Smirk' && <path d="M43 63q9 2 14-4" stroke={ink} strokeWidth="2.2" fill="none" strokeLinecap="round" />}
      {m === 'Laugh' && <path d="M42 60h16q-2 10-8 10t-8-10Z" fill={ink} />}
      {m === 'Unbothered' && <path d="M44 63h12" stroke={ink} strokeWidth="2.2" strokeLinecap="round" />}
      {ex === 'Glasses' && <g stroke={ink} strokeWidth="2" fill="none"><circle cx="41" cy="49" r="8" /><circle cx="59" cy="49" r="8" /><path d="M49 49h2" /></g>}
      {ex === 'Shades' && <path d="M31 44h38v5q-2 7-9 7t-8-9h-4q-1 9-8 9t-9-7Z" fill={ink} />}
      {ex === 'Headphones' && <g fill={ink} stroke={ink}><path d="M25 50Q22 15 50 15T75 50" fill="none" strokeWidth="4" /><rect x="20" y="43" width="10" height="18" rx="5" /><rect x="70" y="43" width="10" height="18" rx="5" /></g>}
    </svg>)
}

export const CAST: Record<string, Look> = {
  taylor: { skin: 2, style: 3, color: 0, extra: 1, mouth: 0, bg: 4 },
  jade: { skin: 2, style: 2, color: 5, extra: 2, mouth: 1, bg: 0 },
  alex: { skin: 1, style: 5, color: 0, extra: 3, mouth: 0, bg: 2 },
  ryan: { skin: 4, style: 5, color: 0, extra: 0, mouth: 3, bg: 3 },
  sam: { skin: 3, style: 3, color: 1, extra: 1, mouth: 2, bg: 4 },
  morgan: { skin: 0, style: 4, color: 2, extra: 1, mouth: 0, bg: 5 },
  casey: { skin: 5, style: 1, color: 4, extra: 0, mouth: 2, bg: 1 },
}
