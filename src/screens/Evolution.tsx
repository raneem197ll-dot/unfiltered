import { useData } from '../lib/store'
import { STATES } from '../lib/memory'
import { WEEKS, today } from '../lib/curriculum'

const SKILLS = [['Speaking', 'B', 'Self-reported'], ['Listening', 'A–B', 'Self-reported'], ['Reading', 'A–B', 'Self-reported'], ['Writing', '—', 'Not assessed'], ['Pronunciation', '—', 'Not assessed']]
const GRAMMAR = [['Present simple / continuous', '2–3'], ['Past simple / continuous', '2'], ['Present perfect', '2'], ['Future forms', '2–3'], ['Conditionals', '2'], ['Modals', '2–3'], ['Relative clauses', '2'], ['Passive', '2'], ['Reported speech', '2'], ['Articles', '2'], ['Prepositions', '2'], ['Gerunds / infinitives', '2'], ['Linking words', '2']]

export default function Evolution() {
  const d = useData(), t = today(d.start)
  const paced = d.readings.filter(r => r.wpm !== undefined), quiz = d.readings.filter(r => r.asked)
  const sum = (k: 'correct' | 'asked') => quiz.reduce((n, r) => n + r[k]!, 0)
  const items = Object.values(d.items)
  return (
    <div className="space-y-3">
      <h1 className="py-3 text-3xl font-black">Evolution</h1>
      <div className="grid grid-cols-2 gap-3">
        <div className="card"><span className="label">First reading</span><b className="block text-3xl">{paced[0]?.wpm ?? '—'}</b><span className="text-xs text-mute">words/min</span></div>
        <div className="card"><span className="label">Latest</span><b className="block text-3xl text-lime">{paced.length > 1 ? paced.at(-1)!.wpm : '—'}</b><span className="text-xs text-mute">{paced.length > 1 ? 'different texts, rough comparison' : 'needs two recordings'}</span></div>
        <div className="card"><span className="label">Comprehension</span><b className="block text-3xl">{quiz.length ? `${sum('correct')}/${sum('asked')}` : '—'}</b><span className="text-xs text-mute">observed</span></div>
        <div className="card"><span className="label">Expressions</span><b className="block text-3xl">{items.length}</b><span className="text-xs text-mute">{items.filter(i => STATES.indexOf(i.state) >= STATES.indexOf('Used')).length} used by you</span></div>
      </div>
      <section className="card">
        <span className="label">Starting point · estimate A2+ to early B1</span>
        {SKILLS.map(([name, level, source]) => <p key={name} className="flex justify-between gap-2 border-b border-line py-2 last:border-0"><b>{name}</b><span className="text-sm text-mute">{source} <b className="ml-2 text-lime">{level}</b></span></p>)}
      </section>
      <details className="card"><summary className="cursor-pointer font-bold">Grammar, your own rating (3 = automatic)</summary>
        {GRAMMAR.map(([g, r]) => <p key={g} className="mt-2 flex justify-between text-sm"><span>{g}</span><span className="text-lime">{r}</span></p>)}
      </details>
      <section className="card">
        <span className="label">16-week path</span>
        {WEEKS.map((w, i) => (
          <details key={w.title} open={i + 1 === t.week} className="border-b border-line py-2 last:border-0">
            <summary className={`cursor-pointer ${i + 1 === t.week ? 'font-bold text-lime' : 'text-mute'}`}>{i + 1}. {w.title}</summary>
            <p className="mt-2 text-xs text-mute">Grammar: {w.grammar}<br />Reading: {w.reading}<br />Listening: {w.listening}</p>
            <p dir="auto" className="mt-1 text-sm">{w.challenge}</p>
          </details>))}
      </section>
    </div>)
}
