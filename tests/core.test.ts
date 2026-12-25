import { describe, it, expect } from 'vitest'
import { fakeDB } from './fakedb'
import { newItem, record, containsChunk, DAY } from '../src/lib/memory'
import { streak, weekly } from '../src/lib/stats'
import { team } from '../src/lib/agents'
import { empty } from '../src/lib/store'
import { compare } from '../src/lib/align'
import { encodeWav } from '../src/lib/audio'
import worker, { type Env } from '../worker/index'

const t0 = Date.UTC(2026, 0, 1)
const CODE = 'test-code-1234567'
describe('memory engine', () => {
  const seen = record(newItem('hear me out', '', '', t0), 'exposure', 'echo', t0)
  it('ignores immediate repetition and immediate recall', () => {
    expect(record(seen, 'repeat', 'echo', t0 + 1000).state).toBe('Exposed')
    expect(record(seen, 'recall', 'echo', t0 + 1000).state).toBe('Exposed')
  })
  it('promotes on delayed recall, then retention after 14 days', () => {
    const a = record(seen, 'recall', 'review', t0 + DAY)
    expect(a.state).toBe('Recalled')
    expect(record(a, 'recall', 'review', t0 + 20 * DAY).state).toBe('Retained')
  })
  it('automates only with spontaneous use on 3 days across contexts', () => {
    let i = record(seen, 'spontaneous', 'chat:jade', t0 + DAY)
    i = record(i, 'spontaneous', 'chat:alex', t0 + 2 * DAY)
    expect(i.state).toBe('Transferred')
    expect(record(i, 'spontaneous', 'chat:ryan', t0 + 3 * DAY).state).toBe('Automated')
  })
  it('brings a missed item back within a day', () => {
    expect(record(seen, 'fail', 'review', t0).due).toBeLessThan(t0 + DAY)
  })
  it('matches whole words with curly apostrophes', () => {
    expect(containsChunk("Okay, I'm hooked!", 'I’m hooked')).toBe(true)
    expect(containsChunk('get things donelater', 'get things done')).toBe(false)
  })
})
describe('reading comparison', () => {
  it('flags missed, changed and repeated words', () => {
    const r = compare('The ship is very quiet today.', 'the the sheep is quiet today', 30)
    expect(r.marks.find(m => m.status === 'changed')?.heard).toBe('sheep')
    expect(r.marks.find(m => m.status === 'missed')?.word).toBe('very')
    expect(r.repeats).toBe(1)
    expect(r.wpm).toBe(12)
  })
  it('handles silence', () => expect(compare('Hello there', '', 0)).toMatchObject({ matched: 0, wpm: 0 }))
})
describe('audio', () => {
  it('writes a valid WAV header', async () => {
    const b = new Uint8Array(await encodeWav(new Float32Array(160)).arrayBuffer())
    expect(new TextDecoder().decode(b.slice(0, 4))).toBe('RIFF'); expect(b.length).toBe(364)
  })
})
describe('worker', () => {
  const env = (over: Partial<Env> = {}): Env => ({
    APP_CODE: CODE, ASSETS: { fetch: async () => new Response('app') },
    AI: { run: async () => ({ response: 'hey', text: 'hi' }) },
    DB: fakeDB() as any, ...over,
  })
  const chat = (e: Env, code = CODE) => worker.fetch(new Request('https://a/api/chat', { method: 'POST', headers: { Authorization: `Bearer ${code}` }, body: JSON.stringify({ character: 'jade', messages: [{ role: 'user', content: 'yo' }] }) }), e)
  it('rejects a wrong or unset code', async () => {
    expect((await chat(env(), 'nope')).status).toBe(401)
    expect((await chat(env({ APP_CODE: undefined }))).status).toBe(401)
  })
  it('replies, then stops at the daily cap', async () => {
    const db = fakeDB()
    expect(await (await chat(env({ DB: db as any }))).json()).toEqual({ reply: 'hey' })
    db.usage.set(`${new Date().toISOString().slice(0, 10)}|chat`, 80)
    expect((await chat(env({ DB: db as any }))).status).toBe(429)
  })
  it('spends nothing without a usage counter', async () => expect((await chat(env({ DB: undefined }))).status).toBe(429))
  it('gives no pronunciation score without a provider', async () => {
    const r = await worker.fetch(new Request('https://a/api/assess?ref=hi', { method: 'POST', headers: { Authorization: `Bearer ${CODE}` }, body: new Uint8Array(10) }), env())
    expect(r.status).toBe(501)
  })
})
describe('review ladder', () => {
  it('climbs 1, 3, 5, 7 days on delayed recalls', () => {
    let i = record(newItem('wake up', 'x', '', t0), 'exposure', 'a', t0)
    const got = [1, 3, 8, 15].map(d => (i = record(i, 'recall', 'review', t0 + d * DAY)).interval)
    expect(got).toEqual([1, 3, 5, 7])
  })
})
describe('stats', () => {
  const at = (n: number) => ({ at: t0 + n * DAY, skill: 'x', ok: 1, total: 1 })
  it('keeps a streak across one rest day but not two', () => {
    expect(streak({ log: [at(0), at(2), at(3)], events: [] }, t0 + 3 * DAY)).toBe(3)
    expect(streak({ log: [at(0), at(3)], events: [] }, t0 + 3 * DAY)).toBe(1)
  })
  it('names a weakness only after three attempts', () => {
    const log = [{ at: t0, skill: 'Passive', ok: 0, total: 2 }]
    expect(weekly({ log, events: [], mistakes: [] }, t0).weakest).toBeUndefined()
    expect(weekly({ log: [...log, ...log], events: [], mistakes: [] }, t0).weakest).toBe('Passive')
  })
})
describe('team', () => {
  it('flags help-dependent words and boosts reading when there is none', () => {
    const d = empty()
    d.items.x = { ...record(newItem('hang out', 'm', '', t0), 'prompted', 'chat', t0), due: t0 + DAY }
    const r = team(d, t0)
    expect(r.notes.find(n => n.agent === 'Auditor')?.evidence).toContain('hang out')
    expect(r.boost).toBe('read')
  })
})
