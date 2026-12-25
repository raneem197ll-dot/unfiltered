import { lazy, Suspense, useCallback, useEffect, useState, type ComponentType, type CSSProperties } from 'react'
import { House, MessageCircle, Brain, Compass, ChartNoAxesCombined, Settings as Cog } from 'lucide-react'
import { useData, useReady, useBroken, update } from './lib/store'
import { click, chime } from './lib/audio'
import World, { WORLDS, MOOD_WORLDS } from './art/World'
import Games from './screens/Games'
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

export const COLORS = { home: '#c3f73a', read: '#ff793f', echo: '#a98bff', talk: '#ff497d', memory: '#ffce45', sounds: '#ff4141', decoder: '#c3f73a', me: '#ff497d', settings: '#c3f73a', explore: '#35d7f3', evolution: '#c3f73a', listen: '#ff497d', gym: '#ff793f', write: '#ffce45', discover: '#35d7f3', games: '#ffce45' }
// if the 3D chunk can't load (offline), skip straight into the app
const Skip = ({ done }: { done: () => void }) => { useEffect(done, [done]); return null }
const Intro = lazy<ComponentType<{ done: () => void }>>(() => import('./Intro').catch(() => ({ default: Skip })))

const TABS = [['home', 'Home', House], ['talk', 'Social', MessageCircle], ['explore', 'Explore', Compass], ['memory', 'Memory', Brain], ['evolution', 'Evolution', ChartNoAxesCombined]] as const
type Tab = (typeof TABS)[number][0] | 'settings' | 'sounds' | 'decoder' | 'me' | 'read' | 'echo' | 'listen' | 'gym' | 'write' | 'discover' | 'games'
export type Go = (t: Tab, arg?: string) => void

export default function App() {
  const ready = useReady(), broken = useBroken(), seen = useData().seenIntro
  const [[tab, arg], setRoute] = useState<[Tab, string?]>(['home'])
  const [hop, setHop] = useState(0)
  const go: Go = (t, a) => { if (t !== tab) { setHop(h => h + 1); chime('portal') } setRoute([t, a]); scrollTo(0, 0) }
  const [ring, setRing] = useState(() => new URLSearchParams(location.search).get('call'))
  const endRing = () => { setRing(null); history.replaceState(null, '', '/') }
  useEffect(() => { finishLogin().then(ok => ok && go('discover')).catch(() => go('discover')) }, []) // eslint-disable-line
  const done = useCallback(() => update(() => ({ seenIntro: true })), [])
  const mood = useData().mood, calm = useData().calm
  useEffect(() => { document.documentElement.classList.toggle('still', calm) }, [calm])
  if (!ready) return <p className="p-10 text-center text-mute">Loading…</p>
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  return (
    <div onClickCapture={e => (e.target as HTMLElement).closest('button') && click()} style={{ '--a': COLORS[tab] } as CSSProperties} className="mx-auto max-w-xl px-4 pb-28 pt-[max(1rem,env(safe-area-inset-top))]">
      <World name={tab} colors={tab === 'home' && MOOD_WORLDS[mood] ? MOOD_WORLDS[mood] : WORLDS[tab === 'discover' ? 'explore' : tab] ?? WORLDS.home} />
      {hop > 0 && !still && !calm && <div key={hop} className="portal" style={{ background: COLORS[tab] }} />}
      {!seen && !still && <Suspense fallback={null}><Intro done={done} /></Suspense>}
      {ring && <Call who={/^(jade|casey|alex|ryan|sam|morgan)$/.test(ring) ? ring : 'jade'} close={endRing} review={() => go('talk', ring)} />}
      <header className="flex items-center justify-between">
        <button className="display text-lg font-black tracking-tighter" onClick={() => go('home')}>UNFILTERED<span className="text-lime">.</span></button>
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
        {tab === 'games' && <Games key={arg} start={arg} />}
        {tab === 'discover' && <Discover go={go} />}
        {tab === 'memory' && <Memory />}
        {tab === 'settings' && <Settings />}
        {tab === 'sounds' && <Sounds />}
        {tab === 'decoder' && <Decoder />}
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-40 rounded-t-3xl border-t-2 border-line bg-ink/90 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto grid max-w-xl grid-cols-5">
          {TABS.map(([id, label, Icon]) => <button key={id} onClick={() => go(id)} aria-current={tab === id} className={`flex flex-col items-center gap-1 py-3 text-[11px] transition ${tab === id ? '' : 'text-mute'}`} style={tab === id ? { color: COLORS[id] } : undefined}><Icon size={20} />{label}</button>)}
        </div>
      </nav>
    </div>)
}
