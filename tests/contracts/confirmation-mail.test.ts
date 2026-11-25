import { describe, expect, it } from 'vitest'
import de from '../../messages/de.json'
import en from '../../messages/en.json'
import { buildConfirmationMail, safeGreetingName } from '@/lib/leads/confirmation-mail/build'
import { CONFIRMATION_KINDS, type ConfirmationKind } from '@/lib/leads/confirmation-mail/copy'
import { escapeHtml } from '@/lib/leads/confirmation-mail/html'
import { isMailPreviewEnabled } from '@/lib/leads/confirmation-mail/preview'

const assets = { logo: 'https://example.test/logo.png', mark: 'https://example.test/mark.png' }

function mail(
  kind: ConfirmationKind,
  overrides: Partial<Parameters<typeof buildConfirmationMail>[0]> = {},
) {
  return buildConfirmationMail({
    kind,
    locale: 'de',
    to: 'kunde@example.de',
    name: 'Anna Berger',
    requestNumber: 'WEB-7K2QMX9D',
    receivedAt: new Date('2026-11-25T13:32:00Z'),
    assets,
    ...overrides,
  })
}

function keys(value: unknown, prefix = ''): string[] {
  if (Array.isArray(value))
    return value.flatMap((entry, index) => keys(entry, `${prefix}[${index}]`))
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, entry]) =>
      keys(entry, prefix ? `${prefix}.${key}` : key),
    )
  }
  return [prefix]
}

describe('confirmation mail', () => {
  it('has the same copy structure in both locales', () => {
    expect(keys(de.ConfirmationMail).sort()).toEqual(keys(en.ConfirmationMail).sort())
    expect(keys(de.MailPreview).sort()).toEqual(keys(en.MailPreview).sort())
    expect(Object.keys(de.ConfirmationMail.kinds).sort()).toEqual([...CONFIRMATION_KINDS].sort())
  })

  it.each(
    CONFIRMATION_KINDS.flatMap(
      (kind) =>
        [
          [kind, 'de'],
          [kind, 'en'],
        ] as const,
    ),
  )('builds %s in %s with html, text, reference and legal footer', (kind, locale) => {
    const result = mail(kind, { locale })
    expect(result.subject.length).toBeGreaterThan(0)
    expect(result.html).toContain(`<html lang="${locale}">`)
    expect(result.html).toContain('WEB-7K2QMX9D')
    expect(result.text).toContain('WEB-7K2QMX9D')
    expect(result.html).toContain('Nürnberger Straße 18')
    expect(result.html).toContain(`https://www.immonationgmbh.de/${locale}/`)
    expect(result.text).toContain('0911 / 212 838 90')
  })

  it('greets by name but never puts the name in the subject', () => {
    const result = mail('contact')
    expect(result.html).toContain('Guten Tag Anna Berger,')
    expect(result.subject).not.toContain('Anna')
  })

  it.each([
    'Visit https://spam.example now',
    'Anna <script>alert(1)</script>',
    'Gewinn 1000 €',
    'a'.repeat(61),
    '',
  ])('falls back to the neutral greeting for %j', (name) => {
    expect(safeGreetingName(name)).toBeNull()
    const result = mail('contact', { name })
    expect(result.html).toContain('Guten Tag,')
    expect(result.html).not.toContain('<script>')
    expect(result.html).not.toContain('spam.example')
  })

  it('accepts real-world names with accents, hyphens and apostrophes', () => {
    expect(safeGreetingName('  Zoë  Müller-Lüdenscheidt ')).toBe('Zoë Müller-Lüdenscheidt')
    expect(safeGreetingName("Seán O'Brien")).toBe("Seán O'Brien")
    expect(safeGreetingName('Dr. Erman Karabacak')).toBe('Dr. Erman Karabacak')
  })

  it('names the position from our own job list for applications only', () => {
    expect(mail('application', { position: 'real-estate-agent' }).html).toContain(
      'Immobilienmakler (m/w/d)',
    )
    expect(mail('application', { position: 'unknown', locale: 'en' }).html).toContain(
      'Unsolicited application',
    )
    expect(mail('contact', { position: 'real-estate-agent' }).html).not.toContain('Stelle')
  })

  it('repeats the no-claim notice in referral confirmations', () => {
    expect(mail('referral').text).toContain('begründet noch keinen Vergütungsanspruch')
  })

  it('escapes every HTML-significant character', () => {
    expect(escapeHtml(`<a href="x" onclick='y'>&</a>`)).toBe(
      '&lt;a href=&quot;x&quot; onclick=&#39;y&#39;&gt;&amp;&lt;/a&gt;',
    )
  })
})

describe('mail preview gate', () => {
  it('opens on the Atondix demo and locally in development', () => {
    expect(
      isMailPreviewEnabled('immonationgmbh.sites.atondix.de', { NODE_ENV: 'production' }),
    ).toBe(true)
    expect(isMailPreviewEnabled('localhost:3000', { NODE_ENV: 'development' })).toBe(true)
  })

  it('stays closed on the production domain and for local production builds', () => {
    expect(isMailPreviewEnabled('www.immonationgmbh.de', { NODE_ENV: 'production' })).toBe(false)
    expect(isMailPreviewEnabled('immonationgmbh.de', { NODE_ENV: 'production' })).toBe(false)
    expect(isMailPreviewEnabled('localhost:3100', { NODE_ENV: 'production' })).toBe(false)
    expect(isMailPreviewEnabled(null, { NODE_ENV: 'production' })).toBe(false)
    expect(isMailPreviewEnabled('evil-sites.atondix.de.example.com', {})).toBe(false)
  })

  it('follows an explicit MAIL_PREVIEW override', () => {
    expect(isMailPreviewEnabled('www.immonationgmbh.de', { MAIL_PREVIEW: 'true' })).toBe(true)
    expect(isMailPreviewEnabled('immonationgmbh.sites.atondix.de', { MAIL_PREVIEW: 'false' })).toBe(
      false,
    )
  })
})
