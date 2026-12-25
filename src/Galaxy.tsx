import { useEffect, useRef, useState } from 'react'
import type { Item } from './lib/memory'
import { useData } from './lib/store'
import { lookup } from './lib/bank'

const COLOR: Record<string, string> = { review: '#e07a6e', new: '#4fb3d9', used: '#9d8cff', kept: '#9d8cff', forgot: '#d35d6e' }
export const NAMES: Record<string, string> = { new: 'New or recognized', review: 'Needs review', used: 'You produced it', kept: 'Retained', forgot: 'Slipped away' }
export function orbit(i: Item, now = Date.now()) {
  if (i.recallFail > i.recallOk) return 'forgot'
  if (i.state === 'Retained') return 'kept'
  if (i.spontaneous > 0) return 'used'
  return i.meaning && i.due <= now ? 'review' : 'new'
}
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)
/** Words as stars, clustered by curriculum week. Drag to turn, tap a star. Shape shows status too. */
export default function Galaxy() {
  const d = useData(), items = Object.values(d.items)
  const canvas = useRef<HTMLCanvasElement>(null), view = useRef({ a: 0.4, drag: 0, moved: 0, dots: [] as { x: number; y: number; id: string }[] })
  const [sel, setSel] = useState<string | null>(null)
  useEffect(() => {
    const c = canvas.current!, g = c.getContext('2d'); if (!g) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const W = c.clientWidth || 340, H = 320, r = Math.min(devicePixelRatio, 2); c.width = W * r; c.height = H * r; g.setTransform(r, 0, 0, r, 0, 0)
    let raf = 0
    const draw = () => {
      const v = view.current; if (!still && !v.drag) v.a += 0.0016
      g.clearRect(0, 0, W, H)
      const pts = items.map(i => {
        const h = hash(i.id), week = lookup(i.text)?.week ?? (h % 16) + 1
        const th = week * 0.82 + (h % 100) / 140, rad = 38 + week * 6 + (h % 34), y = ((h >> 8) % 90) - 45
        const x = Math.cos(th + v.a) * rad, z = Math.sin(th + v.a) * rad, k = 300 / (300 + z)
        return { i, x: W / 2 + x * k, y: H / 2 + (y + z * 0.32) * k, k }
      }).sort((a, b) => a.k - b.k)
      g.strokeStyle = '#b07ce855'; for (const rad of [60, 105, 145]) { g.beginPath(); g.ellipse(W / 2, H / 2, rad, rad * 0.34, 0, 0, 7); g.stroke() }
      for (const p of pts) {
        const s = orbit(p.i), size = (4 + Math.min(p.i.exposures, 8) * 0.6) * p.k
        g.fillStyle = COLOR[s]; g.shadowColor = COLOR[s]; g.shadowBlur = 12; g.beginPath()
        if (s === 'used' || s === 'kept') for (let j = 0; j < 10; j++) { const R = j % 2 ? size * 0.55 : size * 1.5, a = (j / 10) * 6.283 - 1.57; g.lineTo(p.x + Math.cos(a) * R, p.y + Math.sin(a) * R) }
        else if (s === 'forgot') g.rect(p.x - size, p.y - size, size * 2, size * 2)
        else g.arc(p.x, p.y, size, 0, 7)
        g.fill(); g.shadowBlur = 0
        if (sel === p.i.id || (p.k > 1.12 && items.length < 30)) { g.fillStyle = '#efeae1'; g.font = `${sel === p.i.id ? 700 : 400} 12px system-ui`; g.fillText(p.i.text, p.x + size + 4, p.y + 4) }
      }
      v.dots = pts.map(p => ({ x: p.x, y: p.y, id: p.i.id }))
      if (!still && !document.hidden) raf = requestAnimationFrame(draw)
    }
    draw()
    const move = (e: PointerEvent) => { const v = view.current; if (!v.drag) return; v.a += (e.clientX - v.drag) / 160; v.moved += Math.abs(e.clientX - v.drag); v.drag = e.clientX; if (still) draw() }
    const down = (e: PointerEvent) => { view.current.drag = e.clientX; view.current.moved = 0 }
    const up = (e: PointerEvent) => {
      const v = view.current; v.drag = 0; if (v.moved > 8) return
      const box = c.getBoundingClientRect(), hit = v.dots.map(p => ({ p, d: Math.hypot(p.x - (e.clientX - box.left), p.y - (e.clientY - box.top)) })).sort((a, b) => a.d - b.d)[0]
      setSel(hit && hit.d < 28 ? hit.p.id : null)
    }
    const wake = () => { if (!document.hidden) { cancelAnimationFrame(raf); draw() } }
    c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move); c.addEventListener('pointerup', up); document.addEventListener('visibilitychange', wake)
    return () => { cancelAnimationFrame(raf); c.removeEventListener('pointerdown', down); c.removeEventListener('pointermove', move); c.removeEventListener('pointerup', up); document.removeEventListener('visibilitychange', wake) }
  }, [d.items, sel]) // eslint-disable-line
  return (
    <section className="space-y-2">
      <div className="overflow-hidden rounded-[2rem] border-2 border-line" style={{ background: 'radial-gradient(circle at 50% 50%, #322e4c, #17151f 75%)' }}>
        <canvas ref={canvas} role="img" aria-label={`Memory galaxy with ${items.length} expressions. The list below has the same words.`} className="block h-80 w-full" style={{ touchAction: 'pan-y' }} />
      </div>
      <p className="flex flex-wrap gap-x-3 text-xs text-mute">{Object.entries(NAMES).map(([k, n]) => <span key={k}><span style={{ color: COLOR[k] }}>{k === 'used' || k === 'kept' ? '★' : k === 'forgot' ? '■' : '●'}</span> {n}</span>)}</p>
      {!items.length && <p className="text-sm text-mute">Your sky is empty. Words appear as you meet them.</p>}
      {sel && d.items[sel] && <Lore id={sel} />}
    </section>)
}
const HOW: Record<string, string> = { exposure: 'Encountered', recognition: 'Recognized', recall: 'Recalled from memory', fail: 'Missed', prompted: 'Used after hearing it', spontaneous: 'Used on your own' }
const where = (ctx: string) => ctx.startsWith('chat') ? 'in a chat' : ctx.startsWith('call') ? 'on a call' : ctx.startsWith('listening') ? 'while listening' : ctx.startsWith('series') ? 'in a story' : ctx.startsWith('game') ? 'in a game' : ctx === 'review' ? 'in review' : ctx === 'saved' ? 'when you saved it' : `in ${ctx}`
/** Word Lore: only events that were really recorded. */
export function Lore({ id }: { id: string }) {
  const d = useData(), item = d.items[id], events = d.events.filter(e => e.id === id)
  return (
    <div className="card">
      <p className="display text-2xl font-black">{item.text}</p><p className="text-sm text-mute">{item.meaning}</p>
      <ol className="mt-3 border-l-4 border-violet pl-4">{events.slice(-12).map((e, k) => <li key={`${e.at}-${k}`} className="relative py-1.5 text-sm"><span className="absolute -left-[23px] top-3 size-3 rounded-full bg-sun" /><b>{HOW[e.ev] ?? e.ev}</b> {where(e.ctx)}<span className="block text-xs text-mute">{new Date(e.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span></li>)}</ol>
      {!events.length && <p className="mt-2 text-sm text-mute">No recorded moments yet.</p>}
    </div>)
}
