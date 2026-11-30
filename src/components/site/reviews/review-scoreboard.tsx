import { ManagedAnchor } from '@/components/site/managed-anchor'
import Image from '@/components/site/managed-image'
import { ArrowUpRight } from 'lucide-react'
import { AnimatedNumber } from '@/components/site/animated-number'
import {
  RatingStars,
  ScoreboardGrid,
  ScoreboardTile,
} from '@/components/site/home/review-scoreboard-motion'
import { GOOGLE_PROFILE, MAKLER_SIEGER_PROFILE } from '@/lib/content/review-portals'

type Headline = { platform: string; rating: string; count: string; link: string }
type Stat = { value: string; label: string }
/** Viertes Element der Übersicht (Runde 4): das verifizierte Maklersieger-Profil. */
type Seal = { label: string; alt: string; open: string }

/**
 * Same motion as the home scoreboard: staggered reveal, pointer glow on the grid
 * lines, per-tile hover states. Hover backgrounds stay opaque so the glow never
 * bleeds into a tile.
 */
export function ReviewScoreboard({
  headline,
  ratingValue,
  stats,
  ratingSuffix,
  claimTitle,
  claimText,
  seal,
}: {
  headline: Headline
  /** Numeric Google rating, drives the partial fill of the last star. */
  ratingValue: number
  stats: Stat[]
  ratingSuffix: string
  claimTitle: string
  claimText: string
  seal?: Seal
}) {
  return (
    <ScoreboardGrid className="border-border grid gap-px overflow-hidden border bg-neutral-300 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)_minmax(16rem,0.85fr)]">
      <ScoreboardTile className="group/google bg-background hover:bg-brand-50 flex flex-col justify-between gap-8 p-6 transition-colors duration-300 sm:p-8">
        <div>
          <div className="flex items-center gap-2.5">
            <Image
              src="/images/reviews/portals/google.svg"
              alt=""
              width={32}
              height={32}
              unoptimized
              className="size-7 object-contain transition-transform duration-300 group-hover/google:scale-110 motion-reduce:transition-none"
            />
            <span className="text-base font-semibold">{headline.platform}</span>
          </div>
          <div className="mt-7 flex items-end gap-3">
            <AnimatedNumber
              value={headline.rating}
              className="group-hover/google:text-brand-800 font-serif text-[4.25rem] leading-none font-medium tracking-[-0.04em] transition-colors duration-300"
            />
            <span className="text-muted-foreground pb-2 text-sm">{ratingSuffix}</span>
          </div>
          <RatingStars rating={ratingValue} label={`${headline.rating} ${ratingSuffix}`} />
          <p className="text-muted-foreground mt-4 text-sm">{headline.count}</p>
        </div>
        <ManagedAnchor
          href={GOOGLE_PROFILE}
          target="_blank"
          rel="noopener noreferrer"
          className="group/link text-brand-700 relative inline-flex w-fit items-center gap-2 pb-1 text-sm font-semibold"
        >
          {headline.link}
          <ArrowUpRight
            className="size-4 transition-transform duration-300 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 motion-reduce:transition-none"
            aria-hidden="true"
          />
          <span aria-hidden="true" className="bg-brand-700/30 absolute inset-x-0 bottom-0 h-px" />
          <span
            aria-hidden="true"
            className="bg-brand-700 absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 transition-transform duration-500 ease-out group-hover/link:scale-x-100 motion-reduce:transition-none"
          />
        </ManagedAnchor>
      </ScoreboardTile>

      <ScoreboardTile className="grid">
        {/* No own background: the gaps show the grid's lines and pointer glow. */}
        <dl className="grid h-full gap-px sm:grid-cols-3 lg:grid-cols-1 lg:grid-rows-3">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className="group/stat bg-background hover:bg-brand-50 relative flex h-full flex-col justify-center gap-1.5 overflow-hidden p-6 transition-colors duration-300 sm:p-8 lg:flex-row lg:items-center lg:justify-start lg:gap-5 lg:px-8 lg:py-0"
            >
              <span
                aria-hidden="true"
                className="bg-brand-600 absolute inset-y-0 left-0 w-[3px] origin-bottom scale-y-0 transition-transform duration-300 ease-out group-hover/stat:scale-y-100 motion-reduce:transition-none"
              />
              <dt className="text-muted-foreground group-hover/stat:text-foreground order-2 text-sm transition-colors duration-300">
                {stat.label}
              </dt>
              <dd className="order-1 transition-transform duration-300 ease-out group-hover/stat:translate-x-1.5 motion-reduce:transition-none lg:w-24 lg:shrink-0">
                <AnimatedNumber
                  value={stat.value}
                  delay={0.3 + index * 0.15}
                  className="group-hover/stat:text-brand-700 font-serif text-[2.5rem] leading-none font-medium tracking-[-0.03em] transition-colors duration-300"
                />
              </dd>
            </div>
          ))}
        </dl>
      </ScoreboardTile>

      <ScoreboardTile className="bg-brand-800 flex flex-col justify-between gap-8 overflow-hidden p-6 text-white sm:p-8">
        {/* Slow light drifting across the dark panel. */}
        <span
          aria-hidden="true"
          className="animate-panel-drift pointer-events-none absolute -top-1/2 -right-1/3 size-[26rem] rounded-full bg-[radial-gradient(circle,rgb(28_156_215/0.35),transparent_65%)] motion-reduce:animate-none"
        />
        <p className="relative font-serif text-[1.85rem] leading-[1.12] font-medium tracking-[-0.03em] text-balance md:text-[2.15rem]">
          {claimTitle}
        </p>
        <div className="relative flex flex-col gap-5">
          <p className="text-sm leading-relaxed text-pretty text-white/75">{claimText}</p>
          {seal ? (
            <ManagedAnchor
              href={MAKLER_SIEGER_PROFILE}
              target="_blank"
              rel="noopener noreferrer"
              className="group/seal flex items-center gap-4 border-t border-white/20 pt-5 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
            >
              <span className="relative flex h-14 w-24 shrink-0 items-center justify-center overflow-hidden bg-white p-2 transition-[translate,box-shadow] duration-300 group-hover/seal:-translate-y-1 group-hover/seal:shadow-[0_14px_28px_-12px_rgb(0_0_0/0.6)] motion-reduce:transition-none">
                <Image
                  src="/images/reviews/maklersieger-badge.svg"
                  alt={seal.alt}
                  width={300}
                  height={100}
                  unoptimized
                  className="h-full w-auto object-contain"
                />
                <span
                  aria-hidden="true"
                  className="via-brand-200/50 pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-linear-to-r from-transparent to-transparent transition-transform duration-700 ease-out group-hover/seal:translate-x-[300%] motion-reduce:hidden"
                />
              </span>
              <span className="flex flex-col gap-1">
                <span className="text-sm font-semibold">{seal.label}</span>
                <span className="inline-flex items-center gap-1 text-xs text-white/75 transition-colors group-hover/seal:text-white">
                  {seal.open}
                  <ArrowUpRight
                    className="size-3.5 transition-transform duration-300 group-hover/seal:translate-x-0.5 group-hover/seal:-translate-y-0.5 motion-reduce:transition-none"
                    aria-hidden="true"
                  />
                </span>
              </span>
            </ManagedAnchor>
          ) : null}
        </div>
      </ScoreboardTile>
    </ScoreboardGrid>
  )
}
