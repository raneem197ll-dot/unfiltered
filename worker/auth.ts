// One person, one code. A signed, HttpOnly cookie keeps the code out of page scripts.
const MAX_AGE = 180 * 86400
const TRIES = 20 // wrong codes per address per day
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('')
async function sign(text: string, secret: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return hex(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(text)))
}
/** Compare without leaking how much matched. */
const same = (a: string, b: string) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ (b.charCodeAt(i) || 0); return d === 0 }
export const session = async (secret: string, now = Date.now()) => { const exp = String(Math.floor(now / 1000) + MAX_AGE); return `${exp}.${await sign(exp, secret)}` }
export async function authed(req: Request, secret: string, now = Date.now()) {
  if (same(req.headers.get('Authorization') ?? '', `Bearer ${secret}`)) return true
  const [exp = '', mac = ''] = (req.headers.get('Cookie')?.match(/(?:^|; )uf=([^;]+)/)?.[1] ?? '').split('.')
  return !!mac && Number(exp) * 1000 > now && same(mac, await sign(exp, secret))
}
export const isPublic = (path: string) => /^\/(manifest\.webmanifest|icon-\d+\.png|sw\.js)$/.test(path)
const who = async (req: Request) => `fail:${hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(req.headers.get('CF-Connecting-IP') ?? 'local'))).slice(0, 16)}`
const today = () => new Date().toISOString().slice(0, 10)
export async function blocked(req: Request, db?: D1Database) {
  if (!db) return false
  const row = await db.prepare('SELECT count FROM usage_daily WHERE day=?1 AND kind=?2').bind(today(), await who(req)).first<{ count: number }>()
  return (row?.count ?? 0) >= TRIES
}
export async function noteFailure(req: Request, db?: D1Database) {
  await db?.prepare('INSERT INTO usage_daily(day,kind,count) VALUES(?1,?2,1) ON CONFLICT(day,kind) DO UPDATE SET count=count+1 RETURNING count').bind(today(), await who(req)).first()
}
const page = (msg: string, status = 200) => new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="apple-mobile-web-app-capable" content="yes"><link rel="manifest" href="/manifest.webmanifest"><title>UNFILTERED</title><style>body{margin:0;min-height:100dvh;display:grid;place-items:center;background:#0b0a12;color:#f2f0f8;font:16px system-ui}form{width:min(20rem,86vw);display:grid;gap:14px;text-align:center}h1{letter-spacing:.3em;font-weight:500;font-size:1.1rem}input,button{font:inherit;padding:14px 18px;border-radius:999px;border:1px solid #322e42;background:#16141f;color:inherit}button{background:linear-gradient(100deg,#c9b6ff,#ffbdd6,#b8dcff);color:#211b2e;border:0}</style><form method="post" action="/login"><h1>UNFILTERED</h1><input name="code" type="password" autocomplete="current-password" aria-label="Access code" placeholder="Access code" required><button>Enter</button><p role="alert">${msg}</p></form>`,
  { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; manifest-src 'self'" } })
export async function login(req: Request, secret: string, db?: D1Database) {
  if (req.method !== 'POST') return page('')
  if (await blocked(req, db)) return page('Too many tries. Come back tomorrow.', 429)
  const code = String((await req.formData().catch(() => null))?.get('code') ?? '').trim()
  if (!same(code, secret)) { await noteFailure(req, db); return page('That code didn’t work.', 401) }
  return new Response(null, { status: 303, headers: { Location: '/', 'Set-Cookie': `uf=${await session(secret)}; Path=/; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Strict` } })
}
