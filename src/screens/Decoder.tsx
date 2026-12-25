import { useState } from 'react'
import { Volume2 } from 'lucide-react'
import { FAMILIES } from '../lib/content'
import { speak, canSpeak } from '../lib/audio'

export default function Decoder() {
  const [f, setF] = useState(0), fam = FAMILIES[f]
  return (
    <div className="space-y-4">
      <h1 className="py-3 text-3xl font-black">Word Decoder</h1>
      <div className="flex flex-wrap gap-2">{FAMILIES.map((x, i) => <button key={x.base} aria-pressed={i === f} className={`btn ${i === f ? 'btn-lime' : ''}`} onClick={() => setF(i)}>{x.base}</button>)}</div>
      <p className="card tint">{fam.gloss}</p>
      {fam.words.map(({ parts: [pre, root, suf], say, job }) => (
        <button key={say} className="card flex w-full items-center justify-between text-left" onClick={() => speak(pre + root + suf, 0.8)}>
          <span><span className="text-2xl font-black"><span className="text-pink">{pre}</span>{root}<span className="text-cyan">{suf}</span></span>
            <span className="block text-sm text-mute">{say} · {job}</span></span>
          {canSpeak() && <Volume2 className="shrink-0 text-accent" />}
        </button>))}
      <p className="text-xs text-mute"><span className="text-pink">Pink</span> is the prefix, <span className="text-cyan">blue</span> is the suffix. Capitals show the stress.</p>
    </div>)
}
