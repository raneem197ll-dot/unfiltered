import { useEffect, useState } from 'react'
import { Volume2, Bookmark, X, Loader2, MessageCircleQuestion } from 'lucide-react'
import { api } from './lib/api'
import { evidence, markAsked, useData } from './lib/store'
import { speak, canSpeak } from './lib/audio'
import { normalize } from './lib/memory'

/** Never Lost: meaning, sound and save without leaving the screen. */
export default function WordSheet({ phrase, context, close, ask }: { phrase: string; context: string; close: () => void; ask?: (q: string) => void }) {
  const saved = useData().items[normalize(phrase)]
  const [info, setInfo] = useState(saved?.meaning ? { meaning: saved.meaning, example: saved.example } : null)
  const [error, setError] = useState(''), [arabic, setArabic] = useState('')
  useEffect(() => { markAsked(phrase) }, []) // eslint-disable-line
  useEffect(() => { if (!info) api.explain(phrase, context).then(setInfo).catch(e => setError(e.message)) }, []) // eslint-disable-line
  return (
    <div className="fixed inset-0 z-50 flex items-end bg-black/60" onClick={close}>
      <div role="dialog" aria-label={phrase} className="sheet mx-auto w-full max-w-xl space-y-3 rounded-t-[2rem] border border-line bg-panel p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]" onClick={e => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3"><h2 className="text-2xl font-black">{phrase}</h2><button aria-label="Close" className="btn !px-3" onClick={close}><X size={16} /></button></div>
        {info ? <><p>{info.meaning}</p>{info.example && <p className="text-sm text-mute">“{info.example}”</p>}</>
          : error ? <p role="alert" className="text-sm text-mute">{error}</p>
            : <p className="flex items-center gap-2 text-sm text-mute"><Loader2 size={14} className="animate-spin" /> Looking it up…</p>}
        {arabic && <p dir="rtl" className="rounded-2xl border border-line p-3 text-sm">{arabic}</p>}
        <div className="flex flex-wrap gap-2">
          <button className="btn" disabled={!!arabic} onClick={() => { setArabic('…'); api.gen(`Explain in short, simple Saudi Arabic what "${phrase}" means here: "${context.slice(0, 200)}". Arabic only, two sentences at most.`).then(setArabic).catch(e => setArabic(e.message)) }}>عربي</button>
          {canSpeak() && <button className="btn" onClick={() => speak(phrase, 0.85)}><Volume2 size={16} /> Hear it</button>}
          {ask && <button className="btn" onClick={() => { ask(`Wait, what does “${phrase}” mean?`); close() }}><MessageCircleQuestion size={16} /> Ask them</button>}
          <button className="btn btn-lime" disabled={!info || !!saved?.meaning} onClick={() => evidence(phrase, 'exposure', 'saved', info!)}><Bookmark size={16} /> {saved?.meaning ? 'Saved' : 'Save'}</button>
        </div>
      </div>
    </div>)
}
