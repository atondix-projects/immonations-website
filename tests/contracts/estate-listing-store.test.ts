import { describe, expect, it, vi } from 'vitest'
import { createEstateListingStore } from '@/lib/onoffice/estate-listing-store'
import type { EstateListing } from '@/lib/onoffice/types'

const HOUSE = { slug: 'haus-zirndorf-1' } as EstateListing
const FLAT = { slug: 'wohnung-fuerth-2' } as EstateListing
const fail = () => Promise.reject(new Error('onOffice timeout'))

function setup(listEstates: () => Promise<readonly EstateListing[]>, start = 0) {
  let clock = start
  const spy = vi.fn(listEstates)
  const load = createEstateListingStore({
    getProvider: () => ({ listEstates: spy }),
    now: () => clock,
    sleep: async () => {},
  })
  return { load, spy, advance: (ms: number) => (clock += ms) }
}

describe('estate listing store', () => {
  it('reports not-configured without onOffice credentials', async () => {
    const load = createEstateListingStore({ getProvider: () => null })
    expect(await load()).toEqual({ status: 'not-configured', listings: [] })
  })

  it('retries a failed call once before giving up', async () => {
    const { load, spy } = setup(
      vi.fn().mockRejectedValueOnce(new Error('blip')).mockResolvedValue([HOUSE]),
    )
    expect(await load()).toEqual({ status: 'live', listings: [HOUSE], stale: false })
    expect(spy).toHaveBeenCalledTimes(2)
  })

  it('reports an error, never an empty list, when onOffice is down with no earlier copy', async () => {
    const { load } = setup(fail)
    expect(await load()).toEqual({ status: 'error', listings: [] })
  })

  it('keeps showing the last successful list through an outage', async () => {
    const listEstates = vi.fn().mockResolvedValueOnce([HOUSE]).mockImplementation(fail)
    const { load, advance } = setup(listEstates)
    await load()
    advance(5 * 60_000)
    expect(await load()).toEqual({ status: 'live', listings: [HOUSE], stale: true })
  })

  it('drops the last good copy once it is a day old', async () => {
    const listEstates = vi.fn().mockResolvedValueOnce([HOUSE]).mockImplementation(fail)
    const { load, advance } = setup(listEstates)
    await load()
    advance(25 * 60 * 60_000)
    expect((await load()).status).toBe('error')
  })

  it('lets framework control-flow errors through instead of counting them as an outage', async () => {
    const bailOut = Object.assign(new Error('Dynamic server usage'), {
      digest: 'DYNAMIC_SERVER_USAGE',
    })
    const onError = vi.fn()
    const load = createEstateListingStore({
      getProvider: () => ({ listEstates: () => Promise.reject(bailOut) }),
      sleep: async () => {},
      onError,
      rethrow: (error) => {
        if ((error as { digest?: string }).digest === 'DYNAMIC_SERVER_USAGE') throw error
      },
    })
    await expect(load()).rejects.toBe(bailOut)
    expect(onError).not.toHaveBeenCalled()
  })

  it('reuses a fresh list and shares one request between concurrent callers', async () => {
    const { load, spy, advance } = setup(async () => [HOUSE])
    await Promise.all([load(), load(), load()])
    expect(spy).toHaveBeenCalledTimes(1)
    await load()
    expect(spy).toHaveBeenCalledTimes(1)
    advance(61_000)
    spy.mockResolvedValue([FLAT])
    expect((await load()).listings).toEqual([FLAT])
  })
})
