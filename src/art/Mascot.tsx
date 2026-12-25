export type BlotMood = 'idle' | 'happy' | 'confused' | 'asleep' | 'excited'
/** A quiet orb of light. It brightens with the moment instead of pulling faces. */
export default function Mascot({ mood = 'idle', size = 96 }: { mood?: BlotMood; size?: number }) {
  const o = mood === 'excited' || mood === 'happy' ? 0.95 : mood === 'asleep' ? 0.3 : 0.6
  return <span aria-hidden className="bob block shrink-0 rounded-full" style={{ width: size * 0.7, height: size * 0.7, opacity: o, background: 'radial-gradient(circle at 34% 30%, #eef0ff, #7b6cf0 38%, #1b1640 72%)', boxShadow: '0 0 40px rgb(123 108 240 / .25)' }} />
}
