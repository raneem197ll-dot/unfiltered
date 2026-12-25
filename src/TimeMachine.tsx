import { useEffect, useRef, useState } from 'react'
import { Mic, Square } from 'lucide-react'
import { saveRef, listRefs } from './lib/store'

export default function TimeMachine() {
  const [refs, setRefs] = useState<{ at: number; url: string }[]>([]), [on, setOn] = useState(false), [error, setError] = useState('')
  const rec = useRef<MediaRecorder | null>(null)
  const load = () => listRefs().then(r => setRefs(r.map(x => ({ at: x.at, url: URL.createObjectURL(x.blob) })))).catch(() => {})
  useEffect(() => { void load(); return () => rec.current?.stream.getTracks().forEach(t => t.stop()) }, [])
  async function toggle() {
    if (on) { rec.current?.stop(); return }
    setError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true }), r = new MediaRecorder(stream), chunks: Blob[] = []
      r.ondataavailable = e => chunks.push(e.data)
      r.onstop = () => { stream.getTracks().forEach(t => t.stop()); setOn(false); void saveRef(new Blob(chunks, { type: r.mimeType })).then(load) }
      rec.current = r; r.start(); setOn(true); setTimeout(() => r.state === 'recording' && r.stop(), 90_000)
    } catch { setError('No microphone here. Open the link in Safari and allow it.') }
  }
  return (
    <section className="card space-y-2">
      <span className="label">Time Machine · stays on this device</span>
      <p className="text-sm">Same prompt every time: <b>“Tell me about your week.”</b></p>
      <button className="btn btn-lime w-full" onClick={toggle}>{on ? <><Square size={16} /> Stop and keep</> : <><Mic size={16} /> Record a reference</>}</button>
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
      {refs.map(r => <div key={r.at}><span className="text-xs text-mute">{new Date(r.at).toLocaleDateString('en-US')}</span><audio controls src={r.url} className="w-full" /></div>)}
    </section>)
}
