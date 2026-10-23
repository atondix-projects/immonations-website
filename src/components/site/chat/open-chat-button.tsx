'use client'

import { ArrowUpRight } from 'lucide-react'

/** Event the corner dock listens for to open the Immo-KI chat. */
export const OPEN_CHAT_EVENT = 'immonation:open-chat'

export function OpenChatButton({ placeholder, label }: { placeholder: string; label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_CHAT_EVENT))}
      aria-haspopup="dialog"
      aria-controls="immonation-chat"
      className="border-brand-200/30 hover:border-brand-200 focus-visible:ring-brand-400 group flex w-full flex-col gap-3 border bg-white/[0.06] p-5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950 focus-visible:outline-none sm:flex-row sm:items-center sm:gap-4 sm:p-6"
    >
      <span className="flex min-h-12 flex-1 items-center border border-white/20 bg-white/10 px-4 text-[15px] text-neutral-300">
        {placeholder}
      </span>
      <span className="bg-brand-600 group-hover:bg-brand-500 inline-flex min-h-12 shrink-0 items-center justify-center gap-2 px-6 text-sm font-semibold whitespace-nowrap text-white transition-colors">
        {label}
        <ArrowUpRight className="size-4" aria-hidden="true" />
      </span>
    </button>
  )
}
