// Cloudflare's published rates (checked 2026-12-25). The free plan gives 10,000 neurons a day and errors after that.
export const DAILY_NEURONS = 9500
const llm = (chars: number, maxOut: number) => (chars / 4) * 26668 / 1e6 + maxOut * 204805 / 1e6
export const NEURONS = {
  llm,
  // 16 kHz mono 16-bit WAV is 32,000 bytes a second
  stt: (bytes: number) => (bytes / 32000 / 60) * 46.63,
  tts: (chars: number) => chars * 1.36364,
}
const today = () => new Date().toISOString().slice(0, 10)
const add = async (db: D1Database, kind: string, n: number) => (await db.prepare(
  'INSERT INTO usage_daily(day,kind,count) VALUES(?1,?2,?3) ON CONFLICT(day,kind) DO UPDATE SET count=count+?3 RETURNING count'
).bind(today(), kind, n).first<{ count: number }>())?.count
/** Reserve one call against its own cap and the shared daily allowance. A refusal gives the reservation back. */
export async function spend(db: D1Database, kind: string, n: number, cap: number, neurons: number) {
  const used = await add(db, kind, n)
  if (used === undefined || used > cap) return false
  const cost = Math.ceil(neurons)
  if (!cost) return true
  const total = await add(db, 'neurons', cost)
  if (total !== undefined && total <= DAILY_NEURONS) return true
  await add(db, 'neurons', -cost); await add(db, kind, -n)
  return false
}
export const spentToday = async (db: D1Database) => (await db.prepare('SELECT count FROM usage_daily WHERE day=?1 AND kind=?2').bind(today(), 'neurons').first<{ count: number }>())?.count ?? 0
