import { createHmac, randomBytes } from 'node:crypto'
import { verifySpamToken } from './spam-guard'

const MAX_BODY_BYTES = 64 * 1024
const BODY_READ_TIMEOUT_MS = 5_000
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000
const RATE_LIMIT_MAX = 5
const RATE_LIMIT_MAX_KEYS = 10_000

type RateLimitEntry = { count: number; resetsAt: number }
const rateLimits = new Map<string, RateLimitEntry>()
const rateLimitKey = randomBytes(32)

setInterval(() => {
  const now = Date.now()
  for (const [key, entry] of rateLimits) {
    if (entry.resetsAt <= now) rateLimits.delete(key)
  }
}, 60_000).unref()

export type GuardFailure = 'blocked' | 'limited' | 'invalid'

function sameOrigin(request: Request) {
  const origin = request.headers.get('origin')
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  if (!origin || !host) return false
  try {
    return new URL(origin).host === host.split(',')[0]?.trim()
  } catch {
    return false
  }
}

/**
 * The reverse proxy in front of the app must overwrite `x-forwarded-for` with the real
 * client address; otherwise a client can choose its own rate-limit key.
 */
function clientIp(request: Request) {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    request.headers.get('x-real-ip')?.trim() ??
    null
  )
}

export function isRateLimited(request: Request, scope: string, max = RATE_LIMIT_MAX) {
  const ip = clientIp(request)
  if (!ip) return false

  const key = createHmac('sha256', rateLimitKey).update(`${scope}:${ip}`).digest('base64url')
  const now = Date.now()
  const current = rateLimits.get(key)
  if (!current || current.resetsAt <= now) {
    if (!current && rateLimits.size >= RATE_LIMIT_MAX_KEYS) return true
    rateLimits.set(key, { count: 1, resetsAt: now + RATE_LIMIT_WINDOW_MS })
    return false
  }
  current.count += 1
  return current.count > max
}

async function readFormBody(request: Request): Promise<string> {
  const declaredLength = request.headers.get('content-length')
  if (
    !request.body ||
    (declaredLength !== null &&
      (!/^\d+$/.test(declaredLength) || Number(declaredLength) > MAX_BODY_BYTES))
  ) {
    return ''
  }

  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  let timedOut = false
  const cancel = () => void reader.cancel().catch(() => undefined)
  const timeout = setTimeout(() => {
    timedOut = true
    cancel()
  }, BODY_READ_TIMEOUT_MS)

  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > MAX_BODY_BYTES) {
        cancel()
        return ''
      }
      chunks.push(value)
    }
    return timedOut ? '' : new TextDecoder().decode(Buffer.concat(chunks, size))
  } catch {
    return ''
  } finally {
    clearTimeout(timeout)
    reader.releaseLock()
  }
}

export async function readGuardedJson(
  request: Request,
  scope: string,
): Promise<{ data: Record<string, unknown> } | { error: GuardFailure }> {
  if (!sameOrigin(request)) return { error: 'blocked' }
  if (isRateLimited(request, scope)) return { error: 'limited' }

  let record: Record<string, unknown>
  try {
    const data = JSON.parse(await readFormBody(request)) as unknown
    if (!data || typeof data !== 'object' || Array.isArray(data)) return { error: 'invalid' }
    record = data as Record<string, unknown>
  } catch {
    return { error: 'invalid' }
  }
  if (typeof record.website === 'string' && record.website.trim()) return { error: 'blocked' }
  if (!(await verifySpamToken(record.altcha))) return { error: 'blocked' }
  return { data: record }
}

export function leadResponse(code: GuardFailure | 'not_configured' | 'provider_error') {
  const status =
    code === 'invalid'
      ? 400
      : code === 'blocked'
        ? 403
        : code === 'limited'
          ? 429
          : code === 'not_configured'
            ? 503
            : 502
  return Response.json({ ok: false, code }, { status })
}
