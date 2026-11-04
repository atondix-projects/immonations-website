import { Check, X } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import type { AiPageCopy } from '@/content/ai-page'
import { cn } from '@/lib/utils'
import { CONTAINER, SECTION_LINK } from '../home/section-shell'
import { AiChatDemo } from './ai-chat-demo'

/**
 * Abschnitte der Seite „Immobilien-KI" unter dem Chat (Kundenvorlage 07.10.2026).
 * Beispieldialog (`<ol>`, animiert in `AiChatDemo`) und Kann/Kann-nicht-Listen sind echte Listen, damit Crawler und
 * Antwortmaschinen die Struktur ohne JavaScript lesen.
 */

const H2 =
  'font-serif text-[2rem] leading-[1.08] font-medium tracking-[-0.02em] text-balance md:text-[2.6rem]'
const BODY = 'text-muted-foreground mt-5 max-w-[66ch] text-[17px] leading-[1.7] text-pretty'

export function AiExampleDialog({ copy }: { copy: AiPageCopy['dialog'] }) {
  return (
    <section className="overflow-hidden py-16 md:py-24">
      <div
        className={`${CONTAINER} grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20`}
      >
        <div>
          <h2 className={H2}>{copy.title}</h2>
          <p className={BODY}>{copy.lead}</p>
        </div>
        <AiChatDemo copy={copy} />
      </div>
    </section>
  )
}

export function AiScopeTable({ copy }: { copy: AiPageCopy['scope'] }) {
  return (
    <section className="border-border border-y py-16 md:py-20">
      <div className={CONTAINER}>
        <h2 className={H2}>{copy.title}</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2 md:gap-8">
          <ScopePanel heading={copy.columns.can} items={copy.can} tone="can" />
          <ScopePanel heading={copy.columns.cannot} items={copy.cannot} tone="cannot" />
        </div>
        <Link href={copy.link.href} className={`${SECTION_LINK} mt-8 inline-block`}>
          {copy.link.label}
        </Link>
      </div>
    </section>
  )
}

function ScopePanel({
  heading,
  items,
  tone,
}: {
  heading: string
  items: string[]
  tone: 'can' | 'cannot'
}) {
  const Icon = tone === 'can' ? Check : X
  return (
    <section
      className={cn(
        'border p-7 md:p-9',
        tone === 'can' ? 'border-brand-700/30 bg-brand-600/[0.06]' : 'border-border bg-muted/45',
      )}
    >
      <h3
        className={cn(
          'font-serif text-2xl leading-[1.12] font-semibold tracking-[-0.02em] md:text-3xl',
          tone === 'can' ? 'text-brand-800' : 'text-neutral-700',
        )}
      >
        {heading}
      </h3>
      <ul className="mt-6 flex flex-col">
        {items.map((item) => (
          <li
            key={item}
            className={cn(
              'flex items-start gap-3.5 border-t py-4 text-[17px] leading-[1.6] text-pretty first:border-t-0 first:pt-0',
              tone === 'can'
                ? 'border-brand-700/15 text-neutral-900'
                : 'border-border text-neutral-700',
            )}
          >
            <Icon
              aria-hidden="true"
              strokeWidth={2.25}
              className={cn(
                'mt-1 size-[18px] shrink-0',
                tone === 'can' ? 'text-brand-700' : 'text-neutral-500',
              )}
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function AiPrivacyAndHandover({
  privacy,
  handover,
}: {
  privacy: AiPageCopy['privacy']
  handover: AiPageCopy['handover']
}) {
  return (
    <section className="bg-muted/45 border-border border-b py-16 md:py-20">
      <div className={`${CONTAINER} grid gap-14 lg:grid-cols-2 lg:gap-20`}>
        <div>
          <h2 className={H2}>{privacy.title}</h2>
          <p className={BODY}>
            {privacy.text}
            <Link
              href="/privacy"
              className="text-brand-700 decoration-brand-700/40 hover:decoration-brand-700 underline underline-offset-4"
            >
              {privacy.linkLabel}
            </Link>
            {privacy.after}
          </p>
        </div>
        <div>
          <h2 className={H2}>{handover.title}</h2>
          <p className={BODY}>{handover.text}</p>
          <Link href={handover.link.href} className={`${SECTION_LINK} mt-6 inline-block`}>
            {handover.link.label}
          </Link>
        </div>
      </div>
    </section>
  )
}
