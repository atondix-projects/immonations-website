import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  originalReviewText,
  parseGoogleBusinessReview,
  readGoogleBusinessConfig,
} from '@/lib/content/google-business-reviews'
import {
  CURATED_REVIEW_COUNT,
  formatGoogleRating,
  listTestimonialReviews,
  mergeReviews,
  PUBLISHED_GOOGLE_RATING,
  PUBLISHED_GOOGLE_REVIEW_COUNT,
  type DisplayReview,
} from '@/lib/content/google-reviews'

// Outside a Next.js server there is no incremental cache; run the loader directly.
vi.mock('next/cache', () => ({
  unstable_cache: <T>(fn: T) => fn,
}))

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

const GBP_ENV = {
  GOOGLE_BUSINESS_CLIENT_ID: 'client-id',
  GOOGLE_BUSINESS_CLIENT_SECRET: 'client-secret',
  GOOGLE_BUSINESS_REFRESH_TOKEN: 'refresh-token',
  GOOGLE_BUSINESS_ACCOUNT_ID: 'accounts/111',
  GOOGLE_BUSINESS_LOCATION_ID: 'locations/222',
}

function stubGbpEnv() {
  for (const [key, value] of Object.entries(GBP_ENV)) vi.stubEnv(key, value)
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

function gbpReview(overrides: Record<string, unknown> = {}) {
  return {
    name: 'accounts/111/locations/222/reviews/r1',
    reviewId: 'r1',
    reviewer: {
      displayName: 'Live Reviewer',
      profilePhotoUrl: 'https://lh3.googleusercontent.com/avatar',
      isAnonymous: false,
    },
    starRating: 'FIVE',
    comment: 'Eine ausführliche aktuelle Bewertung über den Verkauf und die Betreuung.',
    createTime: '2026-09-05T10:15:00.123Z',
    updateTime: '2026-09-06T08:00:00Z',
    ...overrides,
  }
}

function item(
  overrides: Partial<DisplayReview> & Pick<DisplayReview, 'id' | 'author' | 'quote'>,
): DisplayReview {
  return {
    rating: 5,
    source: 'google',
    sourceUrl: 'https://www.google.com/maps?cid=3199252424447906498',
    publishedOn: '2026-07-01',
    datePrecision: 'day',
    ...overrides,
  }
}

describe('google review merge', () => {
  it('keeps a substantial curated library for the slideshow fallback', () => {
    expect(CURATED_REVIEW_COUNT).toBeGreaterThanOrEqual(18)
  })

  it('prefers live Google reviews and drops curated duplicates', () => {
    const live = item({
      id: 'live-1',
      author: 'Ella Stoss',
      quote:
        'Wir haben mit Immonation unser Haus in Fischbach innerhalb kürzester Zeit verkauft. Der Service war von Beginn an erstklassig.',
      publishedOn: '2026-07-10',
    })
    const curated = item({
      id: 'ella-stoss',
      author: 'Ella Stoss',
      quote:
        'Wir haben mit Immonation unser Haus in Fischbach innerhalb kürzester Zeit verkauft. Der Service war von Beginn an erstklassig, wir wurden zu jeder Zeit informiert.',
      publishedOn: '2026-07-08',
    })

    const merged = mergeReviews([live], [curated])
    expect(merged).toHaveLength(1)
    expect(merged[0]?.id).toBe('live-1')
  })

  it('ignores quotes that are too short to stand as a testimonial', () => {
    const merged = mergeReviews(
      [
        item({
          id: 'short',
          author: 'Test',
          quote: 'Super.',
        }),
      ],
      [],
    )
    expect(merged).toHaveLength(0)
  })

  it('sorts newest reviews first', () => {
    const merged = mergeReviews(
      [],
      [
        item({
          id: 'older',
          author: 'Older',
          quote: 'Eine ausführliche ältere Bewertung über den Verkaufsprozess und die Betreuung.',
          publishedOn: '2024-01-01',
        }),
        item({
          id: 'newer',
          author: 'Newer',
          quote: 'Eine ausführliche neuere Bewertung über den Verkaufsprozess und die Betreuung.',
          publishedOn: '2026-01-01',
        }),
      ],
    )

    expect(merged.map((entry) => entry.id)).toEqual(['newer', 'older'])
  })
})

describe('google business profile reviews', () => {
  it('maps enum ratings, RFC 3339 dates and the nested reviewer', () => {
    expect(parseGoogleBusinessReview(gbpReview({ starRating: 'FOUR' }))).toEqual({
      id: 'r1',
      author: 'Live Reviewer',
      authorPhotoUrl: 'https://lh3.googleusercontent.com/avatar',
      rating: 4,
      comment: 'Eine ausführliche aktuelle Bewertung über den Verkauf und die Betreuung.',
      publishedOn: '2026-09-05',
    })
  })

  it('drops anonymous, unrated and undated reviews', () => {
    expect(parseGoogleBusinessReview(gbpReview({ reviewer: { isAnonymous: true } }))).toBeNull()
    expect(
      parseGoogleBusinessReview(gbpReview({ starRating: 'STAR_RATING_UNSPECIFIED' })),
    ).toBeNull()
    expect(parseGoogleBusinessReview(gbpReview({ createTime: 'not-a-date' }))).toBeNull()
  })

  it('keeps only the text the reviewer wrote, not Google translations', () => {
    expect(originalReviewText('Great team\n\n(Translated by Google)\nTolles Team')).toBe(
      'Great team',
    )
    expect(originalReviewText('(Translated by Google) Great team\n\n(Original)\nTolles Team')).toBe(
      'Tolles Team',
    )
  })

  it('treats missing credentials as unconfigured and partial ones as invalid', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})

    expect(readGoogleBusinessConfig({})).toBeNull()
    expect(readGoogleBusinessConfig({ GOOGLE_BUSINESS_CLIENT_ID: 'x' })).toBeNull()
    expect(error).toHaveBeenCalledWith(expect.stringContaining('GOOGLE_BUSINESS_REFRESH_TOKEN'))
    expect(readGoogleBusinessConfig(GBP_ENV)).toMatchObject({
      accountId: '111',
      locationId: '222',
    })
  })

  it('merges live reviews and uses the live aggregate rating', async () => {
    stubGbpEnv()
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(json({ access_token: 'access-token', expires_in: 3599 }))
      .mockResolvedValueOnce(
        json({
          reviews: [
            gbpReview(),
            gbpReview({ reviewId: 'r2', starRating: 'THREE' }),
            gbpReview({ reviewId: 'r3', comment: 'Top!' }),
          ],
          averageRating: 4.87,
          totalReviewCount: 241,
          nextPageToken: 'page-2',
        }),
      )
      .mockResolvedValueOnce(
        json({
          reviews: [
            gbpReview({
              reviewId: 'r4',
              reviewer: { displayName: 'Second Page' },
              comment: 'Eine zweite ausführliche Bewertung über die Vermarktung der Wohnung.',
              createTime: '2026-08-01T09:00:00Z',
            }),
          ],
          averageRating: 4.87,
          totalReviewCount: 241,
        }),
      )
    vi.stubGlobal('fetch', fetchMock)

    const result = await listTestimonialReviews()
    const live = result.reviews.filter((review) => review.isLiveGoogle)

    expect(result).toMatchObject({ live: true, rating: 4.9, reviewCount: 241 })
    // 3-star and too-short reviews are filtered; both pages are read.
    expect(live.map((review) => review.id)).toEqual(['google-r1', 'google-r4'])
    expect(live[0]).toMatchObject({
      author: 'Live Reviewer',
      authorPhotoUrl: 'https://lh3.googleusercontent.com/avatar',
      sourceUrl: 'https://www.google.com/maps?cid=3199252424447906498',
      publishedOn: '2026-09-05',
      datePrecision: 'day',
    })

    const [tokenUrl, tokenInit] = fetchMock.mock.calls[0] ?? []
    expect(tokenUrl).toBe('https://oauth2.googleapis.com/token')
    expect(String(tokenInit?.body)).toContain('grant_type=refresh_token')

    const [firstPage, firstInit] = fetchMock.mock.calls[1] ?? []
    expect(String(firstPage)).toBe(
      'https://mybusiness.googleapis.com/v4/accounts/111/locations/222/reviews?pageSize=50&orderBy=updateTime+desc',
    )
    expect(firstInit?.headers).toMatchObject({ authorization: 'Bearer access-token' })
    expect(String(fetchMock.mock.calls[2]?.[0])).toContain('pageToken=page-2')
  })

  it('falls back to curated reviews and published figures when the API fails', async () => {
    stubGbpEnv()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json({ error: 'invalid_grant' }, 400)))

    const result = await listTestimonialReviews()

    expect(result.live).toBe(false)
    expect(result.rating).toBe(PUBLISHED_GOOGLE_RATING)
    expect(result.reviewCount).toBe(PUBLISHED_GOOGLE_REVIEW_COUNT)
    expect(result.reviews.length).toBeGreaterThanOrEqual(CURATED_REVIEW_COUNT)
    expect(result.reviews.some((review) => review.isLiveGoogle)).toBe(false)
  })

  it('makes no network request when the integration is not configured', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    for (const key of Object.keys(GBP_ENV)) vi.stubEnv(key, '')
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const result = await listTestimonialReviews()

    expect(fetchMock).not.toHaveBeenCalled()
    expect(result.live).toBe(false)
  })

  it('formats ratings with exactly one decimal per locale', () => {
    expect(formatGoogleRating(5, 'de')).toBe('5,0')
    expect(formatGoogleRating(4.9, 'en')).toBe('4.9')
  })
})
