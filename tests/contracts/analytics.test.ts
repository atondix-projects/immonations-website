import { afterEach, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { POST } from '@/app/api/analytics/route'
import { isAnalyticsPath, readCampaign } from '@/lib/analytics/events'

const origin = 'https://www.immonationgmbh.de'

function configure() {
  vi.stubEnv('ANALYTICS_ENABLED', 'true')
  vi.stubEnv('ANALYTICS_ORIGIN', origin)
  vi.stubEnv('ANALYTICS_UMAMI_URL', 'http://immonation-umami:3000')
  vi.stubEnv('ANALYTICS_UMAMI_WEBSITE_ID', 'test-website')
  vi.stubEnv('ANALYTICS_TRUST_CADDY', 'true')
  vi.stubEnv('ANALYTICS_IP_KEY', 'test-key')
  return vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json({ accepted: true })),
  )
}

function request(input: object, headers: HeadersInit = {}) {
  return new NextRequest(origin + '/api/analytics', {
    method: 'POST',
    headers: {
      origin,
      'content-type': 'application/json',
      'user-agent': 'Test browser',
      'x-forwarded-for': '203.0.113.20',
      ...headers,
    },
    body: JSON.stringify(input),
  })
}

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('website statistics', () => {
  it('only carries campaign values defined by the site', () => {
    expect(
      readCampaign(
        new URLSearchParams('utm_source=immonation&utm_campaign=private&utm_medium=email&id=12'),
      ),
    ).toBe('utm_source=immonation&utm_medium=email')
    expect(isAnalyticsPath('/de/danke/bewertung')).toBe(false)
    expect(isAnalyticsPath('/en/mail-preview')).toBe(false)
  })

  it('strips extras and never forwards the plaintext address', async () => {
    configure()
    const result = await POST(
      request({
        kind: 'pageview',
        path: '/de/kontakt',
        campaign: 'utm_source=immonation&utm_medium=private',
        referrer: 'https://www.example.org/private?email=test@example.org',
        email: 'test@example.org',
      }),
    )
    expect(result.status).toBe(204)
    const [[url, options]] = vi.mocked(fetch).mock.calls as unknown as [[URL, RequestInit]]
    expect(url.pathname).toBe('/api/send')
    expect(options.headers).toEqual(expect.any(Headers))
    expect((options.headers as Headers).has('x-forwarded-for')).toBe(false)
    expect(JSON.parse(String(options.body))).toEqual({
      type: 'event',
      payload: {
        hostname: 'www.immonationgmbh.de',
        language: 'de',
        url: '/de/kontakt?utm_source=immonation',
        referrer: 'https://example.org',
        website: 'test-website',
        salt: expect.stringMatching(/^[A-Za-z0-9_-]{43}$/),
      },
    })
  })

  it('drops preview, foreign origin, unknown route and disabled analytics', async () => {
    configure()
    await POST(request({ kind: 'pageview', path: '/de' }, { origin: 'https://example.org' }))
    await POST(
      request({ kind: 'pageview', path: '/de' }, { cookie: 'atondix_content_preview=anything' }),
    )
    await POST(request({ kind: 'pageview', path: '/de/potentially-private' }))
    vi.stubEnv('ANALYTICS_ENABLED', 'false')
    await POST(request({ kind: 'pageview', path: '/de' }))
    expect(fetch).not.toHaveBeenCalled()
  })
})
