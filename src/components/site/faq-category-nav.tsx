import { ManagedAnchor } from '@/components/site/managed-anchor'
import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/utils'

export type FaqCategoryNavItem = {
  id: string
  label: string
}

/**
 * In-page jump links for the FAQ hub. Server-rendered anchors — no client JS.
 */
export function FaqCategoryNav({
  items,
  ariaLabel,
}: {
  items: FaqCategoryNavItem[]
  ariaLabel: string
}) {
  return (
    <nav
      aria-label={ariaLabel}
      className="border-border bg-background/95 reduce-transparency:bg-background reduce-transparency:backdrop-blur-none sticky top-0 z-20 border-b backdrop-blur-md contrast-more:border-neutral-900/60"
    >
      <div className="mx-auto flex w-full max-w-[1320px] gap-2 overflow-x-auto px-5 py-3 sm:px-7 lg:px-12">
        {items.map((item) => (
          <ManagedAnchor
            key={item.id}
            href={`#${item.id}`}
            className={cn(
              'text-muted-foreground hover:text-foreground hover:border-border shrink-0 border border-transparent px-3 py-2 text-sm whitespace-nowrap transition-colors max-lg:inline-flex max-lg:min-h-11 max-lg:items-center',
              'focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none',
            )}
          >
            {item.label}
          </ManagedAnchor>
        ))}
      </div>
    </nav>
  )
}

/** Optional footer link from page-scoped FAQ blocks back to the hub. */
export function FaqHubLink({ label, className }: { label: string; className?: string }) {
  return (
    <p className={cn('mt-8 text-sm', className)}>
      <Link
        href="/faq"
        className="text-brand-700 hover:text-brand-800 tap-area inline-block underline-offset-4 hover:underline"
      >
        {label}
      </Link>
    </p>
  )
}
