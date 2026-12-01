import { ArrowRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import type { GuideBlock, GuideLocale } from '@/lib/content/cockpit/guides'
import { cn } from '@/lib/utils'
import { getPriceAtlasGroup } from '@/lib/content/price-atlas'
import { RecordList } from '@/components/site/content/record-list'
import { ManagedAnchor } from '@/components/site/managed-anchor'

const PARAGRAPH = 'text-[17px] leading-[1.75] text-pretty text-neutral-700'
const EYEBROW = 'text-[11px] font-semibold tracking-[0.18em] uppercase text-brand-700'
const ROW_TITLE = 'text-[17px] leading-[1.5] font-semibold text-neutral-900'
const GUIDE_LINK =
  'text-brand-700 border-brand-700/30 hover:border-brand-700 tap-area inline-flex w-fit items-center gap-2 border-b pb-1 text-sm font-semibold transition-colors'

function formatRange(low: number, high: number, locale: GuideLocale) {
  const format = new Intl.NumberFormat(locale === 'de' ? 'de-DE' : 'en-GB')
  return `${format.format(low)} – ${format.format(high)}`
}

/**
 * Teuerste und günstigste Stadtteile aus dem Preisatlas — dieselbe Quelle wie
 * `/price-atlas`, damit die Ratgeber-Tabelle nie eigene Zahlen führt.
 */
function PriceExtract({
  block,
  locale,
  sourceLabel,
}: {
  block: Extract<GuideBlock, { kind: 'price-extract' }>
  locale: GuideLocale
  sourceLabel: string
}) {
  const { entries } = getPriceAtlasGroup('nuernberg', 'apartment')
  const rows = [...entries.slice(0, 2), ...entries.slice(-2)]

  const groups = [rows.slice(0, 2), rows.slice(2)]

  return (
    <figure data-guide-table="price-extract" className="flex flex-col gap-3">
      <figcaption className={EYEBROW}>{block.caption}</figcaption>
      <div className="border-border border-y">
        <div className="text-muted-foreground border-border flex justify-between gap-4 border-b py-2.5 text-xs font-semibold tracking-wide uppercase">
          <span>{block.head[0]}</span>
          <span>{block.head[1]}</span>
        </div>
        {groups.map((group, index) => (
          <dl
            key={group[0]?.district ?? index}
            className={cn('border-border flex flex-col', index > 0 && 'border-t-4 border-double')}
          >
            {group.map((entry) => (
              <div
                key={entry.district}
                className="border-border flex items-baseline justify-between gap-4 border-b py-4 last:border-b-0"
              >
                <dt className={ROW_TITLE}>{entry.district}</dt>
                <dd className="font-serif text-xl leading-none whitespace-nowrap text-neutral-900 tabular-nums">
                  {formatRange(entry.low, entry.high, locale)}
                </dd>
              </div>
            ))}
          </dl>
        ))}
      </div>
      <p className="text-muted-foreground text-sm leading-relaxed text-pretty">
        {block.note} {sourceLabel}
      </p>
    </figure>
  )
}

export function GuideBlockView({
  block,
  locale,
  priceSourceLabel,
}: {
  block: GuideBlock
  locale: GuideLocale
  priceSourceLabel: string
}) {
  switch (block.kind) {
    case 'paragraph':
      return <p className={PARAGRAPH}>{block.text}</p>
    case 'list':
      return (
        <ul className="marker:text-brand-600 flex list-disc flex-col gap-2.5 pl-5 text-[17px] leading-[1.65] text-neutral-700">
          {block.items.map((item) => (
            <li key={item} className="pl-1.5">
              {item}
            </li>
          ))}
        </ul>
      )
    case 'steps':
      return (
        <ol className="border-border flex flex-col border-t">
          {block.items.map((item, index) => (
            <li key={item} className="border-border flex gap-5 border-b py-4">
              <span className="text-brand-700 w-7 shrink-0 font-mono text-sm leading-[1.9] tabular-nums">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="text-[17px] leading-[1.65] text-neutral-800">{item}</span>
            </li>
          ))}
        </ol>
      )
    case 'table':
      return (
        <RecordList
          caption={block.caption}
          head={block.head}
          rows={block.rows}
          tones={block.tones}
        />
      )
    case 'price-extract':
      return <PriceExtract block={block} locale={locale} sourceLabel={priceSourceLabel} />
    case 'quote':
      return (
        <figure className="border-brand-600 border-l-2 pl-5">
          <blockquote className="font-serif text-xl leading-[1.5] text-pretty text-neutral-900">
            {locale === 'de' ? `„${block.text}“` : `“${block.text}”`}
          </blockquote>
          <figcaption className="text-muted-foreground mt-2 text-sm">– {block.context}</figcaption>
        </figure>
      )
    case 'notice':
      return (
        <p className="bg-muted border-border border px-5 py-4 text-sm leading-relaxed text-pretty text-neutral-700">
          <strong className="font-semibold text-neutral-900">{block.label}:</strong> {block.text}
        </p>
      )
    case 'link':
      return (
        <Link href={block.href} className={GUIDE_LINK}>
          {block.label}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      )
    case 'external-link':
      return (
        <ManagedAnchor href={block.href} className={GUIDE_LINK}>
          {block.label}
          <ArrowRight className="size-4" aria-hidden="true" />
        </ManagedAnchor>
      )
  }
}
