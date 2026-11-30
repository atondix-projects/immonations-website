import { getManagedTree } from '@/lib/content/cockpit/server'
import type { ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import type { CatalogPageContent } from '@/content/catalog-pages'
import type { RouteRecord } from '@/lib/routing/route-catalog'
import { breadcrumbList, faqPage, service } from '@/lib/seo/jsonld'
import { SITE as SITE_FALLBACK } from '@/lib/seo/site'
import { cn } from '@/lib/utils'
import { JsonLd } from './json-ld'
import { cardGridColumns, cardGridSpan } from './templates/card-grid'
import type { CtaAction } from './templates/cta-actions'
import { CtaBand } from './templates/cta-band'
import { FaqSection } from './templates/faq-section'
import { PageHero } from './templates/page-hero'

type HrefObject = { pathname?: string; hash?: string }

/** The pathname a CTA href points to, for object (`{ pathname, hash }`) and string hrefs. */
function hrefPathname(href: CtaAction['href']): string | undefined {
  if (typeof href === 'string') return href.split('#')[0]
  return (href as HrefObject).pathname
}

/**
 * Hero actions mirror the closing band, with one exception: when a CTA targets this very
 * page (the appointment page's „Erstgespräch anfragen" → `/appointment#kontakt`), it becomes
 * the hero's primary as an in-page jump — sending visitors off the page that holds the
 * form would be the wrong first step.
 */
function heroActions(
  internal: string,
  primary: CtaAction,
  secondary?: CtaAction,
): { primary: CtaAction; secondary?: CtaAction } {
  const toAnchor = (action: CtaAction): CtaAction | null => {
    if (hrefPathname(action.href) !== internal) return null
    const hash =
      typeof action.href === 'string' ? action.href.split('#')[1] : (action.href as HrefObject).hash
    return hash ? { label: action.label, href: `#${hash}` } : null
  }
  const onPageSecondary = secondary ? toAnchor(secondary) : null
  if (onPageSecondary) {
    return hrefPathname(primary.href) === internal
      ? { primary: onPageSecondary }
      : { primary: onPageSecondary, secondary: primary }
  }
  return { primary: toAnchor(primary) ?? primary, secondary }
}

export async function PrototypePageShell({
  locale,
  content,
  routeRecord,
  children,
  showSections = true,
}: {
  locale: Locale
  content: CatalogPageContent
  routeRecord: RouteRecord
  children?: ReactNode
  showSections?: boolean
}) {
  const SITE = await getManagedTree('site', 'de', SITE_FALLBACK)

  const pageUrl = `${SITE.url}/${locale}${routeRecord.paths[locale]}`
  const homeLabel = locale === 'de' ? 'Start' : 'Home'
  const closingPrimary: CtaAction = { label: content.ctaLabel, href: content.ctaHref }
  const hero = heroActions(routeRecord.internal, closingPrimary, content.ctaSecondary)

  return (
    <>
      <JsonLd
        data={[
          breadcrumbList([
            { name: homeLabel, url: `${SITE.url}/${locale}` },
            { name: content.title, url: pageUrl },
          ]),
          service({
            locale,
            url: pageUrl,
            name: content.title,
            description: content.description,
            areaServed: 'Metropolregion Nürnberg',
          }),
          faqPage(content.faq),
        ]}
      />
      <div className="bg-background">
        <PageHero
          eyebrow={content.eyebrow}
          title={content.title}
          lede={content.lede}
          actions={hero}
        />
        {/* Leere Antwort: die Einleitung steht bereits als Lede unter der H1. */}
        {content.answer ? (
          <section className="border-border bg-muted/45 border-y py-10 md:py-12">
            <div className="mx-auto w-full max-w-[1240px] px-6 lg:px-10">
              <p className="max-w-[82ch] text-[17px] leading-[1.75] text-pretty">
                {content.answer}
              </p>
            </div>
          </section>
        ) : null}

        {children}

        {showSections ? (
          <section className="py-16 md:py-24">
            <div className="mx-auto w-full max-w-[1240px] px-6 lg:px-10">
              <div
                className={cn(
                  'border-border grid grid-cols-1 gap-px border bg-neutral-900/10',
                  cardGridColumns(content.sectionTitles.length),
                )}
              >
                {content.sectionTitles.map((title, index) => (
                  <article
                    key={title}
                    className={cn(
                      'bg-background flex flex-col p-7 md:p-9',
                      cardGridSpan(index, content.sectionTitles.length),
                    )}
                  >
                    <span className="text-brand-700 font-mono text-xs tabular-nums">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <h2 className="max-sm:hyphens-headline mt-6 font-serif text-2xl leading-tight font-semibold text-balance">
                      {title}
                    </h2>
                    <p className="text-muted-foreground mt-4 max-w-[62ch] text-[15px] leading-[1.75] break-words">
                      {content.sectionTexts?.[index] ?? ''}
                    </p>
                    {content.sectionHrefs?.[index] ? (
                      <Link
                        href={content.sectionHrefs[index]}
                        className="text-brand-700 mt-auto inline-flex items-center gap-2 pt-7 text-sm font-semibold"
                      >
                        {locale === 'de' ? 'Mehr erfahren' : 'Learn more'}
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                      </Link>
                    ) : null}
                  </article>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <FaqSection
          title={locale === 'de' ? 'Häufige Fragen' : 'Frequently asked questions'}
          items={content.faq}
        />
        <CtaBand
          title={content.ctaTitle}
          text={content.ctaText}
          primary={closingPrimary}
          secondary={content.ctaSecondary}
        />
      </div>
    </>
  )
}
