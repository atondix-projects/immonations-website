import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * Ein Abschnitt eines Formulars: `<fieldset>` mit Trennlinie und Überschrift, optional
 * nummeriert. Gruppiert zusammengehörige Felder sichtbar (und für Screenreader), damit
 * längere Formulare nicht als eine undifferenzierte Feldliste erscheinen.
 */
export function FormSection({
  legend,
  number,
  description,
  children,
  className,
}: {
  legend: string
  number?: number
  description?: string
  children: ReactNode
  className?: string
}) {
  return (
    <fieldset className={cn('border-border min-w-0 border-t pt-6', className)}>
      <legend className="float-left flex w-full items-center gap-3 font-serif text-xl font-medium">
        {number === undefined ? null : (
          <span className="bg-brand-700 inline-flex size-7 shrink-0 items-center justify-center font-sans text-xs font-semibold text-white">
            {number}
          </span>
        )}
        {legend}
      </legend>
      <div className="clear-both pt-5">
        {description ? (
          <p className="text-muted-foreground -mt-2 mb-5 text-sm leading-relaxed">{description}</p>
        ) : null}
        {children}
      </div>
    </fieldset>
  )
}
