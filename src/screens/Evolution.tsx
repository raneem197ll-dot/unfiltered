import { useState } from 'react'
import { useData } from '../lib/store'
import { weekly, streak, xp } from '../lib/stats'
import { team, OPTIONAL } from '../lib/agents'
import { update } from '../lib/store'
import { audit } from '../lib/guardian'
import { VERSION, OBJECTIVES } from '../lib/bank'
import { baseline, genome, habits, learningDNA, milestones, NEEDED } from '../lib/insights'
import type { Go } from '../App'
import TimeMachine from '../TimeMachine'
import Wrapped from '../Wrapped'
import { STATES } from '../lib/memory'
import { WEEKS } from '../lib/curriculum'
import { current } from '../lib/plan'

const SKILLS = [['Speaking', 'B', 'Self-reported'], ['Listening', 'A–B', 'Self-reported'], ['Reading', 'A–B', 'Self-reported'], ['Writing', '—', 'Not assessed'], ['Pronunciation', '—', 'Not assessed']]
const GRAMMAR = [['Present simple / continuous', '2–3'], ['Past simple / continuous', '2'], ['Present perfect', '2'], ['Future forms', '2–3'], ['Conditionals', '2'], ['Modals', '2–3'], ['Relative clauses', '2'], ['Passive', '2'], ['Reported speech', '2'], ['Articles', '2'], ['Prepositions', '2'], ['Gerunds / infinitives', '2'], ['Linking words', '2']]

export default function Evolution({ go }: { go: Go }) {
  const d = useData(), t = current(d)
  const paced = d.readings.filter(r => r.wpm !== undefined).filter((r, i, a) => a.findIndex(x => x.passage === r.passage) === i), quiz = d.readings.filter(r => r.asked)
  const sum = (k: 'correct' | 'asked') => quiz.reduce((n, r) => n + r[k]!, 0)
  const items = Object.values(d.items), wk = weekly(d), silent = d.readings.filter(r => r.silent)
  return (
    <div className="space-y-3">
      <h1 className="py-3 text-4xl font-black">Your sixteen worlds</h1>
      <Worlds now={t.week} />
      <Wrapped />
      <div className="grid grid-cols-2 gap-3">
        <div className="card"><span className="label">First reading</span><b className="block text-3xl">{paced[0]?.wpm ?? '—'}</b><span className="text-xs text-mute">words/min</span></div>
        <div className="card"><span className="label">Latest</span><b className="block text-3xl text-lime">{paced.length > 1 ? paced.at(-1)!.wpm : '—'}</b><span className="text-xs text-mute">{paced.length > 1 ? 'different texts, rough comparison' : 'needs two recordings'}</span></div>
        <div className="card"><span className="label">Comprehension</span><b className="block text-3xl">{quiz.length ? `${sum('correct')}/${sum('asked')}` : '—'}</b><span className="text-xs text-mute">observed</span></div>
        <div className="card"><span className="label">Expressions</span><b className="block text-3xl">{items.length}</b><span className="text-xs text-mute">{items.filter(i => STATES.indexOf(i.state) >= STATES.indexOf('Used')).length} used by you</span></div>
      </div>
      <section className="card space-y-2">
        <span className="label">Taylor’s weekly report · from your actions only</span>
        {Object.keys(wk.skills).length ? Object.entries(wk.skills).map(([k, s]) => <p key={k} className="flex justify-between gap-2 text-sm"><span>{k}</span><b>{s.ok}/{s.total}</b></p>) : <p className="text-sm text-mute">Nothing practised in the last 7 days.</p>}
        <p className="text-sm"><b>Next priority:</b> {wk.weakest ?? 'not enough data yet'}</p>
        {wk.used.length > 0 && <p className="text-sm"><b>Used on your own:</b> {wk.used.join(', ')}</p>}
        {wk.forgot.length > 0 && <p className="text-sm"><b>Forgot:</b> {wk.forgot.join(', ')}</p>}
        {wk.mistakes.map(m => <p key={m.at} className="border-l-2 border-accent/50 pl-3 text-sm"><s className="text-mute">{m.said}</s><br />{m.better}</p>)}
      </section>
      <section className="card grid grid-cols-3 text-center">
        {[[streak(d), 'day streak'], [xp(d), 'XP, effort only'], [d.ai, 'AI requests']].map(([v, l]) => <div key={l}><b className="text-2xl">{v}</b><span className="block text-xs text-mute">{l}</span></div>)}
      </section>
      {silent.length > 0 && <p className="card text-sm">Silent reading: <b>{silent.at(-1)!.silent} WPM</b> (timed by you, latest of {silent.length})</p>}
      <details className="card"><summary className="cursor-pointer font-bold">Your team · what each one decided and why</summary>
        {team(d).notes.map(n => <p key={n.agent + n.decision} className="mt-3 border-l-2 border-accent/50 pl-3 text-sm"><b>{n.agent}:</b> {n.decision}<span className="block text-mute">{n.evidence}</span></p>)}
        <div className="mt-3 flex flex-wrap gap-2">{OPTIONAL.map(a => <button key={a} aria-pressed={!d.off.includes(a)} className={`btn !min-h-9 !px-3 text-xs ${d.off.includes(a) ? 'opacity-40' : '!border-lime/60'}`} onClick={() => update(x => ({ off: x.off.includes(a) ? x.off.filter(n => n !== a) : [...x.off, a] }))}>{a} {d.off.includes(a) ? 'paused' : 'on'}</button>)}</div>
        <p className="mt-3 text-xs text-mute">These are rules in code reading your record, not separate AI models.</p>
      </details>
      <section className="card">
        <span className="label">Curriculum Guardian · weekly audit</span>
        {audit(d).map(c => <p key={c.name} className="border-b border-line py-2 text-sm last:border-0"><span className={c.status === 'ok' ? 'text-lime' : c.status === 'act' ? 'text-coral' : 'text-mute'}>{c.status === 'ok' ? '●' : c.status === 'act' ? '▲' : '○'}</span> <b>{c.name}</b><span className="block text-xs text-mute">{c.status === 'none' ? 'No evidence yet. ' : ''}{c.detail}{c.action && ` → ${c.action}`}</span></p>)}
      </section>
      <details className="card"><summary className="cursor-pointer font-bold">Language genome · 11 dimensions</summary>
        {genome(d).map(g => <p key={g.name} className="mt-2 text-sm"><b>{g.name}:</b> <span className={g.observed ? 'text-lime' : 'text-mute'}>{g.observed ?? 'no evidence'}</span>{g.hypothesis && <span className="block text-xs text-mute">Starting guess: {g.hypothesis}</span>}</p>)}
      </details>
      <section className="card">
        <span className="label">Baseline · counted from real attempts</span>
        {baseline(d).map(([name, n, where]) => <button key={name} onClick={() => go(where as Parameters<Go>[0])} className="flex w-full justify-between gap-2 border-b border-line py-2 text-left text-sm last:border-0"><span>{name}</span><span className={n ? 'text-lime' : 'text-mute'}>{n ? `${n} attempt${n > 1 ? 's' : ''}` : 'Not assessed'}</span></button>)}
      </section>
      <section className="card space-y-1">
        <span className="label">Grammar seen in your messages</span>
        {Object.entries(d.grammar).map(([name, g]) => <p key={name} className="flex justify-between gap-2 text-sm"><span>{name}</span><b>{g.count}×</b></p>)}
        {!Object.keys(d.grammar).length && <p className="text-sm text-mute">Nothing yet. Chat and it fills.</p>}
        <p className="text-xs text-mute">Pattern matching: “possible use”, not proof it was correct.</p>
        {habits(d).map(x => <p key={x.h} className="text-sm">You lean on <b>“{x.h}”</b> ({x.per100.toFixed(1)} per 100 words).</p>)}
      </section>
      <details className="card"><summary className="cursor-pointer font-bold">Learning DNA · what sticks for you</summary>
        {learningDNA(d).map(g => <p key={g.source} className="mt-2 flex justify-between text-sm"><span>First met in: {g.source}</span><span>{g.enough ? `${Math.round(g.ok / g.total * 100)}% recalled` : `${g.total}/${NEEDED} tries`}</span></p>)}
        <p className="mt-2 text-xs text-mute">Tentative. No percentage until there are {NEEDED} recall tries.</p>
      </details>
      <section className="card space-y-1"><span className="label">Milestones</span>{milestones(d).map(([m, done]) => <p key={m} className={`text-sm ${done ? 'text-lime' : 'text-mute'}`}>{done ? '●' : '○'} {m}</p>)}</section>
      <TimeMachine />
      <section className="card">
        <span className="label">Starting point · estimate A2+ to early B1</span>
        {SKILLS.map(([name, level, source]) => <p key={name} className="flex justify-between gap-2 border-b border-line py-2 last:border-0"><b>{name}</b><span className="text-sm text-mute">{source} <b className="ml-2 text-lime">{level}</b></span></p>)}
      </section>
      <details className="card"><summary className="cursor-pointer font-bold">Grammar, your own rating (3 = automatic)</summary>
        {GRAMMAR.map(([g, r]) => <p key={g} className="mt-2 flex justify-between text-sm"><span>{g}</span><span className="text-lime">{r}</span></p>)}
      </details>
      <section className="card">
        <span className="label">16-week path · v{VERSION} · {OBJECTIVES.length} objectives</span>
        {WEEKS.map((w, i) => (
          <details key={w.title} open={i + 1 === t.week} className="border-b border-line py-2 last:border-0">
            <summary className={`cursor-pointer ${i + 1 === t.week ? 'font-bold text-lime' : 'text-mute'}`}>{i + 1}. {w.title}</summary>
            <p className="mt-2 text-xs text-mute">Grammar: {w.grammar}<br />Reading: {w.reading}<br />Listening: {w.listening}</p>
            <p dir="auto" className="mt-1 text-sm">{w.challenge}</p>
          </details>))}
      </section>
    </div>)
}

const PLANET = ['#eeadc0', '#a99bd6', '#eed9a8', '#bcd6b0', '#a8cfdc', '#eabda3']
/** Sixteen chapters on a winding path. Numbers are expressions really recorded that week. */
function Worlds({ now }: { now: number }) {
  const d = useData(), [open, setOpen] = useState(Math.min(now, 16))
  const seen = (i: number) => new Set(d.events.filter(e => e.at >= d.start + i * 7 * 86_400_000 && e.at < d.start + (i + 1) * 7 * 86_400_000).map(e => e.id)).size
  const w = WEEKS[open - 1]
  return (
    <section>
      <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 py-6">{WEEKS.map((x, i) => (
        <button key={x.title} aria-pressed={open === i + 1} aria-label={`Week ${i + 1}: ${x.title}`} onClick={() => setOpen(i + 1)} className={`display grid shrink-0 place-items-center rounded-full border-4 text-xl font-black text-ink transition ${open === i + 1 ? 'size-24 border-dream' : 'size-16 border-ink'} ${i + 1 > now ? 'opacity-45' : ''}`} style={{ background: `radial-gradient(circle at 32% 28%, #f4f0f3, ${PLANET[i % 6]} 48%, #1a1824 120%)`, translate: `0 ${i % 2 ? 18 : -18}px` }}>{i + 1}</button>))}</div>
      <div className="pop" style={{ ['--a' as string]: PLANET[(open - 1) % 6] }}>
        <p className="text-xs font-black uppercase tracking-widest">Week {open}{open > now ? ' · ahead of you' : ''}</p>
        <h2 className="text-2xl font-black">{w.title}</h2>
        <p className="mt-1 text-sm font-semibold">{open > now ? 'No evidence yet.' : `Expressions recorded in this chapter: ${seen(open - 1)}`}</p>
      </div>
    </section>)
}
