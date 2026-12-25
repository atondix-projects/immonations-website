import { afterEach, describe, expect, it, vi } from 'vitest'
import { createManagedContentClient } from '@/lib/content/cockpit/client'
import {
  managedTree,
  parseManagedSnapshot,
  safeManagedUrl,
  type ManagedSnapshot,
} from '@/lib/content/cockpit/model'
import { managedMessages } from '@/lib/content/cockpit/messages'
import * as cockpit from '@/lib/content/cockpit/server'
import { getLocation } from '@/lib/content/cockpit/locations'
import { managedPosts } from '@/lib/content/cockpit/blog'
import { isFounderArticle } from '@/lib/content/blog'
import { prepareArticleHtml } from '@/lib/content/cockpit/article-html'
import {
  contentFrameAncestors,
  verifyContentRevalidation,
} from '@/lib/content/cockpit/integration-security'
import { createHmac } from 'node:crypto'

const snapshot = (text: string): ManagedSnapshot => ({
  collections: {
    page: {
      entries: [{ id: 'title', values: { key: 'title', text: { de: text, en: 'English' } } }],
    },
  },
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.useRealTimers()
})
describe('published content and private preview', () => {
  it('updates the old Zirndorf headings without replacing editorial changes', async () => {
    const managed = vi.spyOn(cockpit, 'getManagedTree')
    try {
      for (const [locale, previous, title, metaTitle] of [
        [
          'de',
          'Immobilienmakler für Zirndorf',
          'Immobilienmakler Zirndorf',
          'Immobilienmakler Zirndorf – Bewertung & Verkauf',
        ],
        [
          'en',
          'Real-estate agent for Zirndorf',
          'Real estate agent in Zirndorf',
          'Zirndorf real estate agent – Valuation & sales',
        ],
      ] as const) {
        managed.mockResolvedValueOnce({ title: previous, metaTitle: previous, lede: 'Edit' })
        expect(await getLocation(locale, 'zirndorf')).toMatchObject({
          title,
          metaTitle,
          lede: 'Edit',
        })
        managed.mockResolvedValueOnce({ title: 'Edited title', metaTitle: previous })
        expect(await getLocation(locale, 'zirndorf')).toMatchObject({
          title: 'Edited title',
          metaTitle,
        })
        managed.mockResolvedValueOnce({ title: previous, metaTitle: 'Edited metadata' })
        expect(await getLocation(locale, 'zirndorf')).toMatchObject({
          title,
          metaTitle: 'Edited metadata',
        })
      }
    } finally {
      managed.mockRestore()
    }
  })

  it('updates the old imported rating without replacing edited copy or unrelated figures', () => {
    const fallback = { title: 'Bei Google 4,9 von 5 aus 246 Bewertungen' }
    expect(
      managedTree(snapshot('Bei Google 4,9 von 5 aus 245 Bewertungen'), 'page', 'de', fallback),
    ).toEqual(fallback)
    for (const title of ['4,9 von 5 aus 250 Bewertungen', 'Archiv mit 245 Bewertungen', '245 m²']) {
      expect(managedTree(snapshot(title), 'page', 'de', fallback)).toEqual({ title })
    }
    const blog = {
      slug: 'review',
      legacySlug: 'real-google-reviews-real-estate-agents',
      title: 'Reviews',
      description: '4.9 stars from 245 Google reviews',
      date: '2026-12-01',
      body: '<p>245 Google reviews</p>',
      faqQuestions: ['How many?'],
      faqAnswers: ['245 Google reviews'],
    }
    const posts = managedPosts(
      { collections: { blog: { entries: [{ id: 'review', values: blog }] } } },
      'en',
    )
    expect(posts?.[0]).toMatchObject({
      description: '4.9 stars from 246 Google reviews',
      body: blog.body,
      faqs: [{ question: 'How many?', answer: '246 Google reviews' }],
    })
  })
  function config() {
    vi.stubEnv('CONTENT_API_URL', 'https://cockpit.atondix.de/api/collect/content')
    vi.stubEnv('CONTENT_API_TOKEN', 'published-token')
    vi.stubEnv('CONTENT_SITE_ID', 'immonation')
  }
  it('deduplicates large published snapshots and invalidates explicitly', async () => {
    config()
    const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify(snapshot('Live'))))
    const load = createManagedContentClient(fetcher)
    const [one, two] = await Promise.all([load(), load()])
    expect(one).toEqual(two)
    expect(fetcher).toHaveBeenCalledTimes(1)
    expect(fetcher.mock.calls[0]?.[1]).toMatchObject({
      cache: 'no-store',
      redirect: 'error',
      headers: { Authorization: 'Bearer published-token' },
    })
    load.invalidate()
    fetcher.mockResolvedValue(new Response(JSON.stringify(snapshot('Neu'))))
    expect(await load()).toEqual(snapshot('Neu'))
    expect(fetcher).toHaveBeenCalledTimes(2)
  })
  it('never puts a draft in the last good published cache', async () => {
    config()
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify(snapshot('Live'))))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ...snapshot('Privat'), siteId: 'immonation', revision: 9 })),
      )
      .mockRejectedValue(new Error('offline'))
    const load = createManagedContentClient(fetcher)
    expect(await load()).toEqual(snapshot('Live'))
    expect(await load('header_segment.payload_segment.signature_segment')).toMatchObject(
      snapshot('Privat'),
    )
    expect(await load('other_header.payload_segment.signature_segment')).toBeNull()
    expect(await load()).toEqual(snapshot('Live'))
  })
  it('rejects a foreign preview and does not fetch redirects or an insecure endpoint', async () => {
    config()
    const fetcher = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ ...snapshot('Foreign'), siteId: 'other', revision: 1 })),
      )
    expect(
      await createManagedContentClient(fetcher)('header_segment.payload_segment.signature_segment'),
    ).toBeNull()
    vi.stubEnv('CONTENT_API_URL', 'http://other.example/api/collect/content')
    expect(await createManagedContentClient(fetcher)()).toBeNull()
    expect(fetcher).toHaveBeenCalledTimes(1)
  })
})
it('overlays existing leaves in both languages without changing routing identity or adding keys', () => {
  const value = snapshot('Neu')
  value.collections.page!.entries.push({
    id: 'unknown',
    values: { key: '__proto__.evil', text: { de: 'evil' } },
  })
  const fallback = { title: { de: 'Alt', en: 'Old' }, slug: 'stable', nested: ['Fallback'] }
  expect(managedTree(value, 'page', 'de', fallback)).toEqual({
    ...fallback,
    title: { de: 'Neu', en: 'English' },
  })
  expect({}).not.toHaveProperty('evil')
  expect(
    parseManagedSnapshot({ collections: { page: { entries: [{ values: null }] } } }),
  ).toBeNull()
})
it('preserves ICU parameters, plural branches, rich tags and nested message arrays', () => {
  const value: ManagedSnapshot = {
    collections: {
      messages_Home: {
        entries: [
          { id: 'one', values: { key: 'title', text: { de: 'Hallo {name}' } } },
          { id: 'two', values: { key: 'broken', text: { de: 'Hallo {password}' } } },
          { id: 'three', values: { key: 'items.0', text: { de: 'Neue Liste' } } },
        ],
      },
    },
  }
  expect(
    managedMessages(value, 'de', {
      Home: { title: 'Guten Tag {name}', broken: 'Text {count}', items: ['Alt'] },
    }),
  ).toEqual({ Home: { title: 'Hallo {name}', broken: 'Text {count}', items: ['Neue Liste'] } })
})
it('renders article HTML with matching anchors and excludes executable code and tracking media', () => {
  const result = prepareArticleHtml(
    '<h2 id="foreign" onclick="x()">Titel</h2><h2>Titel</h2><img src="https://tracker.example/a.gif"><script>evil()</script><a href="javascript:x()">Link</a><video autoplay src="/videos/good.mp4"></video>',
  )
  expect(result.toc.map((item) => item.id)).toEqual(['titel', 'titel-1'])
  expect(result.html).not.toMatch(/foreign|onclick|script|tracker|autoplay|javascript/)
  expect(result.html).toContain('controls preload="none"')
})
it('rejects unsafe link targets and only allows configured HTTPS preview parents', () => {
  for (const href of [
    'javascript:alert(1)',
    '//evil.example',
    '/\\evil',
    'https://user:pass@example.com',
    'https://example.com/\n',
  ])
    expect(safeManagedUrl(href)).toBeNull()
  expect(
    contentFrameAncestors('https://portal.atondix.de,http://bad.example,https://bad.example/path'),
  ).toBe('frame-ancestors https://portal.atondix.de')
})
it('requires a fresh site-bound HMAC before invalidating published content', () => {
  const raw = JSON.stringify({ siteId: 'site-a', revision: 7 }),
    timestamp = '1796049000',
    secret = 'x'.repeat(40)
  const signature = createHmac('sha256', secret).update(`${timestamp}.${raw}`).digest('hex')
  expect(
    verifyContentRevalidation(
      raw,
      timestamp,
      signature,
      'site-a',
      secret,
      Number(timestamp) * 1000,
    ),
  ).toBe(true)
  expect(
    verifyContentRevalidation(
      raw,
      timestamp,
      signature,
      'site-b',
      secret,
      Number(timestamp) * 1000,
    ),
  ).toBe(false)
  expect(
    verifyContentRevalidation(
      raw,
      timestamp,
      signature,
      'site-a',
      secret,
      Number(timestamp) * 1000 + 301000,
    ),
  ).toBe(false)
})
it('requires valid unique locale slugs and uses customer HTML without compiling MDX', () => {
  const value: ManagedSnapshot = {
    collections: {
      blog: {
        entries: [
          {
            id: 'post',
            values: {
              slug: { de: 'artikel', en: 'article' },
              title: { de: 'Titel', en: 'Title' },
              description: { de: 'Text', en: 'Text' },
              body: { de: '<p>Text</p>', en: '<p>Text</p>' },
              date: '2026-11-30',
            },
          },
        ],
      },
    },
  }
  expect(managedPosts(value, 'de')?.[0]).toMatchObject({
    slug: 'artikel',
    bodyFormat: 'html',
    translationKey: 'post',
  })
  value.collections.blog!.entries[0]!.values.slug = { de: '../secret' }
  expect(managedPosts(value, 'de')).toEqual([])
})

it('keeps the founder link for current and renamed Cockpit articles', () => {
  const value: ManagedSnapshot = {
    collections: {
      blog: {
        entries: [
          {
            id: 'editorial-record-17',
            values: {
              slug: { de: 'bildungsspende-uganda', en: 'education-in-uganda' },
              legacySlug: { en: 'uganda-education-donation' },
              title: { de: 'Bildungsspende', en: 'Education donation' },
              description: { de: 'Text', en: 'Text' },
              body: { de: '<p>Text</p>', en: '<p>Text</p>' },
              date: '2026-04-28',
            },
          },
        ],
      },
    },
  }
  expect(managedPosts(value, 'de')?.filter(isFounderArticle)).toHaveLength(1)
  expect(managedPosts(value, 'en')?.filter(isFounderArticle)).toHaveLength(1)
  expect(isFounderArticle({ slug: 'anderer-beitrag' })).toBe(false)
})
