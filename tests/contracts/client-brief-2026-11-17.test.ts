import { describe, expect, it } from 'vitest'
import de from '../../messages/de.json'
import en from '../../messages/en.json'
import { FAQ_ENTRIES } from '@/content/faqs/entries'
import { REFERENCE_RECORDS } from '@/lib/content/references'
import { listSellerGuides } from '@/lib/content/seller-guides'
import { buildMetadata } from '@/lib/seo/metadata'
import { KLEEBLATT_SEAL } from '@/lib/content/kleeblatt-seal'
import { readFileSync } from 'node:fs'
import nextConfig from '../../next.config'

/** Kundenbrief „Umsetzung vor dem Livegang", Stand 17.11.2026. */
describe('client brief 2026-11-17', () => {
  it('TASK-01 states § 656d BGB correctly and drops the old sentence', () => {
    const json = JSON.stringify(FAQ_ENTRIES)
    expect(json).not.toContain('mindestens den gleichen Anteil')
    expect(json).not.toContain('at least the same share as the seller')
    expect(json).toContain(
      'Ist nur der Verkäufer Auftraggeber, darf der Käufer höchstens denselben Anteil tragen (§ 656d BGB).',
    )
  })

  it('TASK-02 leaves no generated "mit dem Merkmal" sentence on any reference', () => {
    const json = JSON.stringify(REFERENCE_RECORDS)
    expect(json).not.toMatch(/mit (dem|ihrem) Merkmal/)
    const carlBenz = REFERENCE_RECORDS.find((record) => record.id === 'zirndorf-carl-benz')
    expect(carlBenz?.title.de).toBe('Gewerbegrundstück in Zirndorf')
  })

  it('TASK-02 can mark a page noindex while still following its links', () => {
    const metadata = buildMetadata({
      locale: 'de',
      path: '/references/x',
      title: 'x',
      description: 'x',
      noindex: true,
      followLinks: true,
    })
    expect(metadata.robots).toEqual({ index: false, follow: true })
  })

  it('TASK-09/11 removes the booking label and template leftovers', () => {
    const text = JSON.stringify(de) + JSON.stringify(en)
    expect(de.Footer.buy.appointment).toBe('Erstgespräch anfragen')
    expect(text).not.toContain('Terminbuchung')
    expect(text).not.toContain('Grundstücksleitfaden zeigen wir')
    expect(text).not.toContain('unbestätigte Live-Preise')
  })

  it('TASK-15 gives the property-type guides titles without city lists', () => {
    const titles = listSellerGuides('de').map((guide) => guide.metaTitle)
    expect(titles).toEqual([
      'Haus verkaufen: Ablauf, Unterlagen, Preis',
      'Eigentumswohnung verkaufen: Ablauf, Unterlagen, Preis',
      'Grundstück verkaufen: Ablauf, Bodenwert, Käufer',
      'Mehrfamilienhaus verkaufen: Bewertung, Käufer, Ablauf',
    ])
  })

  it('TASK-15 drops the city lists from H1 and meta description too', () => {
    for (const locale of ['de', 'en'] as const) {
      for (const guide of listSellerGuides(locale)) {
        expect(`${guide.title} ${guide.description}`).not.toMatch(/Erlangen/)
      }
    }
  })

  it('TASK-07 uses the seal with the exact alt text and the club site only', () => {
    expect(KLEEBLATT_SEAL.url).toBe('https://www.sgf1903.de')
    expect(de.KleeblattSeal.alt).toBe('Siegel Kleeblatt Förderer')
    expect(en.KleeblattSeal.alt).toBe('Siegel Kleeblatt Förderer')
    // Vereinsbezug nur im Siegel selbst: sonst nirgends in den Texten.
    for (const messages of [de, en]) {
      const { KleeblattSeal: seal, ...rest } = messages
      expect(JSON.stringify(rest)).not.toMatch(/Kleeblatt|Greuther|SpVgg/)
      const { alt, ...visible } = seal
      expect(alt).toBe('Siegel Kleeblatt Förderer')
      expect(JSON.stringify(visible)).not.toMatch(/Kleeblatt|Greuther|SpVgg/)
    }
    const link = readFileSync('src/components/site/kleeblatt/kleeblatt-seal-link.tsx', 'utf8')
    expect(link).toContain('target="_blank"')
    expect(link).toContain('noopener')
    // Siegel unverändert: kein Abblenden oder Filtern beim Hover.
    expect(link).not.toMatch(/opacity|grayscale|filter|brightness/)
  })

  it('TASK-07 uses the wording from the client message on the seal', () => {
    expect(de.KleeblattSeal.title).toBe('Sportförderung in Fürth · Saison 2026/27')
    expect(de.KleeblattSeal.text).toEqual({
      fuerth:
        'Wir sind nicht nur beim Verkauf in Fürth zu Hause: Seit der Saison 2026/27 unterstützen wir hier auch den Sport.',
      about:
        'Neben unserem Engagement in Zirndorf unterstützen wir seit der Saison 2026/27 auch den Sport in Fürth.',
      engagement:
        'Wir sind in der Region verwurzelt und unterstützen den Sport vor Ort – in Zirndorf genauso wie in Fürth.',
    })
    expect(de.KleeblattSeal.engagementLink).toBe('Unser Engagement')
    expect(de.Home.clientSections.regions.fuerthHint).toBe('Sportförderung in Fürth')
    const strip = readFileSync('src/components/site/home/hero-seal-strip.tsx', 'utf8')
    expect(strip).toContain("const KLEEBLATT_AFTER: SealId = 'capital-makler-kompass-2024'")
    // Originalfarbe: das Siegel kommt nicht aus den grau eingefärbten Leisten-Dateien.
    expect(readFileSync('src/lib/content/kleeblatt-seal.ts', 'utf8')).not.toContain('hero-grey')
  })

  it('TASK-03 retires the inheritance situation page with a 301', async () => {
    const redirects = (await nextConfig.redirects?.()) ?? []
    const map = new Map(redirects.map((entry) => [entry.source, entry]))
    expect(map.get('/de/nische/erbfall')).toMatchObject({
      destination: '/de/erbimmobilie-verkaufen',
      statusCode: 301,
    })
    expect(map.get('/en/selling-situation/inheritance')).toMatchObject({
      destination: '/en/sell-inherited-property',
      statusCode: 301,
    })
  })
})
