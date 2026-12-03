import { createHmac } from 'node:crypto'
import { isIP } from 'node:net'
import type { NextRequest } from 'next/server'
import {
  CONTACT_POSITIONS,
  LEAD_FORM_TYPES,
  externalReferrer,
  isAnalyticsPath,
  readCampaign,
} from '@/lib/analytics/events'
import { CONTENT_PREVIEW_COOKIE } from '@/lib/content/cockpit/model'
import { isRateLimited, readBody } from '@/lib/forms/request-guard'
import { getRouteByPath } from '@/lib/routing/route-catalog'

const noContent = () => new Response(null, { status: 204 })

function eventData(input: Record<string, unknown>, hostname: string) {
  if (typeof input.path !== 'string' || !isAnalyticsPath(input.path)) return null
  const path = input.path.replace(/\/$/, '')
  const language = path.startsWith('/de') ? 'de' : 'en'
  const localizedPath = path.slice(3) || '/'
  const catalogEntry = getRouteByPath(language, localizedPath)
  if (!catalogEntry && !/^\/(?:objekt|property|news)\/[a-z\d][a-z\d-]*$/.test(localizedPath))
    return null
  const common = { hostname, language, url: path }

  if (input.kind === 'pageview') {
    const campaign =
      typeof input.campaign === 'string' ? readCampaign(new URLSearchParams(input.campaign)) : ''
    return {
      ...common,
      url: campaign ? `${path}?${campaign}` : path,
      referrer:
        typeof input.referrer === 'string' ? externalReferrer(input.referrer, hostname) : undefined,
    }
  }
  if (input.kind === 'lead_submitted' && LEAD_FORM_TYPES.some((type) => type === input.formType)) {
    return { ...common, name: input.kind, data: { form_type: input.formType } }
  }
  if (
    (input.kind === 'phone_click' || input.kind === 'email_click') &&
    CONTACT_POSITIONS.some((position) => position === input.position)
  ) {
    return { ...common, name: input.kind, data: { position: input.position } }
  }
  return null
}

export async function POST(request: NextRequest) {
  const url = process.env.ANALYTICS_UMAMI_URL
  const website = process.env.ANALYTICS_UMAMI_WEBSITE_ID
  const origin = request.headers.get('origin')
  if (
    process.env.ANALYTICS_ENABLED !== 'true' ||
    !url ||
    !website ||
    !origin ||
    origin !== process.env.ANALYTICS_ORIGIN ||
    request.cookies.has(CONTENT_PREVIEW_COOKIE) ||
    request.cookies.has('__prerender_bypass') ||
    request.headers.get('sec-fetch-site') === 'cross-site' ||
    !request.headers.get('content-type')?.startsWith('application/json') ||
    isRateLimited(request, 'analytics', 500)
  )
    return noContent()

  const body = await readBody(request, 3_072, 1_000)
  if (!body) return noContent()
  try {
    const input = JSON.parse(body.toString('utf8')) as unknown
    if (!input || typeof input !== 'object' || Array.isArray(input)) return noContent()
    const payload = eventData(input as Record<string, unknown>, new URL(origin).hostname)
    if (!payload) return noContent()

    const headers = new Headers({ 'Content-Type': 'application/json' })
    const userAgent = request.headers.get('user-agent')
    if (userAgent) headers.set('user-agent', userAgent.slice(0, 512))
    // At the direct Caddy edge X-Forwarded-For is set by the proxy. Use its last hop only.
    const ip = request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim()
    const key = process.env.ANALYTICS_IP_KEY
    const salt =
      process.env.ANALYTICS_TRUST_CADDY === 'true' && key && ip && isIP(ip)
        ? createHmac('sha256', key)
            .update(new Date().toISOString().slice(0, 10))
            .update('|')
            .update(ip)
            .digest('base64url')
        : undefined
    const result = await fetch(new URL('/api/send', url), {
      method: 'POST',
      headers,
      body: JSON.stringify({ type: 'event', payload: { ...payload, website, salt } }),
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(1_200),
    })
    if (!result.ok) return new Response(null, { status: 502 })
    await result.body?.cancel()
  } catch {
    return new Response(null, { status: 502 })
  }
  return noContent()
}
