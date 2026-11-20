import { randomBytes } from 'node:crypto'
import {
  CappedMap,
  createChallenge,
  verifySolution,
  type Challenge,
  type Payload,
} from 'altcha-lib'
import { deriveKey } from 'altcha-lib/algorithms/sha'

/**
 * Self-hosted proof-of-work check (ALTCHA) for every public form.
 *
 * The browser fetches a signed challenge from `/api/challenge`, solves it invisibly and
 * sends the solution with the submission. No third party is contacted and no cookie is set.
 * A challenge is single-use, expires after 30 minutes and is only accepted once it is at
 * least `MIN_FILL_MS` old — a script that fetches and solves in one go has to wait.
 *
 * Without `ALTCHA_HMAC_SECRET` a per-process secret is generated: fine for one server
 * process, but challenges issued before a restart then fail once.
 */

export const MIN_FILL_MS = 3_000
const CHALLENGE_TTL_MS = 30 * 60 * 1_000
/** 16 bits of work: about 65,000 hashes on average, roughly a second in a browser. */
const KEY_PREFIX = '0000'

const configuredSecret = process.env.ALTCHA_HMAC_SECRET?.trim()
if (
  !configuredSecret &&
  process.env.NODE_ENV === 'production' &&
  process.env.NEXT_PHASE !== 'phase-production-build'
) {
  // Not fatal — the forms keep working — but every restart invalidates open challenges.
  console.error('ALTCHA_HMAC_SECRET is not set; form challenges reset on every restart.')
}
const secret = configuredSecret || randomBytes(32).toString('hex')
const usedSignatures = new CappedMap<string, number>({ maxSize: 50_000 })

export async function issueChallenge(now = Date.now()): Promise<Challenge> {
  return createChallenge({
    algorithm: 'SHA-256',
    cost: 1,
    deriveKey,
    keyPrefix: KEY_PREFIX,
    expiresAt: new Date(now + CHALLENGE_TTL_MS),
    data: { issuedAt: now },
    hmacSignatureSecret: secret,
  })
}

function isPayload(value: unknown): value is Payload {
  if (!value || typeof value !== 'object') return false
  const { challenge, solution } = value as Partial<Payload>
  return (
    !!challenge &&
    typeof challenge === 'object' &&
    typeof challenge.signature === 'string' &&
    !!challenge.parameters &&
    typeof challenge.parameters === 'object' &&
    !!solution &&
    typeof solution === 'object'
  )
}

export async function verifySpamToken(value: unknown, now = Date.now()): Promise<boolean> {
  if (!isPayload(value)) return false
  const result = await verifySolution({
    challenge: value.challenge,
    solution: value.solution,
    deriveKey,
    hmacSignatureSecret: secret,
  }).catch(() => null)
  if (!result?.verified) return false

  const issuedAt = value.challenge.parameters.data?.issuedAt
  if (typeof issuedAt !== 'number' || now - issuedAt < MIN_FILL_MS) return false

  return usedSignatures.setIfAbsent(value.challenge.signature as string, now)
}
