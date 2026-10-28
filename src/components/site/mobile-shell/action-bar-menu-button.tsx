'use client'

import dynamic from 'next/dynamic'
import { Menu } from 'lucide-react'
import { useState } from 'react'
import { SLOT_CLASS, SlotContent } from './slot'

const MobileMenuSheet = dynamic(() =>
  import('./mobile-menu-sheet').then((module) => module.MobileMenuSheet),
)
const preloadMenu = () => void import('./mobile-menu-sheet')

/** Menu slot. The sheet and its navigation data download on the first tap. */
export function ActionBarMenuButton({ label }: { label: string }) {
  const [loaded, setLoaded] = useState(false)
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onPointerDown={preloadMenu}
        onClick={() => {
          setLoaded(true)
          setOpen(true)
        }}
        className={SLOT_CLASS}
      >
        <SlotContent icon={Menu} label={label} />
      </button>
      {loaded ? <MobileMenuSheet open={open} onOpenChange={setOpen} /> : null}
    </>
  )
}
