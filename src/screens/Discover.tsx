import { useState } from 'react'
import { ThumbsUp, ThumbsDown, ExternalLink, Plus } from 'lucide-react'
import { useData, update } from '../lib/store'
import Music from '../Music'
import Portals from '../Portals'
import Missions from '../Missions'
import { field } from '../ui'
import type { Go } from '../App'

const CHANNELS = ['Michael Reeves', 'Answer in Progress', 'Cleo Abram', 'Ryan Trahan', 'Corridor Crew', 'Smosh Pit', 'OfflineTV', 'Drew Gooden', 'Danny Gonzalez', 'William Osman', 'Vsauce', 'Fireship']
const SUBS = ['CasualConversation', 'PointlessStories', 'BenignExistence', 'AskReddit', 'College', 'ChangeMyView', 'ProgrammerHumor']
const yt = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`

export default function Discover({ go }: { go: Go }) {
  const d = useData(), [song, setSong] = useState('')
  const rate = (c: string, v: number) => update(x => ({ taste: { ...x.taste, [c]: x.taste[c] === v ? 0 : v } }))
  const sorted = [...CHANNELS].sort((a, b) => (d.taste[b] ?? 0) - (d.taste[a] ?? 0))
  return (
    <div className="space-y-3">
      <h1 className="py-3 text-4xl font-black">Rabbit Hole</h1>
      <Portals go={go} />
      <p className="text-xs text-mute">Real links that open outside the app. Your thumbs reorder the list.</p>
      <Missions />
      {sorted.map(c => <div key={c} className="card flex items-center gap-2 !py-3"><a className="flex flex-1 items-center gap-2 font-bold" href={yt(c)} target="_blank" rel="noreferrer">{c} <ExternalLink size={14} /></a>
        <button aria-label={`Like ${c}`} aria-pressed={d.taste[c] === 1} className={`btn !px-3 ${d.taste[c] === 1 ? 'btn-lime' : ''}`} onClick={() => rate(c, 1)}><ThumbsUp size={14} /></button>
        <button aria-label={`Dislike ${c}`} aria-pressed={d.taste[c] === -1} className={`btn !px-3 ${d.taste[c] === -1 ? 'border-red-500' : ''}`} onClick={() => rate(c, -1)}><ThumbsDown size={14} /></button></div>)}
      <div className="card space-y-2"><span className="label">Watched one? How much did you get?</span>
        <div className="flex gap-2">{['Lost', 'Some', 'Most'].map((l, i) => <button key={l} className="btn flex-1" onClick={() => update(x => ({ outside: [...x.outside, { at: Date.now(), got: i + 1 }].slice(-60) }))}>{l}</button>)}</div>
        <p className="text-xs text-mute">{d.outside.length} self-reports. Compared with your Listening Lab scores.</p></div>
      <h2 className="label pt-3">Aux Cord · your songs</h2>
      <Music />
      <form className="flex gap-2" onSubmit={e => { e.preventDefault(); if (song.trim()) update(x => ({ songs: [...x.songs, song.trim()].slice(-30) })); setSong('') }}><input aria-label="Song or artist" className={field} value={song} onChange={e => setSong(e.target.value)} placeholder="Song or artist you love" /><button aria-label="Add" className="btn btn-lime"><Plus size={16} /></button></form>
      {d.songs.map((s, i) => <a key={i} className="card flex justify-between !py-3" href={yt(s)} target="_blank" rel="noreferrer">{s} <ExternalLink size={14} /></a>)}
      <h2 className="label pt-3">How people really talk</h2>
      <div className="flex flex-wrap gap-2">{SUBS.map(s => <a key={s} className="btn" href={`https://www.reddit.com/r/${s}/`} target="_blank" rel="noreferrer">r/{s}</a>)}</div>
    </div>)
}
