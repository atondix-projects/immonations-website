/**
 * Whether the website tour may offer itself (again). `trigger.ts` decides *when* in a visit
 * the moment is right; this decides whether this visitor should be asked at all:
 *
 * - **Watched** the video (from the card or the assistant overview): no unasked offer while
 *   the record lasts — they know where to find it.
 * - **Not watched, later visit**: offered again after `REOFFER_AFTER_MS`, at most
 *   `MAX_UNWATCHED_OFFERS` times in all.
 * - **Not watched, long session**: one more offer in the same tab session, no sooner than
 *   `SESSION_REOFFER_AFTER_MS` after the first — unless the card was closed explicitly
 *   (✕ or Escape), which is a clear "no" for this visit.
 * - **Expiry**: a record untouched for `RECORD_TTL_MS` is dropped; the visitor counts as new.
 *
 * Pure functions over plain records; the storage helpers below wrap them for the browser.
 */

const DAY_MS = 24 * 60 * 60 * 1000

export const RECORD_TTL_MS = 180 * DAY_MS
export const REOFFER_AFTER_MS = 30 * DAY_MS
export const MAX_UNWATCHED_OFFERS = 3
export const SESSION_REOFFER_AFTER_MS = 10 * 60 * 1000

export type TourOfferRecord = {
  /** Unasked offers so far, and when the last one appeared. */
  offers: number
  lastOfferedAt: number
  /** Played the tour video anywhere. */
  watchedAt: number | null
  /** Closed the card with ✕ or Escape. */
  dismissedAt: number | null
}

/** The current tab session's offers. */
export type TourOfferSession = {
  offeredAt: number | null
  reoffered: boolean
}

export const EMPTY_SESSION: TourOfferSession = { offeredAt: null, reoffered: false }

function lastTouched(record: TourOfferRecord) {
  return Math.max(record.lastOfferedAt, record.watchedAt ?? 0, record.dismissedAt ?? 0)
}

/** Drops a record older than its lifetime, so the visitor counts as new. */
export function liveRecord(record: TourOfferRecord | null, now: number): TourOfferRecord | null {
  if (!record || now - lastTouched(record) > RECORD_TTL_MS) return null
  return record
}

/** No unasked offer can follow for the rest of the record's life: stop listening. */
export function isRetired(record: TourOfferRecord | null, now: number): boolean {
  const live = liveRecord(record, now)
  return Boolean(live && (live.watchedAt !== null || live.offers >= MAX_UNWATCHED_OFFERS))
}

export function canOfferTour(
  record: TourOfferRecord | null,
  session: TourOfferSession,
  now: number,
): boolean {
  const live = liveRecord(record, now)
  if (!live) return session.offeredAt === null
  if (isRetired(live, now)) return false

  if (session.offeredAt !== null) {
    const dismissedThisSession = live.dismissedAt !== null && live.dismissedAt >= session.offeredAt
    return (
      !session.reoffered &&
      !dismissedThisSession &&
      now - session.offeredAt >= SESSION_REOFFER_AFTER_MS
    )
  }
  return now - live.lastOfferedAt >= REOFFER_AFTER_MS
}

export function recordOffer(
  record: TourOfferRecord | null,
  session: TourOfferSession,
  now: number,
): { record: TourOfferRecord; session: TourOfferSession } {
  const live = liveRecord(record, now)
  return {
    record: {
      offers: (live?.offers ?? 0) + 1,
      lastOfferedAt: now,
      watchedAt: live?.watchedAt ?? null,
      dismissedAt: live?.dismissedAt ?? null,
    },
    session: { offeredAt: now, reoffered: session.offeredAt !== null },
  }
}

export function recordWatched(record: TourOfferRecord | null, now: number): TourOfferRecord {
  const live = liveRecord(record, now)
  return {
    offers: live?.offers ?? 0,
    lastOfferedAt: live?.lastOfferedAt ?? 0,
    dismissedAt: live?.dismissedAt ?? null,
    watchedAt: now,
  }
}

export function recordDismissed(record: TourOfferRecord | null, now: number): TourOfferRecord {
  const live = liveRecord(record, now)
  return {
    offers: live?.offers ?? 0,
    lastOfferedAt: live?.lastOfferedAt ?? 0,
    watchedAt: live?.watchedAt ?? null,
    dismissedAt: now,
  }
}

/* Browser storage. Every access is guarded: with storage blocked (private mode, site data
   off) the tour simply behaves as for a new visitor. */

const RECORD_KEY = 'immonation:site-tour'
/** Pre-policy flag ("offered once, ever"); read once as a single offer, then removed. */
const LEGACY_KEY = 'immonation:site-tour-offered'
const SESSION_KEY = 'immonation:site-tour-session'

function isRecord(value: unknown): value is TourOfferRecord {
  if (!value || typeof value !== 'object') return false
  const record = value as Record<string, unknown>
  const stamp = (field: unknown) => field === null || typeof field === 'number'
  return (
    typeof record.offers === 'number' &&
    typeof record.lastOfferedAt === 'number' &&
    stamp(record.watchedAt) &&
    stamp(record.dismissedAt)
  )
}

export function readOfferRecord(now: number): TourOfferRecord | null {
  try {
    const raw = window.localStorage.getItem(RECORD_KEY)
    if (raw) {
      const parsed: unknown = JSON.parse(raw)
      return isRecord(parsed) ? parsed : null
    }
    if (window.localStorage.getItem(LEGACY_KEY) === '1') {
      const migrated = recordOffer(null, EMPTY_SESSION, now).record
      writeOfferRecord(migrated)
      window.localStorage.removeItem(LEGACY_KEY)
      return migrated
    }
  } catch {
    // Unreadable storage or a malformed value: start fresh.
  }
  return null
}

export function writeOfferRecord(record: TourOfferRecord) {
  try {
    window.localStorage.setItem(RECORD_KEY, JSON.stringify(record))
  } catch {
    // Storage blocked: the tour may offer itself again next time.
  }
}

export function readOfferSession(): TourOfferSession {
  try {
    const parsed: unknown = JSON.parse(window.sessionStorage.getItem(SESSION_KEY) ?? 'null')
    if (parsed && typeof parsed === 'object') {
      const session = parsed as Record<string, unknown>
      if (
        (session.offeredAt === null || typeof session.offeredAt === 'number') &&
        typeof session.reoffered === 'boolean'
      ) {
        return { offeredAt: session.offeredAt, reoffered: session.reoffered }
      }
    }
  } catch {
    // Fall through to an empty session.
  }
  return EMPTY_SESSION
}

export function writeOfferSession(session: TourOfferSession) {
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
  } catch {
    // Without storage the session is only as long as this page.
  }
}

/** Playing the tour anywhere counts: called by the video tile itself. */
export function markTourWatched() {
  const now = Date.now()
  writeOfferRecord(recordWatched(readOfferRecord(now), now))
}
