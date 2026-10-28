'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** The keyboard takes at least this much of the layout viewport. */
const KEYBOARD_MIN_HEIGHT = 120

const NON_TEXT_INPUTS = ['button', 'checkbox', 'radio', 'submit', 'reset', 'range', 'file', 'image']

function isTextEntry(element: Element | null): boolean {
  if (!(element instanceof HTMLElement)) return false
  if (element.isContentEditable) return true
  if (element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement) return true
  if (!(element instanceof HTMLInputElement)) return false
  return !NON_TEXT_INPUTS.includes(element.type)
}

/**
 * The bar's shell. Only this island knows about the on-screen keyboard: while a text field
 * has focus and the visual viewport has shrunk, the bar slides away instead of riding on
 * top of the keyboard. The slots themselves stay server-rendered children.
 */
export function ActionBarFrame({ label, children }: { label: string; children: ReactNode }) {
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return
    let baseline = Math.max(window.innerHeight, viewport.height)

    const update = () => {
      const typing = isTextEntry(document.activeElement)
      // Without a focused field the viewport is at full height: refresh the reference
      // (rotation, browser chrome collapsing) so only keyboard shrinkage counts.
      if (!typing) baseline = Math.max(window.innerHeight, viewport.height)
      setHidden(typing && baseline - viewport.height > KEYBOARD_MIN_HEIGHT)
    }

    viewport.addEventListener('resize', update)
    document.addEventListener('focusin', update)
    document.addEventListener('focusout', update)
    return () => {
      viewport.removeEventListener('resize', update)
      document.removeEventListener('focusin', update)
      document.removeEventListener('focusout', update)
    }
  }, [])

  return (
    <nav
      aria-label={label}
      aria-hidden={hidden || undefined}
      inert={hidden || undefined}
      data-action-bar
      className={cn(
        'bg-neutral-0/85 h-action-bar pb-safe-bottom fixed inset-x-0 bottom-0 z-40 box-content border-t border-neutral-900/10 backdrop-blur-xl backdrop-saturate-150 transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] lg:hidden',
        'reduce-transparency:bg-background reduce-transparency:backdrop-blur-none motion-reduce:transition-none contrast-more:border-neutral-900/60',
        hidden && 'translate-y-full motion-reduce:translate-y-0 motion-reduce:opacity-0',
      )}
    >
      <ul className="grid h-full grid-cols-5">{children}</ul>
    </nav>
  )
}
