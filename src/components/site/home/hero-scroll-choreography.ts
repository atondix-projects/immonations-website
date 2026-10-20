/**
 * Scroll choreography of the pinned homepage hero: the mark folds into the house
 * (`HeroHouse`) over most of the pinned travel, the rest is a short hold on the finished
 * house before the page moves on. The intro video no longer lives in the hero — it opens
 * from the site-tour button in the corner (`corner-dock/site-tour.tsx`).
 *
 * Unpinned (narrow or short screens, reduced motion) the whole scroll progress belongs to
 * the house.
 */

/** Share of the pinned scroll travel in which the house builds; the rest is a hold. */
export const HOUSE_ACT_END = 0.85

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1)

export function toHouseProgress(progress: number, pinned: boolean) {
  return pinned ? clamp01(progress / HOUSE_ACT_END) : clamp01(progress)
}
