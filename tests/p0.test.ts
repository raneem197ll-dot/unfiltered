import { describe, it, expect } from 'vitest'
import { newItem, record, migrate, DAY, type Item } from '../src/lib/memory'
import { merge } from '../src/lib/merge'
import { empty, type Data } from '../src/lib/store'
import { levelOf } from '../src/lib/level'
import { audit } from '../src/lib/guardian'
import { chunks, pickChunk } from '../src/lib/material'
import { spend, NEURONS, DAILY_NEURONS } from '../worker/budget'
import worker, { type Env } from '../worker/index'
import { fakeDB } from './fakedb'

const t0 = Date.UTC(2026, 0, 1), CODE = 'test-code-1234567'
const item = () => newItem('hear me out', 'listen first', '', t0)

describe('evidence', () => {
  it('seeing it in two places then using it once is use, not transfer', () => {
    let i = record(item(), 'exposure', 'echo', t0)
    i = record(i, 'exposure', 'series:glitch', t0 + DAY)
    i = record(i, 'spontaneous', 'chat:jade', t0 + 2 * DAY)
    expect(i.state).toBe('Used')
    expect(record(i, 'spontaneous', 'chat:alex', t0 + 3 * DAY).state).toBe('Transferred')
  })
  it('B: repeating right after hearing it counts as prompted', () => {
    const i = record(record(item(), 'exposure', 'chat:jade', t0), 'spontaneous', 'chat:jade', t0 + 60_000)
    expect([i.spontaneous, i.prompted]).toEqual([0, 1])
  })
  it('withdraws old transfer claims that have no production record', () => {
    const old = { ...item(), state: 'Automated', produced: undefined } as Item
    expect(migrate(old).state).toBe('Used')
  })
})

describe('two devices', () => {
  const data = (over: Partial<Data>): Data => ({ ...empty(), start: t0, ...over })
  const used = record(item(), 'spontaneous', 'chat:jade', t0 + 2 * DAY)
  it('P: an older copy cannot erase newer work', () => {
    const phone = data({ items: { [used.id]: used }, log: [{ at: t0 + 2, skill: 'Grammar', ok: 1, total: 1 }] })
    const laptop = data({ items: { [used.id]: item() }, log: [{ at: t0 + 1, skill: 'Exam', ok: 3, total: 5 }] })
    for (const m of [merge(phone, laptop), merge(laptop, phone)]) {
      expect(m.items[used.id].spontaneous).toBe(1)
      expect(m.log.map(l => l.skill)).toEqual(['Exam', 'Grammar'])
    }
  })
  it('O: deleted words and conversations stay deleted', () => {
    const stale = data({ items: { [used.id]: used }, chats: { jade: [{ role: 'user', content: 'old' }] } })
    const clean = data({ deleted: { [used.id]: t0 + 3 * DAY }, chatsCleared: t0 + 3 * DAY })
    const m = merge(clean, stale)
    expect(m.items).toEqual({}); expect(m.chats).toEqual({})
    expect(merge(stale, clean).chats).toEqual({})
  })
})

const env = (db = fakeDB()): Env & { DB: any } => ({ APP_CODE: CODE, DB: db as any, ASSETS: { fetch: async () => new Response('app') }, AI: { run: async () => ({ response: 'hey' }) } })
const req = (path: string, init: RequestInit = {}) => new Request(`https://a${path}`, init)
const bearer = { Authorization: `Bearer ${CODE}` }

describe('backup versions', () => {
  it('refuses a write based on a version that has moved, and keeps the previous copy', async () => {
    const e = env()
    const put = (base: number, mark: string) => worker.fetch(req('/api/backup', { method: 'POST', headers: { ...bearer, 'X-Base-Version': String(base) }, body: JSON.stringify({ items: {}, mark }) }), e)
    const first = await (await put(0, 'a')).json() as { version: number }
    expect((await put(0, 'stale')).status).toBe(409)
    expect((await put(first.version, 'b')).status).toBe(200)
    expect((await put(first.version, 'stale')).status).toBe(409)
    expect(e.DB.rows.now.payload).toContain('"b"'); expect(e.DB.rows.prev.payload).toContain('"a"')
  })
})

describe('private site', () => {
  const login = (e: Env, code: string) => worker.fetch(req('/login', { method: 'POST', body: new URLSearchParams({ code }) }), e)
  it('Q: serves nothing personal without a session', async () => {
    const e = env()
    const page = await worker.fetch(req('/', { headers: { Accept: 'text/html' } }), e)
    expect([page.status, page.headers.get('Location')]).toEqual([302, '/login'])
    expect((await worker.fetch(req('/assets/index.js'), e)).status).toBe(401)
    expect((await worker.fetch(req('/manifest.webmanifest'), e)).status).toBe(200)
    expect((await worker.fetch(req('/', {}), { ...e, APP_CODE: undefined })).status).toBe(503)
  })
  it('lets the signed cookie in and rejects a forged one', async () => {
    const e = env(), res = await login(e, CODE), cookie = res.headers.get('Set-Cookie')!.split(';')[0]
    expect(res.status).toBe(303); expect(res.headers.get('Set-Cookie')).toMatch(/HttpOnly; Secure; SameSite=Strict/)
    expect((await worker.fetch(req('/', { headers: { Cookie: cookie } }), e)).status).toBe(200)
    expect((await worker.fetch(req('/api/status', { headers: { Cookie: cookie } }), e)).status).toBe(200)
    expect((await worker.fetch(req('/', { headers: { Cookie: 'uf=9999999999.deadbeef' } }), e)).status).toBe(401)
  })
  it('locks after twenty wrong codes, even for the right one', async () => {
    const e = env()
    for (let i = 0; i < 20; i++) expect((await login(e, 'wrong')).status).toBe(401)
    expect((await login(e, CODE)).status).toBe(429)
  })
})

describe('free allowance', () => {
  it('K: stops at the daily allowance and gives the refused reservation back', async () => {
    const db = fakeDB() as any
    expect(await spend(db, 'tts', 1000, 1e9, DAILY_NEURONS - 10)).toBe(true)
    expect(await spend(db, 'chat', 1, 80, 50)).toBe(false)
    expect(await spend(db, 'stt', 1, 150, 5)).toBe(true)
  })
  it('prices speech far above chat', () => expect(NEURONS.tts(200)).toBeGreaterThan(NEURONS.llm(4000, 280) * 2))
  it('L: a failing provider returns a clean error', async () => {
    const e = { ...env(), AI: { run: async () => { throw new Error('down') } } }
    const r = await worker.fetch(req('/api/chat', { method: 'POST', headers: bearer, body: JSON.stringify({ character: 'jade', messages: [{ role: 'user', content: 'yo' }] }) }), e)
    expect([r.status, await r.json()]).toEqual([502, { error: 'provider' }])
  })
})

describe('difficulty, coverage, material', () => {
  const chat = (text: string, n: number) => ({ jade: Array.from({ length: n }, () => ({ role: 'user' as const, content: text })) })
  it('H: rises with long, unaided talk and falls when she is lost', () => {
    const own = [1, 2, 3].map(n => ({ at: t0, ev: 'spontaneous' as const, id: `${n}`, ctx: 'chat:jade' }))
    const long = 'I was going to finish it last night but then everything went completely sideways'
    expect(levelOf({ chats: chat(long, 12), events: own }, t0)).toBe(3)
    expect(levelOf({ chats: chat('what do you mean', 12), events: own }, t0)).toBe(1)
    expect(levelOf({ chats: chat(long, 3), events: own }, t0)).toBe(2)
  })
  it('reports seen and produced separately', () => {
    const seen = record(newItem('wake up', 'm', '', t0), 'exposure', 'x', t0)
    const checks = audit({ ...empty(), start: t0, items: { [seen.id]: seen } }, t0 + 1000)
    expect(checks.find(c => c.name === 'Used on your own')!.detail).toMatch(/^0 of/)
  })
  it('reaches past the start of a long course file', () => {
    const file = `${'Intro text. '.repeat(400)}\n\nChapter 9 depreciation spreads cost over years.`
    expect(chunks(file).length).toBeGreaterThan(1)
    expect(pickChunk(file, 'Chapter 9', 0).part).toContain('depreciation')
  })
})
