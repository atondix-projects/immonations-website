import { parseManagedSnapshot, type ManagedSnapshot } from './model'

export function contentConfig() {
  const token = process.env.CONTENT_API_TOKEN,
    siteId = process.env.CONTENT_SITE_ID
  const raw = process.env.CONTENT_API_URL
  if (!token || !siteId || !raw) return null
  try {
    const url = new URL(raw)
    if (
      url.protocol !== 'https:' ||
      url.username ||
      url.password ||
      !url.pathname.endsWith('/collect/content') ||
      url.search ||
      url.hash
    )
      return null
    return { url: url.toString(), token, siteId }
  } catch {
    return null
  }
}

export function createManagedContentClient(fetchFn: typeof fetch = fetch) {
  let lastGood: ManagedSnapshot | null = null,
    cacheUntil = 0,
    generation = 0,
    identity = ''
  let pending: Promise<ManagedSnapshot | null> | null = null
  async function fetchSnapshot(previewToken?: string): Promise<ManagedSnapshot | null> {
    const config = contentConfig()
    if (!config) return null
    if (previewToken !== undefined && !/^[A-Za-z0-9_.-]{20,2048}$/.test(previewToken)) return null
    try {
      const response = await fetchFn(config.url + (previewToken ? '/preview' : ''), {
        headers: {
          Authorization: `Bearer ${previewToken ?? config.token}`,
          Accept: 'application/json',
        },
        redirect: 'error',
        signal: AbortSignal.timeout(3000),
        cache: 'no-store',
      })
      if (!response.ok) throw new Error('Content unavailable')
      const body: unknown = await response.json()
      if (
        previewToken &&
        (!body ||
          typeof body !== 'object' ||
          !('siteId' in body) ||
          body.siteId !== config.siteId ||
          !('revision' in body) ||
          !Number.isInteger(body.revision))
      )
        return null
      const snapshot = parseManagedSnapshot(body)
      if (!snapshot) throw new Error('Invalid snapshot')
      return snapshot
    } catch {
      return previewToken ? null : lastGood
    }
  }
  async function load(previewToken?: string): Promise<ManagedSnapshot | null> {
    if (previewToken !== undefined) return fetchSnapshot(previewToken)
    const config = contentConfig(),
      key = JSON.stringify(config)
    if (key !== identity) {
      identity = key
      lastGood = null
      cacheUntil = 0
      pending = null
      generation++
    }
    if (!config) return null
    if (Date.now() < cacheUntil) return lastGood
    if (pending) return pending
    const started = generation
    const promise = fetchSnapshot()
      .then((snapshot) => {
        if (started === generation) {
          if (snapshot) lastGood = snapshot
          cacheUntil = Date.now() + (snapshot ? 60000 : 10000)
        }
        return snapshot ?? lastGood
      })
      .finally(() => {
        if (pending === promise) pending = null
      })
    pending = promise
    return promise
  }
  return Object.assign(load, {
    invalidate() {
      cacheUntil = 0
      generation++
      pending = null
    },
  })
}
