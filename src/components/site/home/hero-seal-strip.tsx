'use client'

import { useEffect, useRef } from 'react'
import Image from 'next/image'
import { useReducedMotion } from 'motion/react'
import { useTranslations } from 'next-intl'

type SealId =
  | 'faz-top-makler-2026'
  | 'capital-makler-kompass-2024'
  | 'immowelt-business-partner'
  | 'deutscher-immobilienpreis-network-2021'

/**
 * Zuschnitte aus `assets/Auszeichnungen_Leiste_4er_weiss.jpg` mit ihren Pixelmaßen.
 * `awardId` verweist auf `Home.awards.items` — dort stehen die Alt-Texte bereits.
 */
const SEALS: readonly { id: SealId; awardId: string; width: number; height: number }[] = [
  { id: 'faz-top-makler-2026', awardId: 'faz-top-makler-2026', width: 256, height: 363 },
  {
    id: 'capital-makler-kompass-2024',
    awardId: 'capital-makler-kompass-2024',
    width: 323,
    height: 378,
  },
  {
    id: 'immowelt-business-partner',
    awardId: 'immowelt-business-partner',
    width: 390,
    height: 390,
  },
  {
    id: 'deutscher-immobilienpreis-network-2021',
    awardId: 'deutscher-immobilienpreis-2021',
    width: 390,
    height: 390,
  },
]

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

export function HeroSealStrip() {
  const t = useTranslations('Home')
  const reduceMotion = useReducedMotion() ?? false
  const scrollerRef = useRef<HTMLDivElement>(null)
  const altById = new Map((t.raw('awards.items') as AwardItem[]).map((item) => [item.id, item.alt]))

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
          SEALS.map((seal) => (
            // Nur der erste Satz ist für Screenreader sichtbar; der Rest ist Laufband.
            <li
              key={`${copy}-${seal.id}`}
              className="shrink-0 pr-8 md:pr-10"
              aria-hidden={copy > 0}
            >
              <Image
                src={`/images/awards/hero/${seal.id}.webp`}
                alt={copy === 0 ? (altById.get(seal.awardId) ?? '') : ''}
                width={seal.width}
                height={seal.height}
                sizes="96px"
                draggable={false}
                className="h-16 w-auto select-none md:h-[72px]"
              />
            </li>
          )),
        )}
      </ul>
    </div>
  )
}
