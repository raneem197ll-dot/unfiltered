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
import Avatar from '../Avatar'
import Character, { ART } from '../art/Cast'
import Mascot from '../art/Mascot'
import { Kinetic, daypart } from '../art/World'
import WordSheet from '../WordSheet'
import { COLORS, type Go } from '../App'

const MOODS = [['talk', 'I just wanna talk', 'talk', 'jade'], ['bored', 'I’m bored', 'discover'], ['locked', 'I’m locked in', 'gym', 'Examiner'], ['funny', 'I need something funny', 'listen'], ['weird', 'Teach me something weird', 'talk', 'sam'], ['tired', 'I can’t be bothered', 'read'], ['surprise', 'Surprise me']] as const
const STICK = ['#ffce45', '#35d7f3', '#ff793f', '#c3f73a', '#a98bff', '#ff497d']
const NEWS: [string, string][] = [['jade', 'Girl, I have a story for you.'], ['sam', 'I read something cursed about jellyfish.'], ['casey', 'Tell me about your day. Gossip first.'], ['alex', 'My new invention is only slightly on fire.'], ['ryan', 'I have an opinion. You will hate it.']]

export default function Home({ go }: { go: Go }) {
  const d = useData(), t = current(d), time = daypart(), day = Math.floor(Date.now() / 86_400_000)
  const due = dueItems(Object.values(d.items).filter(i => i.meaning)).length
  const next = PASSAGES.find(p => !d.readings.some(r => r.passage === p.id)) ?? PASSAGES[d.readings.length % PASSAGES.length]
  const [calling, setCalling] = useState(''), [word, setWord] = useState<string | null>(null), [drawn, setDrawn] = useState<Chaos | null>(null), [poke, setPoke] = useState(0)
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
  const blot = poke % 4 === 1 ? 'excited' : poke % 4 === 2 ? 'confused' : poke % 4 === 3 ? 'happy' : time === 'night' && new Date().getHours() < 5 ? 'asleep' : 'idle'
  return (
    <div className="space-y-5">
      <section className="relative min-h-[21rem] pt-3">
        <Kinetic text={hello} className="max-w-[12ch] text-5xl font-black leading-[0.95]" />
        <p className="mt-2 text-sm font-semibold text-mute">{t.next ? 'Phase 2' : `Week ${t.week} of 16`} · {t.plan.title}{run > 0 && ` · ${run} day streak`}</p>
        <button aria-label="Edit your avatar" onClick={() => go('me')} className="absolute right-0 top-4 rotate-6 rounded-full border-4 border-dream"><Avatar look={d.me.look} size={52} label="" /></button>
        <div className="absolute inset-x-0 top-36">
          <button aria-label="Open chat with Casey" className="float absolute left-1 top-2" onClick={() => go('talk', 'casey')}><Character id="casey" size={82} /></button>
          <button aria-label="Open chat with Alex" className="float absolute right-2 top-0" style={{ animationDelay: '-3s' }} onClick={() => go('talk', 'alex')}><Character id="alex" size={74} /></button>
          <button aria-label="Open chat with Jade" className="absolute left-1/2 top-8 -translate-x-1/2" onClick={() => go('talk', 'jade')}><Character id="jade" size={132} mood={poke % 2 ? 'laughing' : 'idle'} /></button>
          <div className="absolute -bottom-44 right-0"><Mascot size={84} mood={blot} word={poke % 4 === 3 ? t.words[poke % t.words.length] : undefined} onClick={() => { chime('save'); setPoke(poke + 1) }} /></div>
        </div>
      </section>
      <button onClick={chaos} className="ring-soft display relative flex min-h-20 w-full items-center justify-center gap-3 rounded-[2rem] border-4 border-ink text-2xl font-black text-ink transition active:scale-95" style={{ ['--a' as string]: '#ff497d', background: 'linear-gradient(100deg,#ff497d,#ff793f,#ffce45)' }}><Zap fill="currentColor" /> THE CHAOS BUTTON</button>
      {drawn && <div className="pop sheet space-y-3" style={{ ['--a' as string]: (drawn.say && ART[drawn.say[0]]?.color) || (drawn.call && ART[drawn.call]?.color) || '#35d7f3' }}>
        <p className="text-xs font-black uppercase tracking-widest">{drawn.kind}</p><h2 className="text-3xl font-black">{drawn.title}</h2>
        <div className="flex gap-2"><button className="btn !border-ink !text-dream" onClick={() => start(drawn)}>Let’s go</button><button className="btn !border-ink !text-dream" onClick={chaos}>Something else</button></div>
      </div>}
      {d.snooze < Date.now() && <button className="pop flex w-full -rotate-1 items-center gap-3 text-left" style={{ ['--a' as string]: ART[who].color }} onClick={() => setCalling(who)}>
        <Character id={who} size={60} mood="speaking" /><span className="flex-1"><b className="display block text-xl"><span className="capitalize">{who}</span> is calling…</b><span className="text-sm font-semibold">{line}</span></span><PhoneIncoming />
      </button>}
      <section>
        <h2 className="text-2xl font-black">What’s the vibe?</h2>
        <div className="-mx-4 mt-2 flex gap-3 overflow-x-auto px-4 pb-3">{MOODS.map(([id, l, to, arg], i) => <button key={id} aria-pressed={d.mood === id} className="sticker shrink-0" style={{ background: STICK[i % 6], rotate: `${i % 2 ? 2 : -2}deg` }} onClick={() => { update(() => ({ mood: id })); if (id === 'surprise') chaos(); else go(to as Parameters<Go>[0], arg) }}>{l}</button>)}</div>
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
          <button key={id} onClick={() => go(id, arg)} className={`mt-3 flex w-[88%] items-center gap-3 rounded-full border-2 border-ink p-2 pr-5 text-left text-ink transition active:scale-95 ${i % 2 ? 'ml-auto' : ''}`} style={{ background: COLORS[id], boxShadow: '4px 5px 0 rgb(0 0 0 / .4)' }}>
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-ink" style={{ color: COLORS[id] }}><Icon size={22} /></span>
            <span className="min-w-0 flex-1"><b className="display block">{name}</b><span className="block truncate text-xs font-semibold">{sub}</span></span><span className="shrink-0 text-xs font-black">{Math.max(3, Math.round(min * scale * (boss.boost === id ? 1.5 : 1)))} min</span>
          </button>))}
      </section>
      <section>
        <h2 className="text-2xl font-black">{t.review ? 'Challenge' : 'Floating discoveries'}</h2>
        {t.review && <p dir="auto" className="mt-2 font-bold">{t.plan.challenge}</p>}
        <div className="mt-3 flex flex-wrap gap-3">{t.words.map((word, i) => <button key={word} className="sticker" style={{ background: d.items[normalize(word)] ? '#f8f1ff' : STICK[i % 6], rotate: `${[-3, 2, -1, 3][i % 4]}deg` }} onClick={() => setWord(word)}>{d.items[normalize(word)] ? '✓ ' : ''}{word}</button>)}</div>
      </section>
      {word && <WordSheet phrase={word} context={`Week theme: ${t.plan.title}`} close={() => setWord(null)} />}
      {calling && <Call who={calling} close={() => setCalling('')} review={() => go('talk', calling)} />}
    </div>)
}
