import { useEffect, useState } from 'react'
import { ExternalLink, Music2 } from 'lucide-react'
import { authorizeUrl, clientId, connected, disconnect, music, redirectUri, type Track } from './lib/spotify'
import { field, Err } from './ui'

export default function Music() {
  const [on, setOn] = useState(connected()), [id, setId] = useState(clientId()), [error, setError] = useState('')
  const [data, setData] = useState<{ top: Track[]; now: Track | null } | null>(null)
  useEffect(() => { if (on) music().then(setData).catch(e => setError(e.message)) }, [on])
  if ((globalThis as any).claude) return <p className="card text-sm text-mute">Spotify connects on your own site, not inside this preview.</p>
  const link = (t: Track) => <a key={t.url + t.name} href={t.url} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-3 border-b border-line py-2 last:border-0"><span><b className="block">{t.name}</b><span className="text-xs text-mute">{t.by}</span></span><ExternalLink size={14} /></a>
  return (
    <section className="card space-y-2">
      <span className="label flex items-center gap-2"><Music2 size={14} /> Spotify</span>
      {on ? <>
        {data?.now && <><p className="text-xs text-mute">Playing now</p>{link(data.now)}</>}
        {data && <><p className="text-xs text-mute">Your top tracks</p>{data.top.map(link)}</>}
        <p className="text-xs text-mute">Shown from Spotify. Never sent to the AI.</p>
        <button className="btn" onClick={() => { disconnect(); setOn(false); setData(null) }}>Disconnect</button>
      </> : <>
        <p className="text-xs text-mute">Needs Spotify Premium and a free app at developer.spotify.com. Redirect URI to enter there:</p>
        <p className="select-all break-all rounded-2xl border border-line p-3 text-xs">{redirectUri()}</p>
        <input aria-label="Spotify client ID" className={field} value={id} onChange={e => setId(e.target.value.trim())} placeholder="Client ID (not the secret)" />
        <button className="btn btn-lime w-full" disabled={!/^[a-zA-Z0-9]{32}$/.test(id)} onClick={() => void authorizeUrl(id).then(u => location.assign(u))}>Connect Spotify</button>
      </>}
      <Err e={error} />
    </section>)
}
