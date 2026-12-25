import { useSyncExternalStore } from 'react'
import { getCode } from './api'
import { speak, speakLines, stopSpeaking } from './audio'
// Natural voices come from the server. Without it (preview, offline, daily limit) the device voice reads instead.
// One shared <audio> element: iOS lets it keep playing once a tap has started it, and it keeps pitch when slowed.
let player: HTMLAudioElement | null = null, turn = 0
const cache = new Map<string, string>()
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAgD4AAAB9AAACABAAZGF0YQAAAAA='
// who is audible right now, so faces can move with the sound
let speaker = '', watch = 0
const listeners = new Set<() => void>()
const setSpeaker = (who: string) => { speaker = who; listeners.forEach(f => f()) }
function track(who: string) {
  clearInterval(watch); setSpeaker(who)
  let quiet = 0
  watch = window.setInterval(() => {
    const on = (player && !player.paused) || (typeof speechSynthesis !== 'undefined' && speechSynthesis.speaking)
    quiet = on ? 0 : quiet + 1
    if (quiet > 3) { clearInterval(watch); setSpeaker('') }
  }, 250)
}
export const useSpeaker = () => useSyncExternalStore(f => { listeners.add(f); return () => void listeners.delete(f) }, () => speaker)
const natural = () => !!getCode() && !(globalThis as any).claude
/** Call inside a tap so iOS lets audio play later. */
export function unlockAudio() { try { if (player) return; player = new Audio(SILENCE); void player.play().catch(() => {}) } catch { /* device voice still works */ } }
export function hush() { turn++; clearInterval(watch); setSpeaker(''); player?.pause(); stopSpeaking() }

async function source(character: string, text: string) {
  const key = `${character}|${text}`
  let url = cache.get(key)
  if (!url) {
    const res = await fetch('/api/tts', { method: 'POST', headers: { Authorization: `Bearer ${getCode()}` }, body: JSON.stringify({ character, text }) })
    if (!res.ok || !res.headers.get('Content-Type')?.includes('audio')) throw new Error('no tts')
    url = URL.createObjectURL(await res.blob()); cache.set(key, url)
    if (cache.size > 40) { const old = cache.keys().next().value!; URL.revokeObjectURL(cache.get(old)!); cache.delete(old) }
  }
  return url
}
function play(url: string, rate: number) {
  unlockAudio()
  return new Promise<void>((done, fail) => {
    player!.onended = player!.onpause = () => done()
    player!.src = url; player!.playbackRate = rate
    player!.play().catch(fail)
  })
}
export async function speakAs(character: string, text: string): Promise<'natural' | 'device'> {
  hush(); unlockAudio()
  const mine = turn
  track(character)
  if (natural()) try {
    const url = await source(character, text)
    if (mine === turn) void play(url, 1).catch(() => speak(text))
    return 'natural'
  } catch { /* fall through */ }
  if (mine === turn) speak(text)
  return 'device'
}
/** A two-voice episode, line by line. */
export async function playEpisode(lines: { who: string; text: string }[], rate = 1) {
  hush(); unlockAudio()
  const mine = turn
  if (!natural()) return speakLines(lines, rate)
  for (let i = 0; i < lines.length && mine === turn; i++) {
    try {
      const url = await source(lines[i].who.toLowerCase(), lines[i].text)
      if (mine === turn) await play(url, rate)
    } catch { if (mine === turn) speakLines(lines.slice(i), rate); return }
  }
}
