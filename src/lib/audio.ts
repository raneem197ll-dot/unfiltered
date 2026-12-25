import { getData } from './store'
let ctx: AudioContext | null = null
export function click(freq = 520) {
  if (getData().muted) return
  try {
    ctx ??= new AudioContext()
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime
    o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq / 2, t + 0.06)
    g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.07)
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.08)
  } catch { /* sound is optional */ }
}
export const canSpeak = () => 'speechSynthesis' in window
export function speak(text: string, rate = 1) {
  if (!canSpeak()) return
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'en-US'; u.rate = rate
  const v = speechSynthesis.getVoices().filter(v => v.lang.replace('_', '-') === 'en-US')
  u.voice = v.find(v => /samantha|ava|google us/i.test(v.name)) ?? v[0] ?? null
  speechSynthesis.speak(u)
}
/** 16 kHz mono PCM WAV: accepted by both Whisper and Azure, whatever the browser records. */
export function encodeWav(samples: Float32Array, rate = 16000): Blob {
  const v = new DataView(new ArrayBuffer(44 + samples.length * 2))
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)))
  str(0, 'RIFF'); v.setUint32(4, 36 + samples.length * 2, true); str(8, 'WAVEfmt ')
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true)
  v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, samples.length * 2, true)
  samples.forEach((s, i) => v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s)) * 0x7fff, true))
  return new Blob([v], { type: 'audio/wav' })
}
export async function toWav(blob: Blob): Promise<Blob> {
  const ac = new AudioContext()
  try {
    const buf = await ac.decodeAudioData(await blob.arrayBuffer())
    const off = new OfflineAudioContext(1, Math.max(1, Math.ceil(buf.duration * 16000)), 16000)
    const src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start()
    return encodeWav((await off.startRendering()).getChannelData(0))
  } finally { void ac.close() }
}

/** Plays a script line by line, one voice and pitch per speaker. */
export function speakLines(lines: { who: string; text: string }[], rate = 1) {
  if (!canSpeak()) return
  speechSynthesis.cancel()
  const voices = speechSynthesis.getVoices().filter(v => v.lang.startsWith('en'))
  const who = [...new Set(lines.map(l => l.who))]
  for (const l of lines) {
    const i = who.indexOf(l.who), u = new SpeechSynthesisUtterance(l.text)
    u.lang = 'en-US'; u.rate = rate; u.pitch = [1.15, 0.85, 1][i % 3]; u.voice = voices[i % Math.max(1, voices.length)] ?? null
    speechSynthesis.speak(u)
  }
}
export const stopSpeaking = () => canSpeak() && speechSynthesis.cancel()

/** Little original chimes, synthesized here. Nothing to license. */
export function chime(kind: 'discover' | 'save' | 'portal') {
  const notes = kind === 'discover' ? [520, 780, 1040] : kind === 'save' ? [660, 990] : [300, 450]
  notes.forEach((f, i) => setTimeout(() => click(f * 2), i * 70))
}
