import { cookies, draftMode } from 'next/headers'
import { CONTENT_PREVIEW_COOKIE } from '@/lib/content/cockpit/model'

export async function GET() {
  ;(await draftMode()).disable()
  ;(await cookies()).delete(CONTENT_PREVIEW_COOKIE)
  return new Response(null, {
    status: 303,
    headers: { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', Location: '/de' },
  })
}
