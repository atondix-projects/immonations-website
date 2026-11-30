import { ManagedAnchor } from '@/components/site/managed-anchor'
import { ArrowUpRight } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { CONTAINER, SECTION_LINK, SectionHeader } from '@/components/site/home/section-shell'
import { Link } from '@/i18n/navigation'
import { FOUNDER } from '@/lib/content/founder'

type Card = { title: string; text: string }

function Paragraphs({ items }: { items: string[] }) {
  return (
    <div className="flex max-w-[68ch] flex-col gap-5 text-[16px] leading-[1.75] text-neutral-700">
      {items.map((paragraph) => (
        <p key={paragraph.slice(0, 32)}>{paragraph}</p>
      ))}
    </div>
  )
}

function CardGrid({ items, columns }: { items: Card[]; columns: 'three' | 'two' }) {
  return (
    <ul
      className={
        columns === 'three'
          ? 'bg-border grid gap-px border md:grid-cols-3'
          : 'bg-border grid gap-px border sm:grid-cols-2'
      }
    >
      {items.map((item) => (
        <li key={item.title} className="bg-background p-6">
          <h3 className="text-lg leading-snug font-semibold">{item.title}</h3>
          <p className="text-muted-foreground mt-2 text-[15px] leading-[1.7]">{item.text}</p>
        </li>
      ))}
    </ul>
  )
}

/** „Als Investor in der Region" — eigener Bestand und die drei Leitlinien dazu. */
export async function FounderInvestor() {
  const t = await getTranslations('FounderPage.investor')

  return (
    <section
      id="investor"
      className="bg-muted/45 border-border scroll-mt-24 border-b py-18 md:py-24"
    >
      <div className={CONTAINER}>
        <SectionHeader eyebrow={t('eyebrow')} title={t('title')} />
        <Paragraphs items={t.raw('paragraphs') as string[]} />
        <div className="mt-10">
          <CardGrid items={t.raw('pillars') as Card[]} columns="three" />
        </div>
      </div>
    </section>
  )
}

/** „Meine Rolle heute" und „Das Team hinter Immonation" — zwei H2 in einem Band. */
export async function FounderRoleAndTeam({ rating, count }: { rating: string; count: number }) {
  const role = await getTranslations('FounderPage.role')
  const team = await getTranslations('FounderPage.team')

  return (
    <section id="rolle" className="border-border scroll-mt-24 border-b py-18 md:py-24">
      <div className={`${CONTAINER} grid gap-16 lg:grid-cols-2 lg:gap-20`}>
        <div className="min-w-0">
          <SectionHeader eyebrow={role('eyebrow')} title={role('title')} />
          <Paragraphs items={role.raw('paragraphs') as string[]} />
          <div className="mt-10">
            <CardGrid items={role.raw('areas') as Card[]} columns="two" />
          </div>
        </div>
        <div className="min-w-0">
          <SectionHeader eyebrow={team('eyebrow')} title={team('title')} />
          <Paragraphs items={[team('paragraphs.0'), team('paragraphs.1', { rating, count })]} />
          <Link href="/reviews" className={`${SECTION_LINK} mt-8 inline-block`}>
            {team('reviewsLink')}
          </Link>
        </div>
      </div>
    </section>
  )
}

/** „Mein Netzwerk" und „Engagement". Der LinkedIn-Knopf erscheint erst mit Profil-URL. */
export async function FounderNetworkAndEngagement() {
  const network = await getTranslations('FounderPage.network')
  const engagement = await getTranslations('FounderPage.engagement')

  return (
    <section id="netzwerk" className="bg-surface-dark scroll-mt-24 py-18 text-white md:py-24">
      <div className={`${CONTAINER} grid gap-16 lg:grid-cols-2 lg:gap-20`}>
        <div className="min-w-0">
          <p className="text-brand-200 text-[11px] font-semibold tracking-[0.2em] uppercase md:text-xs">
            {network('eyebrow')}
          </p>
          <h2 className="mt-4 max-w-[20ch] font-serif text-[2rem] leading-[1.08] font-medium tracking-[-0.025em] text-balance md:text-[2.6rem]">
            {network('title')}
          </h2>
          <div className="mt-6 flex max-w-[62ch] flex-col gap-5 text-[16px] leading-[1.75] text-neutral-300">
            {(network.raw('paragraphs') as string[]).map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </div>
          {FOUNDER.linkedinUrl ? (
            <div className="mt-8 border-t border-white/15 pt-6">
              <p className="max-w-[56ch] text-sm leading-7 text-neutral-300">
                {network('linkedinText')}
              </p>
              <ManagedAnchor
                href={FOUNDER.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-200 hover:text-brand-100 mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold transition-colors"
              >
                {network('linkedinLink')}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </ManagedAnchor>
            </div>
          ) : null}
        </div>

        <div className="min-w-0">
          <p className="text-brand-200 text-[11px] font-semibold tracking-[0.2em] uppercase md:text-xs">
            {engagement('eyebrow')}
          </p>
          <h2 className="mt-4 max-w-[20ch] font-serif text-[2rem] leading-[1.08] font-medium tracking-[-0.025em] text-balance md:text-[2.6rem]">
            {engagement('title')}
          </h2>
          <div className="mt-6 flex max-w-[62ch] flex-col gap-5 text-[16px] leading-[1.75] text-neutral-300">
            {(engagement.raw('paragraphs') as string[]).map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </div>
          <Link
            href="/engagement"
            className="text-brand-200 hover:text-brand-100 mt-8 inline-flex min-h-11 items-center gap-2 text-sm font-semibold transition-colors"
          >
            {engagement('link')}
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
