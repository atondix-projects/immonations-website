import { describe, expect, it } from 'vitest'
import { buildMetadata } from '@/lib/seo/metadata'
import { SITE } from '@/lib/seo/site'

const base = { locale: 'de', path: '/blog/example', title: 'Beispiel', description: 'Beschreibung' }

describe('search and social metadata', () => {
  it('only advertises existing translations and falls back to the sole locale', () => {
    const metadata = buildMetadata({
      ...base,
      locale: 'en',
      localizedPaths: { en: '/news/example' },
      availableLocales: ['en'],
    })
    expect(metadata.alternates?.languages).toEqual({
      en: `${SITE.url}/en/news/example`,
      'x-default': `${SITE.url}/en/news/example`,
    })
    expect(metadata.openGraph?.alternateLocale).toEqual([])
  })

  it('uses absolute custom social images without inventing their dimensions', () => {
    const metadata = buildMetadata({ ...base, image: '/images/example.webp' })
    expect(metadata.openGraph?.images).toEqual([
      { url: `${SITE.url}/images/example.webp`, alt: 'Beispiel · Immonation' },
    ])
    expect(metadata.twitter).not.toHaveProperty('site')
    expect(metadata.twitter?.images).toEqual([
      { url: `${SITE.url}/images/example.webp`, alt: 'Beispiel · Immonation' },
    ])
  })

  it('distinguishes editorial articles from website pages with real publication data', () => {
    const metadata = buildMetadata({
      ...base,
      article: { publishedTime: '2026-05-07', authors: ['Immonation Redaktion'] },
    })
    expect(metadata.openGraph).toMatchObject({
      type: 'article',
      publishedTime: '2026-05-07',
      authors: ['Immonation Redaktion'],
    })
    expect(metadata.openGraph).not.toHaveProperty('modifiedTime')
    expect(buildMetadata(base).openGraph).toMatchObject({ type: 'website' })
  })

  it('permits rich previews while keeping explicitly excluded pages noindex', () => {
    expect(buildMetadata(base).robots).toMatchObject({
      googleBot: { 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
    })
    expect(buildMetadata({ ...base, noindex: true }).robots).toEqual({
      index: false,
      follow: false,
    })
  })
})
