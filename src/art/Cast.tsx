export type Mood = 'idle' | 'thinking' | 'speaking' | 'listening' | 'laughing' | 'surprised'
export const ART: Record<string, { color: string }> = {
  taylor: { color: '#ddd6c8' }, jade: { color: '#e06c9f' }, casey: { color: '#e07a6e' }, alex: { color: '#4fb3d9' },
  ryan: { color: '#d35d6e' }, sam: { color: '#45c29a' }, morgan: { color: '#b07ce8' },
}
/** A monogram seal per character. The outer ring moves only while something is really happening. */
export default function Character({ id, size = 56, mood = 'idle', label = '' }: { id: string; size?: number; mood?: Mood; label?: string }) {
  const color = (ART[id] ?? ART.jade).color
  return (
    <svg role="img" aria-label={label || id} viewBox="0 0 100 100" width={size} height={size} className="shrink-0">
      <defs><radialGradient id={`seal-${id}`} cx="35%" cy="28%" r="80%"><stop offset="0" stopColor={color} stopOpacity="1" /><stop offset=".6" stopColor={color} stopOpacity=".45" /><stop offset="1" stopColor="#16141f" /></radialGradient></defs>
      <circle cx="50" cy="50" r="41" fill={`url(#seal-${id})`} stroke={color} strokeOpacity=".7" strokeWidth="1" />
      {(mood === 'speaking' || mood === 'thinking') && <circle className={mood === 'speaking' ? 'seal-speak' : 'seal-think'} cx="50" cy="50" r="47" fill="none" stroke={color} strokeWidth="1" strokeDasharray={mood === 'thinking' ? '4 9' : undefined} />}
      <text x="50" y="52" textAnchor="middle" dominantBaseline="middle" fontSize="42" fill="#efeae1" style={{ fontFamily: 'var(--font-display)' }}>{(id[0] ?? 'j').toUpperCase()}</text>
    </svg>)
}
