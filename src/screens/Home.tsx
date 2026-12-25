import { useState } from 'react'
import { PhoneIncoming, BookOpen, Ear, MessageCircle, Brain, Zap } from 'lucide-react'
import { team } from '../lib/agents'
import { streak } from '../lib/stats'
import { useData, update, getData } from '../lib/store'
import { dueItems, normalize } from '../lib/memory'
import { PASSAGES } from '../lib/content'
import { current } from '../lib/plan'
import { newBudget } from '../lib/discovery'
import { diagnostic } from '../lib/diagnostic'
import { pick, type Chaos } from '../lib/chaos'
import { chime } from '../lib/audio'
import Call from '../Call'
import Character, { ART } from '../art/Cast'
import { Kinetic, daypart } from '../art/World'
import WordSheet from '../WordSheet'
import { COLORS, type Go } from '../App'

const MOODS = [['talk', 'I just wanna talk', 'talk', 'jade'], ['bored', 'I’m bored', 'discover'], ['locked', 'I’m locked in', 'gym', 'Examiner'], ['funny', 'I need something funny', 'listen'], ['weird', 'Teach me something weird', 'talk', 'sam'], ['tired', 'I can’t be bothered', 'read'], ['surprise', 'Surprise me']] as const
const NEWS: [string, string][] = [['jade', 'Girl, I have a story for you.'], ['sam', 'I read something cursed about jellyfish.'], ['casey', 'Tell me about your day. Gossip first.'], ['alex', 'My new invention is only slightly on fire.'], ['ryan', 'I have an opinion. You will hate it.']]

export default function Home({ go }: { go: Go }) {
  const d = useData(), t = current(d), time = daypart(), day = Math.floor(Date.now() / 86_400_000)
  const due = dueItems(Object.values(d.items).filter(i => i.meaning)).length
  const next = PASSAGES.find(p => !d.readings.some(r => r.passage === p.id)) ?? PASSAGES[d.readings.length % PASSAGES.length]
  const [calling, setCalling] = useState(''), [word, setWord] = useState<string | null>(null), [drawn, setDrawn] = useState<Chaos | null>(null)
  const [who, line] = NEWS[day % NEWS.length]
  const rows = [['read', 'Reading Beast', t.plan.reading, 30, BookOpen, next.id], ['sounds', 'Ear training', 'Ship or sheep?', 10, Ear, undefined], ['talk', 'Catch up with Jade', t.plan.title, 25, MessageCircle, 'jade'], ['memory', 'Memory refresh', due ? `${due} ready for recall` : 'Nothing due yet', 10, Brain, undefined]] as const
  const scale = d.minutes / 75, boss = team(d), run = streak(d), check = diagnostic(d), left = check.filter(c => !c.done)
  const hello = time === 'morning' ? 'Morning, Reem.' : time === 'day' ? 'Hey, Reem.' : 'Evening, Reem.'
  function chaos() { const c = pick(getData().chaos); update(x => ({ chaos: [...x.chaos, c.title].slice(-12) })); chime('discover'); setDrawn(c) }
  function start(c: Chaos) {
    setDrawn(null)
    if (c.call) return setCalling(c.call)
    if (c.say) {
      const [id, content] = c.say
      update(x => ({ chats: { ...x.chats, [id]: [...(x.chats[id] ?? []), { role: 'assistant' as const, content, by: id }].slice(-60) } }))
      return go('talk', id)
    }
    if (c.go) go(c.go[0], c.go[1])
  }
  return (
    <div className="space-y-5">
      <section className="pt-10">
        <div className="flex items-start justify-between gap-4">
          <div><span className="label">{t.next ? 'Phase 2' : `Week ${t.week} of 16`} · {t.plan.title}</span><Kinetic text={hello} className="mt-3 max-w-[9ch] text-6xl leading-[0.95]" />{run > 0 && <p className="mt-2 text-xs tracking-wide text-mute">{run} day streak</p>}</div>
          <button aria-label="Edit your avatar" onClick={() => go('me')} className="display grid size-11 shrink-0 place-items-center rounded-full border border-sun/60 text-xl text-sun">R</button>
        </div>
        <div className="mt-8 flex justify-between">{['jade', 'casey', 'alex', 'sam', 'ryan'].map(id => <button key={id} aria-label={`Open chat with ${id}`} onClick={() => go('talk', id)} className="flex flex-col items-center gap-2"><Character id={id} size={58} /><span className="text-[11px] capitalize tracking-widest text-mute">{id}</span></button>)}</div>
      </section>
      <button onClick={chaos} className="display flex min-h-16 w-full items-center justify-center gap-3 rounded-full text-2xl text-white transition duration-500 active:scale-[0.99]" style={{ background: 'linear-gradient(105deg,#3f3bb8,#8a3fb0 50%,#b8336f)', boxShadow: '0 14px 40px rgb(138 63 176 / .35)' }}><Zap size={18} strokeWidth={1.25} /> The Chaos Button</button>
      {drawn && <div className="pop sheet space-y-3" style={{ ['--a' as string]: (drawn.say && ART[drawn.say[0]]?.color) || (drawn.call && ART[drawn.call]?.color) || '#4fb3d9' }}>
        <p className="text-xs font-black uppercase tracking-widest">{drawn.kind}</p><h2 className="text-3xl font-black">{drawn.title}</h2>
        <div className="flex gap-2"><button className="btn" onClick={() => start(drawn)}>Let’s go</button><button className="btn" onClick={chaos}>Something else</button></div>
      </div>}
      {d.snooze < Date.now() && <button className="card tint flex w-full items-center gap-3 text-left" style={{ ['--a' as string]: ART[who].color }} onClick={() => setCalling(who)}>
        <Character id={who} size={60} mood="speaking" /><span className="flex-1"><b className="display block text-xl"><span className="capitalize">{who}</span> is calling…</b><span className="text-sm font-semibold">{line}</span></span><PhoneIncoming />
      </button>}
      <section>
        <h2 className="text-2xl font-black">Your mood</h2>
        <div className="-mx-4 mt-2 flex gap-3 overflow-x-auto px-4 pb-3">{MOODS.map(([id, l, to, arg], i) => <button key={id} aria-pressed={d.mood === id} className={`sticker shrink-0 ${d.mood === id ? '!border-sun !text-sun' : ''}`} onClick={() => { update(() => ({ mood: id })); if (id === 'surprise') chaos(); else go(to as Parameters<Go>[0], arg) }}>{l}</button>)}</div>
      </section>
      {left.length > 0 && <section className="card">
        <span className="label">Diagnostic week · {check.length - left.length} of {check.length}</span>
        <div className="my-2 flex gap-1.5" aria-hidden>{check.map(c => <i key={c.name} className={`h-3 flex-1 rounded-full ${c.done ? 'bg-lime' : 'bg-line'}`} />)}</div>
        <button onClick={() => go(left[0].go, left[0].arg)} className="btn w-full">Next: {left[0].name}</button>
        <details className="mt-2 text-sm"><summary className="cursor-pointer text-mute">All steps</summary>{check.map(c => <button key={c.name} onClick={() => go(c.go, c.arg)} className="flex w-full gap-3 py-2 text-left"><span>{c.done ? '●' : '○'}</span>{c.name}</button>)}</details>
      </section>}
      <section>
        <h2 className="text-2xl font-black">Today’s trail</h2>
        <div className="mt-2 flex gap-2 overflow-x-auto pb-2">{[15, 30, 60, 120].map(m => <button key={m} aria-pressed={d.minutes === m} className={`btn shrink-0 !min-h-9 !px-3 text-xs ${d.minutes === m ? 'btn-lime' : ''}`} onClick={() => update(() => ({ minutes: m }))}>{m} min</button>)}</div>
        {newBudget(due) < 8 && <p className="card mb-3 text-sm">{due} reviews are waiting, so new words are down to {newBudget(due)} today.</p>}
        <p className="text-xs text-mute">Grammar in play: {t.plan.grammar}</p>
        {rows.map(([id, name, sub, min, Icon, arg], i) => (
          <button key={id} onClick={() => go(id, arg)} className="flex w-full items-center gap-4 border-t border-line py-4 text-left transition duration-500">
            <Icon size={19} strokeWidth={1.25} className="shrink-0 text-sun" />
            <span className="min-w-0 flex-1"><b className="display block text-xl">{name}</b><span className="block truncate text-xs text-mute">{sub}</span></span><span className="shrink-0 text-xs tracking-widest text-mute">{Math.max(3, Math.round(min * scale * (boss.boost === id ? 1.5 : 1)))} MIN</span>
          </button>))}
      </section>
      <section>
        <h2 className="text-2xl font-black">{t.review ? 'Challenge' : 'Today’s expressions'}</h2>
        {t.review && <p dir="auto" className="mt-2 font-bold">{t.plan.challenge}</p>}
        <div className="mt-3 flex flex-wrap gap-3">{t.words.map((word) => <button key={word} className={`sticker ${d.items[normalize(word)] ? '!border-sun/60' : ''}`} onClick={() => setWord(word)}>{d.items[normalize(word)] ? '✓ ' : ''}{word}</button>)}</div>
      </section>
      {word && <WordSheet phrase={word} context={`Week theme: ${t.plan.title}`} close={() => setWord(null)} />}
      {calling && <Call who={calling} close={() => setCalling('')} review={() => go('talk', calling)} />}
    </div>)
}
