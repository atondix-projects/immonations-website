'use client'

import Image from '@/components/site/managed-image'
import { useState } from 'react'
import type { GroupCompany, GroupCompanyId } from '@/content/group-page'
import { COMPANY_LOGOS } from '../home/company-logos'
import { EYEBROW } from '../home/section-shell'
import { cn } from '@/lib/utils'
import { MobileChipSlider } from '../mobile-chip-slider'

/**
 * Organigramm der Gruppe (Kundenvorlage Seite 17): Holding oben, darunter Immonation GmbH
 * und IN Beteiligungs GmbH. Ein Klick aufs Logo zeigt den Text der Gesellschaft. Alle
 * drei Texte stehen im Server-HTML (`hidden` statt Unmount), damit Crawler sie lesen.
 */

const CONNECTOR = 'bg-brand-600/35'

function LogoButton({
  company,
  active,
  onSelect,
}: {
  company: GroupCompany
  active: boolean
  onSelect: (id: GroupCompanyId) => void
}) {
  const logo = COMPANY_LOGOS[company.id]

  return (
    <button
      type="button"
      aria-expanded={active}
      aria-controls={`gruppe-${company.id}`}
      onClick={() => onSelect(company.id)}
      className={cn(
        'border-border focus-visible:outline-brand-700 flex w-full flex-col border bg-white text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2',
        active ? 'border-t-brand-600 border-t-2 shadow-sm' : 'hover:border-brand-600/50',
      )}
    >
      <span className="flex h-36 items-center justify-center px-8 md:h-44">
        <span className={cn('relative block w-full', logo.boxClassName)}>
          <Image
            src={logo.src}
            alt={company.logoAlt}
            fill
            sizes="(min-width: 768px) 360px, 80vw"
            className="object-contain"
          />
        </span>
      </span>
      <span className="border-border flex flex-col gap-1 border-t px-6 py-4">
        <span className={EYEBROW}>{company.role}</span>
        <span className="font-serif text-lg leading-snug font-medium text-neutral-900">
          {company.name}
        </span>
      </span>
    </button>
  )
}

export function GroupOrgChart({
  companies,
  label,
  hint,
}: {
  companies: GroupCompany[]
  label: string
  hint: string
}) {
  // Vorausgewählt ist die Immonation GmbH — der Ansprechpartner für Eigentümer.
  const [activeId, setActiveId] = useState<GroupCompanyId>('immonation')
  const holding = companies.find((company) => company.id === 'capital-holding')
  const subsidiaries = companies.filter((company) => company.id !== 'capital-holding')

  return (
    <div className="mt-10">
      <p className="text-muted-foreground text-[15px]">{hint}</p>

      {/* Unter lg: Chip-Streifen statt gestapelter Logo-Karten; Organigramm bleibt ab lg. */}
      <MobileChipSlider
        items={companies.map((company) => ({ id: company.id, label: company.name }))}
        activeId={activeId}
        onSelect={(id) => setActiveId(id as GroupCompanyId)}
        label={label}
        mode="pressed"
        idPrefix="gruppe-chip"
        className="-mx-5 mt-6 sm:-mx-7"
        scrollerClassName="px-5 sm:px-7"
      />

      <div role="group" aria-label={label} className="mt-8 hidden lg:block">
        {holding ? (
          <div className="mx-auto max-w-md">
            <LogoButton company={holding} active={activeId === holding.id} onSelect={setActiveId} />
          </div>
        ) : null}

        <div aria-hidden="true" className={cn('mx-auto h-10 w-px', CONNECTOR)} />

        <div className="relative mx-auto max-w-4xl">
          <div
            aria-hidden="true"
            className={cn('absolute top-0 right-1/4 left-1/4 hidden h-px md:block', CONNECTOR)}
          />
          <div className="grid gap-6 md:grid-cols-2 md:gap-10">
            {subsidiaries.map((company) => (
              <div key={company.id} className="flex flex-col">
                <div
                  aria-hidden="true"
                  className={cn('mx-auto hidden h-8 w-px md:block', CONNECTOR)}
                />
                <LogoButton
                  company={company}
                  active={activeId === company.id}
                  onSelect={setActiveId}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="border-border bg-background mx-auto mt-10 max-w-4xl border p-7 md:p-9">
        {companies.map((company) => (
          <div key={company.id} id={`gruppe-${company.id}`} hidden={activeId !== company.id}>
            <span className={EYEBROW}>{company.role}</span>
            <h3 className="mt-2 font-serif text-2xl leading-tight font-semibold text-balance">
              {company.name}
            </h3>
            <p className="text-muted-foreground mt-4 max-w-[72ch] text-[16px] leading-[1.75] text-pretty">
              {company.text}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
