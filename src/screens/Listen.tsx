import { useEffect, useState } from 'react'
import { Play, Square, Eye, Sparkles } from 'lucide-react'
import { api } from '../lib/api'
import { canSpeak } from '../lib/audio'
import { playEpisode, hush, unlockAudio } from '../lib/voice'
import { useData, update, addLog, evidence, type Episode } from '../lib/store'
import { current } from '../lib/plan'
import { allocate, containsForm } from '../lib/discovery'
import { Busy, Err, Chips } from '../ui'
import type { Go } from '../App'

const SHOWS = ['Daily chaos', 'Tech fight', 'Weird science', 'Campus story'] as const
const CAST_OF = { 'Daily chaos': 'Jade and Casey, friends swapping an awkward daily-life story', 'Tech fight': 'Alex and Ryan arguing about AI and studying', 'Weird science': 'Sam telling Jade about a real, well-established scientific oddity', 'Campus story': 'Casey and Morgan talking about a college situation' }
const WHY = ['Too fast', 'Unknown word', 'Knew it, didn’t catch it', 'Missed the joke']

export default function Listen({ go }: { go: Go }) {
  const d = useData(), ep = d.episode
  const [show, setShow] = useState<(typeof SHOWS)[number]>('Daily chaos')
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [text, setText] = useState(false), [rate, setRate] = useState(1)
  const [ans, setAns] = useState<Record<number, number>>({}), [why, setWhy] = useState('')
  useEffect(() => () => { hush() }, [])
  async function make() {
    setBusy(true); setError(''); setAns({}); setText(false); setWhy(''); hush()
    try {
      const t = current(d), words = allocate(d, t.words, Date.now(), t.earlier)
      const e = await api.json<Episode>(`Write an original, funny, natural American English audio episode: ${CAST_OF[show]}. 10 to 14 short lines, listener level A2+ to B1. Weave in two or three of: ${words.join('; ')}. Then 3 questions: main idea, one detail, one implied meaning. Shape: {"title":"","lines":[{"who":"","text":""}],"questions":[{"q":"","options":["","",""],"answer":0}]}`)
      if (!e.lines?.length || !e.questions?.length) throw new Error('That episode came out broken. Try again.')
      update(() => ({ episode: e }))
      words.filter(w => e.lines.some(x => containsForm(x.text, w))).forEach(w => evidence(w, 'exposure', `listening:${show}`))
    } catch (e) { setError((e as Error).message) }
    setBusy(false)
  }
  function answer(i: number, o: number) {
    if (!ep || i in ans) return
    const next = { ...ans, [i]: o }; setAns(next)
    if (Object.keys(next).length === ep.questions.length) addLog('Listening', ep.questions.filter((q, k) => next[k] === q.answer).length, ep.questions.length)
  }
  return (
    <div className="space-y-3">
      <h1 className="py-3 text-3xl font-black">On Air</h1>
      <Chips all={SHOWS} value={show} set={setShow} />
      <button className="btn btn-lime w-full" disabled={busy} onClick={make}><Sparkles size={16} /> New episode</button>
      {busy && <Busy text="Recording the episode…" />}<Err e={error} />
      {ep && <>
        <div className="card tint space-y-3"><span className="label">AI-written · AI voices</span><h2 className="text-xl font-black">{ep.title}</h2>
          {canSpeak() ? <div className="flex flex-wrap gap-2"><button className="btn btn-lime" onClick={() => { unlockAudio(); void playEpisode(ep.lines, rate) }}><Play size={16} /> Play</button><button className="btn" aria-label="Stop" onClick={hush}><Square size={16} /></button>{[0.8, 1, 1.15].map(r => <button key={r} className={`btn !px-3 ${rate === r ? 'border-accent' : ''}`} onClick={() => setRate(r)}>{r}×</button>)}</div> : <p className="text-sm text-mute">This browser has no speech voices.</p>}
        </div>
        <p className="label">Listen first. No text.</p>
        {ep.questions.map((q, i) => <div key={i} className="card space-y-2"><p className="font-medium">{q.q}</p>{q.options.map((o, k) => <button key={k} onClick={() => answer(i, k)} className={`btn w-full justify-start text-left ${i in ans && k === q.answer ? 'border-accent text-accent' : ans[i] === k ? 'border-red-500 text-red-400' : ''}`}>{o}</button>)}</div>)}
        {ep.questions.some((q, i) => i in ans && ans[i] !== q.answer) && <div className="card space-y-2"><p className="font-bold">What made it hard?</p><Chips all={WHY} value={why} set={v => { setWhy(v); addLog(`Listening: ${v}`, 0, 1) }} />
          {why && <p className="text-sm text-mute">{why === 'Too fast' ? 'Replay at 0.8×, then again at 1×.' : why === 'Unknown word' ? 'Show the script, then ask Taylor about the word.' : why === 'Knew it, didn’t catch it' ? 'Show the script, play again and follow each word with your eyes, then once without.' : 'Show the script and ask Jade: “I don’t get the joke.”'}</p>}</div>}
        <button className="btn w-full" onClick={() => setText(!text)}><Eye size={16} /> {text ? 'Hide script' : 'Show script'}</button>
        {text && <div className="card space-y-2">{ep.lines.map((l, i) => <p key={i}><b className="text-accent">{l.who}: </b>{l.text}</p>)}</div>}
        <button className="btn w-full" onClick={() => go('talk', 'jade')}>Join in: tell Jade your take</button>
      </>}
    </div>)
}
