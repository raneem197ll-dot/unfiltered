import { PERSONAS, RULES, NATURALIZE, STYLES, about, targets, levelText } from './personas'
import { levelOf } from './level'
import { merge } from './merge'
import type { Data } from './store'
import { update, getData, type Msg } from './store'
const KEY = 'unfiltered-code'
export const getCode = () => { try { return localStorage.getItem(KEY) ?? '' } catch { return '' } }
export const setCode = (c: string) => { try { localStorage.setItem(KEY, c) } catch { /* private mode */ } }
export class ApiError extends Error { constructor(message: string, public code = '') { super(message) } }
/** On her own site the login cookie is enough; a typed code still works. */
export const auth = (): Record<string, string> => (getCode() ? { Authorization: `Bearer ${getCode()}` } : {})

// Inside a Claude artifact there is no Worker: Claude itself is the AI provider.
type Sample = (input: { role: 'user'|'assistant'; content: string }[], opts: { cache: false }) => Promise<{ text: string }>
const host = () => (globalThis as any).claude as { use(n: string): Promise<Sample | null> } | undefined
async function ask(turns: { role: 'user'|'assistant'; content: string }[]) {
  const sample = await host()!.use('sample')
  if (!sample) throw new ApiError('Live AI isn’t available in this view.')
  try { return (await sample(turns, { cache: false })).text.trim() }
  catch (e: any) {
    throw new ApiError(e?.code === 'not_granted' ? 'Live AI needs your permission. Reload the page to be asked again.'
      : e?.code === 'rate_limited' ? 'You’ve hit a usage limit. Try again later.' : 'The AI had a problem. Try again.')
  }
}
const explainPrompt = (p: string, c: string) => `Explain "${p}" to an A2-B1 English learner. Context: "${c.slice(0, 300)}". Output exactly two lines and nothing else. Line 1: the meaning in this context, in very simple English, without using the expression itself. Line 2: one short natural example sentence that contains it.`
const parse = (t: string) => { const [meaning = '', example = ''] = t.split('\n').map(l => l.replace(/^\s*(line \d:|meaning:|example:)\s*/i, '').trim()).filter(Boolean); return { meaning, example } }
const WHY: Record<string, string> = {
  unauthorized: 'Add your access code in Settings to turn on live AI.',
  locked: 'Too many wrong codes today. Try again tomorrow.',
  conflict: 'Another device saved first. Try again.',
  quota: "Today's free AI allowance is used up. Reading, Echo and Memory still work.",
  offline: "You're offline. Reading, Echo and Memory still work.",
  unavailable: 'Live AI isn’t connected on this copy yet.',
}
async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response
  try { res = await fetch(`/api/${path}`, { ...init, headers: { ...auth(), ...init.headers } }) }
  catch { throw new ApiError(WHY.offline) }
  const body = await res.json().catch(() => null)
  if (!res.ok || !body) throw new ApiError(WHY[(body as any)?.error] ?? (res.status === 404 || !body ? WHY.unavailable : 'The AI service had a problem. Try again.'), (body as any)?.error)
  return body as T
}
const post = <T,>(path: string, data: unknown) => call<T>(path, { method: 'POST', body: JSON.stringify(data) })
export const api = {
  status: () => call<{ ai: boolean; assess: boolean; neurons?: number; limit?: number }>('status'),
  chat: async (character: string, messages: Msg[], me = '', goal: string[] = [], style = 0, level = levelOf(getData())): Promise<{ reply: string }> => {
    const recent = messages.slice(-16)
    return host() ? { reply: await ask([{ role: 'user', content: `${PERSONAS[character]}\n${RULES}\n${levelText(level)}${about(me)}${targets(goal)}\n${STYLES[style] ?? ''}` }, ...recent]) }
      : post('chat', { character, messages: recent, about: me, targets: goal, style, level })
  },
  explain: async (phrase: string, context: string): Promise<{ meaning: string; example: string }> => {
    if (!host()) {
      const { reply } = await post<{ reply: string }>('chat', { character: 'taylor', messages: [{ role: 'user', content: explainPrompt(phrase, context) }] })
      return parse(reply)
    }
    return parse(await ask([{ role: 'user', content: explainPrompt(phrase, context) }]))
  },
  gen: async (prompt: string): Promise<string> => {
    update(d => ({ ai: d.ai + 1 }))
    return host() ? ask([{ role: 'user', content: prompt }]) : (await post<{ reply: string }>('gen', { prompt })).reply
  },
  json: async <T,>(prompt: string): Promise<T> => {
    const raw = await api.gen(`${prompt}\nReply with JSON only, no other text.`)
    try { return JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1)) as T }
    catch { throw new ApiError('The AI answered in the wrong shape. Try again.') }
  },
  naturalize: async (text: string): Promise<{ natural: string; note: string }> => {
    if (!host()) return post('naturalize', { text })
    const [natural = '', ...note] = (await ask([{ role: 'user', content: `${NATURALIZE}\n\nSentence:\n${text}` }])).split('\n').filter(Boolean)
    return { natural, note: note.join(' ') }
  },
  transcribe: (wav: Blob) => call<{ text: string }>('transcribe', { method: 'POST', body: wav }),
  assess: (wav: Blob, ref: string) => call<{ accuracy: number; fluency: number; completeness: number; weak: string[] }>(`assess?ref=${encodeURIComponent(ref)}`, { method: 'POST', body: wav }),
  backup: (data: unknown, base: number) => call<{ version: number }>('backup', { method: 'POST', body: JSON.stringify(data), headers: { 'X-Base-Version': String(base) } }),
  deleteBackup: () => call('backup', { method: 'DELETE' }),
  restore: () => call<{ payload: string | null; version: number }>('backup'),
}
/** Read the cloud copy, merge it with this device, then save only if nobody saved in between. */
export async function sync(local: () => Data, apply: (d: Data) => void) {
  for (let tries = 0; ; tries++) {
    const { payload, version } = await api.restore()
    const merged = payload ? merge(local(), JSON.parse(payload) as Data) : local()
    try { await api.backup(merged, version) } catch (e) { if ((e as ApiError).code === 'conflict' && tries < 2) continue; throw e }
    apply(merged)
    return
  }
}
