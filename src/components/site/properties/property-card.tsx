import { getTranslations } from 'next-intl/server'
import { ArrowUpRight, BedDouble, HomeIcon, MapPin, Ruler } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { OnOfficeImage } from '@/components/site/properties/onoffice-image'
import type { EstateListing } from '@/lib/onoffice/types'
import { estateDisplayTitle, estateTypeKey } from '@/lib/onoffice/presentation'
import { askingPrice, priceLabelKey } from '@/lib/property-search/model'

function ListingFacts({
  listing,
  roomsLabel,
  typeLabel,
  locale,
}: {
  listing: EstateListing
  roomsLabel: string
  typeLabel: string
  locale: string
}) {
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 })
  return (
    <div className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] md:text-sm">
      {listing.livingArea ? (
        <span className="inline-flex items-center gap-1.5">
          <Ruler className="text-primary size-4" aria-hidden="true" />
          {number.format(listing.livingArea)} m²
        </span>
      ) : null}
      {listing.rooms ? (
        <span className="inline-flex items-center gap-1.5">
          <BedDouble className="text-primary size-4" aria-hidden="true" />
          {number.format(listing.rooms)} {roomsLabel}
        </span>
      ) : null}
      <span className="inline-flex items-center gap-1.5">
        <HomeIcon className="text-primary size-4" aria-hidden="true" />
        {typeLabel}
      </span>
    </div>
  )
}

/** One listing in the `/angebote` grid. Server-rendered; the search only reorders cards. */
export async function PropertyCard({
  listing,
  locale,
  priority,
}: {
  listing: EstateListing
  locale: string
  priority: boolean
}) {
  const t = await getTranslations({ locale, namespace: 'Home.buy' })
  const tListing = await getTranslations({ locale, namespace: 'PropertyListing' })
  const title = estateDisplayTitle(listing, locale, tListing)
  const typeLabel = tListing(`types.${estateTypeKey(listing.propertyType)}`)
  const rental = listing.marketingType !== undefined && listing.marketingType !== 'kauf'
  const price = askingPrice(listing)
  const formattedPrice = price
    ? new Intl.NumberFormat(locale === 'de' ? 'de-DE' : 'en-US', {
        style: 'currency',
        currency: 'EUR',
        maximumFractionDigits: 0,
      }).format(price)
    : undefined
  const href = { pathname: '/properties/[slug]' as const, params: { slug: listing.slug } }

  return (
    <article className="group border-border hover:border-foreground flex h-full min-w-0 flex-col overflow-hidden border bg-white transition-colors">
      <Link
        href={href}
        aria-label={title}
        className="focus-visible:ring-primary relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-neutral-200 focus-visible:ring-2 focus-visible:ring-inset"
      >
        {listing.images[0] ? (
          <OnOfficeImage
            src={listing.images[0]}
            alt={title}
            sizes="(min-width: 1280px) 380px, (min-width: 768px) 50vw, 100vw"
            priority={priority}
          />
        ) : (
          <HomeIcon className="size-12 text-neutral-400" aria-hidden="true" />
        )}
        <span className="bg-primary absolute top-0 left-0 px-4 py-2 text-xs font-semibold tracking-[0.2em] text-white uppercase">
          {t(`status.${listing.status}`)}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <span className="text-muted-foreground inline-flex items-center gap-2 text-xs font-semibold tracking-[0.16em] uppercase">
          <MapPin className="text-primary size-4 shrink-0" aria-hidden="true" />
          {listing.location}
        </span>
        <h3 className="mt-3 font-serif text-2xl leading-snug font-semibold text-pretty wrap-break-word">
          <Link
            href={href}
            className="hover:text-primary focus-visible:outline-primary transition-colors"
          >
            {title}
          </Link>
        </h3>
        <div className="mt-4 mb-6">
          <ListingFacts
            listing={listing}
            roomsLabel={tListing('rooms')}
            typeLabel={typeLabel}
            locale={locale}
          />
        </div>
        <div className="border-border mt-auto flex flex-wrap items-end justify-between gap-x-4 gap-y-2 border-t pt-5">
          <div>
            <span className="text-muted-foreground text-xs font-semibold tracking-[0.16em] uppercase">
              {tListing(priceLabelKey(listing))}
            </span>
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              {formattedPrice
                ? rental
                  ? tListing('perMonth', { price: formattedPrice })
                  : formattedPrice
                : t('priceOnRequest')}
            </p>
          </div>
          <Link
            href={href}
            className="text-primary inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline"
          >
            {t('exposeLink')}
            <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  )
}
