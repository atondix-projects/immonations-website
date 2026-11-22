'use client'

import { useEffect, useState } from 'react'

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
 * True while a text field has focus and the visual viewport has shrunk under it, i.e. the
 * on-screen keyboard is up. Fixed bottom UI uses it to step aside instead of riding on top
 * of the keyboard.
 */
export function useKeyboardOpen(): boolean {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return
    let baseline = Math.max(window.innerHeight, viewport.height)

    const update = () => {
      const typing = isTextEntry(document.activeElement)
      // Without a focused field the viewport is at full height: refresh the reference
      // (rotation, browser chrome collapsing) so only keyboard shrinkage counts.
      if (!typing) baseline = Math.max(window.innerHeight, viewport.height)
      setOpen(typing && baseline - viewport.height > KEYBOARD_MIN_HEIGHT)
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

  return open
}
