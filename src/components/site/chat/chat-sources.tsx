'use client'
import { ManagedAnchor } from '@/components/site/managed-anchor'

import { useId, useState } from 'react'
import {
  ArrowUpRight,
  BookOpen,
  Building2,
  Calculator,
  CircleHelp,
  FileText,
  MapPin,
  type LucideIcon,
} from 'lucide-react'
import type { ChatSource } from '@/lib/chat/types'
import { cn } from '@/lib/utils'

/** A small pictogram per page type, read from the source URL (both locales' slugs). */
const SOURCE_ICONS: ReadonlyArray<readonly [RegExp, LucideIcon]> = [
  [/\/(faq|haeufige-fragen|fragen)/, CircleHelp],
  [/\/(blog|ratgeber|magazin)/, BookOpen],
  [/\/(bewertung|valuation|wert)/, Calculator],
  [/\/(immobilienmakler|real-estate-agent|standorte|locations)/, MapPin],
  [/\/(objekt|property|properties|immobilien)/, Building2],
]

function iconFor(url: string): LucideIcon {
  return SOURCE_ICONS.find(([pattern]) => pattern.test(url))?.[1] ?? FileText
}

/**
 * The sources under an assistant answer, kept small: a row of numbered icon chips. A long
 * hover (or keyboard focus) previews the title; a click opens the detail with the link.
 */
export function ChatSources({ label, sources }: { label: string; sources: ChatSource[] }) {
  const [active, setActive] = useState<string | null>(null)
  const detailId = useId()
  const selected = sources.find((source) => source.id === active)

  return (
    <div className="mt-3">
      <div className="relative flex items-center gap-2">
        <p className="text-xs text-neutral-500">{label}</p>
        <ul className="flex flex-wrap gap-1">
          {sources.map((source, index) => {
            const Icon = iconFor(source.url)
            const isActive = source.id === active
            return (
              <li key={source.id} className="group/source">
                <button
                  type="button"
                  aria-label={source.title}
                  aria-expanded={isActive}
                  aria-controls={detailId}
                  onClick={() => setActive(isActive ? null : source.id)}
                  className={cn(
                    'focus-visible:ring-brand-700 inline-flex h-7 items-center gap-1 border px-1.5 text-xs tabular-nums transition-colors duration-150 outline-none focus-visible:ring-2 motion-reduce:transition-none',
                    isActive
                      ? 'border-brand-700 bg-brand-700 text-white'
                      : 'hover:border-brand-700 hover:text-brand-700 border-neutral-200 text-neutral-600',
                  )}
                >
                  <Icon className="size-3.5" aria-hidden="true" />
                  {index + 1}
                </button>
                {/* Anchored to the row, not the chip, so it never overflows the narrow panel. */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-full left-0 mb-1.5 max-w-full bg-neutral-900 px-2 py-1 text-xs leading-snug text-white opacity-0 transition-opacity duration-150 group-hover/source:opacity-100 group-hover/source:delay-500 motion-reduce:transition-none"
                >
                  {source.title}
                </span>
              </li>
            )
          })}
        </ul>
      </div>
      <div id={detailId} aria-live="polite">
        {selected ? (
          <ManagedAnchor
            href={selected.url}
            className="group animate-chat-message text-brand-700 border-brand-700 mt-2 flex items-start gap-2 border-l-2 bg-neutral-50 py-2 pr-2 pl-3 text-sm leading-snug motion-reduce:animate-none"
          >
            <span className="flex-1 underline-offset-4 group-hover:underline">
              {selected.title}
            </span>
            <ArrowUpRight className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          </ManagedAnchor>
        ) : null}
      </div>
    </div>
  )
}
