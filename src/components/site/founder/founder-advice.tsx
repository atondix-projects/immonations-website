import { getTranslations } from 'next-intl/server'
import { CONTAINER, SECTION_LINK, SectionHeader } from '@/components/site/home/section-shell'
import { FILL_LAST_MD2 } from '@/components/site/templates/card-grid'
import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/utils'

type AdviceItem = { title: string; text: string }

/** „Was ich Eigentümern immer rate" — sieben nummerierte Punkte, als echte `<ol>` im HTML. */
export async function FounderAdvice() {
  const t = await getTranslations('FounderPage.advice')
  const items = t.raw('items') as AdviceItem[]

  return (
    <section id="rat" className="border-border scroll-mt-24 border-b py-18 md:py-24">
      <div className={CONTAINER}>
        <SectionHeader eyebrow={t('eyebrow')} title={t('title')} />
        <p className="text-muted-foreground -mt-4 mb-10 max-w-[68ch] text-[17px] leading-[1.7] md:-mt-8">
          {t('intro')}
        </p>
        <ol className="bg-border grid gap-px border md:grid-cols-2">
          {items.map((item, index) => (
            <li
              key={item.title}
              className={cn('bg-background flex gap-5 p-6 md:p-7', FILL_LAST_MD2)}
            >
              <span className="text-brand-700 pt-1 font-mono text-xs tabular-nums">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div className="min-w-0">
                <h3 className="text-lg leading-snug font-semibold">{item.title}</h3>
                <p className="text-muted-foreground mt-2 text-[15px] leading-[1.7]">{item.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-8 flex flex-wrap gap-x-8 gap-y-4">
          <Link href="/sale-warning-signs" className={SECTION_LINK}>
            {t('warningSigns')}
          </Link>
          <Link href="/documents-checklist" className={SECTION_LINK}>
            {t('checklist')}
          </Link>
        </div>
      </div>
    </section>
  )
}
