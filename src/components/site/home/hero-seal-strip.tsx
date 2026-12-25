'use client'

import { useEffect, useRef } from 'react'
import Image from '@/components/site/managed-image'
import { useReducedMotion } from 'motion/react'
import { useTranslations } from 'next-intl'
import { KleeblattSealLink } from '@/components/site/kleeblatt/kleeblatt-seal-link'
import { ManagedAnchor } from '@/components/site/managed-anchor'
import { Link } from '@/i18n/navigation'
import { PROVENEXPERT_SEAL } from '@/lib/content/review-portals'

type SealId =
  | 'immowelt-business-partner-2026'
  | 'faz-top-makler-2026'
  | 'deutscher-immobilienpreis-network-2021'
  | 'google-rating'
  | 'immowelt-business-partner'
  | 'capital-makler-kompass-2024'

/**
 * Wo der Alt-Text herkommt: `award` verweist auf `Home.awards.items`, `google` auf
 * `Home.hero.googleSealLabel`, `duplicate` bleibt leer — das zweite immowelt-Siegel
 * wiederholt nur das erste.
 */
type SealAlt = { award: string } | 'google' | 'duplicate'

/**
 * Wohin ein Siegel führt: Auszeichnungen auf ihre Zeile der Auszeichnungsseite (die Zeilen
 * tragen die Award-ID als `id`), die Google-Bewertung auf die Bewertungsseite.
 */
type SealHref = { pathname: '/awards'; hash: string } | '/reviews'

const awardHref = (award: string): SealHref => ({ pathname: '/awards', hash: award })

/** Zuschnitte aus `assets/Siegel_grau_6er.png` mit ihren Pixelmaßen, in dessen Reihenfolge. */
const SEALS: readonly {
  id: SealId
  alt: SealAlt
  href: SealHref
  width: number
  height: number
}[] = [
  {
    id: 'immowelt-business-partner-2026',
    alt: { award: 'immowelt-business-partner' },
    href: awardHref('immowelt-business-partner'),
    width: 440,
    height: 440,
  },
  {
    id: 'faz-top-makler-2026',
    alt: { award: 'faz-top-makler-2026' },
    href: awardHref('faz-top-makler-2026'),
    width: 310,
    height: 440,
  },
  {
    id: 'deutscher-immobilienpreis-network-2021',
    alt: { award: 'deutscher-immobilienpreis-2021' },
    href: awardHref('deutscher-immobilienpreis-2021'),
    width: 440,
    height: 440,
  },
  { id: 'google-rating', alt: 'google', href: '/reviews', width: 376, height: 440 },
  {
    id: 'immowelt-business-partner',
    alt: 'duplicate',
    href: awardHref('immowelt-business-partner'),
    width: 440,
    height: 440,
  },
  {
    id: 'capital-makler-kompass-2024',
    alt: { award: 'capital-makler-kompass-2024' },
    href: awardHref('capital-makler-kompass-2024'),
    width: 376,
    height: 440,
  },
]

/** Das Kleeblatt-Siegel folgt direkt auf dieses Siegel (Kundenvorgabe). */
const KLEEBLATT_AFTER: SealId = 'capital-makler-kompass-2024'

/**
 * Vier Durchläufe: Jede Hälfte (zwei Sätze) ist breiter als die Spalte, damit der
 * Sprung von der Mitte zurück an den Anfang unsichtbar bleibt.
 */
const COPIES = 4
/** Pixel pro Sekunde — bewusst langsam, die Leiste soll ruhig mitlaufen. */
const SPEED = 18
/** Nach einem Wisch kurz stehen lassen, bevor die Leiste weiterläuft. */
const RESUME_DELAY_MS = 2500

type AwardItem = { id: string; alt: string }

export type GoogleSeal = { rating: string; count: number; asOf: string }

export function HeroSealStrip({ googleSeal }: { googleSeal: GoogleSeal }) {
  const t = useTranslations('Home')
  const kleeblattT = useTranslations('KleeblattSeal')
  const provenexpertT = useTranslations('ReviewsPage.seals.provenexpert')
  const reduceMotion = useReducedMotion() ?? false
  const scrollerRef = useRef<HTMLDivElement>(null)
  const altById = new Map((t.raw('awards.items') as AwardItem[]).map((item) => [item.id, item.alt]))
  const altFor = (alt: SealAlt) => {
    if (alt === 'duplicate') return ''
    if (alt === 'google') return t('hero.googleSealLabel', googleSeal)
    return altById.get(alt.award) ?? ''
  }

  useEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller || reduceMotion) return

    let hovered = false
    let touching = false
    let resumeAt = 0
    let position = scroller.scrollLeft
    let last = performance.now()
    let frame = 0

    const half = () => scroller.scrollWidth / 2
    const wrap = () => {
      if (scroller.scrollLeft >= half()) scroller.scrollLeft -= half()
    }

    const tick = (now: number) => {
      const elapsed = Math.min(now - last, 100)
      last = now
      const paused = hovered || touching || now < resumeAt || scroller.matches(':focus-within')
      if (paused) {
        position = scroller.scrollLeft
      } else {
        position += (SPEED * elapsed) / 1000
        if (position >= half()) position -= half()
        scroller.scrollLeft = position
      }
      frame = requestAnimationFrame(tick)
    }

    const onPointerEnter = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') hovered = true
    }
    const onPointerLeave = () => {
      hovered = false
    }
    const onTouchStart = () => {
      touching = true
    }
    const onTouchEnd = () => {
      touching = false
      resumeAt = performance.now() + RESUME_DELAY_MS
    }

    scroller.addEventListener('pointerenter', onPointerEnter)
    scroller.addEventListener('pointerleave', onPointerLeave)
    scroller.addEventListener('touchstart', onTouchStart, { passive: true })
    scroller.addEventListener('touchend', onTouchEnd)
    scroller.addEventListener('touchcancel', onTouchEnd)
    scroller.addEventListener('scroll', wrap, { passive: true })
    frame = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frame)
      scroller.removeEventListener('pointerenter', onPointerEnter)
      scroller.removeEventListener('pointerleave', onPointerLeave)
      scroller.removeEventListener('touchstart', onTouchStart)
      scroller.removeEventListener('touchend', onTouchEnd)
      scroller.removeEventListener('touchcancel', onTouchEnd)
      scroller.removeEventListener('scroll', wrap)
    }
  }, [reduceMotion])

  return (
    <div
      ref={scrollerRef}
      role="region"
      aria-label={t('hero.sealsLabel')}
      tabIndex={0}
      className="focus-visible:ring-brand-200 [scrollbar-width:none] overflow-x-auto overscroll-x-contain [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] focus-visible:ring-2 focus-visible:outline-none [&::-webkit-scrollbar]:hidden"
    >
      <ul className="flex w-max items-center py-1">
        {Array.from({ length: COPIES }, (_, copy) =>
          SEALS.flatMap((seal) => {
            // Nur der erste Satz ist für Screenreader und Tastatur da; der Rest ist Laufband,
            // ebenso das wiederholte immowelt-Siegel. Ihre Links bleiben per Maus erreichbar.
            const repeat = copy > 0 || seal.alt === 'duplicate'
            const item = (
              <li
                key={`${copy}-${seal.id}`}
                className="shrink-0 pr-8 md:pr-10"
                aria-hidden={repeat}
              >
                <Link
                  href={seal.href}
                  tabIndex={repeat ? -1 : undefined}
                  draggable={false}
                  className="focus-visible:ring-brand-200 block transition-opacity duration-200 hover:opacity-80 focus-visible:ring-2 focus-visible:outline-none"
                >
                  {seal.id === 'google-rating' ? (
                    <span
                      role="img"
                      aria-label={altFor(seal.alt)}
                      className="flex aspect-[376/440] h-16 flex-col items-center justify-between border border-neutral-300 bg-white text-center leading-none text-neutral-900 select-none md:h-[72px]"
                    >
                      <span className="w-full bg-neutral-600 py-1 text-[8px] font-bold tracking-widest text-white uppercase">
                        {t('hero.googleSealSource')}
                      </span>
                      <span className="text-xl font-bold tracking-tight">{googleSeal.rating}</span>
                      <span className="text-[7px] font-semibold">
                        {t('hero.googleSealCount', { count: googleSeal.count })}
                      </span>
                      <span className="w-full border-t border-neutral-300 py-1 text-[6px]">
                        {googleSeal.asOf}
                      </span>
                    </span>
                  ) : (
                    <Image
                      src={`/images/awards/hero-grey/${seal.id}.webp`}
                      alt={repeat ? '' : altFor(seal.alt)}
                      width={seal.width}
                      height={seal.height}
                      sizes="96px"
                      draggable={false}
                      className="h-16 w-auto select-none md:h-[72px]"
                    />
                  )}
                </Link>
              </li>
            )
            if (seal.id === 'google-rating') {
              return [
                item,
                <li
                  key={`${copy}-provenexpert`}
                  className="shrink-0 pr-8 md:pr-10"
                  aria-hidden={repeat}
                >
                  <ManagedAnchor
                    href={PROVENEXPERT_SEAL.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={repeat ? -1 : undefined}
                    draggable={false}
                    className="focus-visible:ring-brand-200 block transition-opacity duration-200 hover:opacity-80 focus-visible:ring-2 focus-visible:outline-none"
                  >
                    <Image
                      src={PROVENEXPERT_SEAL.src}
                      alt={repeat ? '' : provenexpertT('alt')}
                      width={PROVENEXPERT_SEAL.width}
                      height={PROVENEXPERT_SEAL.height}
                      unoptimized
                      draggable={false}
                      className="h-16 w-auto select-none md:h-[72px]"
                    />
                  </ManagedAnchor>
                </li>,
              ]
            }
            if (seal.id !== KLEEBLATT_AFTER) return [item]
            // Kleeblatt Förderer direkt nach dem Capital-Siegel: etwas kleiner als die anderen,
            // in Originalfarbe (nicht aus `hero-grey`), extern im neuen Tab (Kundenvorgabe).
            return [
              item,
              <li
                key={`${copy}-kleeblatt`}
                className="shrink-0 pr-8 md:pr-10"
                aria-hidden={copy > 0}
              >
                <KleeblattSealLink
                  alt={copy > 0 ? '' : kleeblattT('alt')}
                  tabIndex={copy > 0 ? -1 : undefined}
                  sizes="200px"
                  imageClassName="h-12 md:h-14"
                />
              </li>,
            ]
          }),
        )}
      </ul>
    </div>
  )
}
