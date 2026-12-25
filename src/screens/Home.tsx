import { useState, type CSSProperties } from 'react'
import { PhoneIncoming, Phone, PhoneOff, BookOpen, Ear, MessageCircle, Brain, Volume2 } from 'lucide-react'
import { team } from '../lib/agents'
import { streak } from '../lib/stats'
import { useData, update } from '../lib/store'
import { dueItems, normalize } from '../lib/memory'
import { PASSAGES } from '../lib/content'
import { today } from '../lib/curriculum'
import { speak } from '../lib/audio'
import Avatar, { CAST } from '../Avatar'
import WordSheet from '../WordSheet'
import { COLORS, type Go } from '../App'

const LINES = ['Okay, I have a story for you. It involves my roommate and a blender.', 'I need your opinion. Right now.', 'So something awkward just happened and you have to hear it.']

export default function Home({ go }: { go: Go }) {
  const d = useData(), t = today(d.start), hour = new Date().getHours()
  const due = dueItems(Object.values(d.items).filter(i => i.meaning)).length
  const next = PASSAGES.find(p => !d.readings.some(r => r.passage === p.id)) ?? PASSAGES[d.readings.length % PASSAGES.length]
  const paced = d.readings.filter(r => r.wpm !== undefined)
  const [calling, setCalling] = useState(false), [word, setWord] = useState<string | null>(null)
  const line = LINES[new Date().getDate() % LINES.length]
  const [copied, setCopied] = useState(false)
  const prompt = `Play Jade, a playful AI friend on a voice call with me, Raneem (English A2+ to B1). Speak casual American English in short turns. Don't praise automatically; reuse the correct form when I make a mistake. If I say I'm lost, explain with easier words, then continue. Try to make me use: ${t.words.slice(0, 4).join(', ')}. Start with a short story.`
  const rows = [
    ['read', 'Reading Beast', t.plan.reading, 30, BookOpen, next.id],
    ['sounds', 'Ear training', 'Ship or sheep?', 10, Ear, undefined],
    ['talk', 'Catch up with Jade', t.plan.title, 25, MessageCircle, 'jade'],
    ['memory', 'Memory Refresh', due ? `${due} ready for recall` : 'Nothing due yet', 10, Brain, undefined],
  ] as const
  const scale = d.minutes / 75, boss = team(d), run = streak(d)
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3 pt-3">
        <div><span className="label">Your personal world</span><h1 className="mt-1 text-4xl font-black tracking-tight">{hour < 12 ? 'Morning' : hour < 18 ? 'Hey' : 'Evening'}, Reem.</h1></div>
        <button aria-label="Edit your avatar" onClick={() => go('me')} className="rounded-full bg-gradient-to-br from-lime via-cyan to-pink p-0.5"><Avatar look={d.me.look} size={56} label="" /></button>
      </div>
      <p className="text-mute">A little chaos. A little learning.{run > 0 && <b className="text-amber"> · {run} day streak</b>}</p>
      <div className="flex gap-2 overflow-x-auto">{[15, 30, 60, 120].map(m => <button key={m} aria-pressed={d.minutes === m} className={`btn shrink-0 !min-h-9 !px-3 text-xs ${d.minutes === m ? 'btn-lime' : ''}`} onClick={() => update(() => ({ minutes: m }))}>{m} min day</button>)}</div>
      <button className="card flex w-full items-center gap-3 text-left" onClick={() => setCalling(true)}>
        <Avatar look={CAST.jade} size={52} label="" /><span className="flex-1"><b className="block">Jade is calling…</b><span className="text-sm text-mute">Girl, I have a story for you.</span></span><PhoneIncoming className="text-lime" />
      </button>
      <section className="card">
        <span className="label">Week {t.week} of 16 · {t.review ? 'Review day' : `Day ${t.day}`}</span>
        <h2 className="mt-1 text-xl font-black">Taylor’s plan for you</h2>
        <p className="text-xs text-mute">Grammar in play: {t.plan.grammar}</p>
        {rows.map(([id, name, sub, min, Icon, arg]) => (
          <button key={id} onClick={() => go(id, arg)} className="flex w-full items-center gap-3 py-2.5 text-left">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-ink" style={{ color: COLORS[id] }}><Icon size={22} /></span>
            <span className="flex-1"><b className="block">{name}</b><span className="text-xs text-mute">{sub}</span></span><span className="shrink-0 text-xs text-mute">{Math.max(3, Math.round(min * scale * (boss.boost === id ? 1.5 : 1)))} min</span>
          </button>))}
      </section>
      <section className="card">
        <span className="label">{t.review ? 'Challenge' : 'Today’s expressions'}</span>
        {t.review && <p dir="auto" className="mt-2 font-bold">{t.plan.challenge}</p>}
        <div className="mt-3 flex flex-wrap gap-2">{t.words.map(w => <button key={w} className={`btn !min-h-10 !px-3 ${d.items[normalize(w)] ? '!border-lime/60' : ''}`} onClick={() => setWord(w)}>{w}</button>)}</div>
      </section>
      <button className="card block w-full text-left" onClick={() => go('evolution')}>
        <span className="label">Your reading journey</span>
        <b className="mt-1 block text-4xl font-black text-lime">{paced.length ? `${paced.at(-1)!.wpm} WPM` : '—'}</b>
        <span className="text-sm text-mute">{paced.length ? `Latest of ${paced.length} recorded readings` : 'No measured reading yet. This fills with your own results only.'}</span>
      </button>
      {word && <WordSheet phrase={word} context={`Week theme: ${t.plan.title}`} close={() => setWord(null)} />}
      {calling && (
        <div role="dialog" aria-label="Incoming call" className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-ink px-8 py-20 text-center" style={{ '--a': '#c6ff3d' } as CSSProperties}>
          <div className="space-y-4"><span className="label">AI character · preview call</span><div className="ring-soft mx-auto w-fit rounded-full"><Avatar look={CAST.jade} size={150} label="Jade" /></div><h2 className="text-3xl font-black">Jade</h2><p className="text-mute">She talks, you type. Live two-way voice isn’t built yet.</p></div>
          <div className="flex w-full max-w-xs justify-between">
            <button aria-label="Decline" className="grid size-20 place-items-center rounded-full bg-coral text-ink" onClick={() => setCalling(false)}><PhoneOff /></button>
            <button aria-label="Accept" className="grid size-20 place-items-center rounded-full bg-lime text-ink" onClick={() => { speak(line); go('talk', 'jade') }}><Phone /></button>
          </div>
          <details className="w-full max-w-xs text-left text-xs text-mute"><summary className="cursor-pointer text-center">Want a live two-way call?</summary>
            <p className="my-2">Copy this, start voice mode in the Claude app, and paste or read it first. That chat isn’t saved here.</p>
            <p className="select-all rounded-2xl border border-line p-3">{prompt}</p>
            <button className="btn mt-2 w-full" onClick={() => navigator.clipboard?.writeText(prompt).then(() => setCopied(true)).catch(() => {})}>{copied ? 'Copied' : 'Copy'}</button></details>
        </div>)}
    </div>)
}
