'use client'

import { lazy, Suspense } from 'react'
import { KeyRound, Landmark, Star, Users } from 'lucide-react'
import { motion, useReducedMotion, type Variants } from 'motion/react'
import { AnimatedNumber } from '@/components/site/animated-number'
import { useMediaQuery } from '@/lib/use-media-query'

const TrustProofTrail = lazy(() =>
  import('./trust-proof-trail').then((module) => ({ default: module.TrustProofTrail })),
)

/**
 * Gemeinsame Felder jeder Trail-Karte. `srLabel` ist der Name, unter dem die
 * Karte in der Vorlesereihenfolge auftaucht — die Bilder selbst sind
 * `aria-hidden`, weil der Trail nur mit Maus existiert.
 */
type TrustProofExampleBase = {
  id: string
  image: string
  /**
   * Bild für die 64-px-Kachel ohne Hover (Touch). Fehlt es, dient `image`.
   * Bewertungs-Screenshots brauchen hier eine Alternative: quergestellt in ein
   * Quadrat gerechnet bleibt vom Text nur ein grauer Streifen.
   */
  thumb?: string
  badge: string
  srLabel: string
}

/**
 * Die vier Kennzahlen belegen dieselbe Geste mit unterschiedlichem Beleg:
 * Bewertungen zeigen Bewertungen, Verkaufszahl und Volumen zeigen Objekte,
 * die Suchkundenzahl zeigt die Menschen dahinter. Die Variante entscheidet über
 * Zuschnitt und Beschriftung der Karte — ein einheitliches 4:3-Objektformat
 * würde die Sterne und den Text eines Bewertungs-Screenshots wegschneiden.
 */
export type TrustProofExample =
  | (TrustProofExampleBase & {
      kind: 'property'
      title: string
      type: string
      location: string
    })
  | (TrustProofExampleBase & {
      kind: 'review'
      reviewer: string
      /** Echte Pixelmaße — die Screenshots reichen von 518×289 bis 522×749. */
      width: number
      height: number
    })
  | (TrustProofExampleBase & {
      kind: 'person'
      name: string
      role: string
    })

export type TrustProofItem = {
  value: string
  label: string
  exampleLabel: string
  examples: TrustProofExample[]
}

/** Reihenfolge wie `Home.proof.items`: Bewertung, Verkäufe, Volumen, Suchkunden. */
const PROOF_ICONS = [Star, KeyRound, Landmark, Users] as const

/** Abstand, mit dem die Kacheln nacheinander einblenden (s). */
const TILE_STAGGER = 0.12

const gridVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: TILE_STAGGER } },
}

const tileVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
}

export function TrustProofGrid({ items }: { items: TrustProofItem[] }) {
  const prefersReducedMotion = useReducedMotion()
  const showTrail = useMediaQuery('(hover: hover) and (prefers-reduced-motion: no-preference)')

  return (
    // Runde 3: Die Kennzahlen stehen als eigene Karten statt als schlichte Zeile —
    // Symbol, große Zahl und Markenkante oben, damit die Leiste als Beleg wirkt.
    // Die Kacheln blenden beim Scrollen gestaffelt ein; die Zahl zählt hoch,
    // sobald ihre Kachel steht.
    <motion.dl
      variants={gridVariants}
      initial={prefersReducedMotion ? false : 'hidden'}
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
      className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:mt-14 lg:grid-cols-4"
    >
      {items.map((item, index) => {
        const Icon = PROOF_ICONS[index] ?? Star
        return (
          <motion.div
            key={item.label}
            variants={tileVariants}
            className="border-t-brand-600 relative flex flex-col overflow-visible rounded-sm border border-t-2 border-black/5 bg-white px-4 py-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_16px_-6px_rgba(0,0,0,0.08),0_24px_48px_-16px_rgba(13,103,138,0.18)] transition-shadow duration-300 hover:shadow-[0_1px_2px_rgba(0,0,0,0.05),0_12px_24px_-8px_rgba(0,0,0,0.12),0_32px_64px_-20px_rgba(13,103,138,0.26)] sm:px-6 sm:py-8"
          >
            {showTrail && (
              <Suspense fallback={null}>
                <TrustProofTrail examples={item.examples} />
              </Suspense>
            )}

            <div className="pointer-events-none relative z-10 flex flex-col">
              <Icon className="text-brand-700 size-5" strokeWidth={1.6} aria-hidden="true" />
              <dd className="mt-5 md:mt-6">
                <AnimatedNumber
                  value={item.value}
                  delay={0.2 + index * TILE_STAGGER}
                  className="font-serif text-[2.2rem] leading-none font-medium tracking-[-0.035em] whitespace-nowrap text-neutral-950 sm:text-[2.6rem] md:text-[3.1rem]"
                />
              </dd>
              <dt className="mt-3 max-w-[24ch] text-[13px] leading-snug font-semibold text-neutral-700 md:text-sm">
                {item.label}
              </dt>
              <span className="sr-only">
                {item.exampleLabel}: {item.examples.map((example) => example.srLabel).join(', ')}
              </span>
            </div>
          </motion.div>
        )
      })}
    </motion.dl>
  )
}
