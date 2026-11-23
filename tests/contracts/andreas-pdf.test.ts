import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { createElement, type ComponentType, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { NextIntlClientProvider } from 'next-intl'
import { describe, expect, it } from 'vitest'
import { AnimatedNumber } from '../../src/components/site/animated-number'
import { listAllReferences, listLocalizedReferences } from '../../src/lib/content/references'
import { getMarketDataCopy, getMarketOverviewCopy } from '../../src/lib/content/market-insights'
import { findEntriesByDistrictSlug } from '../../src/lib/content/price-atlas'
import { testimonialVideo } from '../../src/lib/content/testimonials'
import { SITE } from '../../src/lib/seo/site'

const ROOT = process.cwd()
const TestIntlProvider = NextIntlClientProvider as ComponentType<{
  locale: string
  messages: Record<string, never>
  children?: ReactNode
}>

const CERTIFICATE_ARTIFACT =
  /(?:Zertifikat[- ]Marke[- ]Immonation\.pdf|euipo-immonation-trademark-certificate\.pdf|cf-d3bb75c4172e\/page-\d+\.png)/i

function listFilesRecursive(dir: string): string[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = join(dir, entry.name)
    return entry.isDirectory() ? listFilesRecursive(fullPath) : [fullPath]
  })
}

describe('Andreas PDF contracts', () => {
  it('renders exactly one <main> landmark per page (the layout)', () => {
    const offenders = listFilesRecursive(join(ROOT, 'src'))
      .filter((file) => file.endsWith('.tsx'))
      .filter((file) => /<main[\s>]/.test(readFileSync(file, 'utf-8')))
      .map((file) => relative(ROOT, file).split(sep).join('/'))

    // `global-not-found.tsx` bypasses the layout (it serves unmatched URLs) and so owns its
    // own document, including the single <main> of that page.
    expect(offenders.sort()).toEqual(
      ['src/app/[locale]/layout.tsx', 'src/app/global-not-found.tsx'].sort(),
    )
  })

  it('PDF-R4-A2 removes Dream Living from every public surface', () => {
    const surfaces = [
      ...listFilesRecursive(join(ROOT, 'src')),
      ...listFilesRecursive(join(ROOT, 'messages')),
      ...listFilesRecursive(join(ROOT, 'public')).filter((file) => /\.(txt|json|xml)$/i.test(file)),
    ]
    const offenders = surfaces.filter((file) =>
      /dream[- ]?living/i.test(readFileSync(file, 'utf-8')),
    )

    expect(offenders.map((file) => relative(ROOT, file))).toEqual([])
    expect(existsSync(join(ROOT, 'public/images/group/dream-living.webp'))).toBe(false)
  })

  it('PDF-W-02 keeps the trademark certificate out of public website surfaces', () => {
    expect(existsSync(join(ROOT, 'public', 'downloads', 'Zertifikat-Marke-Immonation.pdf'))).toBe(
      false,
    )
    expect(
      existsSync(
        join(
          ROOT,
          'docs',
          'source-material',
          'originals',
          'legal',
          'euipo-immonation-trademark-certificate.pdf',
        ),
      ),
    ).toBe(false)

    const publicCertificateFiles = listFilesRecursive(join(ROOT, 'public')).filter((filePath) =>
      CERTIFICATE_ARTIFACT.test(relative(ROOT, filePath).replaceAll('\\', '/')),
    )
    expect(publicCertificateFiles).toEqual([])

    const gitignore = readFileSync(join(ROOT, '.gitignore'), 'utf8')
    expect(gitignore).toMatch(/euipo-immonation-trademark-certificate\.pdf/)
    expect(gitignore).toMatch(/Zertifikat-Marke-Immonation\.pdf/)

    const publicIndex = [
      readFileSync(join(ROOT, 'public', 'llms.txt'), 'utf8'),
      readFileSync(join(ROOT, 'public', 'llms-full.txt'), 'utf8'),
    ].join('\n')
    expect(publicIndex).not.toMatch(/Zertifikat-Marke-Immonation\.pdf/i)

    const productionSources = [
      readFileSync(join(ROOT, 'src', 'app', '[locale]', 'about', 'page.tsx'), 'utf8'),
      readFileSync(join(ROOT, 'src', 'app', '[locale]', 'downloads', 'page.tsx'), 'utf8'),
      readFileSync(join(ROOT, 'src', 'components', 'site', 'trademark-certificate.tsx'), 'utf8'),
      readFileSync(join(ROOT, 'src', 'lib', 'content', 'freedocs.ts'), 'utf8'),
    ].join('\n')
    expect(productionSources).not.toMatch(CERTIFICATE_ARTIFACT)
    expect(productionSources).not.toMatch(/downloadLabel/)
  })

  it('PDF-T-02 uses the production origin for generated absolute URLs', () => {
    expect(SITE.url).toBe('https://www.immonationgmbh.de')
    expect(JSON.stringify(SITE)).not.toMatch(/localhost|127\.0\.0\.1|vercel\.app/i)
  })

  it.each(['4,9/5', '300+', '12 Mio. €', '8 Team'])(
    'PDF-T-01 renders %s as the visible server value',
    (value) => {
      const html = renderToStaticMarkup(
        createElement(
          TestIntlProvider,
          { locale: 'de', messages: {} },
          createElement(AnimatedNumber, { value }),
        ),
      )
      const visibleText = html.replace(/<[^>]*>/g, '')

      expect(visibleText).toBe(value)
    },
  )

  it('PDF-Ü-01 visually separates the closing CTA from the dark global footer', () => {
    const ctaBand = readFileSync(
      join(ROOT, 'src', 'components', 'site', 'templates', 'cta-band.tsx'),
      'utf8',
    )
    const localeLayout = readFileSync(join(ROOT, 'src', 'app', '[locale]', 'layout.tsx'), 'utf8')

    expect(ctaBand).not.toContain('bg-surface-dark')
    expect(ctaBand).toContain('bg-background')
    expect(localeLayout.match(/<SiteFooter\s*\/>/g)).toHaveLength(1)
  })

  it('PDF-K-01 exposes no public partner login', () => {
    const publicPartnerSurfaces = [
      readFileSync(join(ROOT, 'src', 'app', '[locale]', 'financing', 'page.tsx'), 'utf8'),
      readFileSync(join(ROOT, 'src', 'components', 'site', 'site-footer.tsx'), 'utf8'),
      readFileSync(join(ROOT, 'src', 'content', 'navigation.ts'), 'utf8'),
      JSON.stringify([
        JSON.parse(readFileSync(join(ROOT, 'messages', 'de.json'), 'utf8')) as object,
        JSON.parse(readFileSync(join(ROOT, 'messages', 'en.json'), 'utf8')) as object,
      ]),
    ].join('\n')

    expect(publicPartnerSurfaces).not.toMatch(/partner.?login|\blogin\b|sign.?in/i)
  })

  it('PDF-Ü-02 omits the disputed date from market pages', () => {
    const provenanceComponent = readFileSync(
      join(ROOT, 'src', 'components', 'site', 'data-provenance.tsx'),
      'utf8',
    )
    const marketPages = readFileSync(
      join(ROOT, 'src', 'components', 'site', 'market', 'market-pages.tsx'),
      'utf8',
    )
    const priceAtlasPage = readFileSync(
      join(ROOT, 'src', 'app', '[locale]', 'price-atlas', 'page.tsx'),
      'utf8',
    )
    expect(provenanceComponent).toContain('asOf?: string')
    expect(`${marketPages}\n${priceAtlasPage}`).not.toContain('asOf={DATA_AS_OF[locale]}')
  })

  it('PDF-Ü-03 uses the approved brokerage-data wording in both languages', () => {
    const germanMessages = readFileSync(join(ROOT, 'messages', 'de.json'), 'utf8')
    const englishMessages = readFileSync(join(ROOT, 'messages', 'en.json'), 'utf8')
    const marketInsights = readFileSync(
      join(ROOT, 'src', 'lib', 'content', 'market-insights.ts'),
      'utf8',
    )

    expect(`${germanMessages}\n${marketInsights}`).toContain(
      'basierend auf Vermittlungsdaten der Immonation',
    )
    expect(`${englishMessages}\n${marketInsights}`).toContain('based on Immonation brokerage data')
    expect(`${germanMessages}\n${marketInsights}`).not.toMatch(/einige Vermittlungsdaten/i)
  })

  it('PDF-S-02 publishes captions for every homepage testimonial video', () => {
    for (const id of [
      'viktor-emter',
      'markus-burkhardt',
      'sandra-boerschlein',
      'andreas-gugel',
    ] as const) {
      const captionPath = join(ROOT, 'public', 'videos', 'testimonials', `${id}.de.vtt`)
      expect(existsSync(captionPath), `${id} needs a German WebVTT track`).toBe(true)
      expect(testimonialVideo(id)?.captions).toEqual([
        {
          src: `/videos/testimonials/${id}.de.vtt`,
          srcLang: 'de',
          label: 'Deutsch',
          default: true,
        },
      ])
    }
  })

  it('PDF-S-03 places the handover Polaroids directly after the sales bell', () => {
    const homepage = readFileSync(join(ROOT, 'src', 'app', '[locale]', 'page.tsx'), 'utf8')
    const resultsIndex = homepage.indexOf('<VerifiedResults compact />')
    const polaroidsIndex = homepage.indexOf('<HandoverPolaroidWall')

    expect(resultsIndex).toBeGreaterThan(-1)
    expect(polaroidsIndex).toBeGreaterThan(resultsIndex)
    expect(homepage.slice(resultsIndex, polaroidsIndex)).not.toContain('</HomeChapter>')
    expect(homepage.match(/<HandoverPolaroidWall/g)).toHaveLength(1)
  })

  it('PDF-R-01 assigns every reference to one of four public categories', () => {
    expect(new Set(listAllReferences().map((reference) => reference.category))).toEqual(
      new Set(['apartment', 'house', 'commercial', 'investment']),
    )
    expect(new Set(listLocalizedReferences('de').map((reference) => reference.type))).toEqual(
      new Set(['Wohnung', 'Haus', 'Gewerbe', 'Investment']),
    )
    expect(new Set(listLocalizedReferences('en').map((reference) => reference.type))).toEqual(
      new Set(['Apartment', 'House', 'Commercial', 'Investment']),
    )
  })

  it('PDF-R3-A7 files the formerly mis-sorted references under the right category', () => {
    const byId = new Map(listAllReferences().map((reference) => [reference.id, reference]))
    // Wohnung im Mehrparteienhaus, im Verkauft-Clip als „ETW" geführt.
    expect(byId.get('herzogenaurach-schuetzengraben')?.category).toBe('apartment')
    // Bestandsgebäude im Gewerbeumfeld, im Verkauft-Clip als „Gewerbegrundstück".
    expect(byId.get('zirndorf-carl-benz')?.category).toBe('commercial')
  })

  it('PDF-R-03 renders the reference review block from the Google-capable provider', () => {
    const feedbackReviews = readFileSync(
      join(ROOT, 'src', 'components', 'site', 'home', 'feedback-reviews.tsx'),
      'utf8',
    )

    expect(feedbackReviews).toContain('listTestimonialReviews')
    expect(feedbackReviews).toContain('ReviewSlideshow')
    expect(feedbackReviews).not.toContain('testimonialReview')
    expect(feedbackReviews).not.toContain('review.screenshot')
  })

  it('PDF-KI-01 provides an accessible interactive before-and-after control', () => {
    const comparison = readFileSync(
      join(ROOT, 'src', 'components', 'site', 'staging', 'visualization-compare.tsx'),
      'utf8',
    )

    expect(comparison).toContain("'use client'")
    expect(comparison).toContain('type="range"')
    expect(comparison).toContain('aria-label={controlLabel}')
    expect(comparison).toContain('data-visualization-compare')
  })

  it('PDF-V-01 places the verified Ogulo tour on its dedicated page', () => {
    const route = readFileSync(
      join(ROOT, 'src', 'app', '[locale]', 'virtual-tour', 'page.tsx'),
      'utf8',
    )
    const example = readFileSync(
      join(ROOT, 'src', 'components', 'site', 'virtual-tour', 'tour-example.tsx'),
      'utf8',
    )
    const tour = readFileSync(join(ROOT, 'src', 'lib', 'content', 'virtual-tour.ts'), 'utf8')
    const overlay = readFileSync(
      join(ROOT, 'src', 'components', 'site', 'home', 'tour-overlay.tsx'),
      'utf8',
    )

    // Die Seite ist eine eigene Route (wie /staging), kein Katalog-Template mehr:
    // Rundgang und Beleg stehen vor der Erklärung, SEO-Bausteine sind explizit.
    expect(route).toContain('<TourExample')
    expect(route).toContain('buildMetadata(')
    expect(route).toContain('faqPage(')
    expect(example).toContain('<TourEmbed')
    expect(example).toContain('VIRTUAL_TOUR.url')
    expect(tour).toContain("url: 'https://tour.ogulo.com/a4mC'")
    expect(overlay).toContain('allowFullScreen')
    expect(overlay).toContain("type LoadStatus = 'loading' | 'ready' | 'failed'")
    expect(overlay).toContain('labels.failedLinkLabel')
  })

  it('PDF-V-03 mounts the property slideshow directly after the decisive steps', () => {
    const sellerGuidePage = readFileSync(
      join(ROOT, 'src', 'app', '[locale]', 'sell', '[slug]', 'page.tsx'),
      'utf8',
    )

    expect(sellerGuidePage).toContain('listSellerGuideShowcaseSlides')
    expect(sellerGuidePage).toContain('<PropertyTypeSlideshow')
    expect(sellerGuidePage).toMatch(
      /data-seller-guide-process[\s\S]*?<PropertyTypeSlideshow[\s\S]*?<section className="border-border border-t/,
    )
  })

  it('PDF-V-04 covers all four seller guides with slideshows and knowledge links', () => {
    const sellerGuidePage = readFileSync(
      join(ROOT, 'src', 'app', '[locale]', 'sell', '[slug]', 'page.tsx'),
      'utf8',
    )
    const showcases = readFileSync(
      join(ROOT, 'src', 'lib', 'content', 'seller-guide-showcases.ts'),
      'utf8',
    )

    for (const translationKey of [
      'sell-house',
      'sell-apartment',
      'sell-land',
      'sell-apartment-building',
    ]) {
      expect(showcases).toContain(`'${translationKey}': [`)
    }
    expect(sellerGuidePage).toContain('href="/land-value"')
    expect(sellerGuidePage).toContain('href="/price-atlas"')
    expect(sellerGuidePage).toContain('data-seller-guide-knowledge')
  })

  it('PDF-W-05 publishes paired, substantive owner guides in German and English', () => {
    const pairs = [
      ['de/immobilienverkauf-vorbereiten-unterlagen.mdx', 'en/prepare-property-sale-documents.mdx'],
      ['de/angebotspreis-richtig-einordnen.mdx', 'en/understand-property-asking-price.mdx'],
    ] as const

    for (const pair of pairs) {
      for (const relativePath of pair) {
        const content = readFileSync(join(ROOT, 'content', 'blog', relativePath), 'utf8')
        const body = content.replace(/^---[\s\S]*?---/, '').trim()
        const words = body.split(/\s+/).filter(Boolean)

        expect(words.length, `${relativePath} is too thin`).toBeGreaterThanOrEqual(500)
        expect(content).not.toMatch(/lorem|placeholder|platzhalter|coming soon|folgt in kürze/i)
      }
    }
  })

  it('PDF-W-07 gives published district pages local price evidence where available', () => {
    const entries = findEntriesByDistrictSlug('nuernberg', 'st-johannis')
    const districtPage = readFileSync(
      join(ROOT, 'src', 'app', '[locale]', 'districts', '[city]', '[slug]', 'page.tsx'),
      'utf8',
    )

    expect(entries.map((entry) => entry.category)).toEqual(['apartment', 'house'])
    expect(entries.map((entry) => entry.median)).toEqual([4920, 5830])
    expect(districtPage).toContain('findEntriesByDistrictSlug')
    expect(districtPage).toContain('basierend auf Vermittlungsdaten der Immonation')
  })

  it('PDF-W-08 uses the approved source on the property-prices overview', () => {
    expect(getMarketOverviewCopy('de').source).toBe(
      'basierend auf Vermittlungsdaten der Immonation',
    )
    expect(getMarketOverviewCopy('en').source).toBe('based on Immonation brokerage data')
  })

  it('PDF-W-09 presents market data as an Immonation editorial report', () => {
    const marketPages = readFileSync(
      join(ROOT, 'src', 'components', 'site', 'market', 'market-pages.tsx'),
      'utf8',
    )
    const germanCopy = JSON.stringify(getMarketDataCopy('de'))
    const englishCopy = JSON.stringify(getMarketDataCopy('en'))

    expect(marketPages).toContain('data-market-data-report')
    expect(marketPages).toContain('data-market-trend')
    expect(marketPages).toContain('data-market-factor')
    expect(`${germanCopy}\n${englishCopy}`).not.toMatch(/Stand:? September(?: 2026)?/i)
  })

  it('PDF-K-02 uses onOffice inventory without production demo listings', () => {
    const buyPage = readFileSync(join(ROOT, 'src', 'app', '[locale]', 'buy', 'page.tsx'), 'utf8')
    const homeProperties = readFileSync(
      join(ROOT, 'src', 'components', 'site', 'home', 'client-wish-sections.tsx'),
      'utf8',
    )
    const routeCatalog = readFileSync(
      join(ROOT, 'src', 'lib', 'routing', 'route-catalog.ts'),
      'utf8',
    )

    const listingLoader = readFileSync(join(ROOT, 'src', 'lib', 'onoffice', 'listings.ts'), 'utf8')

    expect(listingLoader).toContain('createOnOfficeProvider')
    expect(buyPage).toContain('loadEstateListings')
    expect(buyPage).toContain('data-estate-state')
    expect(homeProperties).toContain('loadStaticEstateListings')
    expect(homeProperties).toContain('data-home-estate-state')
    // A failed onOffice call must never read as "no listings" on the homepage.
    expect(homeProperties).not.toMatch(/listEstates\(\)\.catch\(\(\) => \[\]\)/)
    // The build has no onOffice credentials: a force-static homepage would bake
    // "not configured" into the HTML for good. It must regenerate at runtime (ISR).
    const homePage = readFileSync(join(ROOT, 'src', 'app', '[locale]', 'page.tsx'), 'utf8')
    expect(homePage).not.toContain("dynamic = 'force-static'")
    expect(homePage).toMatch(/export const revalidate = \d+/)
    expect(routeCatalog).not.toContain('zirndorf-weiherhof-maisonette')
    expect(existsSync(join(ROOT, 'src', 'lib', 'content', 'property-listings.ts'))).toBe(false)
  })

  it('PDF-T-03 routes contact and valuation leads through onOffice', () => {
    const contactForm = readFileSync(
      join(ROOT, 'src', 'components', 'site', 'contact', 'prototype-contact-form.tsx'),
      'utf8',
    )
    const valuationWizard = readFileSync(
      join(ROOT, 'src', 'components', 'site', 'valuation', 'valuation-wizard.tsx'),
      'utf8',
    )
    const messages = `${readFileSync(join(ROOT, 'messages', 'de.json'), 'utf8')}\n${readFileSync(join(ROOT, 'messages', 'en.json'), 'utf8')}`

    expect(contactForm).toContain("fetch('/api/contact'")
    expect(contactForm).toContain("status === 'submitting'")
    expect(valuationWizard).toContain("fetch('/api/valuation'")
    expect(valuationWizard).toContain('if (!response?.ok)')
    expect(messages).not.toMatch(
      /es wird keine anfrage (?:übertragen|versendet)|no (?:request|message) (?:is transmitted|was submitted)/i,
    )
  })
})
