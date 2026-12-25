import { useState, type CSSProperties } from 'react'
import { Volume2, ArrowLeft, Split } from 'lucide-react'
import { PASSAGES, type Passage } from '../lib/content'
import { evidence, update, useData } from '../lib/store'
import { compare, type Report } from '../lib/align'
import { speak, canSpeak } from '../lib/audio'
import { api } from '../lib/api'
import { containsChunk } from '../lib/memory'
import Recorder, { type Take } from '../Recorder'
import Series from '../Series'

export default function Read({ start }: { start?: string }) {
  const [p, setP] = useState<Passage | undefined>(PASSAGES.find(x => x.id === start))
  const readings = useData().readings
  if (p) return <Reader key={p.id} p={p} back={() => setP(undefined)} />
  return (
    <div className="space-y-3">
      <h1 className="py-3 text-3xl font-black">Read</h1>
      {PASSAGES.map((x, n) => (
        <button key={x.id} style={{ '--a': ['#4fe3ff', '#ffc24b', '#c9b6ff', '#ff6fb5', '#c9b6ff', '#ff7a6b'][n % 6] } as CSSProperties} className="card tint block w-full text-left transition active:scale-[0.98]" onClick={() => { if (containsChunk(x.text, x.chunk)) evidence(x.chunk, 'exposure', `reading:${x.id}`); setP(x) }}>
          <span className="label">{x.topic}{readings.some(r => r.passage === x.id) && ' · read'}</span>
          <span className="mt-2 block text-xl font-bold">{x.title}</span>
        </button>))}
      <Series />
    </div>)
}

function Reader({ p, back }: { p: Passage; back: () => void }) {
  const [split, setSplit] = useState(false), [dictated, setDictated] = useState('')
  const [began, setBegan] = useState(0), [pace, setPace] = useState(0)
  const [report, setReport] = useState<Report | null>(null)
  const [take, setTake] = useState<Take | null>(null)
  const [score, setScore] = useState<Awaited<ReturnType<typeof api.assess>> | null>(null)
  const [scoreNote, setScoreNote] = useState('')
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const sentences = p.text.match(/[^.!?]+[.!?]+/g) ?? [p.text]

  function onTake(t: Take) {
    setTake(t); setScore(null); setScoreNote('')
    if (t.transcript === null) return setReport(null)
    const r = compare(p.text, t.transcript, t.seconds); setReport(r)
    update(d => ({ readings: [...d.readings, { at: Date.now(), passage: p.id, wpm: r.wpm, matched: r.matched, total: r.total }] }))
  }
  function checkDictation() {
    const r = compare(p.text, dictated, 0); setReport(r); setTake(null)
    update(d => ({ readings: [...d.readings, { at: Date.now(), passage: p.id, matched: r.matched, total: r.total }] }))
  }
  function answer(i: number, o: number) {
    if (i in answers) return
    const next = { ...answers, [i]: o }; setAnswers(next)
    if (Object.keys(next).length === p.questions.length) {
      const correct = p.questions.filter((q, k) => next[k] === q.answer).length
      update(d => ({ readings: [...d.readings, { at: Date.now(), passage: p.id, correct, asked: p.questions.length }] }))
    }
  }
  async function assess() {
    setScoreNote('Scoring…')
    try {
      if (!(await api.status()).assess) return setScoreNote('Pronunciation scoring isn’t set up, so there is no score. The word check above uses the transcript only.')
      // Azure's short-audio API takes up to about a minute of audio.
      if (take!.seconds > 60) return setScoreNote('Keep it under 60 seconds to get a pronunciation score.')
      setScore(await api.assess(take!.wav!, p.text)); setScoreNote('')
    } catch (e) { setScoreNote((e as Error).message) }
  }
  return (
    <div className="space-y-4">
      <button className="btn" onClick={back}><ArrowLeft size={16} /> Library</button>
      <h1 className="text-2xl font-black">{p.title}</h1>
      <article className="card text-lg leading-loose">
        {split ? sentences.map((s, i) => (
          <p key={i} className="mb-3 border-l-2 border-accent/40 pl-3">
            {s.trim().split(/(?<=,)\s+|\s+(?=(?:and|but|because|so|until|while|yet|if)\b)/).map((c, k) => <span key={k} className="block">{c}</span>)}
          </p>)) : p.text}
      </article>
      <div className="flex flex-wrap gap-2">
        <button className="btn" onClick={() => setSplit(!split)} aria-pressed={split}><Split size={16} /> {split ? 'Full text' : 'Break into chunks'}</button>
        {canSpeak() && <button className="btn" onClick={() => speak(p.text, 0.9)}><Volume2 size={16} /> Hear it</button>}
      </div>
      <button className="btn w-full" onClick={() => {
        if (!began) { setBegan(Date.now()); setPace(0); return }
        const secs = (Date.now() - began) / 1000, silent = Math.round(p.text.split(/\s+/).length / secs * 60); setBegan(0)
        if (silent > 600) return setPace(-1)
        setPace(silent); update(d => ({ readings: [...d.readings, { at: Date.now(), passage: p.id, silent }] }))
      }}>{began ? 'Finished reading' : 'Time my silent reading'}</button>
      {pace !== 0 && <p className="card text-sm">{pace < 0 ? 'That was too quick to count as reading.' : `${pace} words per minute. Answer the questions to check you understood.`}</p>}
      <details className="card"><summary className="cursor-pointer font-bold">Read aloud with your keyboard mic</summary>
        <p className="my-2 text-sm text-mute">Tap the box, press the mic on your keyboard, read the text, then check. Don’t type corrections.</p>
        <textarea aria-label="Dictated reading" rows={4} value={dictated} onChange={e => setDictated(e.target.value)} className="w-full rounded-3xl border border-line bg-ink px-4 py-3" />
        <button className="btn btn-lime mt-2" disabled={dictated.trim().length < 10} onClick={checkDictation}>Check my reading</button>
      </details>
      <Recorder onTake={onTake} label="Record and replay" />
      {take && <audio controls src={take.url} className="w-full" />}
      {take?.problem && <p role="alert" className="card text-sm">{take.problem} Your recording is above, so you can compare it by ear.</p>}
      {report && (
        <section className="card space-y-3">
          <p className="label">From the transcript only, not a pronunciation grade</p>
          <div className="grid grid-cols-3 gap-2 text-center">
            {[[`${report.matched}/${report.total}`, 'words matched'], [report.wpm || '—', 'words / min'], [report.repeats, 'repeats']].map(([v, l]) => <div key={l}><b className="text-2xl">{v}</b><span className="block text-xs text-mute">{l}</span></div>)}
          </div>
          <p className="leading-loose">{report.marks.map((m, i) => <span key={i} title={m.heard} className={m.status === 'ok' ? 'text-mute' : m.status === 'missed' ? 'text-red-400 line-through' : 'text-accent underline'}>{m.word}{m.heard && <small> ({m.heard})</small>} </span>)}</p>
          <p className="text-xs text-mute">Transcription can mishear you or silently fix a mistake.</p>
          {take?.wav && <button className="btn" onClick={assess}>Pronunciation score</button>}
          {scoreNote && <p className="text-sm">{scoreNote}</p>}
          {score && <p className="text-sm">Azure scores: accuracy {score.accuracy}, fluency {score.fluency}, completeness {score.completeness}.{score.weak.length > 0 && ` Practise: ${score.weak.join(', ')}.`}</p>}
        </section>)}
      <h2 className="label pt-2">Did the details land?</h2>
      {p.questions.map((q, i) => (
        <div key={i} className="card space-y-2">
          <span className="label">{q.skill}</span><p className="font-medium">{q.q}</p>
          {q.options.map((o, k) => <button key={k} onClick={() => answer(i, k)} className={`btn w-full justify-start text-left ${i in answers && k === q.answer ? 'border-accent text-accent' : answers[i] === k ? 'border-red-500 text-red-400' : ''}`}>{o}{i in answers && k === q.answer && ' ✓'}</button>)}
        </div>))}
    </div>)
}
