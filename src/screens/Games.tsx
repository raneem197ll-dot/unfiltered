import { useMemo, useState } from 'react'
import { useData, evidence, addLog } from '../lib/store'
import { containsChunk } from '../lib/memory'
import { PASSAGES } from '../lib/content'
import { click } from '../lib/audio'
import Mascot from '../art/Mascot'
import { field, Chips } from '../ui'

export default function Games({ start }: { start?: string }) {
  const [game, setGame] = useState(start === 'remix' ? 'Sentence Remix' : 'Word Rescue')
  return (
    <div className="space-y-3" style={{ ['--a' as string]: '#eed9a8' }}>
      <h1 className="py-3 text-4xl font-black">Arcade</h1>
      <Chips all={['Word Rescue', 'Sentence Remix']} value={game} set={setGame} />
      {game === 'Word Rescue' ? <Rescue /> : <Remix />}
      <p className="text-xs text-mute">Finishing a game is practice. It is not proof you have mastered anything.</p>
    </div>)
}
function Rescue() {
  const d = useData()
  const [done, setDone] = useState<string[]>([]), [guess, setGuess] = useState(''), [result, setResult] = useState<boolean | null>(null)
  // weakest first: the ones closest to slipping away
  const item = Object.values(d.items).filter(i => i.meaning && !done.includes(i.id)).sort((a, b) => (b.recallFail - b.recallOk) - (a.recallFail - a.recallOk) || a.due - b.due)[0]
  if (!item) return <div className="card flex items-center gap-4"><Mascot mood="asleep" /><p className="text-sm">No words to rescue yet. Save a few from a chat or a story.</p></div>
  const check = () => { const ok = containsChunk(guess, item.text); setResult(ok); evidence(item.text, ok ? 'recall' : 'fail', 'game:rescue') }
  return (
    <form className="pop space-y-3" onSubmit={e => { e.preventDefault(); if (result === null && guess.trim()) check() }}>
      <div className="flex items-center gap-3"><Mascot size={72} mood={result === null ? 'confused' : result ? 'excited' : 'idle'} /><p className="display text-xl font-black">Blot dropped a word. It means: {item.meaning}</p></div>
      <input aria-label="The missing words" autoCapitalize="off" className={`${field} !text-dream`} value={guess} disabled={result !== null} onChange={e => setGuess(e.target.value)} placeholder="Which expression?" />
      {result === null ? <button className="btn !text-dream" type="submit">Rescue it</button>
        : <><p className="font-bold">{result ? 'Rescued.' : `It was “${item.text}”.`}</p><button type="button" className="btn !text-dream" onClick={() => { setDone([...done, item.id]); setGuess(''); setResult(null) }}>Next one</button></>}
    </form>)
}
const SENTENCES = PASSAGES.flatMap(p => p.text.match(/[^.!?]+[.!?]/g) ?? []).map(s => s.trim()).filter(s => { const n = s.split(' ').length; return n >= 6 && n <= 12 })
function Remix() {
  const [n, setN] = useState(() => Math.floor(Math.random() * SENTENCES.length)), [picked, setPicked] = useState<number[]>([])
  const words = SENTENCES[n % SENTENCES.length].split(' ')
  const order = useMemo(() => words.map((_, i) => i).sort(() => Math.random() - 0.5), [n]) // eslint-disable-line
  const built = picked.map(i => words[i]).join(' '), full = picked.length === words.length, right = built === words.join(' ')
  const tap = (i: number) => { const next = [...picked, i]; click(380 + next.length * 40); setPicked(next); if (next.length === words.length) addLog('Sentence Remix', next.map(k => words[k]).join(' ') === words.join(' ') ? 1 : 0, 1) }
  return (
    <div className="card space-y-4">
      <p className="label">Put the sentence back together</p>
      <p className="display min-h-16 text-2xl font-bold">{built || '…'}</p>
      <div className="flex flex-wrap gap-2">{order.map((i, k) => <button key={i} disabled={picked.includes(i)} className="sticker disabled:opacity-20" style={{ background: ['#eed9a8', '#a8cfdc', '#eabda3', '#bcd6b0'][k % 4] }} onClick={() => tap(i)}>{words[i]}</button>)}</div>
      {full && <p className="font-bold">{right ? 'That’s the one.' : `The original: ${words.join(' ')}`}</p>}
      <div className="flex gap-2"><button className="btn" onClick={() => setPicked(picked.slice(0, -1))} disabled={!picked.length || full}>Undo</button><button className="btn btn-lime" onClick={() => { setPicked([]); setN(n + 1) }}>Another</button></div>
    </div>)
}
