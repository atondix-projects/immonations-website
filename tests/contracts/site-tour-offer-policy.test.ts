import { describe, expect, it } from 'vitest'
import {
  ABSENCE_RESET_MS,
  EMPTY_SESSION,
  MAX_DISMISSALS,
  REOFFER_AFTER_EVENTS,
  canOfferTour,
  isRetired,
  recordDismissed,
  recordEvents,
  recordOffer,
  recordSeen,
  recordWatched,
  type TourOfferRecord,
} from '@/lib/site-tour/offer-policy'

const T0 = Date.UTC(2026, 0, 1)
const DAY = 24 * 60 * 60 * 1000

describe('site tour offer policy', () => {
  it('offers to a new visitor', () => {
    expect(canOfferTour(null, EMPTY_SESSION, T0)).toBe(true)
  })

  it(`offers again in the same session after ${REOFFER_AFTER_EVENTS} page changes or signals`, () => {
    const first = recordOffer(null, T0)
    expect(canOfferTour(first.record, first.session, T0 + 1)).toBe(false)

    const almost = recordEvents(first.session, REOFFER_AFTER_EVENTS - 1)
    expect(canOfferTour(first.record, almost, T0 + 2)).toBe(false)

    const enough = recordEvents(almost)
    expect(canOfferTour(first.record, enough, T0 + 3)).toBe(true)

    // Each offer starts the count again.
    const second = recordOffer(first.record, T0 + 4)
    expect(second.record.offers).toBe(2)
    expect(canOfferTour(second.record, second.session, T0 + 5)).toBe(false)
  })

  it('does not count events before the first offer', () => {
    expect(recordEvents(EMPTY_SESSION, 5)).toBe(EMPTY_SESSION)
  })

  it('offers in a new session even after earlier unwatched offers', () => {
    let record: TourOfferRecord | null = null
    for (let offer = 0; offer < 5; offer++) record = recordOffer(record, T0 + offer).record
    expect(canOfferTour(record, EMPTY_SESSION, T0 + DAY)).toBe(true)
  })

  it('blocks once the video was started', () => {
    const offered = recordOffer(null, T0)
    const watched = recordWatched(offered.record, T0 + 1_000)
    expect(isRetired(watched, T0 + 2_000)).toBe(true)
    const busy = recordEvents(offered.session, REOFFER_AFTER_EVENTS * 3)
    expect(canOfferTour(watched, busy, T0 + 2_000)).toBe(false)
    expect(canOfferTour(watched, EMPTY_SESSION, T0 + DAY)).toBe(false)
  })

  it(`blocks after ${MAX_DISMISSALS} explicit closes, not after one`, () => {
    const first = recordOffer(null, T0)
    const closedOnce = recordDismissed(first.record, T0 + 1_000)
    expect(isRetired(closedOnce, T0 + 2_000)).toBe(false)
    const enough = recordEvents(first.session, REOFFER_AFTER_EVENTS)
    expect(canOfferTour(closedOnce, enough, T0 + 2_000)).toBe(true)

    const second = recordOffer(closedOnce, T0 + 3_000)
    const closedTwice = recordDismissed(second.record, T0 + 4_000)
    expect(closedTwice.dismissals).toBe(MAX_DISMISSALS)
    expect(isRetired(closedTwice, T0 + 5_000)).toBe(true)
    expect(canOfferTour(closedTwice, EMPTY_SESSION, T0 + DAY)).toBe(false)
  })

  it('lifts the block after a long absence from the site', () => {
    const watched = recordWatched(recordOffer(null, T0).record, T0)
    expect(canOfferTour(watched, EMPTY_SESSION, T0 + ABSENCE_RESET_MS)).toBe(false)
    expect(canOfferTour(watched, EMPTY_SESSION, T0 + ABSENCE_RESET_MS + 1)).toBe(true)
    const restarted = recordOffer(watched, T0 + ABSENCE_RESET_MS + 1).record
    expect(restarted).toMatchObject({ offers: 1, watchedAt: null, dismissals: 0 })
  })

  it('keeps the block while the visitor keeps coming back', () => {
    const watched = recordWatched(null, T0)
    const seen = recordSeen(watched, T0 + ABSENCE_RESET_MS - DAY)
    expect(isRetired(seen, T0 + 2 * ABSENCE_RESET_MS - 2 * DAY)).toBe(true)
  })

  it('creates no record just from a visit, and drops an expired one', () => {
    expect(recordSeen(null, T0)).toBeNull()
    const offered = recordOffer(null, T0).record
    expect(recordSeen(offered, T0 + ABSENCE_RESET_MS + 1)).toBeNull()
  })
})
