'use client'

import { useEffect, useRef, type RefObject } from 'react'
import { useLocale } from 'next-intl'
import { ChatWidget, type ChatControl, type ChatView } from '@/components/site/chat/chat-widget'
import { TourVideo } from '@/components/site/corner-dock/tour-video'

export type ChatRequest = { id: number; view: ChatView; question?: string }

/** Lazy-loaded wrapper: the assistant's dialog plus the website tour, opened per request. */
export function ChatHost({
  request,
  returnFocusRef,
  onOpenChange,
}: {
  request: ChatRequest | null
  returnFocusRef: RefObject<HTMLElement | null>
  onOpenChange: (open: boolean) => void
}) {
  const locale = useLocale()
  const control = useRef<ChatControl>(null)

  // Child effects run first, so the widget has registered its control by now.
  useEffect(() => {
    if (request) control.current?.open(request.view, request.question)
  }, [request])

  return (
    <ChatWidget
      key={locale}
      controlRef={control}
      returnFocusRef={returnFocusRef}
      onOpenChange={onOpenChange}
      intro={<TourVideo labelled />}
    />
  )
}
