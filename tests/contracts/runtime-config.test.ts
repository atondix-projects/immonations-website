import { afterEach, describe, expect, it, vi } from 'vitest'
import { GET } from '@/app/api/health/route'
import { checkProductionConfig } from '@/lib/ops/runtime-config'

const COMPLETE = {
  ANALYTICS_ENABLED: 'false',
  NEXT_PUBLIC_SITE_URL: 'https://www.immonationgmbh.de',
  ONOFFICE_API_TOKEN: 'token',
  ONOFFICE_API_SECRET: 'secret',
  ALTCHA_HMAC_SECRET: 'a'.repeat(64),
  LEAD_SMTP_HOST: 'smtp.example.de',
  LEAD_SMTP_PORT: '465',
  LEAD_SMTP_USER: 'info@immonations.de',
  LEAD_SMTP_PASSWORD: 'pw',
  LEAD_AUDIT_MAIL_TO: 'audit@example.test',
  LEAD_CONFIRMATION_FROM: 'Immonation <anfrage@immonations.de>',
  OPENROUTER_API_KEY: 'key',
  TRUST_PROXY: 'true',
}

const MEASURING = {
  ...COMPLETE,
  ANALYTICS_ENABLED: 'true',
  ANALYTICS_ORIGIN: COMPLETE.NEXT_PUBLIC_SITE_URL,
  ANALYTICS_UMAMI_URL: 'http://collector:3000',
  ANALYTICS_UMAMI_WEBSITE_ID: 'dcd22e5e-8484-481a-b1a7-19d31322d271',
  ANALYTICS_TRUST_CADDY: 'true',
  ANALYTICS_IP_KEY: 'test-only',
}

const names = (env: Record<string, string | undefined>) =>
  checkProductionConfig(env).map((issue) => `${issue.severity}:${issue.name}`)

describe('production configuration check', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('accepts a complete production environment', () => {
    expect(names(COMPLETE)).toEqual([])
    expect(names(MEASURING)).toEqual([])
    expect(names({ ...MEASURING, ANALYTICS_TRUST_CADDY: 'false', ANALYTICS_IP_KEY: '' })).toEqual(
      [],
    )
  })

  it.each([
    ['ANALYTICS_ENABLED', undefined],
    ['ANALYTICS_ENABLED', 'yes'],
    ['ANALYTICS_ORIGIN', 'https://other.example'],
    ['ANALYTICS_ORIGIN', ''],
    ['ANALYTICS_UMAMI_URL', 'not-an-origin'],
    ['ANALYTICS_UMAMI_URL', 'https://collector.example/api/send'],
    ['ANALYTICS_UMAMI_URL', 'https://user@collector.example'],
    ['ANALYTICS_UMAMI_WEBSITE_ID', 'invalid'],
    ['ANALYTICS_TRUST_CADDY', ''],
    ['ANALYTICS_IP_KEY', '   '],
  ] as const)('reports an invalid %s without exposing settings', async (key, value) => {
    expect(names({ ...MEASURING, [key]: value })).toEqual(['error:' + key])
    for (const [name, setting] of Object.entries(MEASURING)) vi.stubEnv(name, setting)
    vi.stubEnv(key, value)
    expect(await GET().json()).toEqual({ ok: true, configComplete: false })
  })

  it('names every missing secret and rejects a local or slashed site URL', () => {
    expect(names({})).toEqual(
      expect.arrayContaining([
        'error:NEXT_PUBLIC_SITE_URL',
        'error:ONOFFICE_API_TOKEN',
        'error:ALTCHA_HMAC_SECRET',
        'error:LEAD_SMTP_PASSWORD',
        'error:LEAD_AUDIT_MAIL_TO',
        'error:LEAD_CONFIRMATION_FROM',
        'error:OPENROUTER_API_KEY',
        'warning:TRUST_PROXY',
      ]),
    )
    for (const url of ['http://localhost:3000', 'http://immonationgmbh.de', 'https://x.de/', 'x']) {
      expect(names({ ...COMPLETE, NEXT_PUBLIC_SITE_URL: url })).toEqual([
        'error:NEXT_PUBLIC_SITE_URL',
      ])
    }
  })

  it('does not require the assistant key when the chat is switched off', () => {
    expect(names({ ...COMPLETE, OPENROUTER_API_KEY: '', CHAT_ENABLED: 'false' })).toEqual([])
  })

  it('health answers 200 and reports completeness without naming variables', async () => {
    for (const [key, value] of Object.entries(COMPLETE)) vi.stubEnv(key, value)
    const complete = await GET().json()
    expect(complete).toEqual({ ok: true, configComplete: true })

    vi.stubEnv('ONOFFICE_API_SECRET', '')
    const response = GET()
    expect(response.status).toBe(200)
    expect(response.headers.get('cache-control')).toBe('no-store')
    const body = await response.json()
    expect(body).toEqual({ ok: true, configComplete: false })
  })
})
