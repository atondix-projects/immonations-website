import type { EstateListing, OnOfficeProvider } from '@/lib/onoffice/types'

export type EstateListingsResult =
  | {
      readonly status: 'live'
      readonly listings: readonly EstateListing[]
      /** True when onOffice failed and the last successful list is being served instead. */
      readonly stale: boolean
    }
  | { readonly status: 'error'; readonly listings: readonly [] }
  | { readonly status: 'not-configured'; readonly listings: readonly [] }

export type EstateListingStoreOptions = {
  /** Returns the configured provider, or null when onOffice credentials are missing. */
  readonly getProvider: () => Pick<OnOfficeProvider, 'listEstates'> | null
  /** A successful list is reused for this long before onOffice is asked again. */
  readonly freshForMs?: number
  /** After a failed call, the last successful list keeps being shown for this long. */
  readonly keepLastGoodForMs?: number
  /** Pause before the single retry of a failed call. */
  readonly retryDelayMs?: number
  readonly now?: () => number
  readonly sleep?: (ms: number) => Promise<void>
  readonly onError?: (error: unknown, context: { readonly attempt: number }) => void
  /**
   * Throws errors that are not onOffice failures but framework control flow (Next.js uses
   * thrown errors for dynamic-rendering bail-outs, redirects and not-found). Those must
   * reach the framework instead of being counted as an outage.
   */
  readonly rethrow?: (error: unknown) => void
}

const MINUTE = 60_000

type Snapshot = { readonly listings: readonly EstateListing[]; readonly fetchedAt: number }

/**
 * Keeps public listings visible through short onOffice outages: a failed call is retried once,
 * concurrent callers share one request, and when onOffice still fails the last successful list
 * is served (marked `stale`) instead of an empty page.
 */
export function createEstateListingStore({
  getProvider,
  freshForMs = MINUTE,
  keepLastGoodForMs = 24 * 60 * MINUTE,
  retryDelayMs = 750,
  now = Date.now,
  sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  onError = () => {},
  rethrow = () => {},
}: EstateListingStoreOptions) {
  let lastGood: Snapshot | null = null
  let inFlight: Promise<EstateListingsResult> | null = null

  async function fetchWithRetry(
    provider: Pick<OnOfficeProvider, 'listEstates'>,
  ): Promise<readonly EstateListing[]> {
    try {
      return await provider.listEstates()
    } catch (error) {
      rethrow(error)
      onError(error, { attempt: 1 })
      await sleep(retryDelayMs)
      return provider.listEstates()
    }
  }

  async function refresh(
    provider: Pick<OnOfficeProvider, 'listEstates'>,
  ): Promise<EstateListingsResult> {
    try {
      const listings = await fetchWithRetry(provider)
      lastGood = { listings, fetchedAt: now() }
      return { status: 'live', listings, stale: false }
    } catch (error) {
      rethrow(error)
      onError(error, { attempt: 2 })
      if (lastGood && now() - lastGood.fetchedAt <= keepLastGoodForMs) {
        return { status: 'live', listings: lastGood.listings, stale: true }
      }
      return { status: 'error', listings: [] }
    }
  }

  return async function load(): Promise<EstateListingsResult> {
    const provider = getProvider()
    if (!provider) return { status: 'not-configured', listings: [] }
    if (lastGood && now() - lastGood.fetchedAt < freshForMs) {
      return { status: 'live', listings: lastGood.listings, stale: false }
    }
    inFlight ??= refresh(provider).finally(() => {
      inFlight = null
    })
    return inFlight
  }
}
