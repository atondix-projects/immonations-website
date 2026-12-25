import { afterEach, describe, expect, it, vi } from 'vitest'
import { onOfficeImageLoader } from '@/lib/onoffice/image-loader'
import { photoPath, publicListings, servePhoto } from '@/lib/onoffice/photos'
import type { EstateListing } from '@/lib/onoffice/types'

const source = 'https://image.onoffice.de/smart20/Objekte/Immonation/1301/cc5447db.jpg'
const photo = photoPath(source)!
const estate = { images: [source, 'https://other.invalid/private.jpg'] } as unknown as EstateListing
const current = { status: 'live', listings: [estate], stale: false } as const
const load = async () => current
const request = (path: string) =>
  new Request('https://www.immonationgmbh.de' + path, {
    headers: { cookie: 'private', referer: 'https://other.invalid' },
  })
afterEach(() => vi.unstubAllGlobals())

describe('first-party listing photos', () => {
  it('exposes an opaque path and preserves responsive sizes', () => {
    expect(photo).toMatch(/^\/listing-photos\/[a-f0-9]{64}\.jpg$/)
    expect(publicListings(current).listings[0]?.images).toEqual([photo])
    expect(onOfficeImageLoader({ src: photo, width: 640 })).toBe(photo + '?w=640')
    expect(onOfficeImageLoader({ src: photo, width: 3840 })).toBe(photo + '?w=1920')
    expect(onOfficeImageLoader({ src: '/images/1.jpg', width: 320 })).toBe('/images/1.jpg')
  })
  it('rejects foreign sources, queries, redirects and ambiguous paths', () => {
    for (const bad of [
      source + '?url=https://example.com',
      source + '@640x',
      source.replace('https', 'http'),
      source.replace('.de/', '.de.example.com/'),
      source.replace('1301', '..'),
      source.replace('jpg', 'svg'),
    ])
      expect(photoPath(bad)).toBeNull()
  })
  it('never sends visitor headers upstream or stores the response', async () => {
    const fetch = vi.fn(
      async () =>
        new Response(new Uint8Array([0xff, 0xd8]), {
          headers: { 'content-type': 'image/jpeg', 'set-cookie': 'upstream=1' },
        }),
    )
    vi.stubGlobal('fetch', fetch)
    const result = await servePhoto(request(photo + '?w=640'), load)
    expect(result.status).toBe(200)
    expect(fetch).toHaveBeenCalledWith(source + '@640x', {
      cache: 'no-store',
      credentials: 'omit',
      redirect: 'error',
      signal: expect.any(AbortSignal),
    })
    expect(result.headers.get('cache-control')).toContain('no-store')
    expect(result.headers.has('set-cookie')).toBe(false)
    expect(result.headers.get('content-type')).toBe('image/jpeg')
  })
  it('does not contact onOffice for invalid or withdrawn photos', async () => {
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)
    for (const q of ['?w=100000', '?w=640&w=32', '?src=other', '?w=640&url=other'])
      expect((await servePhoto(request(photo + q), load)).status).toBe(400)
    expect((await servePhoto(request('/listing-photos/bad.jpg'), load)).status).toBe(404)
    expect(
      (await servePhoto(request(photo), async () => ({ ...current, listings: [] }))).status,
    ).toBe(404)
    expect(
      (await servePhoto(request(photo), async () => ({ ...current, stale: true }))).status,
    ).toBe(503)
    expect(fetch).not.toHaveBeenCalled()
  })
  it('fails closed on unavailable, unexpected or oversized responses', async () => {
    for (const response of [
      new Response('html'),
      new Response('svg', { headers: { 'content-type': 'image/svg+xml' } }),
      new Response('large', {
        headers: { 'content-type': 'image/jpeg', 'content-length': '33333333' },
      }),
      Response.redirect('https://other.invalid'),
    ]) {
      vi.stubGlobal('fetch', async () => response)
      expect((await servePhoto(request(photo), load)).status).toBe(502)
    }
  })
})
