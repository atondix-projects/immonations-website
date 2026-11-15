import type { ComponentType } from 'react'
import { cn } from '@/lib/utils'

/** Shared look of one action-bar slot. Press feedback is instant (active:), per apple-design. */
export const SLOT_CLASS =
  'group focus-visible:ring-brand-700 aria-[current=page]:text-brand-700 aria-expanded:text-brand-700 flex h-full min-h-11 w-full flex-col items-center justify-center gap-0.5 text-[11px] leading-none font-medium tracking-[0.01em] text-neutral-600 transition-colors focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset'

const ICON_BOX =
  'grid h-8 w-12 place-items-center rounded-full transition-[transform,background-color] duration-100 ease-out group-active:scale-90 motion-reduce:transition-none'

/** The current page (or an open sheet) gets a tinted pill, so the bar reads as tabs. */
const CURRENT_PILL = 'group-aria-[current=page]:bg-brand-50 group-aria-expanded:bg-brand-50'

/**
 * The emphasised centre slot: a raised brand disc that breaks the bar's top edge. The ring in
 * the bar's background colour separates it from the border line beneath.
 */
const EMPHASISED_BOX =
  'size-14 -mt-7 mb-0.5 bg-brand-700 text-white shadow-lg shadow-brand-700/30 ring-4 ring-neutral-0'

/** Icon pill plus label. The emphasised slot carries the brand fill. */
export function SlotContent({
  icon: Icon,
  label,
  emphasised = false,
}: {
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
  label: string
  emphasised?: boolean
}) {
  return (
    <>
      <span className={cn(ICON_BOX, emphasised ? EMPHASISED_BOX : CURRENT_PILL)}>
        <Icon className={emphasised ? 'size-6' : 'size-[22px]'} aria-hidden />
      </span>
      <span className={cn(emphasised && 'text-brand-700 font-semibold')}>{label}</span>
    </>
  )
}
