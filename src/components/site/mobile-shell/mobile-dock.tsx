'use client'
import { useManagedTree } from '@/components/site/managed-content-provider'

import { ManagedAnchor } from '@/components/site/managed-anchor'

import dynamic from 'next/dynamic'
import {
  ArrowUp,
  CalendarCheck,
  CirclePlay,
  MessageCircle,
  MessageCircleQuestionMark,
  Phone,
  X,
} from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useEffect, useId, useRef, useState } from 'react'
import { OPEN_CHAT_EVENT, type OpenChatDetail } from '@/components/site/chat/open-chat-button'
import { useConsentChoice, useIsHydrated } from '@/components/site/consent/use-consent'
import { Link, usePathname } from '@/i18n/navigation'
import { SITE as SITE_FALLBACK } from '@/lib/seo/site'
import { useKeyboardOpen } from '@/lib/use-keyboard-open'
import { cn } from '@/lib/utils'
import type { ChatView } from '@/components/site/chat/chat-widget'
import type { ChatRequest } from './chat-host'
import { useDockScroll } from './use-dock-scroll'

const ChatHost = dynamic(() => import('./chat-host').then((module) => module.ChatHost))
const preloadChat = () => void import('./chat-host')

/** Pages that already are the booking (or an equivalent form): the pill would only repeat them. */
const PILL_SUPPRESSED = new Set(['/appointment', '/contact', '/property-valuation'])

const EASE = 'duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none'
const FOCUS =
  'focus-visible:ring-brand-700 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none'
const SHADOW = 'shadow-[0_14px_34px_-16px_rgba(38,36,34,0.65)]'

/** Fan-out item, hidden (and out of the tab order) until the help button opens it. */
const ITEM =
  'origin-bottom-right transition-[opacity,transform,visibility] duration-200 ease-out motion-reduce:transition-none'
const ITEM_HIDDEN = 'invisible translate-y-3 scale-90 opacity-0'
const ITEM_SHOWN = 'pointer-events-auto visible translate-y-0 scale-100 opacity-100'
const BUBBLE = cn(
  'flex min-h-12 items-center gap-2.5 rounded-2xl rounded-br-sm py-2.5 pr-4 pl-3.5 text-sm font-semibold whitespace-nowrap',
  SHADOW,
  FOCUS,
  ITEM,
)

/**
 * The mobile counterpart of the desktop corner dock, and the only fixed element at the
 * bottom of a phone screen. Two parts, both in the bottom-right corner:
 *
 * - The booking pill ("Erstgespräch buchen") appears once the first screen and the hero's own
 *   CTA have scrolled away, ducks out while the visitor scrolls down and returns on the way
 *   up. It never shows on pages that are themselves the booking or an equivalent form, nor
 *   while any page form is on screen — a tap meant for a field would navigate away.
 * - The help button fans out what the desktop dock offers on touch: Immo-KI, the website
 *   tour (on the assistant's start screen), plus call and back to top.
 *
 * Everything steps aside at the footer, while the keyboard is up and while a primary action
 * (a form's submit button, the hero CTA) passes through the corner. The assistant (and the
 * tour video with it) downloads on the first tap, never with the page.
 *
 * Only what is visible takes taps. Both wrappers are `pointer-events-none`: the hidden pill
 * and the folded fan-out still take up layout, and an invisible box in this corner would
 * swallow taps meant for the page underneath — on a phone, mostly a right-aligned submit.
 */
export function MobileDock() {
  const SITE = useManagedTree('site', 'de', SITE_FALLBACK)
  const PHONE_HREF = `tel:${SITE.contact.phone.replace(/\s/g, '')}`

  const t = useTranslations('MobileShell')
  const dockT = useTranslations('CornerDock')
  const chatT = useTranslations('Chat')
  const tourT = useTranslations('SiteTour')
  const footerT = useTranslations('Footer')
  const pathname = usePathname()
  const choice = useConsentChoice()
  const isHydrated = useIsHydrated()
  const scroll = useDockScroll()
  const keyboardOpen = useKeyboardOpen()
  const menuId = useId()
  const dockRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const counter = useRef(0)
  // The fan-out belongs to the page it was opened on, so a navigation closes it.
  const [menuPath, setMenuPath] = useState<string | null>(null)
  const menuOpen = menuPath === pathname
  const setMenuOpen = (open: boolean) => setMenuPath(open ? pathname : null)
  const [chatOpen, setChatOpen] = useState(false)
  const [request, setRequest] = useState<ChatRequest | null>(null)

  const openChat = (view: ChatView, question?: string) => {
    setMenuOpen(false)
    counter.current += 1
    setRequest({ id: counter.current, view, question })
  }

  // Page sections (the assistant block on / and /ai) open the same chat, handing over the
  // question typed there. Cancelling the event tells them it arrived.
  useEffect(() => {
    const onOpenChat = (event: Event) => {
      event.preventDefault()
      counter.current += 1
      const question = (event as CustomEvent<OpenChatDetail>).detail?.question
      setRequest({ id: counter.current, view: 'chat', question })
    }
    window.addEventListener(OPEN_CHAT_EVENT, onOpenChat)
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpenChat)
  }, [])

  // A submit scrolling into the corner closes an open fan-out, which would lie over it.
  // Adjusted while rendering (not in an effect), so the menu never paints over the submit.
  const [lastOverAction, setLastOverAction] = useState(scroll.overAction)
  if (scroll.overAction !== lastOverAction) {
    setLastOverAction(scroll.overAction)
    if (scroll.overAction) setMenuPath(null)
  }

  // An open fan-out closes on a tap elsewhere or Escape, like any popover.
  useEffect(() => {
    if (!menuOpen) return
    const closeOutside = (event: PointerEvent) => {
      if (!dockRef.current?.contains(event.target as Node)) setMenuPath(null)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      setMenuPath(null)
      buttonRef.current?.focus()
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [menuOpen])

  const scrollToTop = () => {
    setMenuOpen(false)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' })
  }

  // The cookie notice sits in the same corner: until it is answered, the dock stays away.
  const ready = isHydrated && choice !== null
  const dockHidden = !ready || keyboardOpen || ((scroll.atFooter || scroll.overAction) && !menuOpen)
  const pillShown =
    !dockHidden &&
    scroll.pastHero &&
    !scroll.scrollingDown &&
    !menuOpen &&
    !scroll.formInView &&
    !PILL_SUPPRESSED.has(pathname)
  const itemState = menuOpen && !dockHidden ? ITEM_SHOWN : ITEM_HIDDEN

  return (
    <>
      <div
        ref={dockRef}
        data-mobile-dock
        aria-hidden={dockHidden || undefined}
        inert={dockHidden || undefined}
        className={cn(
          'mb-safe-bottom pointer-events-none fixed right-4 bottom-4 z-30 flex items-end gap-2.5 transition-[translate,opacity]',
          EASE,
          dockHidden && 'translate-y-24 opacity-0',
        )}
      >
        <Link
          href="/appointment"
          prefetch={false}
          aria-hidden={pillShown ? undefined : true}
          inert={pillShown ? undefined : true}
          tabIndex={pillShown ? undefined : -1}
          className={cn(
            'bg-brand-700 active:bg-brand-800 flex h-12 items-center gap-2 rounded-full pr-5 pl-4 text-sm font-semibold whitespace-nowrap text-white transition-[translate,opacity,scale] active:scale-[0.97]',
            SHADOW,
            FOCUS,
            EASE,
            pillShown ? 'pointer-events-auto' : 'translate-x-6 opacity-0',
          )}
        >
          <CalendarCheck className="size-5" aria-hidden />
          {t('bookCall')}
        </Link>

        <div className="relative">
          {/* First in the DOM, so Tab moves from the button into the options it reveals. */}
          <button
            ref={buttonRef}
            type="button"
            onPointerDown={preloadChat}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? dockT('close') : dockT('open')}
            aria-expanded={menuOpen}
            aria-controls={menuId}
            className={cn(
              'bg-neutral-0 text-brand-700 grid size-12 place-items-center rounded-full border border-neutral-300 transition-transform duration-100 ease-out active:scale-90 motion-reduce:transition-none',
              SHADOW,
              FOCUS,
              !dockHidden && 'pointer-events-auto',
            )}
          >
            {menuOpen ? (
              <X className="size-5" aria-hidden />
            ) : (
              <MessageCircleQuestionMark className="size-6" aria-hidden />
            )}
          </button>

          <div
            id={menuId}
            className="absolute right-0 bottom-full flex flex-col items-end gap-2.5 pb-3"
          >
            {scroll.canScrollUp ? (
              <button
                type="button"
                onClick={scrollToTop}
                aria-label={footerT('backToTop')}
                className={cn(
                  'bg-neutral-0 grid size-12 place-items-center rounded-full border border-neutral-300 text-neutral-800',
                  SHADOW,
                  FOCUS,
                  ITEM,
                  itemState,
                )}
              >
                <ArrowUp className="size-5" aria-hidden />
              </button>
            ) : null}
            <ManagedAnchor
              href={PHONE_HREF}
              aria-label={t('callLabel', { phone: SITE.contact.phoneDisplay })}
              onClick={() => setMenuOpen(false)}
              className={cn(
                BUBBLE,
                'bg-neutral-0 border border-neutral-300 text-neutral-900',
                itemState,
              )}
            >
              <Phone className="text-brand-700 size-5" aria-hidden />
              {t('call')}
            </ManagedAnchor>
            <button
              type="button"
              aria-haspopup="dialog"
              aria-controls="immonation-chat"
              onClick={() => openChat('start')}
              className={cn(
                BUBBLE,
                'bg-neutral-0 border border-neutral-300 text-neutral-900',
                itemState,
              )}
            >
              <CirclePlay className="text-brand-700 size-5" aria-hidden />
              {tourT('watch')}
            </button>
            <button
              type="button"
              aria-haspopup="dialog"
              aria-expanded={chatOpen}
              aria-controls="immonation-chat"
              onClick={() => openChat('chat')}
              className={cn(BUBBLE, 'bg-brand-700 text-white', itemState)}
            >
              <MessageCircle className="size-5" aria-hidden />
              {chatT('launcher')}
            </button>
          </div>
        </div>
      </div>
      {request ? (
        <ChatHost request={request} returnFocusRef={buttonRef} onOpenChange={setChatOpen} />
      ) : null}
    </>
  )
}
