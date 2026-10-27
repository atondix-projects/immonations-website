import { describe, expect, it } from 'vitest'
import { solveChallenge } from 'altcha-lib'
import { deriveKey } from 'altcha-lib/algorithms/sha'
import { readGuardedJson } from '@/lib/forms/request-guard'
import { MIN_FILL_MS, issueChallenge, verifySpamToken } from '@/lib/forms/spam-guard'

async function solved(issuedAt: number) {
  const challenge = await issueChallenge(issuedAt)
  const solution = await solveChallenge({ challenge, deriveKey })
  if (!solution) throw new Error('challenge not solvable')
  return { challenge, solution }
}

function request(body: unknown) {
  return new Request('https://immonationgmbh.de/api/contact', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      origin: 'https://immonationgmbh.de',
      host: 'immonationgmbh.de',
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
})
