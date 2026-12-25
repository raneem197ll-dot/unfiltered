import { useData, update, type Look, type Me as Profile } from '../lib/store'
import Avatar, { SKIN, COLOR, BG, STYLES, EXTRAS, MOUTHS } from '../Avatar'

const VIBES = ['AI', 'Coding', 'Startups', 'Accounting', 'Science', 'Debates', 'Memes', 'Sarcasm', 'Gaming', 'Music', 'Sci-Fi', 'Zombies', 'Hackathons', 'Leadership', 'Real stories']

export default function Me() {
  const me = useData().me
  const set = (p: Partial<Profile>) => update(d => ({ me: { ...d.me, ...p } }))
  const look = (p: Partial<Look>) => set({ look: { ...me.look, ...p } })
  const swatches = (label: string, key: 'skin'|'color'|'bg', list: string[]) => (
    <div><span className="label">{label}</span><div className="mt-2 flex flex-wrap gap-2">
      {list.map((c, i) => <button key={c} aria-label={`${label} ${i + 1}`} aria-pressed={me.look[key] === i} onClick={() => look({ [key]: i })} style={{ background: c }} className={`size-10 rounded-full border-2 ${me.look[key] === i ? 'border-white scale-110' : 'border-line'}`} />)}
    </div></div>)
  const chips = (label: string, key: 'style'|'extra'|'mouth', list: string[]) => (
    <div><span className="label">{label}</span><div className="mt-2 flex flex-wrap gap-2">
      {list.map((n, i) => <button key={n} aria-pressed={me.look[key] === i} onClick={() => look({ [key]: i })} className={`btn ${me.look[key] === i ? 'btn-lime' : ''}`}>{n}</button>)}
    </div></div>)
  return (
    <div className="space-y-4">
      <h1 className="py-3 text-3xl font-black">Make it you</h1>
      <div className="card tint flex justify-center py-8"><Avatar look={me.look} size={190} label="Your avatar" /></div>
      <div className="card space-y-4">
        {chips('Style', 'style', STYLES)}
        {swatches('Hair or hijab', 'color', COLOR)}
        {swatches('Skin', 'skin', SKIN)}
        {chips('Extra', 'extra', EXTRAS)}
        {chips('Mood', 'mouth', MOUTHS)}
        {swatches('Background', 'bg', BG)}
      </div>
      <div className="card space-y-3">
        <span className="label">Your vibe</span>
        <div className="flex flex-wrap gap-2">{VIBES.map(v => { const on = me.vibes.includes(v); return <button key={v} aria-pressed={on} className={`btn ${on ? 'btn-lime' : ''}`} onClick={() => set({ vibes: on ? me.vibes.filter(x => x !== v) : [...me.vibes, v] })}>{v}</button> })}</div>
        <label className="label block" htmlFor="about">About you, in your words</label>
        <textarea id="about" rows={3} maxLength={300} value={me.about} onChange={e => set({ about: e.target.value })} placeholder="I study accounting and I argue for fun…" className="w-full rounded-3xl border border-line bg-ink px-4 py-3" />
        <p className="text-xs text-mute">The AI characters see your vibe and this note.</p>
      </div>
    </div>)
}
