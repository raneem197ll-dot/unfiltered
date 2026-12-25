import { PERSONAS, RULES, NATURALIZE, STYLES, about, targets } from './personas'
import { update, type Msg } from './store'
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
const explainPrompt = (p: string, c: string) => `Explain "${p}" to an A2-B1 English learner. Context: "${c.slice(0, 300)}". Output exactly two lines and nothing else. Line 1: the meaning in this context, in very simple English, without using the expression itself. Line 2: one short natural example sentence that contains it.`
const parse = (t: string) => { const [meaning = '', example = ''] = t.split('\n').map(l => l.replace(/^\s*(line \d:|meaning:|example:)\s*/i, '').trim()).filter(Boolean); return { meaning, example } }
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
  chat: async (character: string, messages: Msg[], me = '', goal: string[] = [], style = 0): Promise<{ reply: string }> => {
    const recent = messages.slice(-16)
    return host() ? { reply: await ask([{ role: 'user', content: `${PERSONAS[character]}\n${RULES}${about(me)}${targets(goal)}\n${STYLES[style] ?? ''}` }, ...recent]) }
      : post('chat', { character, messages: recent, about: me, targets: goal, style })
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
  backup: (data: unknown) => post('backup', data),
  deleteBackup: () => call('backup', { method: 'DELETE' }),
  restore: () => call<{ payload: string | null }>('backup'),
}
