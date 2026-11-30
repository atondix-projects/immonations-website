import { ManagedAnchor } from '@/components/site/managed-anchor'
import Image from '@/components/site/managed-image'
import { ArrowUpRight } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { ImmonationMark } from '@/components/site/brand/immonation-mark'
import { CONTAINER } from '@/components/site/home/section-shell'
import { Link } from '@/i18n/navigation'
import { FOUNDER } from '@/lib/content/founder'

type Stat = { value: string; label: string }

/**
 * Kopf der Gründerseite: die einzige H1 (Name + Rolle), die Antwort-Lede für AEO,
 * Porträt und die vier Kennzahlen der Kundenvorlage.
 */
export async function FounderHero() {
  const t = await getTranslations('FounderPage.hero')
  const stats = t.raw('stats') as Stat[]

  return (
    <section className="border-border border-b">
      <div
        className={`${CONTAINER} grid gap-12 py-14 md:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-16`}
      >
        <div className="min-w-0">
          <p className="text-brand-700 flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.22em] uppercase md:text-xs">
            <ImmonationMark className="h-6 shrink-0" />
            {t('eyebrow')}
          </p>
          <h1 className="mt-5 font-serif font-medium tracking-[-0.035em] text-balance">
            <span className="block text-[2.8rem] leading-[0.98] md:text-[4.25rem] xl:text-[5rem]">
              {t('name')}
            </span>
            <span className="text-muted-foreground mt-4 block max-w-[34ch] text-xl leading-snug tracking-[-0.015em] md:text-2xl">
              {t('role')}
            </span>
          </h1>
          <p className="mt-7 max-w-[58ch] text-[1.05rem] leading-[1.75] text-pretty text-neutral-700">
            {t('lede')}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/appointment"
              className="bg-brand-600 hover:bg-brand-700 inline-flex min-h-12 items-center justify-center px-7 py-3 text-sm font-semibold text-white transition-colors active:translate-y-px"
            >
              {t('primary')}
            </Link>
            {FOUNDER.linkedinUrl ? (
              <ManagedAnchor
                href={FOUNDER.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="border-brand-700 text-brand-800 hover:bg-brand-100 inline-flex min-h-12 items-center justify-center gap-2 border px-7 py-3 text-sm font-semibold transition-colors"
              >
                {t('linkedin')}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </ManagedAnchor>
            ) : null}
          </div>
        </div>

        <figure className="relative mx-auto w-full max-w-[440px] lg:mx-0 lg:justify-self-end">
          <Image
            src={FOUNDER.portrait.src}
            alt={t('portraitAlt')}
            width={FOUNDER.portrait.width}
            height={FOUNDER.portrait.height}
            sizes="(min-width: 1024px) 440px, 90vw"
            priority
            className="h-auto w-full bg-neutral-800"
          />
        </figure>
      </div>

      <div className={`${CONTAINER} pb-14 md:pb-20`}>
        <dl className="bg-border grid grid-cols-2 gap-px border md:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-background min-w-0 p-5 md:p-6">
              <dt className="font-serif text-2xl leading-none font-semibold tracking-[-0.02em] md:text-3xl">
                {stat.value}
              </dt>
              <dd className="text-muted-foreground mt-3 text-xs leading-5 md:text-sm">
                {stat.label}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
