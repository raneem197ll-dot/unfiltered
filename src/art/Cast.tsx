export type Mood = 'idle' | 'thinking' | 'speaking' | 'listening' | 'laughing' | 'surprised'
const INK = '#1a1824'
interface Art { color: string; deep: string; body: string; eyes: [number, number, number]; extra: React.ReactNode }
// six silhouettes that read apart even as flat shadows
export const ART: Record<string, Art> = {
  taylor: { color: '#f4f0f3', deep: '#3b2a63', eyes: [38, 62, 46], body: 'M50 8L90 30V72L50 94L10 72V30Z',
    extra: <><path d="M28 22h44" stroke="#a99bd6" strokeWidth="6" strokeLinecap="round" /><path d="M43 76l6 7 13-14" stroke="#a99bd6" strokeWidth="4" fill="none" strokeLinecap="round" /></> },
  jade: { color: '#eeadc0', deep: '#5b0f2e', eyes: [38, 62, 52], body: 'M50 6L61 22L82 14L78 36L96 48L80 60L88 86L64 80L50 96L36 80L12 86L20 60L4 48L22 36L18 14L39 22Z',
    extra: <><path d="M31 41q8 2 15 3M69 41q-8 2-15 3" stroke={INK} strokeWidth="4" strokeLinecap="round" /><circle cx="14" cy="66" r="5" fill="#eed9a8" stroke={INK} strokeWidth="2" /></> },
  casey: { color: '#eabda3', deep: '#5a2207', eyes: [39, 61, 52], body: 'M30 22C36 6 64 6 70 22C92 18 100 44 86 56C100 72 84 94 66 86C58 98 42 98 34 86C16 94 0 72 14 56C0 44 8 18 30 22Z',
    extra: <><circle cx="74" cy="22" r="9" fill="#f4f0f3" /><circle cx="74" cy="22" r="4" fill="#eed9a8" /><circle cx="28" cy="64" r="6" fill="#e0a0a0" opacity=".55" /><circle cx="72" cy="64" r="6" fill="#e0a0a0" opacity=".55" /></> },
  alex: { color: '#a8cfdc', deep: '#063b4a', eyes: [37, 63, 52], body: 'M20 24Q22 18 30 18H70Q82 18 82 30L86 78Q86 90 72 90H26Q14 90 14 78Z',
    extra: <><path d="M50 18V6" stroke={INK} strokeWidth="4" /><circle cx="50" cy="6" r="5" fill="#bcd6b0" stroke={INK} strokeWidth="2" /><g fill="none" stroke={INK} strokeWidth="4"><circle cx="37" cy="52" r="13" /><circle cx="63" cy="52" r="13" /><path d="M50 52h1M24 52H15M76 52h9" /></g></> },
  ryan: { color: '#e0a0a0', deep: '#4d0808', eyes: [40, 60, 54], body: 'M50 5Q58 5 62 14L92 80Q98 94 82 94H18Q2 94 8 80L38 14Q42 5 50 5Z',
    extra: <><path d="M31 42h17M54 40l17-7" stroke={INK} strokeWidth="3" strokeLinecap="round" /></> },
  sam: { color: '#bcd6b0', deep: '#27380a', eyes: [36, 64, 56], body: 'M58 4C52 26 90 40 90 66C90 86 72 96 50 96S10 86 10 66C10 40 40 28 58 4Z',
    extra: <><path d="M66 18q14-4 14 8t-14 8" fill="none" stroke="#bcd6b0" strokeWidth="5" strokeLinecap="round" /><circle cx="36" cy="56" r="11" fill="none" stroke={INK} strokeWidth="2" /></> },
  morgan: { color: '#c2b6e4', deep: '#22134f', eyes: [38, 62, 46], body: 'M24 10H76Q86 10 86 20V86Q86 94 76 94L63 88L50 94L37 88L24 94Q14 94 14 86V20Q14 10 24 10Z',
    extra: <><g fill="none" stroke={INK} strokeWidth="3"><rect x="27" y="38" width="20" height="16" rx="4" /><rect x="53" y="38" width="20" height="16" rx="4" /><path d="M47 45h6" /></g><path d="M50 72l-7 6 7 13 7-13Z" fill="#eeadc0" stroke={INK} strokeWidth="2" /></> },
}
/** The mouth moves while audio plays. It is not lip sync. */
export default function Character({ id, size = 56, mood = 'idle', label = '' }: { id: string; size?: number; mood?: Mood; label?: string }) {
  const a = ART[id] ?? ART.jade, [lx, rx, y] = a.eyes, m = y + 18
  return (
    <svg role="img" aria-label={label || id} viewBox="0 0 100 100" width={size} height={size} className={`shrink-0 overflow-visible ${mood === 'laughing' || mood === 'surprised' ? 'wig' : size > 70 ? 'bob' : ''}`}>
      <path d={a.body} fill={a.color} stroke={INK} strokeOpacity=".25" strokeWidth="1.5" strokeLinejoin="round" />
      {mood === 'laughing' ? <path d={`M${lx - 7} ${y + 2}q7-10 14 0M${rx - 7} ${y + 2}q7-10 14 0`} stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
        : <g className="blink">{[lx, rx].map((x, i) => <g key={x}><circle cx={x} cy={y} r={mood === 'surprised' ? 8 : 6.5} fill="#fff" /><circle cx={x + (mood === 'thinking' ? 2 : 0)} cy={y - (mood === 'thinking' ? 3 : 0)} r={mood === 'listening' && i ? 4.5 : 3.5} fill={INK} /></g>)}</g>}
      {a.extra}
      {mood === 'speaking' ? <ellipse className="mouth-talk" cx="50" cy={m} rx="9" ry="8" fill={a.deep} />
        : mood === 'laughing' ? <path d={`M36 ${m - 4}q14 22 28 0Z`} fill={a.deep} />
          : mood === 'surprised' ? <circle cx="50" cy={m} r="6" fill={a.deep} />
            : mood === 'thinking' ? <path d={`M43 ${m + 1}h12`} stroke={a.deep} strokeWidth="4" strokeLinecap="round" />
              : <path d={id === 'jade' || id === 'ryan' ? `M40 ${m + 2}q12 5 20-5` : `M41 ${m - 1}q9 9 18 0`} stroke={a.deep} strokeWidth="4" fill="none" strokeLinecap="round" />}
    </svg>)
}
