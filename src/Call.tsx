import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Phone, PhoneOff, Mic, MicOff, Send, Clock, RotateCcw, Captions, HelpCircle, Loader2 } from 'lucide-react'
import { api } from './lib/api'
import { speakAs, hush, unlockAudio } from './lib/voice'
import { allocate } from './lib/discovery'
import { current } from './lib/plan'
import { containsForm } from './lib/discovery'
import { styleFor } from './lib/personas'
import { useData, update, evidence, detectUsage, discover, getData, type Msg } from './lib/store'
import { CHARACTERS } from './lib/content'
import Character, { ART } from './art/Cast'
import { useSpeaker } from './lib/voice'
import Recorder from './Recorder'
import WordSheet from './WordSheet'
import { field } from './ui'

/** Turn-based call: she records or dictates, the character answers out loud. */
export default function Call({ who, close, review }: { who: string; close: () => void; review: () => void }) {
  const d = useData(), name = CHARACTERS.find(c => c.id === who)?.name ?? 'Jade'
  const [live, setLive] = useState(false), [lines, setLines] = useState<Msg[]>([]), [text, setText] = useState('')
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [muted, setMuted] = useState(false)
  const [captions, setCaptions] = useState(false), [voice, setVoice] = useState(''), [word, setWord] = useState('')
  const speaking = useSpeaker() === who
  const all = useRef<Msg[]>([]), alive = useRef(true), mute = useRef(false)
  mute.current = muted
  useEffect(() => { alive.current = true; return () => { alive.current = false; hush() } }, [])
  const last = [...lines].reverse().find(m => m.role === 'assistant')
  const say = (t: string) => { if (!mute.current) void speakAs(who, t).then(setVoice) }

  async function turn(content: string) {
    if (busy || !content.trim()) return
    setBusy(true); setError(''); hush()
    const opening = !all.current.length
    const heard = [...all.current].reverse().find(m => m.role === 'assistant')?.content ?? ''
    const next: Msg[] = [...all.current, { role: 'user', content }]
    try {
      const t = current(getData()), goal = allocate(getData(), t.words, Date.now(), t.earlier)
      const { reply } = await api.chat(who, next, getData().me.about, goal, styleFor(Object.values(getData().chats).flat().length))
      if (!alive.current) return
      goal.filter(w => containsForm(reply, w)).forEach(w => evidence(w, 'exposure', `call:${who}`))
      all.current = [...next, { role: 'assistant', content: reply, by: who }]
      setLines(all.current); setText(''); say(reply)
      if (!opening) { detectUsage(content, `call:${who}`, heard); void discover(api.json).catch(() => {}) }
    } catch (e) { setError((e as Error).message) }
    setBusy(false)
  }
  function answer() {
    unlockAudio(); setLive(true)
    void turn('(You are calling her on the phone. Say hi and start a short story, in two spoken sentences.)')
  }
  function end() {
    hush()
    const kept = all.current.slice(1).map(m => ({ ...m }))
    if (kept.some(m => m.role === 'user')) { update(x => ({ chats: { ...x.chats, [who]: [...(x.chats[who] ?? []), ...kept].slice(-60) } })); review() }
    close()
  }
  const round = 'grid size-16 place-items-center rounded-full'
  return (
    <div role="dialog" aria-label={`Call with ${name}`} className="fixed inset-0 z-[45] flex flex-col items-center overflow-y-auto bg-ink px-6 py-[max(2.5rem,env(safe-area-inset-top))] text-center" style={{ '--a': ART[who]?.color ?? '#9d8cff', background: `radial-gradient(90% 60% at 50% 20%, ${ART[who]?.color ?? '#b07ce8'}66, #0c0c0e 75%)`, backgroundColor: '#0c0c0e' } as CSSProperties}>
      <span className="label">AI character · {live ? 'call in progress' : 'incoming call'}</span>
      <div className={`mt-6 rounded-full ${!live || busy ? 'ring-soft' : ''}`}><Character id={who} size={live ? 130 : 180} label={name} mood={speaking ? 'speaking' : busy ? 'thinking' : live ? 'listening' : 'idle'} /></div>
      <h2 className="mt-4 text-4xl font-black">{name}</h2>
      {speaking && <div className="bars mt-2 flex items-center gap-1.5" aria-label={`${name} is speaking`}>{[0, 1, 2, 3, 4, 5, 6].map(i => <i key={i} style={{ animationDelay: `-${i * 0.13}s` }} />)}</div>}
      {!live ? <div className="mt-auto w-full max-w-xs space-y-6">
        <div className="flex justify-between">
          <button aria-label="Decline" className="grid size-20 place-items-center rounded-full bg-coral text-ink" onClick={close}><PhoneOff /></button>
          <button aria-label="Accept" className="grid size-20 place-items-center rounded-full bg-lime text-ink" onClick={answer}><Phone /></button>
        </div>
        <button className="btn w-full" onClick={() => { update(() => ({ snooze: Date.now() + 3_600_000 })); close() }}><Clock size={16} /> Call me later</button>
      </div> : <div className="mt-4 flex w-full max-w-md flex-1 flex-col gap-3">
        {voice === 'device' && <p className="text-xs text-mute">Using your phone’s voice. The natural voice needs your own site and access code.</p>}
        {busy && <p className="flex items-center justify-center gap-2 text-sm text-mute"><Loader2 size={14} className="animate-spin" /> {name} is thinking…</p>}
        {captions && <div className="space-y-2 text-left">{lines.slice(1).map((m, i) => <p key={i} className={`rounded-3xl px-4 py-2 ${m.role === 'user' ? 'ml-8 bg-accent text-ink' : 'mr-8 bg-panel'}`}>{m.role === 'user' ? m.content : m.content.split(/(\s+)/).map((w, k) => { const c = w.replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, ''); return c ? <span key={k} role="button" tabIndex={0} onClick={() => setWord(c)}>{w}</span> : w })}</p>)}</div>}
        {error && <p role="alert" className="card text-sm">{error}</p>}
        <div className="mt-auto space-y-2">
          <div className="flex gap-2 overflow-x-auto">
            <button className="btn shrink-0" disabled={!last} onClick={() => last && say(last.content)}><RotateCcw size={16} /> Again</button>
            <button className="btn shrink-0" disabled={busy || !last} onClick={() => void turn('Wait, I’m lost. What do you mean?')}><HelpCircle size={16} /> I’m lost</button>
            <button className="btn shrink-0" aria-pressed={captions} onClick={() => setCaptions(!captions)}><Captions size={16} /> Captions</button>
          </div>
          <textarea aria-label="What you say" rows={2} className={field} value={text} onChange={e => setText(e.target.value)} placeholder="Tap the keyboard mic and talk" />
          <div className="flex gap-2"><div className="flex-1">{!(globalThis as any).claude && <Recorder label="Hold the thought, record" onTake={t => t.transcript ? void turn(t.transcript) : setError(t.problem || 'No speech heard.')} />}</div>
            <button className="btn btn-lime" disabled={busy || !text.trim()} onClick={() => void turn(text.trim())}><Send size={16} /> Say it</button></div>
        </div>
        <div className="flex justify-center gap-8 pt-2">
          <button aria-label={muted ? 'Unmute' : 'Mute'} aria-pressed={muted} className={`${round} border border-line`} onClick={() => { if (!muted) hush(); setMuted(!muted) }}>{muted ? <MicOff /> : <Mic />}</button>
          <button aria-label="End call" className={`${round} bg-coral text-ink`} onClick={end}><PhoneOff /></button>
        </div>
      </div>}
      {word && <WordSheet phrase={word} context={last?.content ?? ''} close={() => setWord('')} />}
      <span className="sr-only">{d.muted ? 'Sounds off' : ''}</span>
    </div>)
}
