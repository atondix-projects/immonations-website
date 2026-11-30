'use client'
import { ManagedAnchor } from '@/components/site/managed-anchor'

import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { useState, type ComponentProps } from 'react'
import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/utils'
import { MobileChipSlider } from '@/components/site/mobile-chip-slider'

export type VoiceCard = {
  id: string
  name: string
  situations: readonly string[]
  propertyTypes: readonly string[]
  place: string | null
  /** „Objekt · Ort", bereits übersetzt. */
  meta: string
  quote: string
  sourceLabel: string
  date: string | null
  /** Externer Link (Google-Profil) oder Seitenanker (`#…`); `null` = kein Link. */
  sourceHref: string | null
  /** Referenzdetailseite oder Kundengeschichte auf der Referenzseite; `null` = kein Link. */
  referenceHref: ComponentProps<typeof Link>['href'] | null
  /** Sprache des Zitats, wenn es von der Seitensprache abweichen kann (Originalbewertung). */
  quoteLang?: 'de'
}

type FilterOption = { id: string; label: string }

type VoiceListLabels = {
  list: string
  situation: string
  type: string
  place: string
  all: string
  reset: string
  empty: string
  openSource: string
  reference: string
  expand: string
  collapse: string
}

const ALL = 'all'
/** Ab dieser Länge wird ein Zitat eingeklappt; der Volltext bleibt im HTML. */
const LONG_QUOTE = 320

/**
 * Kundenstimmen als Karten mit Filtern nach Situation, Objektart und Ort.
 * Alle Karten werden serverseitig gerendert; die Filter blenden nur aus,
 * damit jede Stimme indexierbar und zitierbar bleibt.
 */
export function TestimonialVoiceList({
  voices,
  situations,
  types,
  labels,
}: {
  voices: readonly VoiceCard[]
  situations: readonly FilterOption[]
  types: readonly FilterOption[]
  labels: VoiceListLabels
}) {
  const [situation, setSituation] = useState(ALL)
  const [type, setType] = useState(ALL)
  const [place, setPlace] = useState(ALL)
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set())

  const places = [...new Set(voices.flatMap((voice) => (voice.place ? [voice.place] : [])))]
    .sort((left, right) => left.localeCompare(right, 'de'))
    .map((value) => ({ id: value, label: value }))

  const isVisible = (voice: VoiceCard) =>
    (situation === ALL || voice.situations.includes(situation)) &&
    (type === ALL || voice.propertyTypes.includes(type)) &&
    (place === ALL || voice.place === place)
  const visibleCount = voices.filter(isVisible).length
  const filtered = situation !== ALL || type !== ALL || place !== ALL

  const toggle = (id: string) =>
    setExpanded((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const reset = () => {
    setSituation(ALL)
    setType(ALL)
    setPlace(ALL)
  }

  return (
    <div>
      <div className="flex flex-col gap-5">
        <FilterRow
          label={labels.situation}
          all={labels.all}
          options={situations}
          value={situation}
          onChange={setSituation}
        />
        <FilterRow
          label={labels.type}
          all={labels.all}
          options={types}
          value={type}
          onChange={setType}
        />
        <FilterRow
          label={labels.place}
          all={labels.all}
          options={places}
          value={place}
          onChange={setPlace}
        />
      </div>

      <ul
        aria-label={labels.list}
        aria-live="polite"
        className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3"
      >
        {voices.map((voice) => {
          const long = voice.quote.length > LONG_QUOTE
          const open = expanded.has(voice.id)
          return (
            <li
              key={voice.id}
              hidden={!isVisible(voice)}
              className="bg-neutral-0 flex min-w-0 flex-col border border-neutral-200 p-6 md:p-7"
            >
              <p className="text-brand-700 text-[10px] font-semibold tracking-[0.2em] uppercase">
                {voice.meta}
              </p>
              <h3 className="mt-3 font-serif text-xl font-semibold">{voice.name}</h3>
              <blockquote
                id={`stimme-${voice.id}`}
                lang={voice.quoteLang}
                className={cn(
                  'mt-4 mb-6 text-[15px] leading-[1.7] text-pretty',
                  long && !open && 'line-clamp-6',
                )}
              >
                “{voice.quote}”
              </blockquote>
              {long ? (
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={`stimme-${voice.id}`}
                  onClick={() => toggle(voice.id)}
                  className="text-brand-700 hover:text-brand-800 -mt-3 mb-6 self-start text-sm font-semibold transition-colors max-lg:inline-flex max-lg:min-h-11 max-lg:items-center"
                >
                  {open ? labels.collapse : labels.expand}
                </button>
              ) : null}

              <div className="text-muted-foreground mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-neutral-200 pt-4 text-xs leading-relaxed">
                <span>
                  {voice.date ? `${voice.sourceLabel} · ${voice.date}` : voice.sourceLabel}
                </span>
                {voice.sourceHref ? (
                  <SourceLink href={voice.sourceHref} label={labels.openSource} />
                ) : null}
                {voice.referenceHref ? (
                  <Link
                    href={voice.referenceHref}
                    className="text-brand-700 hover:text-brand-800 inline-flex items-center gap-1 font-semibold transition-colors max-lg:min-h-11"
                  >
                    {labels.reference}
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                ) : null}
              </div>
            </li>
          )
        })}
      </ul>

      {visibleCount === 0 ? (
        <div className="border-border mt-6 flex flex-wrap items-center gap-4 border p-6 text-sm">
          <p>{labels.empty}</p>
          <button type="button" onClick={reset} className="text-brand-700 font-semibold">
            {labels.reset}
          </button>
        </div>
      ) : filtered ? (
        <button
          type="button"
          onClick={reset}
          className="text-brand-700 hover:text-brand-800 mt-6 text-sm font-semibold transition-colors"
        >
          {labels.reset}
        </button>
      ) : null}
    </div>
  )
}

function SourceLink({ href, label }: { href: string; label: string }) {
  const className =
    'text-brand-700 hover:text-brand-800 inline-flex items-center gap-1 font-semibold transition-colors max-lg:min-h-11'
  if (href.startsWith('#')) {
    return (
      <ManagedAnchor href={href} className={className}>
        {label}
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </ManagedAnchor>
    )
  }
  return (
    <ManagedAnchor href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {label}
      <ArrowUpRight className="size-3.5" aria-hidden="true" />
    </ManagedAnchor>
  )
}

function FilterRow({
  label,
  all,
  options,
  value,
  onChange,
}: {
  label: string
  all: string
  options: readonly FilterOption[]
  value: string
  onChange: (value: string) => void
}) {
  const entries = [{ id: ALL, label: all }, ...options]
  const labelClassName = 'text-muted-foreground text-xs font-semibold tracking-[0.16em] uppercase'

  return (
    <>
      {/* Unter lg: eine Zeile zum Wischen statt umbrechender Chips. */}
      <div className="lg:hidden">
        <span className={cn(labelClassName, 'block')}>{label}</span>
        <MobileChipSlider
          items={entries}
          activeId={value}
          onSelect={onChange}
          label={label}
          mode="pressed"
          sticky={false}
          idPrefix="voice-filter"
          className="-mx-5 sm:-mx-7"
          scrollerClassName="px-5 sm:px-7"
        />
      </div>
      <div role="group" aria-label={label} className="hidden flex-wrap items-center gap-2 lg:flex">
        <span className={cn(labelClassName, 'mr-2 w-24')}>{label}</span>
        {entries.map((option) => {
          const active = option.id === value
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.id)}
              className={cn(
                'min-h-10 border px-4 py-2 text-sm transition-colors',
                active
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-border hover:border-foreground',
              )}
            >
              {option.label}
            </button>
          )
        })}
      </div>
    </>
  )
}
