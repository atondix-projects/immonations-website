import 'server-only'
import { createHash } from 'node:crypto'
import { PHOTO_PREFIX, PHOTO_WIDTHS } from './image-loader'
import type { EstateListingsResult } from './estate-listing-store'

export function photoPath(source: string) {
  const match =
    /^https:\/\/image\.onoffice\.de\/(?:[A-Za-z0-9_-]+\/)+[A-Za-z0-9_-]+\.(jpe?g|png|webp)$/i.exec(
      source,
    )
  if (!match) return null
  return (
    PHOTO_PREFIX + createHash('sha256').update(source).digest('hex') + '.' + match[1]!.toLowerCase()
  )
}

export function publicListings(data: EstateListingsResult): EstateListingsResult {
  if (data.status !== 'live') return data
  return {
    ...data,
    listings: data.listings.map((listing) => ({
      ...listing,
      images: listing.images.map(photoPath).filter((path): path is string => path !== null),
    })),
  }
}

const failed = (status: number) =>
  new Response(null, { status, headers: { 'Cache-Control': 'no-store' } })
const maxBytes = 12 * 1024 * 1024

/** Resolve only current public photos. No caller-supplied upstream, redirects or visitor headers. */
export async function servePhoto(request: Request, load: () => Promise<EstateListingsResult>) {
  const { pathname, searchParams } = new URL(request.url)
  if (!/^\/listing-photos\/[a-f0-9]{64}\.(jpe?g|png|webp)$/.test(pathname)) return failed(404)
  const width = searchParams.get('w') ?? '1920'
  if (
    searchParams.size > 1 ||
    (searchParams.size && !searchParams.has('w')) ||
    !PHOTO_WIDTHS.some((value) => String(value) === width)
  )
    return failed(400)
  const data = await load()
  if (data.status !== 'live' || data.stale) return failed(503)
  const source = data.listings
    .flatMap((item) => item.images)
    .find((image) => photoPath(image) === pathname)
  if (!source) return failed(404)
  try {
    const upstream = await fetch(source + '@' + width + 'x', {
      cache: 'no-store',
      redirect: 'error',
      credentials: 'omit',
      signal: AbortSignal.timeout(8000),
    })
    const type = upstream.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase()
    if (
      upstream.status !== 200 ||
      !upstream.body ||
      !type ||
      !['image/jpeg', 'image/webp', 'image/png', 'image/avif'].includes(type) ||
      Number(upstream.headers.get('content-length')) > maxBytes
    ) {
      await upstream.body?.cancel()
      return failed(502)
    }
    const reader = upstream.body.getReader()
    let size = 0
    const chunks: BlobPart[] = []
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > maxBytes) {
        await reader.cancel()
        return failed(502)
      }
      chunks.push(new Uint8Array(value))
    }
    if (!size) return failed(502)
    return new Response(new Blob(chunks, { type }), {
      headers: {
        'Content-Type': type,
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
        'Cross-Origin-Resource-Policy': 'same-origin',
        'Content-Security-Policy': "default-src 'none'; sandbox",
      },
    })
  } catch {
    return failed(502)
  }
}
