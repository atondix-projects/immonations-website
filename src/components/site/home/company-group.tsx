import { ArrowRight } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { ImmonationMark } from '@/components/site/brand/immonation-mark'
import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/utils'
import { CompanyGroupTabs, type CompanyItem } from './company-group-tabs'
import { CONTAINER, EYEBROW, SECTION_LINK } from './section-shell'

export async function CompanyGroup({ compact = false }: { compact?: boolean }) {
  const t = await getTranslations('Home.companyGroup')
  const companies = t.raw('items') as CompanyItem[]

  return (
    <section
      id="unternehmensgruppe"
      className={cn(
        'bg-muted border-border scroll-mt-24 border-y',
        compact ? 'py-12 md:py-16' : 'py-16 md:py-22',
      )}
    >
      <div className={CONTAINER}>
        <div className="grid gap-5 lg:grid-cols-[0.82fr_1.18fr] lg:items-end">
          <div className="flex flex-col gap-3.5">
            <span className="flex items-center gap-2.5">
              <ImmonationMark className="h-5 shrink-0" />
              <span className={EYEBROW}>{t('eyebrow')}</span>
            </span>
            <h3 className="max-sm:hyphens-headline max-w-[18ch] font-serif text-[1.625rem] leading-[1.12] font-semibold tracking-[-0.02em] text-balance sm:text-3xl md:text-[40px]">
              {t('title')}
            </h3>
          </div>
          <div className="flex flex-col gap-4 lg:items-end">
            <p className="text-muted-foreground max-w-[64ch] text-[16px] leading-[1.65]">
              {t('text')}
            </p>
            <Link
              href="/group"
              className={cn(SECTION_LINK, 'inline-flex items-center gap-2 self-start lg:self-auto')}
            >
              {t('link')}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>

        <CompanyGroupTabs items={companies} label={t('tabList')} />
      </div>
    </section>
  )
}
