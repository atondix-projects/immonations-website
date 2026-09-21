import Image from 'next/image'
import { ArrowRight } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/utils'
import { CONTAINER, EYEBROW, SECTION_LINK } from './section-shell'

type CompanyId = 'immonation' | 'capital-holding' | 'in-beteiligung' | 'dream-living'
type CompanyItem = { id: CompanyId; name: string; role: string; alt: string }

const COMPANY_LOGOS: Record<CompanyId, { src: string; imageClassName?: string }> = {
  immonation: { src: '/images/group/immonation-gmbh.webp' },
  'capital-holding': {
    src: '/images/group/immonation-capital-holding.webp',
    imageClassName: 'p-2',
  },
  'in-beteiligung': { src: '/images/group/in-beteiligung.webp' },
  'dream-living': { src: '/images/group/dream-living.webp' },
}

function CompanyTile({ item }: { item: CompanyItem }) {
  const logo = COMPANY_LOGOS[item.id]

  return (
    <div className="flex min-w-0 flex-col bg-white">
      <div className="relative h-32 w-full overflow-hidden">
        <Image
          src={logo.src}
          alt={item.alt}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className={cn('object-contain p-6', logo.imageClassName)}
        />
      </div>
      <div className="border-t border-neutral-200 px-5 py-4">
        <p className="text-sm font-semibold text-neutral-900">{item.name}</p>
        <p className="mt-1 text-xs leading-snug text-neutral-600">{item.role}</p>
      </div>
    </div>
  )
}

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
            <span className={EYEBROW}>{t('eyebrow')}</span>
            <h3 className="max-w-[18ch] font-serif text-[1.625rem] leading-[1.12] font-semibold text-balance sm:text-3xl md:text-[40px]">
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

        <div className="mt-12 grid gap-px overflow-hidden bg-neutral-200 sm:grid-cols-2 lg:grid-cols-4">
          {companies.map((item) => (
            <CompanyTile key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>
  )
}
