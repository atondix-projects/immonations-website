import Image from 'next/image'
import { ArrowRight } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { ImmonationMark } from '@/components/site/brand/immonation-mark'
import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/utils'
import { CONTAINER, EYEBROW, SECTION_LINK } from './section-shell'

type CompanyId = 'capital-holding' | 'immonation' | 'in-beteiligung'
type CompanyItem = { id: CompanyId; name: string; role: string; text: string; alt: string }

// Die Logos haben sehr unterschiedliche Proportionen (Holding hochkant, die beiden
// Töchter als Querformat). Feste Kastenhöhen je Logo gleichen die optische Größe an.
const COMPANY_LOGOS: Record<CompanyId, { src: string; boxClassName: string }> = {
  'capital-holding': {
    src: '/images/group/immonation-capital-holding.webp',
    boxClassName: 'h-32 md:h-36',
  },
  immonation: { src: '/images/group/immonation-gmbh.webp', boxClassName: 'h-16 md:h-[4.5rem]' },
  'in-beteiligung': { src: '/images/group/in-beteiligung.webp', boxClassName: 'h-12 md:h-14' },
}

const CONNECTOR = 'bg-brand-600/35'

function CompanyCard({ item, featured = false }: { item: CompanyItem; featured?: boolean }) {
  const logo = COMPANY_LOGOS[item.id]

  return (
    <article
      className={cn(
        'border-border flex h-full flex-col border bg-white',
        featured && 'border-t-brand-600 border-t-2',
      )}
    >
      <div className="flex h-44 items-center justify-center px-8 md:h-48">
        <div className={cn('relative w-full', logo.boxClassName)}>
          <Image
            src={logo.src}
            alt={item.alt}
            fill
            sizes="(min-width: 768px) 360px, 80vw"
            className="object-contain"
          />
        </div>
      </div>
      <div className="border-border flex flex-1 flex-col gap-2 border-t px-6 py-5 md:px-7">
        <span className={EYEBROW}>{item.role}</span>
        <h4 className="font-serif text-xl leading-snug font-medium text-neutral-900">
          {item.name}
        </h4>
        <p className="text-[15px] leading-[1.65] text-neutral-600">{item.text}</p>
      </div>
    </article>
  )
}

export async function CompanyGroup({ compact = false }: { compact?: boolean }) {
  const t = await getTranslations('Home.companyGroup')
  const companies = t.raw('items') as CompanyItem[]
  const holding = companies.find((item) => item.id === 'capital-holding')
  const subsidiaries = companies.filter((item) => item.id !== 'capital-holding')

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
            <h3 className="max-w-[18ch] font-serif text-[1.625rem] leading-[1.12] font-semibold tracking-[-0.02em] text-balance sm:text-3xl md:text-[40px]">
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

        {/* Organigramm: Muttergesellschaft oben, die zwei Beteiligungen darunter. */}
        <div className="mt-12 md:mt-14">
          {holding ? (
            <div className="mx-auto max-w-md">
              <CompanyCard item={holding} featured />
            </div>
          ) : null}

          <div aria-hidden="true" className={cn('mx-auto h-10 w-px', CONNECTOR)} />

          <div className="relative mx-auto max-w-4xl">
            <div
              aria-hidden="true"
              className={cn('absolute top-0 right-1/4 left-1/4 hidden h-px md:block', CONNECTOR)}
            />
            <ul aria-label={t('subsidiariesLabel')} className="grid gap-6 md:grid-cols-2 md:gap-10">
              {subsidiaries.map((item) => (
                <li key={item.id} className="flex flex-col">
                  <div
                    aria-hidden="true"
                    className={cn('mx-auto hidden h-8 w-px md:block', CONNECTOR)}
                  />
                  <CompanyCard item={item} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
