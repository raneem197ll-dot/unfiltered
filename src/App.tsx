import { lazy, Suspense, useCallback, useEffect, useState, type ComponentType, type CSSProperties } from 'react'
import { House, MessageCircle, Brain, Compass, ChartNoAxesCombined, Settings as Cog } from 'lucide-react'
import { useData, useReady, useBroken, update } from './lib/store'
import { click } from './lib/audio'
import Home from './screens/Home'
import Read from './screens/Read'
import Echo from './screens/Echo'
import Talk from './screens/Talk'
import Memory from './screens/Memory'
import Settings from './screens/Settings'
import Sounds from './screens/Sounds'
import Decoder from './screens/Decoder'
import Me from './screens/Me'
import Explore from './screens/Explore'
import Evolution from './screens/Evolution'
import Listen from './screens/Listen'
import Gym from './screens/Gym'
import Write from './screens/Write'
import Discover from './screens/Discover'
import Call from './Call'
import { finishLogin } from './lib/spotify'

export const COLORS = { home: '#c6ff3d', read: '#4fe3ff', echo: '#a78bfa', talk: '#ff6fb5', memory: '#ffc24b', sounds: '#ff7a6b', decoder: '#c6ff3d', me: '#ff6fb5', settings: '#c6ff3d', explore: '#4fe3ff', evolution: '#c6ff3d', listen: '#ff6fb5', gym: '#ff7a6b', write: '#ffc24b', discover: '#a78bfa' }
// if the 3D chunk can't load (offline), skip straight into the app
const Skip = ({ done }: { done: () => void }) => { useEffect(done, [done]); return null }
const Intro = lazy<ComponentType<{ done: () => void }>>(() => import('./Intro').catch(() => ({ default: Skip })))

const TABS = [['home', 'Home', House], ['talk', 'Social', MessageCircle], ['explore', 'Explore', Compass], ['memory', 'Memory', Brain], ['evolution', 'Evolution', ChartNoAxesCombined]] as const
type Tab = (typeof TABS)[number][0] | 'settings' | 'sounds' | 'decoder' | 'me' | 'read' | 'echo' | 'listen' | 'gym' | 'write' | 'discover'
export type Go = (t: Tab, arg?: string) => void

export default function App() {
  const ready = useReady(), broken = useBroken(), seen = useData().seenIntro
  const [[tab, arg], setRoute] = useState<[Tab, string?]>(['home'])
  const go: Go = (t, a) => { setRoute([t, a]); scrollTo(0, 0) }
  const [ring, setRing] = useState(() => new URLSearchParams(location.search).get('call'))
  const endRing = () => { setRing(null); history.replaceState(null, '', '/') }
  useEffect(() => { finishLogin().then(ok => ok && go('discover')).catch(() => go('discover')) }, []) // eslint-disable-line
  const done = useCallback(() => update(() => ({ seenIntro: true })), [])
  useEffect(() => { document.body.style.setProperty('--glow', COLORS[tab]) }, [tab])
  if (!ready) return <p className="p-10 text-center text-mute">Loading…</p>
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  return (
    <div onClickCapture={e => (e.target as HTMLElement).closest('button') && click()} style={{ '--a': COLORS[tab] } as CSSProperties} className="mx-auto max-w-xl px-4 pb-28 pt-[max(1rem,env(safe-area-inset-top))]">
      {!seen && !still && <Suspense fallback={null}><Intro done={done} /></Suspense>}
      {ring && <Call who={/^(jade|casey|alex|ryan|sam|morgan)$/.test(ring) ? ring : 'jade'} close={endRing} review={() => go('talk', ring)} />}
      <header className="flex items-center justify-between">
        <button className="font-black tracking-tighter" onClick={() => go('home')}>UNFILTERED<span className="text-lime">.</span></button>
        <button aria-label="Settings" className="btn !px-3" onClick={() => go('settings')}><Cog size={18} /></button>
      </header>
      {broken && <p role="alert" className="card mt-3 text-sm">This browser isn’t saving data (private mode or full storage). Progress will be lost when you close it.</p>}
      <main key={tab} className="enter">
        {tab === 'home' && <Home go={go} />}
        {tab === 'read' && <Read key={arg} start={arg} />}
        {tab === 'echo' && <Echo />}
        {tab === 'talk' && <Talk key={arg} start={arg} />}
        {tab === 'me' && <Me />}
        {tab === 'explore' && <Explore go={go} />}
        {tab === 'evolution' && <Evolution go={go} />}
        {tab === 'listen' && <Listen go={go} />}
        {tab === 'gym' && <Gym key={arg} start={arg} />}
        {tab === 'write' && <Write />}
        {tab === 'discover' && <Discover />}
        {tab === 'memory' && <Memory />}
        {tab === 'settings' && <Settings />}
        {tab === 'sounds' && <Sounds />}
        {tab === 'decoder' && <Decoder />}
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink/90 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto grid max-w-xl grid-cols-5">
          {TABS.map(([id, label, Icon]) => <button key={id} onClick={() => go(id)} aria-current={tab === id} className={`flex flex-col items-center gap-1 py-3 text-[11px] transition ${tab === id ? '' : 'text-mute'}`} style={tab === id ? { color: COLORS[id] } : undefined}><Icon size={20} />{label}</button>)}
        </div>
      </nav>
    </div>)
}
