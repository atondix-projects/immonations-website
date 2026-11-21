'use client'

import { useEffect, useEffectEvent, useRef, useState, type ReactNode, type RefObject } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, Phone, Send, X } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { Link, usePathname } from '@/i18n/navigation'
import { Button } from '@/components/ui/button'
import { ImmonationMark } from '@/components/site/brand/immonation-mark'
import { ChatCallbackForm } from '@/components/site/chat/chat-callback-form'
import { useConsentChoice, useIsHydrated } from '@/components/site/consent/use-consent'
import type { ChatMessage, ChatSource } from '@/lib/chat/types'
import { cn } from '@/lib/utils'

type DisplayMessage = ChatMessage & { sources?: ChatSource[] }

/** `start`: the overview with the website tour. `chat`: straight into the conversation. */
export type ChatView = 'start' | 'chat'
/** `question` (with the `chat` view) is sent right away, as if typed into the dialog. */
export type ChatControl = { open: (view?: ChatView, question?: string) => void; close: () => void }

/**
 * The AI assistant's dialog. The launcher belongs to the caller (the corner dock): it opens
 * the dialog through `controlRef`, follows its state through `onOpenChange` and names where
 * focus returns on close. `intro` adds content to the start screen, such as the website tour.
 */
export function ChatWidget({
  controlRef,
  returnFocusRef,
  intro,
  onOpenChange,
}: {
  controlRef: RefObject<ChatControl | null>
  returnFocusRef: RefObject<HTMLElement | null>
  intro?: ReactNode
  onOpenChange?: (open: boolean) => void
}) {
  const t = useTranslations('Chat')
  const locale = useLocale()
  const pathname = usePathname()
  const propertyPage = /\/(?:properties|property|objekt)\/[^/]+$/.test(pathname)
  const consent = useConsentChoice()
  const hydrated = useIsHydrated()
  const dialog = useRef<HTMLDialogElement>(null)
  const start = useRef<HTMLButtonElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const callbackButton = useRef<HTMLButtonElement>(null)
  const pending = useRef<AbortController | null>(null)
  const [open, setOpen] = useState(false)
  const [started, setStarted] = useState(false)
  const [confirmLeave, setConfirmLeave] = useState(false)
  // The callback form sits on top of the start screen or the chat; both stay as they were.
  const [callback, setCallback] = useState(false)
  const [messages, setMessages] = useState<DisplayMessage[]>([])
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [slow, setSlow] = useState(false)

  // A question handed over from a page section joins the running conversation. While an
  // answer is still loading it waits in the field instead of being dropped.
  const ask = useEffectEvent((question: string) => {
    if (pending.current) setDraft(question)
    else void send(question)
  })

  useEffect(() => () => pending.current?.abort(), [])
  useEffect(() => {
    controlRef.current = {
      open: (view = 'start', question) => {
        setStarted(view === 'chat')
        setConfirmLeave(false)
        setCallback(false)
        if (view === 'chat' && question?.trim()) ask(question)
        if (window.matchMedia('(min-width: 640px)').matches) {
          dialog.current?.show()
          // Desktop: a direct entry lands in the question field. Phones keep the keyboard
          // closed until the visitor taps the field, so it does not cover the suggestions.
          if (view === 'chat') requestAnimationFrame(() => input.current?.focus())
        } else dialog.current?.showModal()
        setOpen(true)
        onOpenChange?.(true)
      },
      // `onClose` below resets the state and returns focus.
      close: () => dialog.current?.close(),
    }
    return () => {
      controlRef.current = null
    }
  }, [controlRef, onOpenChange])
  useEffect(() => {
    if (!open) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || document.querySelector('dialog:modal:not(#immonation-chat)'))
        return
      event.preventDefault()
      dialog.current?.close()
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [open])
  useEffect(() => {
    if (!busy) return
    const timer = setTimeout(() => setSlow(true), 7_000)
    return () => clearTimeout(timer)
  }, [busy])
  useEffect(() => {
    const pane = scroller.current
    if (!open || !pane) return
    // An empty conversation reads from the top: greeting first, then the suggestions.
    if (messages.length === 0 && !error) {
      pane.scrollTo({ top: 0, behavior: 'instant' })
      return
    }
    if (!busy && !error && messages.at(-1)?.role === 'assistant') {
      const replies = pane.querySelectorAll<HTMLElement>('[data-chat-answer]')
      const reply = replies.item(replies.length - 1)
      if (reply) {
        pane.scrollTo({
          top:
            reply.getBoundingClientRect().top -
            pane.getBoundingClientRect().top +
            pane.scrollTop -
            20,
          behavior: 'instant',
        })
        return
      }
    }
    pane.scrollTo({ top: pane.scrollHeight, behavior: 'instant' })
  }, [messages, busy, error, open])

  /** Back to the overview. This ends the chat, so a conversation is only dropped after a warning. */
  function leaveChat() {
    pending.current?.abort()
    pending.current = null
    setBusy(false)
    setMessages([])
    setDraft('')
    setError('')
    setConfirmLeave(false)
    setStarted(false)
    requestAnimationFrame(() => start.current?.focus())
  }

  function requestBack() {
    if (messages.length === 0 && !draft.trim() && !busy) leaveChat()
    else setConfirmLeave(true)
  }

  async function send(content = draft) {
    const question = content.trim()
    // No `started` check: `open('chat', question)` sends in the same tick that starts the chat.
    if (!question || question.length > 2000 || pending.current) return
    const controller = new AbortController()
    pending.current = controller
    const history: ChatMessage[] = [...messages, { role: 'user' as const, content: question }]
      .slice(-11)
      .map(({ role, content }) => ({ role, content }))
    setMessages([...messages, { role: 'user', content: question }])
    setDraft('')
    setBusy(true)
    setSlow(false)
    setError('')
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locale,
          page: window.location.pathname.replace(/\/$/, ''),
          messages: history,
        }),
        signal: controller.signal,
      })
      const result = (await response.json()) as {
        ok?: boolean
        answer?: string
        sources?: ChatSource[]
        code?: string
      }
      if (controller.signal.aborted) return
      if (
        !response.ok ||
        !result.ok ||
        typeof result.answer !== 'string' ||
        !Array.isArray(result.sources)
      ) {
        const code =
          result.code === 'limited'
            ? 'limited'
            : result.code === 'timeout'
              ? 'timeout'
              : result.code === 'invalid' || result.code === 'blocked'
                ? 'invalid'
                : 'unavailable'
        setError(t(`errors.${code}`))
        // Keep a valid alternating transcript so a retry cannot produce consecutive user turns.
        setMessages((current) => current.slice(0, -1))
        setDraft(question)
        return
      }
      setMessages((current) => [
        ...current,
        { role: 'assistant', content: result.answer!, sources: result.sources },
      ])
    } catch {
      if (!controller.signal.aborted) {
        setError(t('errors.unavailable'))
        setMessages((current) => current.slice(0, -1))
        setDraft(question)
      }
    } finally {
      if (pending.current === controller) {
        pending.current = null
        setBusy(false)
      }
    }
  }

  if (!hydrated || consent === null) return null
  return (
    <>
      <dialog
        ref={dialog}
        id="immonation-chat"
        aria-labelledby="chat-title"
        aria-describedby="chat-description"
        onClose={(event) => {
          // React hands a nested dialog's `close` (the tour video) up the tree as well.
          if (event.target !== event.currentTarget) return
          setOpen(false)
          setConfirmLeave(false)
          setCallback(false)
          onOpenChange?.(false)
          returnFocusRef.current?.focus()
        }}
        onKeyDown={(event) => {
          // A video overlay opened from the start screen handles its own Escape first.
          if (event.key === 'Escape' && !event.defaultPrevented) {
            event.preventDefault()
            dialog.current?.close()
          }
        }}
        className="bg-neutral-0 fixed inset-auto right-4 bottom-4 z-50 m-0 w-[min(380px,calc(100vw-2rem))] max-w-none translate-y-3 border border-neutral-200 p-0 text-neutral-900 opacity-0 shadow-xl transition-[opacity,transform,display,overlay] transition-discrete duration-200 ease-out backdrop:bg-neutral-900/25 backdrop:transition-[opacity,display,overlay] backdrop:transition-discrete backdrop:duration-200 open:translate-y-0 open:opacity-100 motion-reduce:transition-none sm:right-6 sm:bottom-24 starting:open:translate-y-3 starting:open:opacity-0"
      >
        <div className="flex h-[min(700px,calc(100dvh-2rem))] flex-col sm:h-[min(620px,calc(100dvh-8rem))]">
          <header className="flex shrink-0 items-center gap-2.5 border-b border-neutral-200 px-4 py-3">
            <ImmonationMark className="h-6 shrink-0" />
            <div className="min-w-0 flex-1">
              <h2 id="chat-title" className="text-[15px] leading-snug font-semibold">
                {t('title')}
              </h2>
              {/* Only a property page needs context in the header; elsewhere the title says it. */}
              <p
                id="chat-description"
                className={cn(
                  'mt-1 text-xs leading-snug text-neutral-600',
                  !propertyPage && 'sr-only',
                )}
              >
                {propertyPage ? t('propertyContext') : t('subtitle')}
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              aria-label={t('close')}
              onClick={() => dialog.current?.close()}
              className="size-11 rounded-none text-neutral-600"
            >
              <X className="size-5" aria-hidden="true" />
            </Button>
          </header>
          {callback ? (
            <ChatCallbackForm
              onBack={() => {
                setCallback(false)
                requestAnimationFrame(() => callbackButton.current?.focus())
              }}
            />
          ) : !started ? (
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-6">
              <div className="my-auto">
                <p className="max-w-[16ch] font-serif text-[30px] leading-[1.15] font-medium tracking-[-0.02em] text-balance">
                  {propertyPage ? t('propertyGreeting') : t('greeting')}
                </p>
                <p className="mt-3 max-w-[34ch] text-sm leading-relaxed text-neutral-700">
                  {propertyPage ? t('propertyHelp') : t('help')}
                </p>
                {intro ? <div className="mt-5">{intro}</div> : null}
              </div>
              <div className="mt-6">
                <Button
                  ref={start}
                  type="button"
                  onClick={() => {
                    setStarted(true)
                    requestAnimationFrame(() => input.current?.focus())
                  }}
                  className="bg-brand-700 hover:bg-brand-800 min-h-12 w-full justify-between rounded-none px-4 text-base text-white"
                >
                  {t('start')}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>
                <p className="mt-3 text-xs leading-relaxed text-neutral-500">
                  {t.rich('notice', {
                    privacy: (chunks) => (
                      <Link
                        href="/privacy"
                        className="hover:text-brand-700 underline underline-offset-2"
                      >
                        {chunks}
                      </Link>
                    ),
                  })}
                </p>
              </div>
            </div>
          ) : (
            <>
              <div
                ref={scroller}
                className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5"
              >
                {messages.length === 0 ? (
                  <div className="animate-chat-message motion-reduce:animate-none">
                    <p className="max-w-[20ch] font-serif text-[26px] leading-tight font-medium text-balance">
                      {propertyPage ? t('propertyGreeting') : t('greeting')}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-neutral-600">
                      {propertyPage ? t('propertyHelp') : t('help')}
                    </p>
                    <div className="mt-6 divide-y divide-neutral-200 border-y border-neutral-200">
                      {(propertyPage
                        ? (['special', 'facts', 'viewing'] as const)
                        : (['sell', 'properties', 'contact'] as const)
                      ).map((key) => (
                        <Button
                          key={key}
                          type="button"
                          variant="ghost"
                          onClick={() => void send(t(`suggestions.${key}`))}
                          className="group hover:text-brand-700 min-h-14 w-full justify-between gap-4 rounded-none px-0 py-3 text-left text-sm whitespace-normal hover:bg-transparent"
                        >
                          <span>{t(`suggestions.${key}`)}</span>
                          <ArrowUpRight
                            className="size-4 shrink-0 text-neutral-500 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                            aria-hidden="true"
                          />
                        </Button>
                      ))}
                    </div>
                    {/* Shown again here: "Immo-KI fragen" opens the chat without the overview. */}
                    <p className="mt-4 text-xs leading-relaxed text-neutral-500">
                      {t.rich('notice', {
                        privacy: (chunks) => (
                          <Link
                            href="/privacy"
                            className="hover:text-brand-700 underline underline-offset-2"
                          >
                            {chunks}
                          </Link>
                        ),
                      })}
                    </p>
                  </div>
                ) : null}
                <div
                  role="log"
                  aria-label={t('conversation')}
                  aria-live="polite"
                  aria-relevant="additions text"
                  className="space-y-5"
                >
                  {messages.map((message, index) => (
                    <div
                      key={index}
                      data-chat-answer={message.role === 'assistant' ? '' : undefined}
                      className="animate-chat-message motion-reduce:animate-none"
                    >
                      {message.role === 'user' ? (
                        <div className="ml-5 bg-neutral-100 px-3 py-2.5">
                          <p className="sr-only">{t('you')}</p>
                          <p className="text-[15px] leading-relaxed wrap-anywhere whitespace-pre-wrap">
                            {message.content}
                          </p>
                        </div>
                      ) : (
                        <div>
                          <div className="mb-2 flex items-center gap-2">
                            <ImmonationMark className="h-5" />
                            <p className="text-sm font-medium">{t('assistant')}</p>
                          </div>
                          <p className="text-[15px] leading-[1.65] wrap-anywhere whitespace-pre-wrap">
                            {message.content}
                          </p>
                          {message.sources?.length ? (
                            <div className="mt-3">
                              <p className="text-sm text-neutral-600">{t('sources')}</p>
                              <ul className="mt-1 space-y-1">
                                {message.sources.map((source) => (
                                  <li key={source.id}>
                                    <a
                                      href={source.url}
                                      className="group text-brand-700 inline-flex items-start gap-2 py-1 text-sm leading-relaxed underline-offset-4 hover:underline"
                                    >
                                      <ArrowUpRight
                                        className="mt-1 size-3.5 shrink-0"
                                        aria-hidden="true"
                                      />
                                      <span>{source.title}</span>
                                    </a>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ) : null}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                {busy ? (
                  <div
                    role="status"
                    className="animate-chat-message mt-6 motion-reduce:animate-none"
                  >
                    <div className="flex items-center gap-2">
                      <ImmonationMark className="h-5" />
                      <span className="text-sm font-medium">{t('assistant')}</span>
                    </div>
                    <div className="mt-3 flex items-center gap-3">
                      <span aria-hidden="true" className="flex h-5 items-center gap-1.5">
                        <span className="animate-chat-dot bg-brand-700 size-1.5 rounded-full motion-reduce:animate-none" />
                        <span className="animate-chat-dot bg-brand-700 size-1.5 rounded-full [animation-delay:150ms] motion-reduce:animate-none" />
                        <span className="animate-chat-dot bg-brand-700 size-1.5 rounded-full [animation-delay:300ms] motion-reduce:animate-none" />
                      </span>
                      <span className="text-sm leading-relaxed text-neutral-600">
                        {slow ? t('thinkingSlow') : t('thinking')}
                      </span>
                    </div>
                  </div>
                ) : null}
                {error ? (
                  <div
                    role="alert"
                    className="animate-chat-message mt-5 bg-neutral-50 p-4 text-sm leading-relaxed text-neutral-700 motion-reduce:animate-none"
                  >
                    {error}
                  </div>
                ) : null}
              </div>
              {confirmLeave ? (
                <div
                  role="alertdialog"
                  aria-labelledby="chat-leave-title"
                  aria-describedby="chat-leave-text"
                  className="animate-chat-message shrink-0 border-t border-neutral-200 bg-neutral-50 px-4 py-4 motion-reduce:animate-none"
                >
                  <p id="chat-leave-title" className="text-sm font-semibold">
                    {t('leaveTitle')}
                  </p>
                  <p id="chat-leave-text" className="mt-1 text-sm leading-relaxed text-neutral-700">
                    {t('leaveText')}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <Button
                      type="button"
                      autoFocus
                      onClick={() => {
                        setConfirmLeave(false)
                        requestAnimationFrame(() => input.current?.focus())
                      }}
                      className="bg-brand-700 hover:bg-brand-800 min-h-11 flex-1 rounded-none px-3 text-white"
                    >
                      {t('leaveCancel')}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={leaveChat}
                      className="min-h-11 flex-1 rounded-none border-neutral-300 px-3 text-neutral-900"
                    >
                      {t('leaveConfirm')}
                    </Button>
                  </div>
                </div>
              ) : null}
              <form
                onSubmit={(event) => {
                  event.preventDefault()
                  void send()
                }}
                className="shrink-0 px-4 pt-3"
              >
                <div className="focus-within:border-brand-700 flex items-end gap-1 border border-neutral-300 bg-neutral-50 p-1 transition-colors duration-150 motion-reduce:transition-none">
                  <label htmlFor="chat-question" className="sr-only">
                    {t('question')}
                  </label>
                  <textarea
                    ref={input}
                    id="chat-question"
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    maxLength={2000}
                    rows={1}
                    disabled={busy}
                    placeholder={propertyPage ? t('propertyPlaceholder') : t('placeholder')}
                    onKeyDown={(event) => {
                      if (
                        event.key === 'Enter' &&
                        !event.shiftKey &&
                        !event.nativeEvent.isComposing
                      ) {
                        event.preventDefault()
                        void send()
                      }
                    }}
                    className="focus-visible:ring-brand-700 block field-sizing-content max-h-32 min-h-11 min-w-0 flex-1 resize-none bg-transparent px-2 py-2.5 text-base leading-6 text-neutral-900 outline-none placeholder:text-neutral-600 focus-visible:ring-2 focus-visible:ring-inset disabled:opacity-60"
                  />
                  <Button
                    type="submit"
                    aria-label={t('send')}
                    disabled={busy || !draft.trim()}
                    className="bg-brand-700 hover:bg-brand-800 size-11 shrink-0 rounded-none text-white disabled:bg-neutral-100 disabled:text-neutral-500 disabled:opacity-100"
                  >
                    {busy ? (
                      <span
                        aria-hidden="true"
                        className="size-4 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-700 motion-reduce:animate-none"
                      />
                    ) : (
                      <Send className="size-4" aria-hidden="true" />
                    )}
                  </Button>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    aria-label={t('backLabel')}
                    onClick={requestBack}
                    disabled={confirmLeave}
                    className="-ml-2 min-h-11 shrink-0 gap-1.5 rounded-none px-2 text-sm font-medium text-neutral-700 hover:text-neutral-900"
                  >
                    <ArrowLeft className="size-4" aria-hidden="true" />
                    {t('back')}
                  </Button>
                  <p className="text-right text-xs text-neutral-600">{t('answerNote')}</p>
                </div>
              </form>
            </>
          )}
          <footer className="flex shrink-0 items-center justify-between gap-2 border-t border-neutral-200 px-4 text-xs">
            <button
              ref={callbackButton}
              type="button"
              onClick={() => {
                setConfirmLeave(false)
                setCallback(true)
              }}
              disabled={callback}
              className="text-brand-700 inline-flex min-h-11 items-center gap-1.5 hover:underline disabled:text-neutral-500 disabled:no-underline"
            >
              <Phone className="size-3.5" aria-hidden="true" />
              {t('callbackOpen')}
            </button>
            <Link
              href="/appointment"
              className="hover:text-brand-700 inline-flex min-h-11 items-center gap-1.5 text-neutral-700 hover:underline"
            >
              {t('appointment')}
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </footer>
        </div>
      </dialog>
    </>
  )
}
