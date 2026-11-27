import { getTranslations } from 'next-intl/server'
import { HomeIcon } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { OnOfficeImage } from '@/components/site/properties/onoffice-image'
import type { EstateListing } from '@/lib/onoffice/types'
import { estateDisplayTitle } from '@/lib/onoffice/presentation'
import { askingPrice, isRental } from '@/lib/property-search/model'

/**
 * A listing in one line: the split list beside the map and the pin popup. Server-rendered,
 * like `PropertyCard`; the whole card is one link so it is a single tab stop.
 */
export async function PropertyMapCard({
  listing,
  locale,
}: {
  listing: EstateListing
  locale: string
}) {
  const t = await getTranslations({ locale, namespace: 'Home.buy' })
  const tListing = await getTranslations({ locale, namespace: 'PropertyListing' })
  const title = estateDisplayTitle(listing, locale, tListing)
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 })
  const price = askingPrice(listing)
  const formatted = price
    ? new Intl.NumberFormat(locale === 'de' ? 'de-DE' : 'en-US', {
        style: 'currency',
        currency: 'EUR',
        maximumFractionDigits: 0,
      }).format(price)
    : undefined
  const facts = [
    listing.livingArea ? `${number.format(listing.livingArea)} m²` : undefined,
    listing.rooms ? `${number.format(listing.rooms)} ${tListing('rooms')}` : undefined,
  ].filter(Boolean)

  return (
    <Link
      href={{ pathname: '/properties/[slug]', params: { slug: listing.slug } }}
      className="group border-border hover:border-foreground focus-visible:outline-primary flex min-w-0 gap-3 border bg-white p-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <span className="relative flex aspect-[4/3] w-28 shrink-0 items-center justify-center overflow-hidden bg-neutral-200">
        {listing.images[0] ? (
          <OnOfficeImage src={listing.images[0]} alt="" sizes="112px" />
        ) : (
          <HomeIcon className="size-6 text-neutral-400" aria-hidden="true" />
        )}
        {listing.status === 'reserved' ? (
          <span className="bg-primary absolute top-0 left-0 px-1.5 py-0.5 text-[10px] font-semibold tracking-[0.12em] text-white uppercase">
            {t('status.reserved')}
          </span>
        ) : null}
      </span>
      <span className="flex min-w-0 flex-1 flex-col py-0.5">
        <span className="text-muted-foreground truncate text-[11px] font-semibold tracking-[0.14em] uppercase">
          {listing.location}
        </span>
        <span className="group-hover:text-primary mt-0.5 line-clamp-2 text-sm leading-snug font-semibold">
          {title}
        </span>
        {facts.length ? (
          <span className="text-muted-foreground mt-1 text-xs">{facts.join(' · ')}</span>
        ) : null}
        <span className="mt-auto pt-1 text-sm font-semibold tabular-nums">
          {formatted
            ? isRental(listing.marketingType)
              ? tListing('perMonth', { price: formatted })
              : formatted
            : t('priceOnRequest')}
        </span>
      </span>
    </Link>
  )
}
