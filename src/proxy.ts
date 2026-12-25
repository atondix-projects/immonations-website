import createMiddleware from 'next-intl/middleware'
import { hasLocale } from 'next-intl'
import { type NextRequest, NextResponse } from 'next/server'
import { contentFrameAncestors } from '@/lib/content/cockpit/integration-security'
import { CONTENT_PREVIEW_COOKIE } from '@/lib/content/cockpit/model'
import { getRouteByPath } from '@/lib/routing/route-catalog'
import { routing } from './i18n/routing'

/**
 * next-intl middleware with the full routing config: `pathnames` drives the
 * localized-URL rewrites (/de/angebote -> /buy, /de/impressum -> /imprint, ...) and
 * redirects internal paths to their canonical localized form per locale.
 */
const proxy = createMiddleware(routing)
const preferred = {
  de: createMiddleware({ ...routing, defaultLocale: 'de', localeDetection: false }),
  en: createMiddleware({ ...routing, defaultLocale: 'en', localeDetection: false }),
}

export default function contentProxy(request: NextRequest) {
  const choice = request.cookies.get('NEXT_LOCALE')?.value
  const handler = hasLocale(routing.locales, choice) ? preferred[choice] : proxy
  let response = handler(request)
  // Next sends a client-rendered error shell when notFound() is thrown from these routes.
  // The catalogs are closed, so missing entries can use the server-rendered global 404.
  const [locale, ...segments] = request.nextUrl.pathname.split('/').slice(1)
  const path = '/' + segments.join('/')
  if (
    response.ok &&
    hasLocale(routing.locales, locale) &&
    /^\/(?:stadt|city|objektart|property-type)\/[^/]+$/.test(path) &&
    !path.includes('%') &&
    !getRouteByPath(locale, path)
  ) {
    response = NextResponse.rewrite(new URL('/de/_not-found/dynamic/entry', request.url), {
      status: 404,
    })
  }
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
