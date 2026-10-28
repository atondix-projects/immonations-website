'use client'

import dynamic from 'next/dynamic'
import { MessageCircleQuestionMark } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { OPEN_CHAT_EVENT, type OpenChatDetail } from '@/components/site/chat/open-chat-button'
import { MOBILE_QUERY } from '@/lib/viewport'
import type { ChatRequest } from './chat-host'
import { SLOT_CLASS, SlotContent } from './slot'

const ChatHost = dynamic(() => import('./chat-host').then((module) => module.ChatHost))
const preloadChat = () => void import('./chat-host')

/**
 * Help slot. The assistant (and the tour on its start screen) downloads on the first tap or
 * the first page-section request, never with the page. Mobile has no corner dock, so this
 * island also answers the same OPEN_CHAT_EVENT the dock does.
 */
export function ActionBarChatButton({ label }: { label: string }) {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const counter = useRef(0)
  const [request, setRequest] = useState<ChatRequest | null>(null)
  const [chatOpen, setChatOpen] = useState(false)

  useEffect(() => {
    const openChat = (event: Event) => {
      // The bar is only CSS-hidden on desktop; the corner dock owns the event there.
      if (!window.matchMedia(MOBILE_QUERY).matches) return
      event.preventDefault()
      const question = (event as CustomEvent<OpenChatDetail>).detail?.question
      counter.current += 1
      setRequest({ id: counter.current, view: 'chat', question })
    }
    window.addEventListener(OPEN_CHAT_EVENT, openChat)
    return () => window.removeEventListener(OPEN_CHAT_EVENT, openChat)
  }, [])

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="dialog"
        aria-controls="immonation-chat"
        aria-expanded={chatOpen}
        onPointerDown={preloadChat}
        onClick={() => {
          counter.current += 1
          setRequest({ id: counter.current, view: 'start' })
        }}
        className={SLOT_CLASS}
      >
        <SlotContent icon={MessageCircleQuestionMark} label={label} />
      </button>
      {request ? (
        <ChatHost request={request} returnFocusRef={buttonRef} onOpenChange={setChatOpen} />
      ) : null}
    </>
  )
}
