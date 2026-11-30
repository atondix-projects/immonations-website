import { createHmac, timingSafeEqual } from 'node:crypto'

export function verifyContentRevalidation(
  raw: string,
  timestamp: string | null,
  signature: string | null,
  siteId: string | undefined,
  secret: string | undefined,
  now = Date.now(),
): boolean {
  if (
    !siteId ||
    !secret ||
    secret.length < 32 ||
    !timestamp ||
    !/^\d{10}$/.test(timestamp) ||
    !signature ||
    !/^[a-f0-9]{64}$/.test(signature)
  )
    return false
  if (Buffer.byteLength(raw) > 4096 || Math.abs(now - Number(timestamp) * 1000) > 300000)
    return false
  const expected = createHmac('sha256', secret).update(`${timestamp}.${raw}`).digest()
  if (!timingSafeEqual(expected, Buffer.from(signature, 'hex'))) return false
  try {
    const body = JSON.parse(raw)
    return body?.siteId === siteId && Number.isInteger(body.revision) && body.revision >= 0
  } catch {
    return false
  }
}

export function contentFrameAncestors(config: string | undefined): string {
  const origins = new Set<string>()
  for (const value of (config ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)) {
    try {
      const url = new URL(value)
      if (url.protocol === 'https:' && url.origin === value && !url.username && !url.password)
        origins.add(url.origin)
    } catch {
      /* Invalid origins never widen the policy. */
    }
  }
  return `frame-ancestors ${origins.size ? [...origins].join(' ') : "'none'"}`
}
