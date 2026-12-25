// PKCE: no secret anywhere. Spotify data stays on the device and is never sent to an AI.
const ID = 'unfiltered-spotify-id', TOKEN = 'unfiltered-spotify', VERIFIER = 'unfiltered-spotify-verifier'
const get = (k: string) => { try { return localStorage.getItem(k) ?? '' } catch { return '' } }
const set = (k: string, v: string) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k) } catch { /* private mode */ } }
export const redirectUri = () => `${location.origin}/`
export const clientId = () => get(ID)
export const connected = () => !!get(TOKEN)
export const disconnect = () => set(TOKEN, '')
const b64u = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
export async function authorizeUrl(id: string) {
  const verifier = b64u(crypto.getRandomValues(new Uint8Array(48))), state = b64u(crypto.getRandomValues(new Uint8Array(12)))
  set(ID, id); set(VERIFIER, JSON.stringify({ verifier, state }))
  const challenge = b64u(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)))
  return `https://accounts.spotify.com/authorize?${new URLSearchParams({ client_id: id, response_type: 'code', redirect_uri: redirectUri(), scope: 'user-top-read user-read-currently-playing', code_challenge_method: 'S256', code_challenge: challenge, state })}`
}
async function token(body: Record<string, string>) {
  const res = await fetch('https://accounts.spotify.com/api/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: clientId(), ...body }) })
  if (!res.ok) throw new Error('Spotify refused the connection.')
  const t = await res.json() as { access_token: string; refresh_token?: string; expires_in: number }
  set(TOKEN, JSON.stringify({ access: t.access_token, refresh: t.refresh_token ?? body.refresh_token, until: Date.now() + (t.expires_in - 60) * 1000 }))
  return t.access_token
}
/** Finishes a login if this page was opened by Spotify's redirect. */
export async function finishLogin(search = location.search) {
  const q = new URLSearchParams(search), code = q.get('code'), state = q.get('state'), saved = get(VERIFIER)
  if (!code || !saved) return false
  const v = JSON.parse(saved) as { verifier: string; state: string }
  if (v.state !== state) return false
  history.replaceState(null, '', '/'); set(VERIFIER, '')
  await token({ grant_type: 'authorization_code', code, redirect_uri: redirectUri(), code_verifier: v.verifier })
  return true
}
async function api(path: string) {
  const t = JSON.parse(get(TOKEN) || 'null') as { access: string; refresh: string; until: number } | null
  if (!t) throw new Error('Connect Spotify first.')
  const access = Date.now() < t.until ? t.access : await token({ grant_type: 'refresh_token', refresh_token: t.refresh })
  const res = await fetch(`https://api.spotify.com/v1/${path}`, { headers: { Authorization: `Bearer ${access}` } })
  if (res.status === 204) return null
  if (!res.ok) throw new Error(res.status === 403 ? 'Spotify blocked this. The app owner needs Premium, and your account must be on the app’s user list.' : 'Spotify didn’t answer.')
  return res.json() as Promise<any>
}
export interface Track { name: string; by: string; url: string }
const track = (t: any): Track => ({ name: String(t.name), by: (t.artists ?? []).map((a: any) => a.name).join(', '), url: String(t.external_urls?.spotify ?? '') })
export async function music() {
  const [top, now] = await Promise.all([api('me/top/tracks?limit=8'), api('me/player/currently-playing')])
  return { top: ((top?.items ?? []) as any[]).map(track), now: now?.item?.artists ? track(now.item) : null }
}
