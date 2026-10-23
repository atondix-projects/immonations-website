import { existsSync } from 'node:fs'
import path from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { OnOfficeProvider } from '@/lib/onoffice/types'
import { createOnOfficeProvider } from '@/lib/onoffice/provider'
import { SITE } from '@/lib/seo/site'
import robots from '@/app/robots'
import sitemap from '@/app/sitemap'

vi.mock('@/lib/onoffice/provider', () => ({ createOnOfficeProvider: vi.fn(() => null) }))

function providerWith(listEstates: OnOfficeProvider['listEstates']) {
  return { listEstates } as OnOfficeProvider
}

afterEach(() => {
  vi.mocked(createOnOfficeProvider).mockReset().mockReturnValue(null)
  vi.restoreAllMocks()
})

describe('sitemap contract', () => {
  it('lists every URL once, each with the full reciprocal hreflang set', async () => {
    const entries = await sitemap()
    const locs = new Set(entries.map((entry) => entry.url))

    expect(locs.size).toBe(entries.length)
    for (const entry of entries) {
      const languages = entry.alternates?.languages ?? {}
      expect(Object.values(languages), `${entry.url} must name itself`).toContain(entry.url)
      expect(languages['x-default'], `${entry.url} needs x-default`).toBeDefined()
      for (const alternate of Object.values(languages)) {
        expect(locs.has(alternate as string), `${alternate} is an alternate but no <loc>`).toBe(
          true,
        )
      }
    }
  })

  it('submits the English pages as their own URLs', async () => {
    const urls = (await sitemap()).map((entry) => entry.url)
    expect(urls).toContain(`${SITE.url}/de`)
    expect(urls).toContain(`${SITE.url}/en`)
    expect(urls).toContain(`${SITE.url}/en/valuation`)
  })

  it('only claims a lastmod where a real date exists', async () => {
    for (const entry of await sitemap()) {
      if (entry.url.includes('/news/')) expect(entry.lastModified).toBeInstanceOf(Date)
      else expect(entry.lastModified, `${entry.url} has an invented lastmod`).toBeUndefined()
    }
  })

  it('never lists a news URL whose MDX file does not exist', async () => {
    const posts = (await sitemap()).filter((entry) => /\/news\/[^/]+$/.test(entry.url))
    expect(posts.length).toBeGreaterThan(0)
    for (const { url } of posts) {
      const [, locale, slug] = url.match(/\/(de|en)\/news\/([^/]+)$/) ?? []
      expect(existsSync(path.join('content', 'blog', locale!, `${slug}.mdx`)), url).toBe(true)
    }
  })

  it('adds onOffice estates in both locales', async () => {
    vi.mocked(createOnOfficeProvider).mockReturnValue(
      providerWith(async () => [{ slug: 'haus-zirndorf-1' } as never]),
    )
    const urls = (await sitemap()).map((entry) => entry.url)
    expect(urls).toContain(`${SITE.url}/de/objekt/haus-zirndorf-1`)
    expect(urls).toContain(`${SITE.url}/en/property/haus-zirndorf-1`)
  })

  it('still ships the catalog when onOffice fails, and says so', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.mocked(createOnOfficeProvider).mockReturnValue(
      providerWith(() => Promise.reject(new Error('provider unavailable'))),
    )

    const entries = await sitemap()
    expect(entries.length).toBeGreaterThan(0)
    expect(log).toHaveBeenCalledOnce()
  })
})

describe('robots contract', () => {
  it('keeps render assets crawlable and points at the sitemap', () => {
    const result = robots()
    const rules = [result.rules].flat()

    expect(result.sitemap).toBe(`${SITE.url}/sitemap.xml`)
    expect(result.host).toBeUndefined()
    expect(rules.flatMap((rule) => [rule.disallow ?? []].flat())).toEqual(['/api/'])
  })
})
