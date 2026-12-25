import { useEffect, useState } from 'react'
import { getCode, setCode, api } from '../lib/api'
import { useData, update, getData, wipe, countRecordings, deleteRecordings, empty } from '../lib/store'

export default function Settings() {
  const d = useData()
  const [code, set] = useState(getCode()), [note, setNote] = useState(''), [count, setCount] = useState(0)
  useEffect(() => { countRecordings().then(setCount).catch(() => {}) }, [])
  const run = async (fn: () => Promise<string>) => { setNote('Working…'); try { setNote(await fn()) } catch (e) { setNote((e as Error).message) } }
  const download = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(getData(), null, 2)], { type: 'application/json' })); a.download = 'unfiltered-data.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000) }
  const toggle = 'card flex items-center justify-between'
  return (
    <div className="space-y-3">
      <h1 className="py-3 text-3xl font-black">Settings</h1>
      <form className="card space-y-3" onSubmit={e => { e.preventDefault(); setCode(code.trim()); void run(async () => { const s = await api.status(); return `Connected. Live AI ${s.ai ? 'on' : 'off'}, pronunciation scoring ${s.assess ? 'on' : 'off'}.` }) }}>
        <label className="label" htmlFor="code">Access code</label>
        <input id="code" type="password" value={code} onChange={e => set(e.target.value)} className="w-full rounded-full border border-line bg-ink px-4 py-3" />
        <button className="btn btn-lime">Save and test</button>
      </form>
      <label className={toggle}>Click sounds<input type="checkbox" className="size-5 accent-accent" checked={!d.muted} onChange={e => update(() => ({ muted: !e.target.checked }))} /></label>
      <label className={toggle}>Keep recordings on this device ({count})<input type="checkbox" className="size-5 accent-accent" checked={d.keepAudio} onChange={e => update(() => ({ keepAudio: e.target.checked }))} /></label>
      <div className="card flex flex-wrap gap-2">
        <button className="btn" onClick={() => void run(async () => { await api.backup(getData()); return 'Backed up.' })}>Back up</button>
        <button className="btn" onClick={() => confirm('Replace what is on this device with your backup?') && void run(async () => { const { payload } = await api.restore(); if (!payload) return 'No backup yet.'; update(() => ({ ...empty(), ...JSON.parse(payload) })); return 'Restored.' })}>Restore</button>
        <button className="btn" onClick={() => confirm('Delete the cloud backup? This cannot be undone.') && void run(async () => { await api.deleteBackup(); return 'Cloud backup deleted.' })}>Delete cloud backup</button>
        <button className="btn" onClick={download}>Export my data</button>
        <button className="btn" onClick={() => void run(async () => { await deleteRecordings(); setCount(0); return 'Recordings deleted.' })}>Delete recordings</button>
        <button className="btn border-red-500/50 text-red-400" onClick={() => confirm('Delete all data on this device? This cannot be undone.') && void run(async () => { await wipe(); setCount(0); return 'Device data deleted.' })}>Delete everything here</button>
      </div>
      {note && <p role="status" className="card text-sm">{note}</p>}
      <button className="btn" onClick={() => update(() => ({ seenIntro: false }))}>Replay intro</button>
    </div>)
}
