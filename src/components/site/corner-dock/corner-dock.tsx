'use client'

import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { ArrowUp, CirclePlay, MessageCircle, MessageCircleQuestionMark, X } from 'lucide-react'
import { useMotionValueEvent, useScroll } from 'motion/react'
import { useLocale, useTranslations } from 'next-intl'
import { ChatWidget, type ChatControl } from '@/components/site/chat/chat-widget'
import { OPEN_CHAT_EVENT, type OpenChatDetail } from '@/components/site/chat/open-chat-button'
import { useConsentChoice, useIsHydrated } from '@/components/site/consent/use-consent'
import { cn } from '@/lib/utils'
import { FirstVisitTour } from './first-visit-tour'
import { TourVideo } from './tour-video'

const HOVER_POINTER_QUERY = '(hover: hover) and (pointer: fine)'
/** "Back to top" is only offered once there is a way back up. */
const SCROLL_UP_THRESHOLD = 480

/** Hidden menu item: shrunk into the dock button, without taking hover or focus. */
const ITEM_HIDDEN = 'invisible translate-y-3 scale-75 opacity-0'
const ITEM_SHOWN = 'visible translate-y-0 scale-100 opacity-100'
/** Hover (fine pointers only, via Tailwind's `hover` media guard) or keyboard focus reveal. */
const ITEM_REVEAL =
  'group-hover:visible group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 group-has-[:focus-visible]:visible group-has-[:focus-visible]:translate-y-0 group-has-[:focus-visible]:scale-100 group-has-[:focus-visible]:opacity-100'
const ITEM_MOTION =
  'origin-bottom-right transition-[opacity,transform,visibility] duration-200 ease-out motion-reduce:transition-none'

/**
 * The one help element in the bottom-right corner: a single question-bubble button. Hovering
 * it (or tabbing to it, or tapping it on touch screens) fans out the "Ask Immo-KI" chat bubble
 * and, once the visitor has scrolled, a back-to-top circle.
 *
 * The website tour pops up above it unasked (`FirstVisitTour`, rules in
 * `lib/site-tour/offer-policy.ts`); the video also sits on the Immo-KI start screen. The container carries no transform, so the chat's non-modal
 * dialog (`position: fixed`) still positions against the viewport.
 */
export function CornerDock() {
  const t = useTranslations('CornerDock')
  const footerT = useTranslations('Footer')
  const chatT = useTranslations('Chat')
  const tourT = useTranslations('SiteTour')
  const locale = useLocale()
  const choice = useConsentChoice()
  const isHydrated = useIsHydrated()
  const menuId = useId()
  const dockRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const chatControl = useRef<ChatControl>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [tourOpen, setTourOpen] = useState(false)
  const [chatOpen, setChatOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { scrollY } = useScroll()

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setScrolled(latest > SCROLL_UP_THRESHOLD)
  })

  // A tapped-open menu closes on a tap elsewhere or Escape, like any popover.
  useEffect(() => {
    if (!menuOpen) return
    const closeOutside = (event: PointerEvent) => {
      if (!dockRef.current?.contains(event.target as Node)) setMenuOpen(false)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      setMenuOpen(false)
      buttonRef.current?.focus()
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [menuOpen])

  // Page sections (the assistant block on / and /ai) open the same chat as the dock bubble,
  // handing over the question typed there. Cancelling the event tells them it arrived.
  useEffect(() => {
    const openChat = (event: Event) => {
      if (!chatControl.current) return
      event.preventDefault()
      chatControl.current.open('chat', (event as CustomEvent<OpenChatDetail>).detail?.question)
    }
    window.addEventListener(OPEN_CHAT_EVENT, openChat)
    return () => window.removeEventListener(OPEN_CHAT_EVENT, openChat)
  }, [])

  const openTour = useCallback(() => {
    setMenuOpen(false)
    setTourOpen(true)
  }, [])
  const closeTour = useCallback((returnFocus: boolean) => {
    setTourOpen(false)
    if (returnFocus) buttonRef.current?.focus()
  }, [])

  // Der Cookie-Hinweis liegt in derselben Ecke und wird auf schmalen Viewports fast
  // bildschirmbreit — bis entschieden ist, tritt das Dock zurück.
  if (!isHydrated || choice === null) return null

  const scrollToTop = () => {
    setMenuOpen(false)
    // `auto` würde auf das `scroll-behavior: smooth` des Dokuments zurückfallen —
    // nur `instant` springt tatsächlich ohne Animation.
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' })
  }

  // While the tour card or the chat is up, hovering must not stack the menu over them.
  const revealOnHover = !menuOpen && !tourOpen && !chatOpen
  const itemState = cn(menuOpen ? ITEM_SHOWN : ITEM_HIDDEN, revealOnHover && ITEM_REVEAL)

  return (
    <div
      ref={dockRef}
      className="group fixed right-4 bottom-4 z-30 sm:right-6 sm:bottom-6"
      data-corner-dock
    >
      <FirstVisitTour open={tourOpen} onOpen={openTour} onClose={closeTour} />

      {/* First in the DOM, so Tab moves from the button into the menu it reveals. */}
      <button
        ref={buttonRef}
        type="button"
        onClick={() => {
          setTourOpen(false)
          // An open chat or menu: the circle, now showing ✕, closes it again.
          if (chatOpen) {
            chatControl.current?.close()
            return
          }
          // With a mouse the hover already shows the options, so the click opens the
          // assistant's overview with the website tour. Touch screens have no hover: there
          // the tap opens the menu.
          if (window.matchMedia(HOVER_POINTER_QUERY).matches) {
            setMenuOpen(false)
            chatControl.current?.open('start')
            return
          }
          setMenuOpen((current) => !current)
        }}
        aria-label={menuOpen || chatOpen ? t('close') : t('open')}
        aria-expanded={menuOpen}
        aria-controls={menuId}
        className={cn(
          'bg-brand-700 hover:bg-brand-800 focus-visible:ring-brand-400 grid size-14 place-items-center rounded-full text-white shadow-[0_16px_40px_-18px_rgba(38,36,34,0.7)] transition-[background-color,transform] duration-200 ease-out focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-95 motion-reduce:transition-none',
          revealOnHover && 'group-hover:scale-105',
        )}
      >
        {menuOpen || chatOpen ? (
          <X className="size-6" aria-hidden="true" />
        ) : (
          <MessageCircleQuestionMark className="size-6" aria-hidden="true" />
        )}
      </button>

      {/* Padding instead of margin: the pointer never crosses a gap that would end the hover.
          Folded, the column takes no taps: on touch screens (iPad) there is no hover to reveal
          it, and the invisible box would swallow taps meant for the page underneath. */}
      <div
        id={menuId}
        className={cn(
          'absolute right-0 bottom-full flex flex-col items-end gap-3 pb-3',
          menuOpen
            ? 'pointer-events-auto'
            : cn(
                'pointer-events-none',
                revealOnHover &&
                  'group-hover:pointer-events-auto group-has-[:focus-visible]:pointer-events-auto',
              ),
        )}
      >
        {scrolled ? (
          <button
            type="button"
            onClick={scrollToTop}
            aria-label={footerT('backToTop')}
            className={cn(
              'bg-neutral-0 focus-visible:ring-brand-700 mr-1 grid size-12 place-items-center rounded-full border border-neutral-300 text-neutral-800 shadow-[0_12px_32px_-18px_rgba(38,36,34,0.6)] delay-75 hover:border-neutral-500 focus-visible:ring-2 focus-visible:outline-none',
              ITEM_MOTION,
              itemState,
            )}
          >
            <ArrowUp className="size-5" aria-hidden="true" />
          </button>
        ) : null}
        <button
          type="button"
          aria-label={chatT('open')}
          aria-haspopup="dialog"
          aria-expanded={chatOpen}
          aria-controls="immonation-chat"
          onClick={() => {
            setMenuOpen(false)
            // "Immo-KI fragen" means asking: straight into the conversation, no overview.
            chatControl.current?.open('chat')
          }}
          className={cn(
            // Speech bubble: the corner nearest the dock button stays square, as its tail.
            'bg-brand-700 hover:bg-brand-800 focus-visible:ring-brand-400 flex min-h-12 items-center gap-2.5 rounded-2xl rounded-br-sm py-2.5 pr-4 pl-3.5 text-sm font-semibold whitespace-nowrap text-white shadow-[0_12px_32px_-18px_rgba(38,36,34,0.7)] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none',
            ITEM_MOTION,
            itemState,
          )}
        >
          <MessageCircle className="size-5" aria-hidden="true" />
          {chatT('launcher')}
        </button>
        {/* Touch only: a mouse click on the circle already opens this overview with the tour. */}
        <button
          type="button"
          aria-haspopup="dialog"
          aria-controls="immonation-chat"
          onClick={() => {
            setMenuOpen(false)
            chatControl.current?.open('start')
          }}
          className={cn(
            'bg-neutral-0 focus-visible:ring-brand-700 flex min-h-12 items-center gap-2.5 rounded-2xl rounded-br-sm border border-neutral-300 py-2.5 pr-4 pl-3.5 text-sm font-semibold whitespace-nowrap text-neutral-900 shadow-[0_12px_32px_-18px_rgba(38,36,34,0.6)] focus-visible:ring-2 focus-visible:outline-none [@media(hover:hover)_and_(pointer:fine)]:hidden',
            ITEM_MOTION,
            itemState,
          )}
        >
          <CirclePlay className="text-brand-700 size-5" aria-hidden="true" />
          {tourT('watch')}
        </button>
      </div>

      <ChatWidget
        key={locale}
        controlRef={chatControl}
        returnFocusRef={buttonRef}
        onOpenChange={setChatOpen}
        intro={<TourVideo labelled />}
      />
    </div>
  )
}
