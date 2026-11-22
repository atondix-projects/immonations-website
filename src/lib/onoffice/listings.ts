import 'server-only'
import { cache } from 'react'
import { createEstateListingStore } from '@/lib/onoffice/estate-listing-store'
import { createOnOfficeProvider } from '@/lib/onoffice/provider'

export type { EstateListingsResult } from '@/lib/onoffice/estate-listing-store'

const loadFromStore = createEstateListingStore({
  getProvider: () => createOnOfficeProvider(),
  onError: (error, { attempt }) =>
    console.error(`onOffice estate listing failed (attempt ${attempt})`, error),
})

/**
 * The one way pages read public onOffice listings. Every section on a page shares the result,
 * short outages fall back to the last successful list, and a failure is reported as `error` —
 * never disguised as "no listings".
 */
export const loadEstateListings = cache(loadFromStore)
