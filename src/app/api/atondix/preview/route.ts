import { cookies, draftMode } from 'next/headers'
import { NextResponse } from 'next/server'
import { createManagedContentClient } from '@/lib/content/cockpit/client'
import { CONTENT_PREVIEW_COOKIE } from '@/lib/content/cockpit/model'

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get('token')
  const headers = {
    'Cache-Control': 'no-store',
    'Referrer-Policy': 'no-referrer',
    'X-Robots-Tag': 'noindex, nofollow',
  }
  if (!token || !(await createManagedContentClient()(token)))
    return NextResponse.json(
      { error: 'Die Vorschau ist abgelaufen oder nicht verfügbar.' },
      { status: 403, headers },
    )
  ;(await draftMode()).enable()
  ;(await cookies()).set(CONTENT_PREVIEW_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/',
    maxAge: 300,
  })
  return new Response(null, { status: 303, headers: { ...headers, Location: '/de' } })
}
