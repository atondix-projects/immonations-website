'use client'

import { useState } from 'react'
import { Send } from 'lucide-react'

/** Event the corner dock listens for to open the Immo-KI chat. */
export const OPEN_CHAT_EVENT = 'immonation:open-chat'
export type OpenChatDetail = { question?: string }

/**
 * Opens the Immo-KI chat and, with a question, sends it there. Returns `false` when no chat
 * took the request (it only mounts once the cookie choice is made), so the caller keeps the text.
 */
export function requestChat(question?: string) {
  return !window.dispatchEvent(
    new CustomEvent<OpenChatDetail>(OPEN_CHAT_EVENT, { detail: { question }, cancelable: true }),
  )
}

/** A real question field on a page section: sending it continues in the chat dialog. */
export function AskChatForm({
  placeholder,
  questionLabel,
  sendLabel,
}: {
  placeholder: string
  questionLabel: string
  sendLabel: string
}) {
  const [draft, setDraft] = useState('')

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        // An empty field still opens the chat, like the dock's "Immo-KI fragen".
        if (requestChat(draft.trim() || undefined)) setDraft('')
      }}
      className="border-brand-200/30 focus-within:border-brand-200 flex w-full flex-col gap-3 border bg-white/[0.06] p-5 transition-colors sm:flex-row sm:items-center sm:gap-4 sm:p-6"
    >
      <label className="flex flex-1">
        <span className="sr-only">{questionLabel}</span>
        <input
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          maxLength={2000}
          enterKeyHint="send"
          autoComplete="off"
          placeholder={placeholder}
          className="focus-visible:border-brand-200 min-h-12 w-full min-w-0 border border-white/20 bg-white/10 px-4 text-base text-white outline-none placeholder:text-neutral-300 sm:text-[15px]"
        />
      </label>
      <button
        type="submit"
        aria-haspopup="dialog"
        aria-controls="immonation-chat"
        className="bg-brand-600 hover:bg-brand-500 focus-visible:ring-brand-400 inline-flex min-h-12 shrink-0 items-center justify-center gap-2 px-6 text-sm font-semibold whitespace-nowrap text-white transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950 focus-visible:outline-none"
      >
        {sendLabel}
        <Send className="size-4" aria-hidden="true" />
      </button>
    </form>
  )
}
