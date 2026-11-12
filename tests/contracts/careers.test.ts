import { describe, expect, it } from 'vitest'
import de from '../../messages/de.json'
import en from '../../messages/en.json'
import { JOB_IDS, JOBS } from '@/lib/content/jobs'
import { jobPosting } from '@/lib/seo/jsonld'
import { getRouteById, listIndexableRoutes } from '@/lib/routing/route-catalog'

const LIST_KEYS = ['tasks', 'profile', 'offer'] as const

describe('careers contract', () => {
  it('has one record per job id', () => {
    expect(JOBS.map((job) => job.id)).toEqual([...JOB_IDS])
  })

  it.each(JOB_IDS)('%s has matching, non-empty copy in both locales', (id) => {
    const german = de.CareersPage.jobs[id]
    const english = en.CareersPage.jobs[id]
    expect(Object.keys(german).sort()).toEqual(Object.keys(english).sort())
    for (const key of LIST_KEYS) {
      expect(german[key].length).toBeGreaterThan(0)
      expect(english[key]).toHaveLength(german[key].length)
    }
    // Schema- und Betrefftitel dürfen keine weichen Trennstellen tragen.
    expect(german.title).not.toContain('­')
    expect(english.title).not.toContain('­')
  })

  it('uses unique slugs per locale', () => {
    for (const locale of ['de', 'en'] as const) {
      const slugs = JOBS.map((job) => job.slugs[locale])
      expect(new Set(slugs).size).toBe(slugs.length)
    }
  })

  it('does not invent an expiry for permanently open vacancies', () => {
    for (const job of JOBS) {
      expect(job.validThrough).toBeUndefined()
      expect(job.datePosted).toBe('2026-10-05')
    }
  })

  it('omits unknown expiry from serialized schema but preserves a supplied real deadline', () => {
    const posting = {
      url: 'https://www.immonationgmbh.de/de/karriere/beispiel',
      title: 'Example vacancy',
      description: '<p>Example vacancy</p>',
      datePosted: '2026-10-05',
      employmentType: 'FULL_TIME',
    }
    expect(JSON.parse(JSON.stringify(jobPosting(posting)))).not.toHaveProperty('validThrough')
    expect(jobPosting({ ...posting, validThrough: '2026-12-31' }).validThrough).toBe('2026-12-31')
  })

  it('indexes open postings only', () => {
    const indexable = new Set(listIndexableRoutes().map((route) => route.id))
    for (const job of JOBS) {
      expect(getRouteById(`job:${job.id}`)).toBeDefined()
      expect(indexable.has(`job:${job.id}`)).toBe(job.status === 'open')
    }
  })
})
