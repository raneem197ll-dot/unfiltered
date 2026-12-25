const PAIR: Record<string, string> = { '#ffbdd6': '#c9b6ff', '#ffcbb3': '#ffbdd6', '#b8dcff': '#c9b6ff', '#ffb3bd': '#ffcbb3', '#b9efd9': '#b8dcff', '#e0c2ff': '#b8dcff' }
export type Mood = 'idle' | 'thinking' | 'speaking' | 'listening' | 'laughing' | 'surprised'
export const ART: Record<string, { color: string }> = {
  taylor: { color: '#ddd6c8' }, jade: { color: '#ffbdd6' }, casey: { color: '#ffcbb3' }, alex: { color: '#b8dcff' },
  ryan: { color: '#ffb3bd' }, sam: { color: '#b9efd9' }, morgan: { color: '#e0c2ff' },
}
/** A monogram seal per character. The outer ring moves only while something is really happening. */
export default function Character({ id, size = 56, mood = 'idle', label = '' }: { id: string; size?: number; mood?: Mood; label?: string }) {
  const color = (ART[id] ?? ART.jade).color
  return (
    <svg role="img" aria-label={label || id} viewBox="0 0 100 100" width={size} height={size} className="shrink-0">
      <defs><linearGradient id={`seal-${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff6fb" /><stop offset=".42" stopColor={color} /><stop offset="1" stopColor={PAIR[color] ?? '#b8dcff'} /></linearGradient></defs>
      <circle className="pearl" cx="50" cy="50" r="41" fill={`url(#seal-${id})`} />
      <circle cx="50" cy="50" r="46.5" fill="none" stroke={color} strokeOpacity=".35" strokeWidth=".8" />
      {(mood === 'speaking' || mood === 'thinking') && <circle className={mood === 'speaking' ? 'seal-speak' : 'seal-think'} cx="50" cy="50" r="47" fill="none" stroke={color} strokeWidth="1" strokeDasharray={mood === 'thinking' ? '4 9' : undefined} />}
      <text x="50" y="52" textAnchor="middle" dominantBaseline="middle" fontSize="42" fill="#2a2140" style={{ fontFamily: 'var(--font-display)' }}>{(id[0] ?? 'j').toUpperCase()}</text>
    </svg>)
}
