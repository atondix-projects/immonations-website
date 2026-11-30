import { ManagedAnchor } from '@/components/site/managed-anchor'
import Image from '@/components/site/managed-image'
import { KLEEBLATT_SEAL } from '@/lib/content/kleeblatt-seal'
import { cn } from '@/lib/utils'

/**
 * Das Siegel als Link auf die Seite des Siegelgebers, immer im neuen Tab. Ohne Hooks, damit
 * es in Server- und Client-Komponenten (Siegelleiste) gleich aussieht. Nie unter ~20 px
 * Höhe verwenden, nie umfärben oder verzerren.
 */
export function KleeblattSealLink({
  alt,
  className,
  imageClassName,
  sizes = '220px',
  tabIndex,
}: {
  alt: string
  className?: string
  imageClassName?: string
  sizes?: string
  tabIndex?: number
}) {
  return (
    <ManagedAnchor
      href={KLEEBLATT_SEAL.url}
      target="_blank"
      rel="noopener noreferrer"
      tabIndex={tabIndex}
      draggable={false}
      className={cn(
        // Kein Hover-Effekt (Deckkraft, Filter): Vereinsvorgabe „Siegel unverändert lassen".
        'focus-visible:ring-brand-200 block focus-visible:ring-2 focus-visible:outline-none',
        className,
      )}
    >
      <Image
        src={KLEEBLATT_SEAL.src}
        alt={alt}
        width={KLEEBLATT_SEAL.width}
        height={KLEEBLATT_SEAL.height}
        sizes={sizes}
        draggable={false}
        className={cn('h-14 w-auto select-none', imageClassName)}
      />
    </ManagedAnchor>
  )
}
