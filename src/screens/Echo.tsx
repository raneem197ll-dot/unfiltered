import { useState } from 'react'
import { Volume2, ChevronRight } from 'lucide-react'
import { CHUNKS } from '../lib/content'
import { evidence } from '../lib/store'
import { containsChunk } from '../lib/memory'
import { speak, canSpeak } from '../lib/audio'
import Recorder, { type Take } from '../Recorder'

const STEPS = [
  { name: 'Listen', tip: 'Play it twice. Notice where the words link.', show: true },
  { name: 'Repeat', tip: 'Say it with the text in front of you.', show: true },
  { name: 'Without reading', tip: 'Play it, then repeat with the text hidden.', show: false },
  { name: 'Recall', tip: 'No audio, no text. Say the sentence from memory.', show: false },
  { name: 'Make it yours', tip: '', show: false },
]
export default function Echo() {
  const [c, setC] = useState(0), [s, setS] = useState(0), [rate, setRate] = useState(1)
  const [take, setTake] = useState<Take | null>(null)
  const chunk = CHUNKS[c], step = STEPS[s]
  const hit = take?.transcript != null ? containsChunk(take.transcript, chunk.text) : null
  function onTake(t: Take) {
    setTake(t)
    if (t.transcript === null) return
    const ok = containsChunk(t.transcript, chunk.text)
    if (s === 4) { if (ok) evidence(chunk.text, 'prompted', 'echo') }
    else evidence(chunk.text, s === 3 ? (ok ? 'recall' : 'fail') : 'repeat', 'echo')
  }
  function next() {
    setTake(null)
    if (s === 0) evidence(chunk.text, 'exposure', 'echo')
    if (s < 4) setS(s + 1); else { setS(0); setC((c + 1) % CHUNKS.length) }
  }
  return (
    <div className="space-y-4">
      <h1 className="py-3 text-3xl font-black">Echo</h1>
      <select aria-label="Expression" className="card w-full py-3" value={c} onChange={e => { setC(+e.target.value); setS(0); setTake(null) }}>
        {CHUNKS.map((x, i) => <option key={i} value={i}>{s >= 3 && i === c ? 'Recalling…' : x.text}</option>)}
      </select>
      <div className="flex gap-1">{STEPS.map((_, i) => <span key={i} className={`h-1 flex-1 rounded-full ${i <= s ? 'bg-accent' : 'bg-line'}`} />)}</div>
      <section className="card min-h-52 space-y-3">
        <span className="label">{s + 1}. {step.name}</span>
        <p className="text-sm text-mute">{s === 4 ? chunk.change : step.tip}</p>
        {step.show ? <p className="text-2xl font-bold">{chunk.example}</p> : <p className="text-2xl font-bold text-mute">{chunk.meaning}</p>}
      </section>
      {s < 3 && canSpeak() && (
        <div className="flex gap-2">
          <button className="btn flex-1" onClick={() => speak(chunk.example, rate)}><Volume2 size={16} /> Play</button>
          <select aria-label="Playback speed" className="btn bg-ink" value={rate} onChange={e => setRate(+e.target.value)}>{[0.7, 0.85, 1, 1.15].map(r => <option key={r} value={r}>{r}×</option>)}</select>
        </div>)}
      {s > 0 && <Recorder key={`${c}-${s}`} onTake={onTake} label="Say it" />}
      {take && <audio controls src={take.url} className="w-full" />}
      {take?.problem && <p className="card text-sm">{take.problem} Nothing was counted; compare by ear.</p>}
      {take?.transcript != null && <p className="card text-sm">Heard: “{take.transcript}”<br /><span className={hit ? 'text-accent' : 'text-mute'}>{hit ? 'The expression is in there.' : 'The expression didn’t come through.'}</span></p>}
      <button className="btn w-full" onClick={next}>{s < 4 ? 'Next step' : 'Next expression'} <ChevronRight size={16} /></button>
    </div>)
}
