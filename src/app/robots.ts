import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/seo/site'

/**
 * `/_next/` stays crawlable: it serves the CSS, JS and optimised images (`/_next/image`)
 * Googlebot needs to render pages. Noindex pages (thank-you, phased districts) are not
 * disallowed either — a blocked page can't show crawlers its noindex. No `Host:` line:
 * Google and Bing ignore it; the canonical domain is set per page.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/api/'] }],
    sitemap: `${SITE.url}/sitemap.xml`,
  }
}
