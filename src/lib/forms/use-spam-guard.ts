'use client'

import { useCallback, useRef } from 'react'
import { solveChallenge, type Challenge, type Payload } from 'altcha-lib'

/** Mirrors `MIN_FILL_MS` in `spam-guard.ts`, plus a margin for clock and network jitter. */
const MIN_AGE_MS = 3_500
const REFRESH_MARGIN_MS = 60_000

type Pending = {
  receivedAt: Promise<number>
  expiresAt: Promise<number>
  payload: Promise<Payload | null>
}

function load(): Pending {
  const challenge = fetch('/api/challenge', { cache: 'no-store' })
    .then((response) => (response.ok ? (response.json() as Promise<Challenge>) : null))
    .catch(() => null)
  const receivedAt = challenge.then(() => Date.now())
  const expiresAt = challenge.then((value) =>
    value?.parameters.expiresAt ? value.parameters.expiresAt * 1_000 : 0,
  )
  const payload = challenge.then(async (value) => {
    if (!value) return null
    const solution = await import('./derive-form-key')
      .then(({ deriveFormKey }) => solveChallenge({ challenge: value, deriveKey: deriveFormKey }))
      .catch(() => null)
    return solution ? { challenge: value, solution } : null
  })
  return { receivedAt, expiresAt, payload }
}

/**
 * Invisible spam check for a form. Call `prime` on first interaction so the browser solves
 * the challenge while the visitor types; `token` returns the single-use solution to send as
 * `altcha` and waits out the server's minimum age if the form was filled very quickly.
 */
export function useSpamGuard() {
  const pending = useRef<Pending | null>(null)

  const ensure = useCallback(async () => {
    const current = pending.current
    if (current && (await current.expiresAt) - Date.now() > REFRESH_MARGIN_MS) return current
    const next = load()
    pending.current = next
    return next
  }, [])

  const prime = useCallback(() => {
    void ensure()
  }, [ensure])

  const token = useCallback(async () => {
    const entry = await ensure()
    pending.current = null
    const [payload, receivedAt] = await Promise.all([entry.payload, entry.receivedAt])
    const wait = MIN_AGE_MS - (Date.now() - receivedAt)
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait))
    return payload
  }, [ensure])

  return { prime, token }
}
