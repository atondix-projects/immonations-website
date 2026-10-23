import { ArrowUpRight } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { CONTAINER, SECTION_LINK, SectionHeader } from '@/components/site/home/section-shell'
import { Link } from '@/i18n/navigation'

type JourneyStep = {
  year: string
  label: string
  title: string
  paragraphs: string[]
}

const PARTNER_STEP = 3
const AWARDS_STEP = 4

/**
 * „Mein Weg" — Zeitstrahl 2014 bis 2026. Am Partnernetzwerk hängt der Aufruf an Makler,
 * an den Auszeichnungen die Liste der vier Nachweise.
 *
 * Die Auszeichnungen stehen als Text, nicht als Siegelleiste: die Kundenvorlage brachte
 * ein Bild mit allen vier Siegeln, aber F.A.Z.- und Capital-Siegel sind lizenzpflichtig,
 * und das Capital-Siegel trägt „gültig bis 10/25" (gleiche Entscheidung wie in
 * `home/awards.tsx`). Die Nachweise selbst verlinkt `/auszeichnungen`.
 */
export async function FounderJourney() {
  const t = await getTranslations('FounderPage.journey')
  const steps = t.raw('steps') as JourneyStep[]
  const awards = t.raw('awards') as string[]

  return (
    <section id="mein-weg" className="border-border scroll-mt-24 border-b py-18 md:py-24">
      <div className={CONTAINER}>
        <SectionHeader eyebrow={t('eyebrow')} title={t('title')} />

        <ol className="border-border relative flex flex-col border-l md:ml-[7.5rem]">
          {steps.map((step, index) => (
            <li key={step.year} className="relative pb-14 pl-8 last:pb-0 md:pl-12">
              <span
                aria-hidden="true"
                className="bg-brand-600 ring-background absolute top-1.5 -left-[5px] size-[9px] rounded-full ring-4"
              />
              <p className="text-brand-700 font-mono text-xs tracking-[0.14em] uppercase md:absolute md:top-0 md:-left-[7.5rem] md:w-[6.5rem] md:text-right">
                <span className="font-semibold">{step.year}</span>
                <span className="text-muted-foreground"> · {step.label}</span>
              </p>
              <h3 className="mt-2 max-w-[30ch] font-serif text-2xl leading-tight font-medium tracking-[-0.02em] text-balance md:mt-0 md:text-[1.75rem]">
                {step.title}
              </h3>
              <div className="mt-4 flex max-w-[70ch] flex-col gap-4 text-[16px] leading-[1.75] text-neutral-700">
                {step.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                ))}
              </div>

              {index === PARTNER_STEP ? (
                <div className="border-brand-200 bg-brand-50 mt-7 max-w-[70ch] border p-6 md:p-7">
                  <p className="font-semibold">{t('partnerCallout.title')}</p>
                  <p className="text-muted-foreground mt-2 text-[15px] leading-7">
                    {t('partnerCallout.text')}
                  </p>
                  <Link
                    href="/partners"
                    className="text-brand-700 hover:text-brand-800 mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold transition-colors"
                  >
                    {t('partnerCallout.link')}
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              ) : null}

              {index === AWARDS_STEP ? (
                <div className="mt-7 max-w-[70ch]">
                  <ul
                    aria-label={t('awardsLabel')}
                    className="bg-border grid gap-px border sm:grid-cols-2"
                  >
                    {awards.map((award) => (
                      <li key={award} className="bg-muted px-4 py-3.5 text-sm font-semibold">
                        {award}
                      </li>
                    ))}
                  </ul>
                  <Link href="/awards" className={`${SECTION_LINK} mt-5 inline-block`}>
                    {t('awardsLink')}
                  </Link>
                </div>
              ) : null}
            </li>
          ))}
        </ol>

        <figure className="border-border mt-16 border-t pt-10 md:ml-[7.5rem] md:pl-12">
          <blockquote className="max-w-[34ch] font-serif text-[1.7rem] leading-[1.25] font-medium tracking-[-0.02em] text-balance md:text-[2.2rem]">
            {t('quote')}
          </blockquote>
          <figcaption className="text-muted-foreground mt-4 text-sm">— {t('quoteBy')}</figcaption>
        </figure>
      </div>
    </section>
  )
}
