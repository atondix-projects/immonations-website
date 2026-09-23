/**
 * Server-only client for the Google Business Profile API (reviews).
 *
 * The reviews resource still lives on the v4 surface:
 * https://developers.google.com/my-business/reference/rest/v4/accounts.locations.reviews/list
 *
 * Authentication uses an OAuth refresh token issued by the Google account that
 * manages the Immonation business profile (`scripts/google-business-auth.mjs`).
 * None of these values may ever carry a `NEXT_PUBLIC_` prefix.
 */

const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const API_BASE_URL = 'https://mybusiness.googleapis.com/v4'
const PAGE_SIZE = 50
/** 6 × 50 covers the current profile (~223 reviews) with headroom. */
const MAX_PAGES = 6
const REQUEST_TIMEOUT_MS = 8_000

const ENV_KEYS = {
  clientId: 'GOOGLE_BUSINESS_CLIENT_ID',
  clientSecret: 'GOOGLE_BUSINESS_CLIENT_SECRET',
  refreshToken: 'GOOGLE_BUSINESS_REFRESH_TOKEN',
  accountId: 'GOOGLE_BUSINESS_ACCOUNT_ID',
  locationId: 'GOOGLE_BUSINESS_LOCATION_ID',
} as const

const STAR_RATINGS = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5 } as const

export type GoogleBusinessConfig = Readonly<Record<keyof typeof ENV_KEYS, string>>

export type GoogleBusinessReview = {
  id: string
  author: string
  authorPhotoUrl?: string
  rating: 1 | 2 | 3 | 4 | 5
  comment: string
  /** ISO date (YYYY-MM-DD) of the original review. */
  publishedOn: string
}

export type GoogleBusinessReviewSnapshot = {
  reviews: GoogleBusinessReview[]
  averageRating: number | null
  totalReviewCount: number | null
}

type FetchLike = typeof fetch
type EnvSource = Readonly<Record<string, string | undefined>>

/**
 * Reads the credentials from the environment. Returns `null` when the
 * integration is not configured, so callers fall back to curated reviews.
 */
export function readGoogleBusinessConfig(
  env: EnvSource = process.env,
): GoogleBusinessConfig | null {
  const entries = Object.entries(ENV_KEYS).map(
    ([field, key]) => [field, env[key]?.trim() ?? ''] as const,
  )
  const missing = entries.filter(([, value]) => !value)

  if (missing.length === entries.length) {
    // Runs once per cache window (3 h), so this stays visible without spamming.
    console.warn('Google Business Profile reviews not configured; using curated reviews.')
    return null
  }

  if (missing.length > 0) {
    const names = missing.map(([field]) => ENV_KEYS[field as keyof typeof ENV_KEYS])
    console.error(`Google Business Profile config incomplete, missing: ${names.join(', ')}`)
    return null
  }

  const config = Object.fromEntries(entries) as Record<keyof typeof ENV_KEYS, string>
  return {
    ...config,
    accountId: config.accountId.replace(/^accounts\//, ''),
    locationId: config.locationId.replace(/^.*locations\//, ''),
  }
}

/**
 * Google appends machine translations to the comment. Keep only the text the
 * reviewer actually wrote.
 */
export function originalReviewText(comment: string): string {
  const originalMarker = '(Original)'
  const originalIndex = comment.lastIndexOf(originalMarker)
  if (originalIndex >= 0) return comment.slice(originalIndex + originalMarker.length).trim()

  const translatedIndex = comment.indexOf('(Translated by Google)')
  if (translatedIndex >= 0) return comment.slice(0, translatedIndex).trim()

  return comment.trim()
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function readString(record: Record<string, unknown>, key: string): string | undefined {
  const value = record[key]
  return typeof value === 'string' ? value : undefined
}

function toIsoDate(timestamp: string | undefined): string | null {
  if (!timestamp) return null
  const date = new Date(timestamp)
  return Number.isNaN(date.getTime()) ? null : date.toISOString().slice(0, 10)
}

export function parseGoogleBusinessReview(value: unknown): GoogleBusinessReview | null {
  if (!isRecord(value)) return null

  const reviewer = isRecord(value.reviewer) ? value.reviewer : {}
  if (reviewer.isAnonymous === true) return null

  const starRating = readString(value, 'starRating')
  const rating =
    starRating && starRating in STAR_RATINGS
      ? STAR_RATINGS[starRating as keyof typeof STAR_RATINGS]
      : null
  const id = readString(value, 'reviewId')
  const author = readString(reviewer, 'displayName')?.trim()
  const publishedOn = toIsoDate(readString(value, 'createTime'))
  if (!rating || !id || !author || !publishedOn) return null

  const photo = readString(reviewer, 'profilePhotoUrl')
  return {
    id,
    author,
    authorPhotoUrl: photo?.startsWith('https://') ? photo : undefined,
    rating,
    comment: originalReviewText(readString(value, 'comment') ?? ''),
    publishedOn,
  }
}

async function requestAccessToken(config: GoogleBusinessConfig, fetchImpl: FetchLike) {
  const response = await fetchImpl(TOKEN_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      refresh_token: config.refreshToken,
      grant_type: 'refresh_token',
    }),
    cache: 'no-store',
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })

  if (!response.ok) {
    // The body names the OAuth error (e.g. invalid_grant) without echoing secrets.
    throw new Error(`OAuth token refresh failed: ${response.status} ${await response.text()}`)
  }

  const body: unknown = await response.json()
  const token = isRecord(body) ? readString(body, 'access_token') : undefined
  if (!token) throw new Error('OAuth token response did not contain an access token')
  return token
}

function reviewsUrl(config: GoogleBusinessConfig, pageToken?: string) {
  const url = new URL(
    `${API_BASE_URL}/accounts/${encodeURIComponent(config.accountId)}/locations/${encodeURIComponent(config.locationId)}/reviews`,
  )
  url.searchParams.set('pageSize', String(PAGE_SIZE))
  url.searchParams.set('orderBy', 'updateTime desc')
  if (pageToken) url.searchParams.set('pageToken', pageToken)
  return url
}

/**
 * Fetches all reviews (up to `MAX_PAGES`) plus the profile's aggregate rating.
 * Throws on any transport or API error — callers decide on the fallback.
 */
export async function fetchGoogleBusinessReviews(
  config: GoogleBusinessConfig,
  fetchImpl: FetchLike = fetch,
): Promise<GoogleBusinessReviewSnapshot> {
  const accessToken = await requestAccessToken(config, fetchImpl)
  const reviews: GoogleBusinessReview[] = []
  let averageRating: number | null = null
  let totalReviewCount: number | null = null
  let pageToken: string | undefined

  for (let page = 0; page < MAX_PAGES; page += 1) {
    const response = await fetchImpl(reviewsUrl(config, pageToken), {
      headers: { accept: 'application/json', authorization: `Bearer ${accessToken}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })

    if (!response.ok) {
      throw new Error(`Business Profile reviews request failed: ${response.status}`)
    }

    const body: unknown = await response.json()
    if (!isRecord(body)) throw new Error('Business Profile reviews response was not an object')

    if (typeof body.averageRating === 'number') averageRating = body.averageRating
    if (typeof body.totalReviewCount === 'number') totalReviewCount = body.totalReviewCount

    const entries = Array.isArray(body.reviews) ? body.reviews : []
    for (const entry of entries) {
      const parsed = parseGoogleBusinessReview(entry)
      if (parsed) reviews.push(parsed)
    }

    pageToken = readString(body, 'nextPageToken')
    if (!pageToken) break
  }

  return { reviews, averageRating, totalReviewCount }
}
