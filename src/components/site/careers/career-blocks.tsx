import { ArrowUpRight, Check, Mail, Phone } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import type { CatalogLocale } from '@/lib/routing/route-catalog'
import type { JobRecord } from '@/lib/content/jobs'
import { SITE } from '@/lib/seo/site'
import { CONTAINER, SectionHeader } from '@/components/site/home/section-shell'
import { cn } from '@/lib/utils'

/** `employmentOnly`: gilt nur für Festanstellungen und entfällt bei der Ausbildung. */
export type CommonItem = { label: string; text: string; employmentOnly?: boolean }

/** „Was alle Stellen gemeinsam haben" — auf der Übersicht und unter jeder Stelle. */
export function CommonBenefits({
  eyebrow,
  title,
  items,
}: {
  eyebrow?: string
  title: string
  items: CommonItem[]
}) {
  return (
    <section className="py-16 md:py-24">
      <div className={CONTAINER}>
        <SectionHeader eyebrow={eyebrow} title={title} />
        <ul className="grid gap-px bg-neutral-900/10 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li key={item.label} className="bg-background flex gap-3 p-6 md:p-7">
              <span className="bg-brand-100 text-primary mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full">
                <Check className="size-4" strokeWidth={2} aria-hidden="true" />
              </span>
              <span className="text-pretty">
                <strong className="block font-semibold">{item.label}</strong>
                <span className="text-muted-foreground mt-1 block leading-[1.65]">{item.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export type JobTile = {
  record: JobRecord
  locale: CatalogLocale
  title: string
  area: string
  teaser: string
}

/** Kachelraster aller Stellen; besetzte Stellen tragen ein Etikett statt des Links. */
export function JobTiles({
  jobs,
  linkLabel,
  filledLabel,
}: {
  jobs: JobTile[]
  linkLabel: string
  filledLabel: string
}) {
  return (
    <ul className="grid grid-cols-1 gap-px bg-neutral-900/10 md:grid-cols-2 xl:grid-cols-3">
      {jobs.map(({ record, locale, title, area, teaser }) => {
        const filled = record.status === 'filled'
        return (
          <li key={record.id} className="bg-background flex">
            <Link
              href={{ pathname: '/careers/[slug]', params: { slug: record.slugs[locale] } }}
              className={cn(
                'group hover:bg-muted/50 flex w-full flex-col gap-4 p-7 transition-colors md:p-8',
                filled && 'opacity-70',
              )}
            >
              <span className="text-brand-700 text-[11px] font-semibold tracking-[0.2em] uppercase">
                {area}
              </span>
              <span className="font-serif text-[1.6rem] leading-[1.12] font-medium tracking-[-0.015em] text-balance">
                {title}
              </span>
              <span className="text-muted-foreground leading-[1.65] text-pretty">{teaser}</span>
              <span className="text-brand-700 mt-auto inline-flex min-h-11 items-center gap-2 pt-2 text-sm font-semibold">
                {filled ? filledLabel : linkLabel}
                {filled ? null : (
                  <ArrowUpRight
                    className="size-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                    aria-hidden="true"
                  />
                )}
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export type ApplyLabels = {
  eyebrow: string
  title: string
  text: string
  emailLabel: string
  phoneLabel: string
}

/** Bewerbungsweg: Lebenslauf per E-Mail (Betreff mit Stellentitel) oder Anruf. */
export function ApplyPanel({ labels, subject }: { labels: ApplyLabels; subject: string }) {
  const mailto = `mailto:${SITE.contact.email}?subject=${encodeURIComponent(subject)}`

  return (
    <section id="bewerbung" className="bg-surface-dark scroll-mt-24 py-16 text-white md:py-20">
      <div className={CONTAINER}>
        <p className="text-brand-300 text-[12px] font-semibold tracking-[0.16em] uppercase">
          {labels.eyebrow}
        </p>
        <h2 className="mt-3 font-serif text-[2.2rem] leading-[1.05] font-medium tracking-[-0.025em] text-balance md:text-[3rem]">
          {labels.title}
        </h2>
        <p className="mt-4 max-w-[58ch] leading-[1.7] text-pretty text-neutral-300">
          {labels.text}
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <a
            href={mailto}
            className="bg-brand-600 hover:bg-brand-700 inline-flex min-h-12 items-center gap-2 px-7 py-3 text-sm font-semibold text-white transition-colors active:translate-y-px"
          >
            <Mail className="size-4" aria-hidden="true" />
            {labels.emailLabel}
          </a>
          <a
            href={`tel:${SITE.contact.phone.replace(/\s+/g, '')}`}
            className="inline-flex min-h-12 items-center gap-2 border border-white/30 px-7 py-3 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-white/10"
          >
            <Phone className="size-4" aria-hidden="true" />
            {labels.phoneLabel}: {SITE.contact.phoneDisplay}
          </a>
        </div>
      </div>
    </section>
  )
}
