import createMiddleware from 'next-intl/middleware'
import type { NextRequest } from 'next/server'
import { contentFrameAncestors } from '@/lib/content/cockpit/integration-security'
import { CONTENT_PREVIEW_COOKIE } from '@/lib/content/cockpit/model'
import { routing } from './i18n/routing'

/**
 * next-intl middleware with the full routing config: `pathnames` drives the
 * localized-URL rewrites (/de/angebote -> /buy, /de/impressum -> /imprint, ...) and
 * redirects internal paths to their canonical localized form per locale.
 */
const proxy = createMiddleware(routing)

export default function contentProxy(request: NextRequest) {
  const response = proxy(request)
  response.headers.set(
    'Content-Security-Policy',
    contentFrameAncestors(process.env.PORTAL_PREVIEW_ORIGINS),
  )
  if (request.cookies.has(CONTENT_PREVIEW_COOKIE) || request.cookies.has('__prerender_bypass')) {
    response.headers.set('Cache-Control', 'private, no-store')
    response.headers.set('X-Robots-Tag', 'noindex, nofollow')
    response.headers.set('Referrer-Policy', 'no-referrer')
  }
  return response
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|mietverwaltung|professionelle-mietverwaltung|.*\\..*).*)'],
}
