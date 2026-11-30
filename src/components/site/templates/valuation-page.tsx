import { Suspense, type ComponentProps, type ReactNode } from 'react'
import Image from '@/components/site/managed-image'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import { AnimatedNumber } from '@/components/site/animated-number'
import { ValuationWizard } from '@/components/site/valuation/valuation-wizard'
import { FaqSection, type FaqItem } from './faq-section'
import { CtaBand } from './cta-band'

type LinkHref = ComponentProps<typeof Link>['href']

export type ValuationFeature = { title: string; text: string }
export type ValuationStep = { title: string; text: string }
export type ValuationStat = { value: string; label: string }

export type ValuationPageProps = {
  locale: Locale
  hero: { eyebrow: string; title: string; lede: string }
  answer: string
  features: { title: string; items: ValuationFeature[] }
  steps: { title: string; items: ValuationStep[] }
  stats: ValuationStat[]
  faq: { title: string; items: FaqItem[] }
  faqFooter?: ReactNode
  cta: {
    title: string
    text?: string
    primary: { label: string; href: LinkHref }
    secondary?: { label: string; href: LinkHref }
  }
}

const CONTAINER = 'mx-auto w-full max-w-[1320px] px-5 sm:px-7 lg:px-12'

export function ValuationPage({
  hero,
  answer,
  features,
  steps,
  stats,
  faq,
  faqFooter,
  cta,
}: ValuationPageProps) {
  return (
    <div className="bg-background">
      <section className="border-border relative overflow-hidden border-b">
        <div className="pointer-events-none absolute inset-0 hidden lg:block" aria-hidden>
          <Image
            src="/images/projects/aerial-townscape.webp"
            alt=""
            fill
            sizes="100vw"
            className="object-cover opacity-[0.09] grayscale"
          />
        </div>

        <div
          className={`${CONTAINER} relative grid gap-12 py-16 lg:grid-cols-[minmax(0,0.9fr)_minmax(460px,1.1fr)] lg:items-start lg:gap-18 lg:py-24`}
        >
          <div className="flex flex-col gap-6">
            <p className="text-primary text-[13px] font-semibold tracking-[0.16em] uppercase">
              {hero.eyebrow}
            </p>
            <h1 className="max-w-[14ch] font-serif text-[2.8rem] leading-[0.98] font-medium tracking-[-0.035em] text-balance md:text-[4.25rem] lg:text-[5.2rem]">
              {hero.title}
            </h1>
            <p className="text-muted-foreground max-w-[62ch] text-lg leading-[1.65]">{hero.lede}</p>
            <p className="text-foreground/90 max-w-[68ch] text-[17px] leading-[1.7]">{answer}</p>
          </div>

          <div id="bewertung" className="scroll-mt-28 lg:sticky lg:top-28">
            <Suspense
              fallback={
                <div
                  className="border-border bg-neutral-0 min-h-[580px] animate-pulse border motion-reduce:animate-none"
                  aria-hidden="true"
                />
              }
            >
              <ValuationWizard />
            </Suspense>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className={CONTAINER}>
          <h2 className="font-serif text-3xl leading-[1.12] font-semibold tracking-[-0.02em] md:text-[38px]">
            {features.title}
          </h2>
          <div className="mt-10 grid gap-10 md:grid-cols-2">
            {features.items.map((feature) => (
              <article key={feature.title} className="flex flex-col gap-3">
                <h3 className="text-lg leading-snug font-semibold">{feature.title}</h3>
                <p className="text-muted-foreground max-w-[52ch] text-[15px] leading-[1.65]">
                  {feature.text}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-border bg-muted border-y py-16 md:py-20">
        <div className={CONTAINER}>
          <h2 className="font-serif text-3xl leading-[1.12] font-semibold tracking-[-0.02em] md:text-[38px]">
            {steps.title}
          </h2>
          <ol className="mt-10 grid max-w-[760px] gap-8">
            {steps.items.map((step, index) => (
              <li key={step.title} className="grid gap-3 md:grid-cols-[3rem_1fr] md:gap-6">
                <span className="text-primary font-serif text-2xl font-semibold tabular-nums">
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-lg font-semibold">{step.title}</h3>
                  <p className="text-muted-foreground mt-2 max-w-[58ch] text-[15px] leading-[1.65]">
                    {step.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-14 md:py-16">
        <div className={CONTAINER}>
          <div className="border-border grid grid-cols-2 gap-8 border-y py-10 lg:grid-cols-4">
            {stats.map((stat, index) => (
              <div key={stat.label} className="flex flex-col gap-2">
                <AnimatedNumber
                  value={stat.value}
                  delay={index * 0.08}
                  className="font-serif text-3xl font-semibold tracking-[-0.02em] md:text-4xl"
                />
                <p className="text-muted-foreground text-sm leading-snug">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FaqSection title={faq.title} items={faq.items} footer={faqFooter} />
      <CtaBand title={cta.title} text={cta.text} primary={cta.primary} secondary={cta.secondary} />
    </div>
  )
}
