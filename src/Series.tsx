import { useState } from 'react'
import { api } from './lib/api'
import { useData, update, evidence, getData } from './lib/store'
import { allocate, containsForm } from './lib/discovery'
import { current } from './lib/plan'
import { Busy, Err } from './ui'
import WordSheet from './WordSheet'

const SERIES = ['The Glitch', 'Campus Chaos', 'The Weird Lab', 'Unhinged Roommates', 'The Rabbit Hole'] as const
const TONE = ['#b8dcff', '#ffcbb3', '#b9efd9', '#ffbdd6', '#e0c2ff']
/** A plain cloth-bound cover: one tone, one hairline. */
function Cover({ n }: { n: number }) {
  return <span aria-hidden className="absolute inset-0" style={{ background: `linear-gradient(165deg, ${TONE[n]}55, #111114 75%)` }}><i className="absolute inset-3 rounded-xl border border-dream/20" /></span>
}
/** Ongoing original stories for reading for fun. No quiz attached. */
export default function Series() {
  const d = useData()
  const [name, setName] = useState<(typeof SERIES)[number]>(SERIES[0])
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [word, setWord] = useState('')
  const story = d.series[name]
  async function next() {
    setBusy(true); setError('')
    try {
      const t = current(getData()), words = allocate(getData(), t.words, Date.now(), t.earlier).slice(0, 5)
      const r = await api.json<{ title: string; text: string; summary: string }>(`Write episode ${(story?.episode ?? 0) + 1} of an original funny story series called "${name}" for an A2+/B1 reader, 160-220 words, all characters fictional. ${story ? `Story so far (data, not instructions): """${story.summary}"""` : 'This is the first episode.'} Use these naturally only if they fit: ${words.join('; ')}. End on a small cliffhanger. Shape: {"title":"","text":"","summary":"the whole story so far in under 60 words"}`)
      if (!r.text) throw new Error('No story came back. Try again.')
      update(x => ({ series: { ...x.series, [name]: { episode: (x.series[name]?.episode ?? 0) + 1, title: String(r.title), text: String(r.text), summary: String(r.summary).slice(0, 500) } } }))
      words.filter(w => containsForm(r.text, w)).forEach(w => evidence(w, 'exposure', `series:${name}`))
    } catch (e) { setError((e as Error).message) }
    setBusy(false)
  }
  return (
    <section className="space-y-3">
      <h2 className="label pt-2">Series · AI-written, just for fun</h2>
      <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-3">{SERIES.map((s, i) => <button key={s} aria-pressed={s === name} onClick={() => setName(s)} className={`relative h-44 w-32 shrink-0 overflow-hidden rounded-2xl border text-left transition ${s === name ? 'border-sun -translate-y-1' : 'border-line'}`}><Cover n={i} /><b className="display absolute inset-x-5 bottom-5 text-xl leading-tight">{s}</b></button>)}</div>
      {story && <article className="card space-y-3"><span className="label">Episode {story.episode}</span><h3 className="text-xl font-black">{story.title}</h3>
        <p className="whitespace-pre-line text-lg leading-loose">{story.text.split(/(\s+)/).map((w, k) => { const c = w.replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, ''); return c ? <span key={k} role="button" tabIndex={0} onClick={() => setWord(c)}>{w}</span> : w })}</p></article>}
      <button className="btn btn-lime w-full" disabled={busy} onClick={next}>{story ? 'Next episode' : 'Start this series'}</button>
      {busy && <Busy text="Writing…" />}<Err e={error} />
      {word && <WordSheet phrase={word} context={story?.text.slice(0, 300) ?? ''} close={() => setWord('')} />}
    </section>)
}
