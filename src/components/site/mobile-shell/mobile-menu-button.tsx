'use client'

import dynamic from 'next/dynamic'
import { Menu } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { cn } from '@/lib/utils'

const MobileMenuSheet = dynamic(() =>
  import('./mobile-menu-sheet').then((module) => module.MobileMenuSheet),
)
const preloadMenu = () => void import('./mobile-menu-sheet')

/**
 * The header's menu button below `lg`. The drawer and its navigation data download on the
 * first touch (pointerdown preloads, so the tap itself rarely waits).
 */
export function MobileMenuButton({ light, className }: { light: boolean; className?: string }) {
  const t = useTranslations('MobileShell')
  const [loaded, setLoaded] = useState(false)
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        data-mobile-menu-trigger
        aria-label={t('openMenu')}
        aria-haspopup="dialog"
        aria-expanded={open}
        onPointerDown={preloadMenu}
        onFocus={preloadMenu}
        onClick={() => {
          setLoaded(true)
          setOpen(true)
        }}
        className={cn(
          'grid size-11 place-items-center transition-[color,transform] duration-100 ease-out active:scale-90 motion-reduce:transition-none',
          'focus-visible:ring-brand-700 focus-visible:ring-2 focus-visible:outline-none',
          light ? 'text-white' : 'text-foreground',
          className,
        )}
      >
        <Menu className="size-6" aria-hidden />
      </button>
      {loaded ? <MobileMenuSheet open={open} onOpenChange={setOpen} /> : null}
    </>
  )
}
