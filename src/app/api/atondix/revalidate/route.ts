import { invalidateManagedContent } from '@/lib/content/cockpit/server'
import { revalidateTag } from 'next/cache'
import { CONTENT_CACHE_TAG } from '@/lib/content/cockpit/model'
import { verifyContentRevalidation } from '@/lib/content/cockpit/integration-security'

export async function POST(request: Request) {
  const headers = { 'Cache-Control': 'no-store' }
  const reader = request.body?.getReader()
  if (!reader) return Response.json({ error: 'Ungültige Anfrage.' }, { status: 400, headers })
  const chunks: Uint8Array[] = []
  let size = 0
  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > 4096) {
      await reader.cancel()
      return Response.json({ error: 'Anfrage zu groß.' }, { status: 413, headers })
    }
    chunks.push(value)
  }
  const raw = Buffer.concat(chunks).toString('utf8')
  if (
    !verifyContentRevalidation(
      raw,
      request.headers.get('x-atondix-timestamp'),
      request.headers.get('x-atondix-signature'),
      process.env.CONTENT_SITE_ID,
      process.env.CONTENT_REVALIDATE_SECRET,
    )
  )
    return Response.json({ error: 'Ungültige Signatur.' }, { status: 401, headers })
  invalidateManagedContent()
  revalidateTag(CONTENT_CACHE_TAG, { expire: 0 })
  return Response.json({ revalidated: true }, { headers })
}
