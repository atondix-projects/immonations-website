import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/utils'
import { CONTAINER } from './section-shell'

const SEGMENT =
  'inline-flex min-h-12 items-center justify-center gap-2 px-6 text-sm font-semibold transition-colors'

/**
 * Letzter Schritt der Startseite: „Direkter Kontakt“ ist der Standard und
 * steht offen. „Online-Bewertung“ schaltet nichts um, sondern führt auf die
 * eine Bewertungsstrecke unter `/bewertung`.
 *
 * Die Anker `#kontakt` und `#bewertung` bleiben erhalten, damit ältere
 * Deep-Links auf diesen Abschnitt weiter landen.
 */
export function NextStepSwitcher({
  contact,
  labels,
}: {
  contact: ReactNode
  labels: {
    group: string
    valuation: string
    contact: string
  }
}) {
  return (
    <section className="bg-background scroll-mt-24 py-16 md:py-24">
      <div className={CONTAINER}>
        <nav
          aria-label={labels.group}
          className="border-border mb-10 grid w-full grid-cols-2 border sm:mb-12 sm:w-fit"
        >
          <span aria-current="true" className={cn(SEGMENT, 'bg-surface-dark text-white')}>
            {labels.contact}
          </span>
          <Link
            id="bewertung"
            href="/property-valuation"
            className={cn(
              SEGMENT,
              'text-muted-foreground hover:bg-muted/55 hover:text-foreground bg-background scroll-mt-24',
              'focus-visible:ring-brand-500 outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:translate-y-px',
            )}
          >
            {labels.valuation}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </nav>

        <div id="kontakt" className="scroll-mt-24">
          {contact}
        </div>
      </div>
    </section>
  )
}
