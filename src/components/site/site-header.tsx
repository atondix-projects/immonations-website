'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useMotionValueEvent, useScroll } from 'motion/react'
import { useCallback, useEffect, useState } from 'react'
import { Link, usePathname } from '@/i18n/navigation'
import { cn } from '@/lib/utils'
import { LocaleSwitcher } from './locale-switcher'
import { MainNav } from './main-nav'
import { MobileNav } from './mobile-nav'

const SCROLL_THRESHOLD = 24
const HEADER_PROBE_Y = 34

export function SiteHeader() {
  const tSite = useTranslations('Site')
  const tAudience = useTranslations('Audience')
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [overDarkHomeHero, setOverDarkHomeHero] = useState(pathname === '/')
  const { scrollY } = useScroll()

  const isHome = pathname === '/'
  const updateHeaderState = useCallback(
    (scrollPosition: number) => {
      setScrolled(scrollPosition > SCROLL_THRESHOLD)

      if (!isHome) {
        setOverDarkHomeHero(false)
        return
      }

      const hero = document.querySelector<HTMLElement>('[data-home-hero-story]')
      if (!hero) {
        setOverDarkHomeHero(false)
        return
      }

      const bounds = hero.getBoundingClientRect()
      setOverDarkHomeHero(bounds.top <= HEADER_PROBE_Y && bounds.bottom > HEADER_PROBE_Y)
    },
    [isHome],
  )

  useMotionValueEvent(scrollY, 'change', updateHeaderState)

  useEffect(() => {
    const update = () => updateHeaderState(window.scrollY)
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [updateHeaderState])

  const darkTone = isHome && overDarkHomeHero
  const compact = !isHome || scrolled

  return (
    <header
      data-header-tone={darkTone ? 'dark' : 'light'}
      className={cn(
        'reduce-transparency:backdrop-blur-none fixed inset-x-0 top-0 z-50 border-b backdrop-blur-xl transition-[background-color,border-color,box-shadow] duration-300 ease-out motion-reduce:transition-none',
        // Reduced transparency keeps each tone's own ground, so the matching logo stays legible.
        darkTone
          ? 'reduce-transparency:bg-surface-dark border-white/15 bg-neutral-900/[0.18] shadow-none contrast-more:border-white/60'
          : 'reduce-transparency:bg-background border-neutral-900/10 bg-white/[0.82] shadow-[0_16px_42px_-34px_rgba(0,0,0,0.45)] contrast-more:border-neutral-900/60',
      )}
    >
      <div
        className={cn(
          'mx-auto grid w-full origin-top grid-cols-[1fr_auto] items-center gap-3 px-4 transition-[max-width,min-height,padding,transform] duration-300 ease-out motion-reduce:transition-none sm:gap-4 sm:px-6 lg:grid-cols-[minmax(180px,1fr)_auto_minmax(180px,1fr)] lg:px-10',
          compact
            ? 'min-h-[68px] max-w-[1240px] scale-[0.985] py-2'
            : 'min-h-[84px] max-w-[1320px] scale-100 py-3.5',
        )}
      >
        {/* The logo follows the transparent/scrolled header state. */}
        <Link
          href="/"
          aria-label={`${tSite('name')} GmbH`}
          className={cn(
            'relative z-10 block transition-[width,height,transform] duration-300 ease-out motion-reduce:transition-none',
            compact
              ? 'h-7 w-[146px] md:h-8 md:w-[167px]'
              : 'h-7 w-[146px] sm:h-8 sm:w-[167px] md:h-9 md:w-[188px]',
          )}
        >
          <Image
            src="/brand/immonation-logo.svg"
            alt={`${tSite('name')} GmbH — ${tSite('tagline')}`}
            width={188}
            height={36}
            priority
            className={cn(
              'absolute inset-0 h-full w-auto transition-opacity duration-300',
              darkTone ? 'opacity-0' : 'opacity-100',
            )}
          />
          <Image
            src="/brand/immonation-logo-inverse.svg"
            alt=""
            width={188}
            height={36}
            priority
            aria-hidden="true"
            className={cn(
              'absolute inset-0 h-full w-auto transition-opacity duration-300',
              darkTone ? 'opacity-100' : 'opacity-0',
            )}
          />
        </Link>
        <div className="hidden justify-self-center lg:block">
          <MainNav light={darkTone} compact={compact} />
        </div>
        <div className="relative z-10 flex items-center gap-3 justify-self-end">
          <LocaleSwitcher light={darkTone} />
          <Link
            href="/property-valuation"
            className={cn(
              'bg-brand-700 text-primary-foreground hover:bg-brand-800 hidden text-sm font-semibold whitespace-nowrap transition-[background-color,padding,transform] duration-300 active:translate-y-px motion-reduce:transition-none lg:inline-block',
              compact ? 'px-4 py-2.5' : 'px-5 py-3',
            )}
          >
            {tAudience('sellerCta')}
          </Link>
          <MobileNav light={darkTone} />
        </div>
      </div>
    </header>
  )
}
