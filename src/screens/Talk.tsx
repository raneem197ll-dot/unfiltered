import { useEffect, useRef, useState } from 'react'
import { Send, Sparkles, Loader2 } from 'lucide-react'
import { CHARACTERS } from '../lib/content'
import { useData, update, detectUsage, type Msg } from '../lib/store'
import { api } from '../lib/api'
import Recorder from '../Recorder'

export default function Talk() {
  const [who, setWho] = useState('jade')
  const msgs: Msg[] = useData().chats[who] ?? []
  const [text, setText] = useState(''), [busy, setBusy] = useState(''), [error, setError] = useState('')
  const [fix, setFix] = useState<{ natural: string; note: string } | null>(null)
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { if (msgs.length) end.current?.scrollIntoView({ block: 'nearest' }) }, [msgs.length])
  const save = (id: string, m: Msg[]) => update(d => ({ chats: { ...d.chats, [id]: m.slice(-60) } }))

  async function send() {
    const content = text.trim(); if (!content || busy) return
    const id = who, next: Msg[] = [...msgs, { role: 'user', content }]
    setBusy('send'); setError(''); setFix(null)
    try {
      const { reply } = await api.chat(id, next)
      detectUsage(content, `chat:${id}`, [...msgs].reverse().find(m => m.role === 'assistant')?.content)
      save(id, [...next, { role: 'assistant', content: reply }]); setText('')
    } catch (e) { setError((e as Error).message) }
    setBusy('')
  }
  async function naturalize() {
    setBusy('fix'); setError('')
    try { setFix(await api.naturalize(text.trim())) } catch (e) { setError((e as Error).message) }
    setBusy('')
  }
  return (
    <div className="space-y-3">
      <h1 className="py-3 text-3xl font-black">Talk</h1>
      <div className="grid grid-cols-3 gap-2">
        {CHARACTERS.map(c => <button key={c.id} disabled={!!busy} onClick={() => { setWho(c.id); setFix(null); setError('') }} style={{ '--a': { jade: '#ff6fb5', alex: '#4fe3ff', ryan: '#ffc24b' }[c.id] } as React.CSSProperties} className={`card !p-3 text-left ${who === c.id ? 'tint' : ''} ${who === c.id ? '!border-accent' : ''}`}><span className="mb-2 grid size-9 place-items-center rounded-full bg-[var(--a)] font-black text-ink">{c.name[0]}</span><b>{c.name}</b><span className="block text-[11px] text-mute">{c.tag} · AI</span></button>)}
      </div>
      <div className="min-h-40 space-y-2">
        {!msgs.length && <p className="py-10 text-center text-sm text-mute">Nothing here yet. Say anything to start.</p>}
        {msgs.map((m, i) => <p key={i} className={`w-fit max-w-[85%] rounded-3xl px-4 py-2.5 ${m.role === 'user' ? 'ml-auto bg-accent text-ink' : 'bg-panel'}`}>{m.content}</p>)}
        <div ref={end} />
      </div>
      {error && <p role="alert" className="card text-sm">{error}</p>}
      {fix && <div className="card space-y-2"><span className="label">A native might say</span><p className="font-medium">{fix.natural}</p><p className="text-sm text-mute">{fix.note}</p><button className="btn" onClick={() => { setText(fix.natural); setFix(null) }}>Use it</button></div>}
      <textarea aria-label="Message" rows={2} value={text} onChange={e => setText(e.target.value)} placeholder="Type or record…" className="w-full rounded-3xl border border-line bg-panel px-4 py-3" />
      <div className="flex gap-2">
        <button className="btn flex-1" onClick={naturalize} disabled={!text.trim() || !!busy}>{busy === 'fix' ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />} Make it natural</button>
        <button className="btn btn-lime" onClick={send} disabled={!text.trim() || !!busy}>{busy === 'send' ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />} Send</button>
      </div>
      <Recorder label="Voice to text" onTake={t => { if (t.transcript) setText(t.transcript); else setError(t.problem || 'No speech heard.') }} />
    </div>)
}
