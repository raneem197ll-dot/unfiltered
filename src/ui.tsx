import { Loader2 } from 'lucide-react'
export const Busy = ({ text = 'Thinking…' }) => <p className="flex items-center gap-2 text-sm text-mute"><Loader2 size={14} className="animate-spin" /> {text}</p>
export const Err = ({ e }: { e: string }) => (e ? <p role="alert" className="card text-sm">{e}</p> : null)
export const field = 'w-full rounded-3xl border border-line bg-panel px-4 py-3'
export const Chips = <T extends string>({ all, value, set }: { all: readonly T[]; value: T; set: (v: T) => void }) =>
  <div className="flex gap-2 overflow-x-auto pb-1">{all.map(a => <button key={a} aria-pressed={a === value} onClick={() => set(a)} className={`btn shrink-0 !min-h-9 !px-3 text-xs ${a === value ? 'btn-lime' : ''}`}>{a}</button>)}</div>
