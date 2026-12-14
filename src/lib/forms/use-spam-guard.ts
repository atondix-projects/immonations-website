'use client'

import { useCallback, useRef } from 'react'
import { solveChallenge, type Challenge, type Payload } from 'altcha-lib'

/** Mirrors `MIN_FILL_MS` in `spam-guard.ts`, plus a margin for clock and network jitter. */
const MIN_AGE_MS = 3_500
const REFRESH_MARGIN_MS = 60_000
/**
 * A stalled mobile connection (Wi-Fi to LTE handover) can leave a fetch open for a minute or
 * more; the form would sit on "sending" the whole time. Not `AbortSignal.timeout`: iOS 16+.
 */
const CHALLENGE_TIMEOUT_MS = 8_000
/** Upper bound for getting a solution at submit, retry included: then the form says so. */
const TOKEN_DEADLINE_MS = 15_000

type Pending = {
  receivedAt: Promise<number>
  expiresAt: Promise<number>
  payload: Promise<Payload | null>
}

function fetchChallenge(): Promise<Challenge | null> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), CHALLENGE_TIMEOUT_MS)
  return fetch('/api/challenge', { cache: 'no-store', signal: controller.signal })
    .then((response) => (response.ok ? (response.json() as Promise<Challenge>) : null))
    .catch(() => null)
    .finally(() => clearTimeout(timer))
}

function load(): Pending {
  const challenge = fetchChallenge()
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
    if (current) {
      const expiresAt = await current.expiresAt
      // Every focus in the form primes; when a stalled challenge times out, all those waiting
      // calls resume at once. Only the first loads a new one — the rest share it.
      if (pending.current !== current) return pending.current ?? current
      if (expiresAt - Date.now() > REFRESH_MARGIN_MS) return current
    }
    const next = load()
    pending.current = next
    return next
  }, [])

  const prime = useCallback(() => {
    void ensure()
  }, [ensure])

  /** Resolves to `null` when no solution could be had: callers must not send then. */
  const token = useCallback(async () => {
    const primed = pending.current
    const solve = async () => {
      let entry = await ensure()
      pending.current = null
      let payload = await entry.payload
      // A primed solution that failed (solver error, aborted while navigating) would only
      // earn a certain 403: try one fresh challenge — unless `ensure` just fetched one.
      if (!payload && entry === primed) {
        entry = load()
        payload = await entry.payload
      }
      return payload ? { payload, receivedAt: await entry.receivedAt } : null
    }
    let timer: ReturnType<typeof setTimeout> | undefined
    const deadline = new Promise<null>((resolve) => {
      timer = setTimeout(() => resolve(null), TOKEN_DEADLINE_MS)
    })
    const result = await Promise.race([solve(), deadline]).finally(() => clearTimeout(timer))
    if (!result) return null
    const { payload, receivedAt } = result
    const wait = MIN_AGE_MS - (Date.now() - receivedAt)
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait))
    return payload
  }, [ensure])

  return { prime, token }
}
