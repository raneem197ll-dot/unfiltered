import { PERSONAS, RULES, NATURALIZE, about } from './personas'
import type { Msg } from './store'
const KEY = 'unfiltered-code'
export const getCode = () => { try { return localStorage.getItem(KEY) ?? '' } catch { return '' } }
export const setCode = (c: string) => { try { localStorage.setItem(KEY, c) } catch { /* private mode */ } }
export class ApiError extends Error {}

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
const WHY: Record<string, string> = {
  unauthorized: 'Add your access code in Settings to turn on live AI.',
  quota: "Today's free AI allowance is used up. Reading, Echo and Memory still work.",
  offline: "You're offline. Reading, Echo and Memory still work.",
  unavailable: 'Live AI isn’t connected on this copy yet.',
}
async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!getCode()) throw new ApiError(WHY.unauthorized)
  let res: Response
  try { res = await fetch(`/api/${path}`, { ...init, headers: { Authorization: `Bearer ${getCode()}`, ...init.headers } }) }
  catch { throw new ApiError(WHY.offline) }
  const body = await res.json().catch(() => null)
  if (!res.ok || !body) throw new ApiError(WHY[(body as any)?.error] ?? (res.status === 404 || !body ? WHY.unavailable : 'The AI service had a problem. Try again.'))
  return body as T
}
const post = <T,>(path: string, data: unknown) => call<T>(path, { method: 'POST', body: JSON.stringify(data) })
export const api = {
  status: () => call<{ ai: boolean; assess: boolean }>('status'),
  chat: async (character: string, messages: Msg[], me = ''): Promise<{ reply: string }> => {
    const recent = messages.slice(-16)
    return host() ? { reply: await ask([{ role: 'user', content: `${PERSONAS[character]}\n${RULES}${about(me)}` }, ...recent]) }
      : post('chat', { character, messages: recent, about: me })
  },
  naturalize: async (text: string): Promise<{ natural: string; note: string }> => {
    if (!host()) return post('naturalize', { text })
    const [natural = '', ...note] = (await ask([{ role: 'user', content: `${NATURALIZE}\n\nSentence:\n${text}` }])).split('\n').filter(Boolean)
    return { natural, note: note.join(' ') }
  },
  transcribe: (wav: Blob) => call<{ text: string }>('transcribe', { method: 'POST', body: wav }),
  assess: (wav: Blob, ref: string) => call<{ accuracy: number; fluency: number; completeness: number; weak: string[] }>(`assess?ref=${encodeURIComponent(ref)}`, { method: 'POST', body: wav }),
  backup: (data: unknown) => post('backup', data),
  deleteBackup: () => call('backup', { method: 'DELETE' }),
  restore: () => call<{ payload: string | null }>('backup'),
}
