const KEY = 'unfiltered-code'
export const getCode = () => { try { return localStorage.getItem(KEY) ?? '' } catch { return '' } }
export const setCode = (c: string) => { try { localStorage.setItem(KEY, c) } catch { /* private mode */ } }
export class ApiError extends Error {}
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
  chat: (character: string, messages: unknown[]) => post<{ reply: string }>('chat', { character, messages }),
  naturalize: (text: string) => post<{ natural: string; note: string }>('naturalize', { text }),
  transcribe: (wav: Blob) => call<{ text: string }>('transcribe', { method: 'POST', body: wav }),
  assess: (wav: Blob, ref: string) => call<{ accuracy: number; fluency: number; completeness: number; weak: string[] }>(`assess?ref=${encodeURIComponent(ref)}`, { method: 'POST', body: wav }),
  backup: (data: unknown) => post('backup', data),
  deleteBackup: () => call('backup', { method: 'DELETE' }),
  restore: () => call<{ payload: string | null }>('backup'),
}
