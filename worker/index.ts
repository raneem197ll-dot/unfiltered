export interface Env {
  AI: { run(model: string, input: unknown, options?: unknown): Promise<any> }
  DB?: D1Database
  ASSETS: { fetch(r: Request): Promise<Response> }
  APP_CODE?: string
  AZURE_SPEECH_KEY?: string
  AZURE_SPEECH_REGION?: string
}
import { pushRoute, sendDue } from './push'
import { authed, login, blocked, noteFailure, isPublic } from './auth'
import { NEURONS, DAILY_NEURONS, spend, spentToday } from './budget'
import { PERSONAS, RULES, NATURALIZE, about, targets, STYLES, levelText, clampLevel } from '../src/lib/personas'
const LLM = '@cf/meta/llama-3.3-70b-instruct-fp8-fast'
const STT = '@cf/openai/whisper-large-v3-turbo'
// Our own soft caps, kept under Cloudflare's daily free allocation.
export const CAPS: Record<string, number> = { chat: 80, gen: 40, naturalize: 30, stt: 150, assess: 60, backup: 100, tts: 4000 }
// Deepgram Aura voices on Workers AI, one per character.
export const VOICES: Record<string, string> = { jade: 'asteria', casey: 'luna', alex: 'orion', ryan: 'perseus', sam: 'athena', morgan: 'zeus', taylor: 'stella' }

const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })

// Tables are created on first use, so deploying needs no migration step.
const ready = new WeakSet<object>()
export async function schema(db: D1Database) {
  if (ready.has(db) || !db.batch) return
  await db.batch([
    'CREATE TABLE IF NOT EXISTS backups (user_id TEXT PRIMARY KEY, payload TEXT NOT NULL, updated_at INTEGER NOT NULL)',
    'CREATE TABLE IF NOT EXISTS backups_prev (user_id TEXT PRIMARY KEY, payload TEXT NOT NULL, updated_at INTEGER NOT NULL)',
    'CREATE TABLE IF NOT EXISTS usage_daily (day TEXT NOT NULL, kind TEXT NOT NULL, count INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(day,kind))',
    'CREATE TABLE IF NOT EXISTS config (k TEXT PRIMARY KEY, v TEXT NOT NULL)',
    'CREATE TABLE IF NOT EXISTS push_subs (endpoint TEXT PRIMARY KEY, hour INTEGER NOT NULL, origin TEXT NOT NULL, last_day TEXT)',
  ].map(q => db.prepare(q)))
  ready.add(db)
}
function b64(buf: ArrayBuffer) {
  const bytes = new Uint8Array(buf); let s = ''
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(s)
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url)
    // fail closed: without a long code nothing is served, not even the app
    if (!env.APP_CODE || env.APP_CODE.length < 12) return url.pathname.startsWith('/api/') ? json({ error: 'unauthorized' }, 401) : new Response('Set the APP_CODE secret (12 characters or more) to open this site.', { status: 503 })
    if (env.DB) await schema(env.DB)
    if (url.pathname === '/login') return login(req, env.APP_CODE, env.DB)
    const ok = await authed(req, env.APP_CODE)
    if (!url.pathname.startsWith('/api/')) {
      if (ok || isPublic(url.pathname)) return env.ASSETS.fetch(req)
      return req.headers.get('Accept')?.includes('text/html') ? new Response(null, { status: 302, headers: { Location: '/login' } }) : new Response('unauthorized', { status: 401 })
    }
    if (await blocked(req, env.DB)) return json({ error: 'locked' }, 429)
    if (!ok) {
      if (req.headers.get('Authorization')) await noteFailure(req, env.DB)
      return json({ error: 'unauthorized' }, 401)
    }
    const route = url.pathname.slice(5)
    const azure = !!(env.AZURE_SPEECH_KEY && env.AZURE_SPEECH_REGION)
    try {
      if (route === 'status') return json({ ai: !!env.DB, assess: azure, neurons: env.DB ? await spentToday(env.DB) : 0, limit: DAILY_NEURONS })
      if (route === 'backup') {
        if (!env.DB) return json({ error: 'no_database' }, 503)
        if (req.method === 'GET') {
          const table = url.searchParams.has('previous') ? 'backups_prev' : 'backups'
          const row = await env.DB.prepare(`SELECT payload,updated_at FROM ${table} WHERE user_id=?1`).bind('raneem').first<{ payload: string; updated_at: number }>()
          return json({ payload: row?.payload ?? null, version: row?.updated_at ?? 0 })
        }
        if (req.method === 'DELETE') {
          for (const table of ['backups', 'backups_prev']) await env.DB.prepare(`DELETE FROM ${table} WHERE user_id=?1`).bind('raneem').run()
          return json({ ok: true })
        }
        const text = await req.text()
        if (text.length > 900_000) return json({ error: 'too_large' }, 413)
        try { if (typeof JSON.parse(text)?.items !== 'object') throw 0 } catch { return json({ error: 'bad_request' }, 400) }
        if (!(await spend(env.DB, 'backup', 1, CAPS.backup, 0))) return json({ error: 'quota' }, 429)
        // the write only lands if she read the version she is replacing
        const base = Number(req.headers.get('X-Base-Version') ?? NaN)
        if (!Number.isFinite(base)) return json({ error: 'conflict' }, 409)
        const version = Math.max(Date.now(), base + 1)
        if (base) await env.DB.prepare('INSERT OR REPLACE INTO backups_prev SELECT * FROM backups WHERE user_id=?1 AND updated_at=?2').bind('raneem', base).run()
        const res = base
          ? await env.DB.prepare('UPDATE backups SET payload=?2,updated_at=?3 WHERE user_id=?1 AND updated_at=?4').bind('raneem', text, version, base).run()
          : await env.DB.prepare('INSERT INTO backups(user_id,payload,updated_at) VALUES(?1,?2,?3) ON CONFLICT(user_id) DO NOTHING').bind('raneem', text, version).run()
        return res.meta.changes ? json({ ok: true, version }) : json({ error: 'conflict' }, 409)
      }
      if (route.startsWith('push/')) return env.DB ? pushRoute(route.slice(5), req, env.DB, url.origin) : json({ error: 'no_database' }, 503)
      if (req.method !== 'POST') return json({ error: 'method' }, 405)

      if (route === 'tts') {
        const b = (await req.json()) as any
        const text = String(b.text ?? '').slice(0, 500), speaker = VOICES[b.character] ?? 'asteria'
        if (!text) return json({ error: 'bad_request' }, 400)
        if (!env.DB || !(await spend(env.DB, 'tts', text.length, CAPS.tts, NEURONS.tts(text.length)))) return json({ error: 'quota' }, 429)
        const audio: Response = await env.AI.run('@cf/deepgram/aura-1', { text, speaker }, { returnRawResponse: true })
        if (!audio.ok) return json({ error: 'provider' }, 502)
        return new Response(audio.body, { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'private, max-age=86400' } })
      }

      if (route === 'transcribe' || route === 'assess') {
        const audio = await req.arrayBuffer()
        if (!audio.byteLength || audio.byteLength > 4_000_000) return json({ error: 'bad_audio' }, 413)
        if (route === 'transcribe') {
          if (!env.DB || !(await spend(env.DB, 'stt', 1, CAPS.stt, NEURONS.stt(audio.byteLength)))) return json({ error: 'quota' }, 429)
          const out = await env.AI.run(STT, { audio: b64(audio), language: 'en' })
          return json({ text: String(out.text ?? '').trim() })
        }
        if (!azure) return json({ error: 'not_configured' }, 501)
        const ref = (url.searchParams.get('ref') ?? '').slice(0, 1000)
        if (!ref) return json({ error: 'no_reference' }, 400)
        if (!env.DB || !(await spend(env.DB, 'assess', 1, CAPS.assess, 0))) return json({ error: 'quota' }, 429)
        const cfg = btoa(unescape(encodeURIComponent(JSON.stringify({ ReferenceText: ref, GradingSystem: 'HundredMark', Granularity: 'Phoneme', Dimension: 'Comprehensive' }))))
        const res = await fetch(`https://${env.AZURE_SPEECH_REGION}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=en-US&format=detailed`, {
          method: 'POST',
          headers: { 'Ocp-Apim-Subscription-Key': env.AZURE_SPEECH_KEY!, 'Content-Type': 'audio/wav; codecs=audio/pcm; samplerate=16000', 'Pronunciation-Assessment': cfg },
          body: audio,
        })
        if (!res.ok) return json({ error: 'provider' }, 502)
        const best = ((await res.json()) as any).NBest?.[0]
        if (!best) return json({ error: 'no_speech' }, 422)
        const s = best.PronunciationAssessment ?? best
        return json({
          accuracy: s.AccuracyScore, fluency: s.FluencyScore, completeness: s.CompletenessScore,
          weak: (best.Words ?? []).filter((w: any) => (w.PronunciationAssessment?.AccuracyScore ?? w.AccuracyScore ?? 100) < 60).map((w: any) => w.Word),
        })
      }

      const body = (await req.json()) as any
      if (route === 'chat') {
        const persona = PERSONAS[body.character]
        const history = Array.isArray(body.messages) ? body.messages.slice(-16) : []
        if (!persona || !history.length) return json({ error: 'bad_request' }, 400)
        const messages = [{ role: 'system', content: `${persona}\n${RULES}\n${levelText(body.level)}${about(body.about)}${targets(body.targets)}\n${STYLES[body.style] ?? ''}` },
          ...history.map((m: any) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content).slice(0, 800) }))]
        const max = 160 + 60 * clampLevel(body.level)
        if (!env.DB || !(await spend(env.DB, 'chat', 1, CAPS.chat, NEURONS.llm(JSON.stringify(messages).length, max)))) return json({ error: 'quota' }, 429)
        const out = await env.AI.run(LLM, { max_tokens: max, messages })
        return json({ reply: String(out.response ?? '').trim() })
      }
      if (route === 'gen') {
        const prompt = String(body.prompt ?? '').slice(0, 6000)
        if (!prompt) return json({ error: 'bad_request' }, 400)
        if (!env.DB || !(await spend(env.DB, 'gen', 1, CAPS.gen, NEURONS.llm(prompt.length, 900)))) return json({ error: 'quota' }, 429)
        const out = await env.AI.run(LLM, { max_tokens: 900, messages: [{ role: 'user', content: prompt }] })
        return json({ reply: typeof out.response === 'string' ? out.response : JSON.stringify(out.response ?? '') })
      }
      if (route === 'naturalize') {
        const text = String(body.text ?? '').slice(0, 600)
        if (!text) return json({ error: 'bad_request' }, 400)
        if (!env.DB || !(await spend(env.DB, 'naturalize', 1, CAPS.naturalize, NEURONS.llm(text.length + NATURALIZE.length, 250)))) return json({ error: 'quota' }, 429)
        const out = await env.AI.run(LLM, {
          max_tokens: 250,
          messages: [{ role: 'system', content: NATURALIZE }, { role: 'user', content: text }],
        })
        const [natural = '', ...note] = String(out.response ?? '').trim().split('\n').filter(Boolean)
        return json({ natural, note: note.join(' ') })
      }
      return json({ error: 'not_found' }, 404)
    } catch {
      return json({ error: 'provider' }, 502)
    }
  },
  async scheduled(_e: unknown, env: Env): Promise<void> {
    if (!env.DB) return
    await schema(env.DB)
    await sendDue(env.DB)
  },
}
