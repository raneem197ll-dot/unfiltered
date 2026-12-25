export type BlotMood = 'idle' | 'happy' | 'confused' | 'asleep' | 'excited'
/** Blot: an ink creature with one curly antenna that hoards words. Original design, drawn in code. */
export default function Mascot({ mood = 'idle', size = 96, word, onClick }: { mood?: BlotMood; size?: number; word?: string; onClick?: () => void }) {
  const ink = '#1a1824'
  return (
    <button type="button" onClick={onClick} aria-label={`Blot the mascot, ${mood}`} className={mood === 'excited' ? 'wig' : 'bob'} style={{ width: size }}>
      <svg viewBox="0 0 120 130" width={size} height={size * 1.08} aria-hidden>
        <path d="M62 34C58 12 80 2 90 12S88 34 80 26" fill="none" stroke="#eed9a8" strokeWidth="6" strokeLinecap="round" />
        <path d="M24 70C18 44 42 30 64 34S104 52 100 80C112 86 108 100 96 98C94 118 76 112 70 120C58 128 54 112 44 116C28 122 20 106 26 96C10 94 10 74 24 70Z" fill="#eed9a8" stroke={ink} strokeOpacity=".25" strokeWidth="1.5" />
        {mood === 'asleep' ? <path d="M40 72q8 6 16 0M68 70q8 6 16 0" stroke={ink} strokeWidth="4" fill="none" strokeLinecap="round" /> : <g className="blink">
          <circle cx="48" cy="70" r={mood === 'excited' ? 13 : 11} fill="#fff" stroke={ink} strokeWidth="3" /><circle cx="76" cy="68" r={mood === 'confused' ? 6 : 9} fill="#fff" stroke={ink} strokeWidth="3" />
          <circle cx="50" cy="72" r="4.5" fill={ink} /><circle cx="76" cy="69" r="3.5" fill={ink} /></g>}
        {mood === 'happy' || mood === 'excited' ? <path d="M48 90q14 18 30-2q-14 6-30 2Z" fill={ink} /> : mood === 'confused' ? <path d="M50 94q7-7 13 0t13-2" stroke={ink} strokeWidth="4" fill="none" strokeLinecap="round" /> : <path d="M54 90q9 8 18 0" stroke={ink} strokeWidth="4" fill="none" strokeLinecap="round" />}
        {mood === 'asleep' && <text x="96" y="46" fontSize="18" fontWeight="800" fill="#f4f0f3">z</text>}
      </svg>
      {word && <span className="sticker -mt-2 rotate-[-4deg] bg-dream text-xs">{word}</span>}
    </button>)
}
