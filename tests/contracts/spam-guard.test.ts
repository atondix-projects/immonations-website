import { afterEach, describe, expect, it, vi } from 'vitest'
import { solveChallenge } from 'altcha-lib'
import { deriveKey } from 'altcha-lib/algorithms/sha'
import { deriveFormKey } from '@/lib/forms/derive-form-key'
import { isRateLimited, readGuardedJson } from '@/lib/forms/request-guard'
import { MIN_FILL_MS, issueChallenge, verifySpamToken } from '@/lib/forms/spam-guard'

async function solved(issuedAt: number) {
  const challenge = await issueChallenge(issuedAt)
  const solution = await solveChallenge({ challenge, deriveKey })
  if (!solution) throw new Error('challenge not solvable')
  return { challenge, solution }
}

const formOriginHeaders = {
  'content-type': 'application/json',
  origin: 'https://immonationgmbh.de',
  host: 'immonationgmbh.de',
}

function request(body: unknown) {
  return new Request('https://immonationgmbh.de/api/contact', {
    method: 'POST',
    headers: {
      ...formOriginHeaders,
      'x-forwarded-for': crypto.randomUUID(),
    },
    body: JSON.stringify(body),
  })
}

describe('self-hosted proof-of-work spam guard', () => {
  it('accepts a solved challenge once, and only after the minimum fill time', async () => {
    const now = Date.now()
    const fresh = await solved(now)
    expect(await verifySpamToken(fresh, now + MIN_FILL_MS - 500)).toBe(false)

    const aged = await solved(now - MIN_FILL_MS - 1_000)
    expect(await verifySpamToken(aged, now)).toBe(true)
    expect(await verifySpamToken(aged, now), 'a token is single-use').toBe(false)
  })

  it('rejects tampered, expired and malformed tokens', async () => {
    const now = Date.now()
    const token = await solved(now - 10_000)

    const tampered = {
      ...token,
      challenge: {
        ...token.challenge,
        parameters: { ...token.challenge.parameters, keyPrefix: '0' },
      },
    }
    expect(await verifySpamToken(tampered, now)).toBe(false)

    const wrongSolution = { ...token, solution: { ...token.solution, counter: 0 } }
    expect(await verifySpamToken(wrongSolution, now)).toBe(false)

    const expired = await solved(now - 60 * 60 * 1_000)
    expect(await verifySpamToken(expired, now)).toBe(false)

    for (const value of [undefined, null, 'token', {}, { challenge: {}, solution: {} }]) {
      expect(await verifySpamToken(value, now)).toBe(false)
    }
  })

  it('blocks every guarded form submission that carries no valid token', async () => {
    expect(await readGuardedJson(request({ name: 'Anna' }), 'spam-test')).toEqual({
      error: 'blocked',
    })
    const altcha = await solved(Date.now() - 10_000)
    const result = await readGuardedJson(request({ name: 'Anna', altcha }), 'spam-test')
    expect(result).toMatchObject({ data: { name: 'Anna' } })
  })

  it('accepts a solution produced by the browser SHA-256 implementation', async () => {
    const challenge = await issueChallenge(Date.now() - 10_000)
    const solution = await solveChallenge({ challenge, deriveKey: deriveFormKey })
    expect(solution).not.toBeNull()
    expect(await verifySpamToken({ challenge, solution })).toBe(true)
  })

  it('enforces the request byte limit while streaming a form', async () => {
    const body = new TransformStream<Uint8Array, Uint8Array>()
    const writer = body.writable.getWriter()
    const init = { method: 'POST', headers: formOriginHeaders, body: body.readable, duplex: 'half' }
    const form = new Request('https://immonationgmbh.de/api/contact', init)
    const result = readGuardedJson(form, 'stream-limit-test')

    await writer.write(new Uint8Array(32 * 1024))
    await writer.write(new Uint8Array(32 * 1024 + 1))
    expect(await result).toEqual({ error: 'invalid' })
    await expect(writer.closed).rejects.toBeUndefined()
  })

  describe('rate limiting', () => {
    afterEach(() => vi.unstubAllEnvs())

    function fromIp(ip: string, extra: Record<string, string> = {}) {
      return new Request('https://immonationgmbh.de/api/contact', {
        method: 'POST',
        headers: { ...formOriginHeaders, 'x-real-ip': ip, ...extra },
      })
    }

    it('limits repeated submissions per visitor and independently per form scope', () => {
      vi.stubEnv('TRUST_PROXY', 'true')
      const form = fromIp('198.51.100.7')
      expect(isRateLimited(form, 'contact-contract', 1)).toBe(false)
      expect(isRateLimited(form, 'contact-contract', 1)).toBe(true)
      expect(isRateLimited(form, 'valuation-contract', 1)).toBe(false)
      expect(isRateLimited(fromIp('198.51.100.8'), 'contact-contract', 1)).toBe(false)
    })

    it('never lets a spoofed x-forwarded-for pick a fresh bucket', () => {
      vi.stubEnv('TRUST_PROXY', 'true')
      const spoofed = () =>
        fromIp('198.51.100.9', { 'x-forwarded-for': `${crypto.randomUUID()}, 10.0.0.1` })
      expect(isRateLimited(spoofed(), 'spoof-contract', 1)).toBe(false)
      expect(isRateLimited(spoofed(), 'spoof-contract', 1)).toBe(true)
    })

    it('ignores x-real-ip unless the proxy is trusted, and rejects non-addresses', () => {
      // Untrusted: every visitor shares one ceiling of 12 × max.
      const untrusted = Array.from({ length: 13 }, (_, index) =>
        isRateLimited(fromIp(`198.51.100.${index + 20}`), 'untrusted-contract', 1),
      )
      expect(untrusted.indexOf(true)).toBe(12)

      vi.stubEnv('TRUST_PROXY', 'true')
      const garbage = Array.from({ length: 13 }, () =>
        isRateLimited(fromIp(crypto.randomUUID()), 'garbage-contract', 1),
      )
      expect(garbage.indexOf(true)).toBe(12)
    })

    it('caps a scope across many addresses', () => {
      vi.stubEnv('TRUST_PROXY', 'true')
      const results = Array.from({ length: 61 }, (_, index) =>
        isRateLimited(fromIp(`203.0.113.${index + 1}`), 'botnet-contract'),
      )
      expect(results.slice(0, 60)).not.toContain(true)
      expect(results[60]).toBe(true)
    })
  })
})
