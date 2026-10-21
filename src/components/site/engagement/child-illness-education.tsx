import { ArrowUpRight, ImageIcon } from 'lucide-react'
import type { Locale } from '@/i18n/routing'

/**
 * Aufklärungs-Auslage „Kindern eine Krankheit erklären" (Kundenvorlage Runde 5,
 * Teil A). Text wörtlich aus der Vorlage. Die Abbildung der gesponserten
 * Auslage wird nachgereicht — bis dahin steht ein gekennzeichneter Platzhalter,
 * kein Symbolbild.
 */

export const SCHUTZ_FUER_KINDER_URL = 'https://www.schutzfuerkinder.de/index.html#books'

const COPY = {
  de: {
    eyebrow: 'Schutz für Kinder',
    title: 'Kindern eine Krankheit erklären',
    text: 'Manche Diagnose verändert eine ganze Familie – und die Kleinsten verstehen oft am wenigsten, was gerade passiert. Deshalb unterstützen wir das Projekt „Schutz für Kinder“ und haben rund 60 Exemplare der Aufklärungs-Auslage „Kindern eine Krankheit erklären“ gesponsert, die Familien in genau diesen Momenten hilft.',
    button: 'Zum Projekt „Schutz für Kinder“',
    placeholder: 'Unsere gesponserte Auslage – Abbildung folgt, sobald sie vorliegt.',
    external: '(externer Link, öffnet in neuem Tab)',
  },
  en: {
    eyebrow: 'Protection for children',
    title: 'Explaining an illness to children',
    text: 'Some diagnoses change an entire family – and the youngest often understand least what is happening. That is why we support the project “Schutz für Kinder” and have sponsored around 60 copies of the information booklet “Kindern eine Krankheit erklären” (explaining an illness to children), which helps families in exactly these moments.',
    button: 'Visit the “Schutz für Kinder” project',
    placeholder: 'Our sponsored booklet – image to follow as soon as it is available.',
    external: '(external link, opens in a new tab)',
  },
} as const

export function ChildIllnessEducation({ locale }: { locale: Locale }) {
  const copy = COPY[locale]

  return (
    <section
      id="kindern-eine-krankheit-erklaeren"
      aria-labelledby="child-illness-heading"
      className="scroll-mt-24 py-16 md:py-24"
    >
      <div className="mx-auto grid w-full max-w-[1240px] gap-10 px-6 md:grid-cols-[1.1fr_0.9fr] md:items-center lg:gap-16 lg:px-10">
        <div>
          <p className="text-brand-700 font-mono text-[11px] tracking-[0.2em] uppercase">
            {copy.eyebrow}
          </p>
          <h2
            id="child-illness-heading"
            className="mt-5 max-w-[24ch] font-serif text-[2rem] leading-[1.1] font-medium tracking-[-0.02em] text-balance md:text-[2.6rem]"
          >
            {copy.title}
          </h2>
          <p className="mt-6 max-w-[62ch] text-[17px] leading-[1.75] text-pretty">{copy.text}</p>
          <a
            href={SCHUTZ_FUER_KINDER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="focus-visible:ring-brand-500 mt-8 inline-flex min-h-12 items-center justify-center gap-2 bg-neutral-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-neutral-700 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none active:translate-y-px"
          >
            {copy.button}
            <ArrowUpRight className="size-4" aria-hidden="true" />
            <span className="sr-only">{copy.external}</span>
          </a>
        </div>

        <figure
          data-image-placeholder
          className="border-border bg-muted/45 flex aspect-[4/3] flex-col items-center justify-center gap-4 border border-dashed p-8 text-center"
        >
          <ImageIcon
            className="text-muted-foreground size-8"
            strokeWidth={1.4}
            aria-hidden="true"
          />
          <figcaption className="text-muted-foreground max-w-[30ch] text-sm leading-relaxed">
            {copy.placeholder}
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
