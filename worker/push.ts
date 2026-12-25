// Web Push with no payload: the service worker writes the words, so nothing personal leaves the device.
const b64u = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b as ArrayBuffer))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const enc = (o: unknown) => b64u(new TextEncoder().encode(JSON.stringify(o)))
const HOSTS = ['push.apple.com', 'fcm.googleapis.com', 'push.services.mozilla.com', 'notify.windows.com']
export const isPushEndpoint = (e: string) => { try { const u = new URL(e); return u.protocol === 'https:' && HOSTS.some(h => u.hostname === h || u.hostname.endsWith('.' + h)) } catch { return false } }
export const riyadh = (now = Date.now()) => { const d = new Date(now + 3 * 3600_000); return { hour: d.getUTCHours(), day: d.toISOString().slice(0, 10) } }

async function keys(db: D1Database) {
  const read = () => db.prepare("SELECT v FROM config WHERE k='vapid'").first<{ v: string }>()
  let row = await read()
  if (!row) {
    const pair = (await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'])) as CryptoKeyPair
    const v = JSON.stringify({ priv: await crypto.subtle.exportKey('jwk', pair.privateKey), pub: b64u((await crypto.subtle.exportKey('raw', pair.publicKey)) as ArrayBuffer) })
    await db.prepare("INSERT OR IGNORE INTO config(k,v) VALUES('vapid',?1)").bind(v).run()
    row = await read()
  }
  return JSON.parse(row!.v) as { priv: JsonWebKey; pub: string }
}

export async function vapidHeader(endpoint: string, sub: string, k: { priv: JsonWebKey; pub: string }, now = Date.now()) {
  const body = `${enc({ typ: 'JWT', alg: 'ES256' })}.${enc({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 43200, sub })}`
  const key = await crypto.subtle.importKey('jwk', k.priv, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(body))
  return `vapid t=${body}.${b64u(sig)}, k=${k.pub}`
}

async function send(db: D1Database, endpoint: string, origin: string) {
  const res = await fetch(endpoint, { method: 'POST', headers: { Authorization: await vapidHeader(endpoint, origin, await keys(db)), TTL: '43200', Urgency: 'normal', 'Content-Length': '0' } })
  if (res.status === 404 || res.status === 410) await db.prepare('DELETE FROM push_subs WHERE endpoint=?1').bind(endpoint).run()
  return res.ok
}

export async function pushRoute(route: string, req: Request, db: D1Database, origin: string): Promise<Response> {
  const json = (d: unknown, status = 200) => Response.json(d, { status })
  if (route === 'key') return json({ key: (await keys(db)).pub })
  const b = (await req.json().catch(() => ({}))) as { endpoint?: string; hour?: number }
  const endpoint = String(b.endpoint ?? '')
  if (!isPushEndpoint(endpoint)) return json({ error: 'bad_request' }, 400)
  if (route === 'subscribe') {
    const hour = Math.min(22, Math.max(9, Math.round(Number(b.hour) || 19))) // quiet hours are never selectable
    await db.prepare('INSERT INTO push_subs(endpoint,hour,origin) VALUES(?1,?2,?3) ON CONFLICT(endpoint) DO UPDATE SET hour=?2,origin=?3').bind(endpoint, hour, origin).run()
    return json({ ok: true, hour })
  }
  if (route === 'remove') { await db.prepare('DELETE FROM push_subs WHERE endpoint=?1').bind(endpoint).run(); return json({ ok: true }) }
  if (route === 'test') return json({ ok: await send(db, endpoint, origin) })
  return json({ error: 'not_found' }, 404)
}

/** Runs hourly; at most one message per device per day, at the chosen Riyadh hour. */
export async function sendDue(db: D1Database, now = Date.now()) {
  const { hour, day } = riyadh(now)
  const { results } = await db.prepare('SELECT endpoint,origin FROM push_subs WHERE hour=?1 AND (last_day IS NULL OR last_day<>?2) LIMIT 5').bind(hour, day).all<{ endpoint: string; origin: string }>()
  for (const s of results) {
    await db.prepare('UPDATE push_subs SET last_day=?2 WHERE endpoint=?1').bind(s.endpoint, day).run()
    await send(db, s.endpoint, s.origin).catch(() => false)
  }
  return results.length
}
