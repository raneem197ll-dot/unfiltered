import { describe, it, expect } from 'vitest'
import { containsForm, grammarIn, verifyFound, newBudget, allocate } from '../src/lib/discovery'
import { learningDNA, baseline } from '../src/lib/insights'
import { newItem, record, DAY } from '../src/lib/memory'
import { empty } from '../src/lib/store'
import { vapidHeader, isPushEndpoint, riyadh } from '../worker/push'
import worker, { type Env } from '../worker/index'

const t0 = Date.UTC(2026, 0, 1)
describe('organic discovery', () => {
  it('keeps one entry across inflections, whole words only', () => {
    expect(containsForm('I was overwhelmed yesterday', 'overwhelm')).toBe(true)
    expect(containsForm('we are making it', 'make it')).toBe(true)
    expect(containsForm('the cartoon', 'car')).toBe(false)
  })
  it('accepts only words she typed that nobody had just said', () => {
    const found = [{ text: 'overwhelming' }, { text: 'invented thing' }, { text: 'hang out' }]
    const got = verifyFound(found, ['That whole situation was overwhelming, we hang out'], ['wanna hang out?'], {})
    expect(got.map(f => f.text)).toEqual(['overwhelming'])
  })
  it('spots possible grammar', () => {
    expect(grammarIn('If I had time I would build it')).toContain('Conditional')
    expect(grammarIn('I have been working on it')).toContain('Present perfect continuous')
    expect(grammarIn('I like cats')).toEqual([])
  })
})
describe('learning debt', () => {
  it('shrinks new targets as reviews pile up', () => {
    expect([newBudget(0), newBudget(11), newBudget(30)]).toEqual([8, 4, 2])
    const d = empty()
    expect(allocate(d, ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'])).toHaveLength(8)
  })
  it('lets forgetting undo a state', () => {
    let i = record(newItem('x', 'm', '', t0), 'exposure', 'a', t0)
    i = record(i, 'recall', 'r', t0 + DAY); i = record(i, 'recall', 'r', t0 + 20 * DAY)
    expect(record(i, 'fail', 'r', t0 + 60 * DAY).state).toBe('Recalled')
  })
})
describe('honest reporting', () => {
  it('says nothing about learning style without data', () => {
    const d = empty(); d.items.x = { ...newItem('x', '', '', t0), recallOk: 2, contexts: ['chat:jade'] }
    expect(learningDNA(d)[0].enough).toBe(false)
    expect(baseline(empty()).every(a => a[1] === 0)).toBe(true)
  })
})
describe('push', () => {
  it('only accepts real push services', () => {
    expect(isPushEndpoint('https://web.push.apple.com/abc')).toBe(true)
    expect(isPushEndpoint('https://evil.com/push.apple.com')).toBe(false)
    expect(isPushEndpoint('http://web.push.apple.com/a')).toBe(false)
  })
  it('signs a VAPID token that verifies', async () => {
    const pair = (await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'])) as CryptoKeyPair
    const h = await vapidHeader('https://web.push.apple.com/x', 'https://app.example', { priv: await crypto.subtle.exportKey('jwk', pair.privateKey), pub: 'PUB' }, t0)
    const [head, claims, sig] = h.match(/t=([^,]+)/)![1].split('.')
    const bytes = Uint8Array.from(atob(sig.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
    expect(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pair.publicKey, bytes, new TextEncoder().encode(`${head}.${claims}`))).toBe(true)
    expect(JSON.parse(atob(claims)).aud).toBe('https://web.push.apple.com')
  })
  it('uses Riyadh time', () => expect(riyadh(Date.UTC(2026, 0, 1, 16)).hour).toBe(19))
})
describe('voice route', () => {
  it('returns audio and counts characters against the cap', async () => {
    let used = 0
    const env: Env = { APP_CODE: 'test-code-1234567', ASSETS: { fetch: async () => new Response('') }, AI: { run: async () => new Response('mp3') },
      DB: { prepare: () => ({ bind: (_d: string, _k: string, n: number) => ({ first: async () => ({ count: (used += n) }) }) }) } as any }
    const call = () => worker.fetch(new Request('https://a/api/tts', { method: 'POST', headers: { Authorization: 'Bearer test-code-1234567' }, body: JSON.stringify({ character: 'jade', text: 'a'.repeat(500) }) }), env)
    expect((await call()).headers.get('Content-Type')).toBe('audio/mpeg')
    used = 4000; expect((await call()).status).toBe(429)
  })
})

import { OBJECTIVES, fingerprint, lookup } from '../src/lib/bank'
import { GLOSS } from '../src/lib/glossary'
import { backlog, current } from '../src/lib/plan'
import { detectGap } from '../src/lib/gaps'
import { audit } from '../src/lib/guardian'
import { styleFor } from '../src/lib/personas'

describe('curriculum bank', () => {
  it('has 640 slots with stable ids and a meaning each', () => {
    expect(OBJECTIVES).toHaveLength(640)
    expect(new Set(OBJECTIVES.map(o => o.id)).size).toBe(640)
    expect(GLOSS.every(g => g.split('|').length === 8)).toBe(true)
    expect(OBJECTIVES.every(o => o.meaning.length >= 3 && !o.meaning.includes('*'))).toBe(true)
    expect(lookup('wake up')?.id).toBe('w01d1n1')
  })
  it('cannot change silently: update VERSION and the changelog with this value', () => expect(fingerprint()).toBe('df4a0049'))
})
describe('cumulative and after week 16', () => {
  it('keeps unused earlier words in play', () => {
    const d = empty(); d.start = t0
    expect(backlog(d, 2, 1)).toContain('Wake up')
    expect(current(d, t0 + 30 * DAY).earlier.length).toBeGreaterThan(0)
    expect(allocate(d, ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'], t0, ['old1', 'old2', 'old3'])).toEqual(expect.arrayContaining(['old1', 'old2']))
  })
  it('builds a new phase instead of restarting', () => {
    const d = empty(); d.start = t0
    const t = current(d, t0 + 130 * DAY)
    expect(t.next).toBe(true)
    expect(t.words).toHaveLength(8)
  })
})
describe('missing English and audit', () => {
  it('flags possible gaps and leaves normal sentences alone', () => {
    expect(detectGap('I felt so ضايقة yesterday')).toBe('Switched to Arabic')
    expect(detectGap('how do you say the thing')).toBe('Looking for a word')
    expect(detectGap('I wanted to go but')).toBe('Unfinished thought')
    expect(detectGap('I had a great day.')).toBeUndefined()
  })
  it('never calls missing evidence fine', () => {
    const d = empty(); d.start = t0
    expect(audit(d, t0 + DAY).filter(c => c.status === 'ok')).toEqual([])
  })
  it('adds speaking variety gradually', () => {
    expect(styleFor(5)).toBe(0)
    expect(new Set([200, 201, 202, 203, 204, 205].map(styleFor)).size).toBe(6)
  })
})

import { diagnostic } from '../src/lib/diagnostic'
import { team } from '../src/lib/agents'

describe('older prompt gaps', () => {
  it('ticks diagnostic steps only from real activity', () => {
    const d = empty()
    expect(diagnostic(d).filter(s => s.done)).toHaveLength(0)
    d.sounds = { x: { ok: 1, total: 2 } }
    expect(diagnostic(d).filter(s => s.done)).toHaveLength(1)
  })
  it('keeps a paused helper quiet', () => {
    const d = empty(); d.off = ['Curriculum']
    expect(team(d).notes.some(n => n.agent === 'Curriculum')).toBe(false)
  })
  it('eases new words when she keeps getting lost', () => {
    const d = empty()
    d.chats = { jade: Array.from({ length: 5 }, () => ({ role: 'user' as const, content: 'wait what do you mean' })) }
    expect(allocate(d, ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'], t0).length).toBeLessThanOrEqual(4)
  })
})

import { CHAOS, pick } from '../src/lib/chaos'

describe('chaos button', () => {
  it('every entry leads somewhere and recent ones do not repeat', () => {
    expect(CHAOS.every(c => c.say || c.call || c.go)).toBe(true)
    const seen: string[] = []
    for (let i = 0; i < 60; i++) {
      const c = pick(seen)
      expect(seen.slice(-8)).not.toContain(c.title)
      seen.push(c.title)
    }
  })
})
