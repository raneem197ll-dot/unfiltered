import { useEffect, useState } from 'react'
import { getCode, setCode, api, sync } from '../lib/api'
import { enablePush, testPush, disablePush } from '../lib/push'
import { useData, update, getData, forgetChats, wipe, countRecordings, deleteRecordings, empty } from '../lib/store'

export default function Settings() {
  const d = useData()
  const [code, set] = useState(getCode()), [note, setNote] = useState(''), [count, setCount] = useState(0), [hour, setHour] = useState(19)
  useEffect(() => { countRecordings().then(setCount).catch(() => {}) }, [])
  const run = async (fn: () => Promise<string>) => { setNote('Working…'); try { setNote(await fn()) } catch (e) { setNote((e as Error).message) } }
  const download = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(getData(), null, 2)], { type: 'application/json' })); a.download = 'unfiltered-data.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000) }
  const toggle = 'card flex items-center justify-between'
  return (
    <div className="space-y-3">
      <h1 className="py-3 text-3xl font-black">Settings</h1>
      <form className="card space-y-3" onSubmit={e => { e.preventDefault(); setCode(code.trim()); void run(async () => { const s = await api.status(); return `Connected. Live AI ${s.ai ? 'on' : 'off'}, pronunciation scoring ${s.assess ? 'on' : 'off'}. Free AI used today: ${Math.round((s.neurons ?? 0) / (s.limit || 9500) * 100)}%.` }) }}>
        <label className="label" htmlFor="code">Access code</label>
        <input id="code" type="password" value={code} onChange={e => set(e.target.value)} className="w-full rounded-full border border-line bg-ink px-4 py-3" />
        <button className="btn btn-lime">Save and test</button>
      </form>
      <section className="card space-y-3">
        <span className="label">Daily notification · Riyadh time</span>
        <p className="text-xs text-mute">Works on your own site, not in the preview. iPhone: add it to your Home Screen first, then open it from there. One message a day, never between 10pm and 9am.</p>
        <select aria-label="Notification hour" className="w-full rounded-full border border-line bg-ink px-4 py-3" value={hour} onChange={e => setHour(Number(e.target.value))}>{Array.from({ length: 14 }, (_, i) => i + 9).map(h => <option key={h} value={h}>{h % 12 || 12}:00 {h < 12 ? 'am' : 'pm'}</option>)}</select>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-lime" onClick={() => void run(async () => { await enablePush(hour); return 'Notifications on.' })}>Turn on</button>
          <button className="btn" onClick={() => void run(async () => { await testPush(); return 'Test sent. It should arrive in a few seconds.' })}>Send test</button>
          <button className="btn" onClick={() => void run(async () => { await disablePush(); return 'Notifications off.' })}>Turn off</button>
        </div>
      </section>
      <label className={toggle}>Sound effects<input type="checkbox" className="size-5 accent-accent" checked={!d.muted} onChange={e => update(() => ({ muted: !e.target.checked }))} /></label>
      <label className={toggle}>Calm graphics (stops background motion)<input type="checkbox" className="size-5 accent-accent" checked={d.calm} onChange={e => update(() => ({ calm: e.target.checked }))} /></label>
      <label className={toggle}>Keep recordings on this device ({count})<input type="checkbox" className="size-5 accent-accent" checked={d.keepAudio} onChange={e => update(() => ({ keepAudio: e.target.checked }))} /></label>
      <div className="card flex flex-wrap gap-2">
        <button className="btn" onClick={() => void run(async () => { await sync(getData, m => update(() => m)); return 'Synced. Both copies are combined.' })}>Back up and sync</button>
        <button className="btn" onClick={() => confirm('Replace what is on this device with your backup?') && void run(async () => { const { payload } = await api.restore(); if (!payload) return 'No backup yet.'; update(() => ({ ...empty(), ...JSON.parse(payload) })); return 'Restored.' })}>Restore</button>
        <button className="btn" onClick={() => confirm('Delete the cloud backup? This cannot be undone.') && void run(async () => { await api.deleteBackup(); return 'Cloud backup deleted.' })}>Delete cloud backup</button>
        <button className="btn" onClick={download}>Export my data</button>
        <button className="btn" onClick={() => confirm('Delete all conversations and stories? Your learning record stays.') && void run(async () => { forgetChats(); return 'Conversations deleted.' })}>Delete conversations</button>
        <button className="btn" onClick={() => void run(async () => { await deleteRecordings(); setCount(0); return 'Recordings deleted.' })}>Delete recordings</button>
        <button className="btn border-red-500/50 text-red-400" onClick={() => confirm('Delete all data on this device? This cannot be undone.') && void run(async () => { await wipe(); setCount(0); return 'Device data deleted.' })}>Delete everything here</button>
      </div>
      {note && <p role="status" className="card text-sm">{note}</p>}
      <button className="btn" onClick={() => update(() => ({ seenIntro: false }))}>Replay intro</button>
    </div>)
}
