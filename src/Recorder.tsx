import { useEffect, useRef, useState } from 'react'
import { Mic, Square, Loader2 } from 'lucide-react'
import { toWav, click } from './lib/audio'
import { api } from './lib/api'
import { getData, update, useData, saveRecording } from './lib/store'

export interface Take { url: string; wav: Blob | null; seconds: number; transcript: string | null; problem: string }
export default function Recorder({ onTake, label = 'Record' }: { onTake: (t: Take) => void; label?: string }) {
  const [phase, setPhase] = useState<'idle'|'consent'|'recording'|'working'>('idle')
  const [error, setError] = useState('')
  const rec = useRef<MediaRecorder | null>(null), alive = useRef(true), url = useRef('')
  const consent = useData().consent.mic
  useEffect(() => { alive.current = true; return () => { alive.current = false; const r = rec.current; if (r?.state === 'recording') r.stop(); r?.stream.getTracks().forEach(t => t.stop()); URL.revokeObjectURL(url.current) } }, [])

  async function start() {
    setError('')
    if (!navigator.mediaDevices?.getUserMedia || !('MediaRecorder' in window)) return setError('This browser can’t record audio. You can still read and listen.')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const r = new MediaRecorder(stream), chunks: Blob[] = [], began = Date.now()
      r.ondataavailable = e => chunks.push(e.data)
      r.onstop = async () => {
        clearTimeout(limit); stream.getTracks().forEach(t => t.stop())
        if (!alive.current) return
        setPhase('working')
        const blob = new Blob(chunks, { type: r.mimeType })
        URL.revokeObjectURL(url.current); url.current = URL.createObjectURL(blob)
        const take: Take = { url: url.current, wav: null, seconds: (Date.now() - began) / 1000, transcript: null, problem: '' }
        if (getData().keepAudio) await saveRecording(blob).catch(() => {})
        try { take.wav = await toWav(blob); take.transcript = (await api.transcribe(take.wav)).text }
        catch (e) { take.problem = e instanceof Error ? e.message : 'Could not process the audio.' }
        if (alive.current) { setPhase('idle'); onTake(take) }
      }
      const limit = setTimeout(() => r.state === 'recording' && r.stop(), 90_000)
      rec.current = r; r.start(); click(740); setPhase('recording')
    } catch { setError('Microphone blocked. Allow it in your browser settings, then try again.') }
  }
  if (phase === 'consent') return (
    <div className="card space-y-3">
      <p className="text-sm">Your recording is sent to Cloudflare for transcription (and to Azure if pronunciation scoring is on). It is not kept on the server. You can also keep a copy on this device in Settings.</p>
      <div className="flex gap-2">
        <button className="btn btn-lime" onClick={() => { update(d => ({ consent: { ...d.consent, mic: Date.now() } })); void start() }}>Allow and record</button>
        <button className="btn" onClick={() => setPhase('idle')}>Not now</button>
      </div>
    </div>)
  return (
    <div className="space-y-2">
      {phase === 'recording'
        ? <button className="btn w-full border-red-500 text-red-400" onClick={() => rec.current?.stop()}><Square size={16} /> Stop</button>
        : <button className="btn btn-lime w-full" disabled={phase === 'working'} onClick={() => (consent ? void start() : setPhase('consent'))}>
            {phase === 'working' ? <><Loader2 size={16} className="animate-spin" /> Listening back…</> : <><Mic size={16} /> {label}</>}
          </button>}
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
    </div>)
}
