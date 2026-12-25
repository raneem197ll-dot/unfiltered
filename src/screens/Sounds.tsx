import { useState } from 'react'
import { Volume2 } from 'lucide-react'
import { PAIRS } from '../lib/content'
import { useData, update } from '../lib/store'
import { speak, canSpeak } from '../lib/audio'

const pick = () => ({ i: Math.floor(Math.random() * PAIRS.length), side: Math.random() < 0.5 ? 0 : 1 })
export default function Sounds() {
  const [round, setRound] = useState(pick), [chosen, setChosen] = useState<number | null>(null), [played, setPlayed] = useState(false)
  const stats = useData().sounds
  const [heard, setHeard] = useState('')
  const [a, b, label] = PAIRS[round.i], word = round.side ? b : a
  function choose(k: number) {
    setChosen(k)
    const key = `${a}/${b}`
    update(d => { const s = d.sounds[key] ?? { ok: 0, total: 0 }; return { sounds: { ...d.sounds, [key]: { ok: s.ok + +(k === round.side), total: s.total + 1 } } } })
  }
  return (
    <div className="space-y-4">
      <h1 className="py-3 text-3xl font-black">Sound Lab</h1>
      {!canSpeak() && <p className="card text-sm">This browser has no voice, so this drill can’t run here.</p>}
      <section className="card tint space-y-4 text-center">
        <span className="label">Which word do you hear?</span>
        <button aria-label="Play word" className="btn btn-lime mx-auto !flex !size-24" onClick={() => { speak(word, 0.85); setPlayed(true) }}><Volume2 size={34} /></button>
        <div className="grid grid-cols-2 gap-3">
          {[a, b].map((w, k) => <button key={w} disabled={!played || chosen !== null} onClick={() => choose(k)} className={`btn !min-h-16 text-xl ${chosen !== null && k === round.side ? '!border-lime !text-lime !opacity-100' : chosen === k ? '!border-coral !text-coral !opacity-100' : ''}`}>{w}</button>)}
        </div>
        {chosen !== null && <><p className="text-sm">{chosen === round.side ? 'Yes, that was it.' : `It was “${word}”.`} <span className="text-mute">{label}</span></p>
          <button className="btn w-full" onClick={() => { setRound(pick()); setChosen(null); setPlayed(false); setHeard('') }}>Next pair</button></>}
      </section>
      {chosen !== null && <div className="card space-y-2"><p className="font-bold">Now you say “{word}”</p>
        <input aria-label="What your phone heard" value={heard} onChange={e => setHeard(e.target.value)} autoCorrect="off" autoCapitalize="off" placeholder="Use the mic on your keyboard" className="w-full rounded-full border border-line bg-ink px-4 py-3" />
        {heard.trim() && <p className="text-sm">{heard.toLowerCase().replace(/[^a-z]/g, '') === word.toLowerCase() ? 'Your phone heard that word.' : `Your phone wrote “${heard.trim()}”. Listen again and retry.`} <span className="text-mute">A hint, not a pronunciation score.</span></p>}</div>}
      <p className="text-xs text-mute">Uses your device’s voice. This checks your listening, not your pronunciation.</p>
      {Object.entries(stats).map(([k, s]) => <div key={k} className="card flex justify-between !py-3"><b>{k}</b><span className="text-sm text-mute">{s.ok}/{s.total}{s.total < 8 ? ' · too early to tell' : ''}</span></div>)}
    </div>)
}
