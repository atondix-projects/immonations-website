import { describe, expect, it } from 'vitest'
import {
  EMPTY_SESSION,
  MAX_UNWATCHED_OFFERS,
  RECORD_TTL_MS,
  REOFFER_AFTER_MS,
  SESSION_REOFFER_AFTER_MS,
  canOfferTour,
  isRetired,
  recordDismissed,
  recordOffer,
  recordWatched,
  type TourOfferRecord,
} from '@/lib/site-tour/offer-policy'

const T0 = Date.UTC(2026, 0, 1)
const DAY = 24 * 60 * 60 * 1000

/** A visitor who saw the card once, on an earlier visit, without watching. */
const offeredOnce: TourOfferRecord = recordOffer(null, EMPTY_SESSION, T0).record

describe('site tour offer policy', () => {
  it('offers to a new visitor', () => {
    expect(canOfferTour(null, EMPTY_SESSION, T0)).toBe(true)
  })

  it('never offers again unasked once the video was watched, until the record expires', () => {
    const watched = recordWatched(offeredOnce, T0 + DAY)
    expect(isRetired(watched, T0 + 2 * DAY)).toBe(true)
    expect(canOfferTour(watched, EMPTY_SESSION, T0 + REOFFER_AFTER_MS * 3)).toBe(false)
    expect(canOfferTour(watched, EMPTY_SESSION, T0 + DAY + RECORD_TTL_MS + 1)).toBe(true)
  })

  it('offers an unwatched tour again on a later visit after the cooldown', () => {
    expect(canOfferTour(offeredOnce, EMPTY_SESSION, T0 + REOFFER_AFTER_MS - 1)).toBe(false)
    expect(canOfferTour(offeredOnce, EMPTY_SESSION, T0 + REOFFER_AFTER_MS)).toBe(true)
  })

  it('stops after a few unwatched offers', () => {
    let record: TourOfferRecord | null = null
    let at = T0
    for (let offer = 0; offer < MAX_UNWATCHED_OFFERS; offer++) {
      expect(canOfferTour(record, EMPTY_SESSION, at)).toBe(true)
      record = recordOffer(record, EMPTY_SESSION, at).record
      at += REOFFER_AFTER_MS
    }
    expect(canOfferTour(record, EMPTY_SESSION, at)).toBe(false)
    expect(isRetired(record, at)).toBe(true)
  })

  it('offers once more in a long session, but not twice and not soon', () => {
    const first = recordOffer(null, EMPTY_SESSION, T0)
    expect(canOfferTour(first.record, first.session, T0 + SESSION_REOFFER_AFTER_MS - 1)).toBe(false)
    expect(canOfferTour(first.record, first.session, T0 + SESSION_REOFFER_AFTER_MS)).toBe(true)

    const second = recordOffer(first.record, first.session, T0 + SESSION_REOFFER_AFTER_MS)
    expect(second.session.reoffered).toBe(true)
    expect(canOfferTour(second.record, second.session, T0 + 5 * SESSION_REOFFER_AFTER_MS)).toBe(
      false,
    )
  })

  it('respects an explicit close for the rest of the session', () => {
    const first = recordOffer(null, EMPTY_SESSION, T0)
    const closed = recordDismissed(first.record, T0 + 1_000)
    expect(canOfferTour(closed, first.session, T0 + 3 * SESSION_REOFFER_AFTER_MS)).toBe(false)
    // A later visit is a new chance.
    expect(canOfferTour(closed, EMPTY_SESSION, T0 + REOFFER_AFTER_MS + 1_000)).toBe(true)
  })

  it('forgets a record that has not been touched for its lifetime', () => {
    expect(canOfferTour(offeredOnce, EMPTY_SESSION, T0 + RECORD_TTL_MS + 1)).toBe(true)
    const restarted = recordOffer(offeredOnce, EMPTY_SESSION, T0 + RECORD_TTL_MS + 1).record
    expect(restarted.offers).toBe(1)
  })
})
