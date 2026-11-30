import { ManagedAnchor } from '@/components/site/managed-anchor'
import Image from '@/components/site/managed-image'
import { ArrowUpRight } from 'lucide-react'
import { AnimatedNumber } from '@/components/site/animated-number'
import {
  GOOGLE_PROFILE,
  reviewPortalProfile,
  type ReviewPortalKind,
  type ReviewPortalProfile,
} from '@/lib/content/review-portals'
import { cn } from '@/lib/utils'
import {
  ReviewPortalMarquee,
  type PortalMarqueeLabels,
} from '@/components/site/reviews/review-portal-marquee'

export type ReviewPortal = {
  id: string
  name: string
  /** Empty while a profile has no public score yet — the tile then shows only `basis`. */
  rating: string
  scale: string
  basis: string
  kind: ReviewPortalKind
}

export type PortalLabels = {
  direct: string
  aggregate: string
  openProfile: string
}

export { GOOGLE_PROFILE }

export function PortalTile({
  portal,
  media,
  labels,
  compact = false,
  showSource = true,
  card = false,
}: {
  portal: ReviewPortal
  media: ReviewPortalProfile
  labels: PortalLabels
  compact?: boolean
  /** Hidden where every visible tile carries the same kind — the label would say nothing. */
  showSource?: boolean
  /** Free-standing slideshow card: own border, lift and accent line on hover. */
  card?: boolean
}) {
  const showsName = !media.logo || media.markOnly === true
  const hasRating = portal.rating !== ''
  const summary = hasRating
    ? `${portal.rating} ${portal.scale}, ${portal.basis}`
    : portal.basis.replace(/\.$/, '')

  return (
    <ManagedAnchor
      href={media.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${portal.name}. ${summary}. ${labels.openProfile}`}
      className={cn(
        'group bg-background focus-visible:ring-brand-700 flex min-w-0 flex-col justify-between gap-7 p-5 transition-colors hover:bg-white focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset',
        compact && 'shrink-0 grow basis-[230px] snap-start',
        card &&
          'border-border hover:border-brand-300 relative w-full gap-10 overflow-hidden border p-6 transition-[translate,box-shadow,border-color,background-color] duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-20px_rgb(11_79_106/0.45)] motion-reduce:transition-none sm:p-7',
      )}
    >
      {card ? (
        <span
          aria-hidden="true"
          className="bg-brand-600 absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 transition-transform duration-500 ease-out group-hover:scale-x-100 motion-reduce:transition-none"
        />
      ) : null}
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-7 min-w-0 items-center gap-2.5">
          {media.logo ? (
            <Image
              src={media.logo}
              alt={showsName ? '' : portal.name}
              width={media.markOnly ? 28 : 128}
              height={28}
              unoptimized
              className={cn(
                'object-contain object-left',
                media.markOnly ? 'size-7 shrink-0' : 'h-7 w-auto max-w-[118px]',
              )}
            />
          ) : null}
          {showsName ? (
            <span className="group-hover:text-brand-700 truncate text-sm font-semibold transition-colors">
              {portal.name}
            </span>
          ) : null}
        </div>
        <ArrowUpRight
          aria-hidden="true"
          className="text-muted-foreground group-hover:text-brand-700 mt-0.5 size-4 shrink-0 transition-[color,transform] duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
        />
      </div>

      <div>
        {hasRating ? (
          <>
            <p className="flex items-baseline gap-1.5">
              <AnimatedNumber
                value={portal.rating}
                className={cn(
                  'font-serif leading-none font-medium tracking-[-0.03em]',
                  card
                    ? 'group-hover:text-brand-700 text-[2.75rem] transition-colors duration-300'
                    : 'text-[2rem]',
                )}
              />
              <span className="text-muted-foreground text-xs">{portal.scale}</span>
            </p>
            <p className="text-muted-foreground mt-2.5 text-xs leading-relaxed text-pretty">
              {portal.basis}
            </p>
          </>
        ) : (
          <p className="text-muted-foreground text-sm leading-relaxed text-pretty">
            {portal.basis}
          </p>
        )}
        {showSource ? (
          <span
            className={cn(
              'mt-3.5 inline-block text-[10px] font-semibold tracking-[0.14em] uppercase',
              portal.kind === 'direct' ? 'text-brand-700' : 'text-muted-foreground',
            )}
          >
            {portal.kind === 'direct' ? labels.direct : labels.aggregate}
          </span>
        ) : null}
      </div>
    </ManagedAnchor>
  )
}

export function ReviewPortalGrid({
  portals,
  labels,
  compact = false,
}: {
  portals: ReviewPortal[]
  labels: PortalLabels
  compact?: boolean
}) {
  // With a single kind on screen the label repeats on every tile and says
  // nothing; it only earns its space where direct and aggregate sit side by side.
  const showsSource = new Set(portals.map((portal) => portal.kind)).size > 1

  return (
    <div
      className={cn(
        'border-border gap-px border bg-neutral-300',
        compact
          ? 'flex snap-x snap-mandatory [scrollbar-width:thin] overflow-x-auto'
          : 'grid overflow-hidden sm:grid-cols-2 lg:grid-cols-5',
      )}
    >
      {portals.flatMap((portal) => {
        const media = reviewPortalProfile(portal.id)

        return media
          ? [
              <PortalTile
                key={portal.id}
                portal={portal}
                media={media}
                labels={labels}
                compact={compact}
                showSource={showsSource}
              />,
            ]
          : []
      })}
    </div>
  )
}

/** Every portal as a card in an endless marquee (reviews page). */
export function ReviewPortalMarqueeRow({
  portals,
  labels,
  marqueeLabels,
}: {
  portals: ReviewPortal[]
  labels: PortalLabels
  marqueeLabels: PortalMarqueeLabels
}) {
  const showsSource = new Set(portals.map((portal) => portal.kind)).size > 1

  return (
    <ReviewPortalMarquee labels={marqueeLabels}>
      {portals.flatMap((portal) => {
        const media = reviewPortalProfile(portal.id)

        return media
          ? [
              <li key={portal.id} className="flex w-[17.5rem] shrink-0">
                <PortalTile
                  portal={portal}
                  media={media}
                  labels={labels}
                  showSource={showsSource}
                  card
                />
              </li>,
            ]
          : []
      })}
    </ReviewPortalMarquee>
  )
}
