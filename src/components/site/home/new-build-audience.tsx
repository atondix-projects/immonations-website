'use client'

import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { cn } from '@/lib/utils'

export type NewBuildAudienceOption = {
  id: string
  label: string
  text: string
}

/**
 * Umschalter „Eigennutzer / Kapitalanleger“. Beide Texte stehen im Server-HTML
 * (der inaktive mit `hidden`), damit Crawler und Answer-Engines beide lesen.
 */
export function NewBuildAudience({
  options,
  label,
}: {
  options: NewBuildAudienceOption[]
  label: string
}) {
  const baseId = useId()
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const [active, setActive] = useState(0)

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = options.length - 1
    const next =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? index === last
          ? 0
          : index + 1
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? index === 0
            ? last
            : index - 1
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : null
    if (next === null) return
    event.preventDefault()
    setActive(next)
    tabRefs.current[next]?.focus()
  }

  return (
    <div>
      <div
        role="tablist"
        aria-label={label}
        className="border-border inline-flex rounded-full border bg-white p-1"
      >
        {options.map((option, index) => {
          const selected = index === active
          return (
            <button
              key={option.id}
              ref={(node) => {
                tabRefs.current[index] = node
              }}
              id={`${baseId}-tab-${option.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${option.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(index)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={cn(
                'focus-visible:ring-brand-500 min-h-11 rounded-full px-5 text-sm font-semibold transition-colors duration-200 focus-visible:ring-2 focus-visible:outline-none',
                selected ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:text-neutral-900',
              )}
            >
              {option.label}
            </button>
          )
        })}
      </div>
      {options.map((option, index) => (
        <p
          key={option.id}
          id={`${baseId}-panel-${option.id}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${option.id}`}
          hidden={index !== active}
          className="animate-in fade-in mt-6 max-w-[60ch] text-[17px] leading-[1.75] text-pretty text-neutral-700 duration-300 motion-reduce:animate-none"
        >
          {option.text}
        </p>
      ))}
    </div>
  )
}
