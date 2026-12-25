import 'server-only'
import { unstable_cache } from 'next/cache'
import { unstable_rethrow } from 'next/navigation'
import { cache } from 'react'
import { createEstateListingStore } from '@/lib/onoffice/estate-listing-store'
import type { EstateListingsResult } from '@/lib/onoffice/estate-listing-store'
import { publicListings, servePhoto } from './photos'
import { createOnOfficeProvider } from '@/lib/onoffice/provider'

export type { EstateListingsResult } from '@/lib/onoffice/estate-listing-store'

/** How long statically generated pages (the homepage teaser) reuse one onOffice answer. */
export const STATIC_LISTINGS_REVALIDATE_SECONDS = 300

const loadFromStore = createEstateListingStore({
  getProvider: () => createOnOfficeProvider(),
  onError: (error, { attempt }) =>
    console.error(`onOffice estate listing failed (attempt ${attempt})`, error),
  rethrow: unstable_rethrow,
})

/**
 * The one way dynamic pages read public onOffice listings. Every section on a page shares the
 * result, short outages fall back to the last successful list, and a failure is reported as
 * `error` — never disguised as "no listings".
 */
export const loadEstateListings = cache(async () => publicListings(await loadFromStore()))

export function getListingPhoto(request: Request) {
  return servePhoto(request, loadFromStore)
}

class ListingsUnavailableError extends Error {}

const loadCachedListings = unstable_cache(
  async (): Promise<EstateListingsResult> => {
    const result = await loadFromStore()
    // Throwing keeps an error out of the data cache, so the next regeneration asks onOffice
    // again instead of reusing "unavailable" for five minutes.
    if (result.status === 'error')
      throw new ListingsUnavailableError('onOffice listings unavailable')
    return publicListings(result)
  },
  ['onoffice-estate-listings-local-photos'],
  { revalidate: STATIC_LISTINGS_REVALIDATE_SECONDS },
)

/**
 * For statically generated (ISR) pages. onOffice requests are `no-store`; called directly they
 * would turn the page dynamic at regeneration time and abort it. Inside the data cache they do
 * not, and the result is shared for {@link STATIC_LISTINGS_REVALIDATE_SECONDS}.
 */
export const loadStaticEstateListings = cache(async (): Promise<EstateListingsResult> => {
  try {
    return await loadCachedListings()
  } catch (error) {
    unstable_rethrow(error)
    if (!(error instanceof ListingsUnavailableError)) throw error
    return { status: 'error', listings: [] }
  }
})
