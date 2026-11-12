import { SITE } from '@/lib/seo/site'

export function GET() {
  return new Response(`Diese Seite ist nicht mehr verfügbar. Kontakt: ${SITE.url}/de/kontakt`, {
    status: 410,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Robots-Tag': 'noindex, follow',
    },
  })
}
