import { isIP } from 'node:net'
import type { ChatAnswer, ChatDocument, ChatError, ChatRequest } from './types'

export const MAX_BODY_BYTES = 32 * 1024
export const MAX_MESSAGE_CHARS = 2_000
export const MAX_HISTORY = 12
const CREDENTIAL =
  /(?:sk-[a-z0-9_-]{12,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|Bearer\s+[a-z0-9._-]{16,})/i

export function containsCredential(value: string, secrets: readonly string[] = []) {
  return (
    CREDENTIAL.test(value) || secrets.some((secret) => secret.length >= 8 && value.includes(secret))
  )
}

export function publicPath(value: unknown): value is string {
  return (
    typeof value === 'string' && value.length <= 300 && /^\/(de|en)(?:\/[a-z0-9-]+)*$/.test(value)
  )
}

export function parseChatRequest(value: unknown): ChatRequest | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const body = value as Record<string, unknown>
  if (Object.keys(body).some((key) => !['locale', 'page', 'messages'].includes(key))) return null
  if (body.locale !== 'de' && body.locale !== 'en') return null
  if (!publicPath(body.page) || !body.page.startsWith(`/${body.locale}`)) return null
  if (!Array.isArray(body.messages) || !body.messages.length || body.messages.length > MAX_HISTORY)
    return null
  for (const [index, message] of body.messages.entries()) {
    if (!message || typeof message !== 'object' || Array.isArray(message)) return null
    const entry = message as Record<string, unknown>
    if (Object.keys(entry).some((key) => !['role', 'content'].includes(key))) return null
    if (entry.role !== (index % 2 === 0 ? 'user' : 'assistant')) return null
    if (
      typeof entry.content !== 'string' ||
      !entry.content.trim() ||
      entry.content.length > MAX_MESSAGE_CHARS
    )
      return null
    if (containsCredential(entry.content)) return null
  }
  if (body.messages.at(-1)?.role !== 'user') return null
  return body as ChatRequest
}

export async function readChatBody(request: Request): Promise<unknown> {
  if (!request.headers.get('content-type')?.startsWith('application/json'))
    throw new Error('invalid')
  const length = request.headers.get('content-length')
  if (length && (!/^\d+$/.test(length) || Number(length) > MAX_BODY_BYTES))
    throw new Error('invalid')
  if (!request.body) throw new Error('invalid')
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    void reader.cancel()
  }, 5_000)
  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > MAX_BODY_BYTES) {
        await reader.cancel()
        throw new Error('invalid')
      }
      chunks.push(value)
    }
    if (timedOut) throw new Error('invalid')
    return JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown
  } finally {
    clearTimeout(timer)
    reader.releaseLock()
  }
}

/** True when the request's `Origin` equals the origin of one of the given site URLs. */
export function sameSiteOrigin(request: Request, ...siteUrls: readonly (string | undefined)[]) {
  const origin = request.headers.get('origin')
  if (!origin) return false
  return siteUrls.some((siteUrl) => {
    try {
      return Boolean(siteUrl) && origin === new URL(siteUrl as string).origin
    } catch {
      return false
    }
  })
}

export function visitorKey(request: Request, trustProxy: boolean) {
  // Enable only when the reverse proxy overwrites x-real-ip and blocks direct origin access.
  const ip = trustProxy ? request.headers.get('x-real-ip')?.trim() : undefined
  return ip && isIP(ip) ? ip : 'shared'
}

export function positiveInteger(value: string | undefined, fallback: number, maximum: number) {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 && parsed <= maximum ? parsed : fallback
}

export class ChatQuota {
  private readonly visitors = new Map<string, { count: number; expires: number }>()
  private day = ''
  private calls = 0
  allowVisitor(key: string, maximum: number, now = Date.now()) {
    for (const [id, entry] of this.visitors) if (entry.expires <= now) this.visitors.delete(id)
    if (!this.visitors.has(key) && this.visitors.size >= 10_000) key = 'shared'
    const entry = this.visitors.get(key) ?? { count: 0, expires: now + 60_000 }
    entry.count++
    this.visitors.set(key, entry)
    return entry.count <= maximum
  }
  reserveProviderCall(maximum: number, now = Date.now()) {
    const day = new Date(now).toISOString().slice(0, 10)
    if (this.day !== day) {
      this.day = day
      this.calls = 0
    }
    if (this.calls >= maximum) return false
    this.calls++
    return true
  }
}

export function validateAnswer(
  value: unknown,
  documents: readonly ChatDocument[],
  secrets: readonly string[],
): ChatAnswer | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const result = value as Record<string, unknown>
  if (Object.keys(result).some((key) => !['answer', 'sourceIds', 'known'].includes(key)))
    return null
  if (
    result.known !== true ||
    typeof result.answer !== 'string' ||
    !result.answer.trim() ||
    result.answer.length > MAX_MESSAGE_CHARS
  )
    return null
  if (
    containsCredential(result.answer, secrets) ||
    /<[^>]*>|https?:\/\/|\]\(|(?:^|\s)www\./i.test(result.answer)
  )
    return null
  if (!Array.isArray(result.sourceIds) || !result.sourceIds.length || result.sourceIds.length > 8)
    return null
  const sources = []
  for (const id of new Set(result.sourceIds)) {
    const document = documents.find((entry) => entry.id === id)
    if (!document) return null
    sources.push({ id: document.id, title: document.title, url: document.url })
  }
  return { answer: result.answer.trim(), sources }
}

export function chatFailure(code: ChatError) {
  const status = { invalid: 400, blocked: 403, limited: 429, unavailable: 503, timeout: 504 }[code]
  return Response.json(
    { ok: false, code },
    {
      status,
      headers: {
        'Cache-Control': 'no-store',
        ...(code === 'limited' ? { 'Retry-After': '60' } : {}),
      },
    },
  )
}
