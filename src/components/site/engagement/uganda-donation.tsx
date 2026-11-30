import { COPY } from '@/content/managed-inline/uganda'
import { getManagedTree } from '@/lib/content/cockpit/server'
import { ManagedPlainImage } from '@/components/site/managed-plain-image'
import { ManagedAnchor } from '@/components/site/managed-anchor'
import { ArrowUpRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import {
  UGANDA_PUBLISHABLE_IMAGES,
  UGANDA_SOURCE_URL,
  type UgandaImage,
} from '@/lib/content/uganda-donation'

/**
 * Bildungsspende Uganda auf `/engagement`.
 *
 * Jede Sachaussage stammt aus dem verlinkten Beitrag der Empfängerorganisation.
 * Was die Quelle nicht nennt (Summe, Schülerzahl, Schulname), wird weiterhin
 * offengelegt — aber als Fußnote unter dem Fließtext statt als eigene
 * Spaltenüberschrift „Was nicht veröffentlicht ist“. Die Aussage ist dieselbe,
 * sie führt die Sektion nur nicht mehr an.
 */

const ARTICLE_SLUG = {
  de: 'bildungsspende-uganda',
  en: 'uganda-education-donation',
} as const

/**
 * Sortiert die Galerie nach Seitenverhältnis, flachste Motive zuletzt.
 *
 * Im Raster richtet sich jede Zeile nach ihrem höchsten Bild; steht ein
 * Hochformat 901×1600 neben einem 1200×1600, bleibt unter dem flacheren ein
 * leerer Block. Nach dieser Sortierung landen die drei 901×1600 und die drei
 * 1200×1600 jeweils in einer eigenen Dreierzeile, und die Zeilen stehen ohne
 * Zuschnitt bündig. Ein erzwungenes Seitenverhältnis wäre die Alternative,
 * würde aber bei den Gruppenaufnahmen Köpfe abschneiden.
 */
function byAspectRatio(images: readonly UgandaImage[]): readonly UgandaImage[] {
  return [...images].sort((a, b) => a.width / a.height - b.width / b.height)
}

export async function UgandaDonation({ locale }: { locale: Locale }) {
  const copy = await getManagedTree('inline_uganda', locale, COPY[locale])
  const gallery = byAspectRatio(UGANDA_PUBLISHABLE_IMAGES)

  return (
    <section
      id="uganda"
      aria-labelledby="uganda-heading"
      className="border-border bg-muted/45 scroll-mt-24 border-y py-16 md:py-24"
    >
      <div className="mx-auto w-full max-w-[1240px] px-6 lg:px-10">
        <p className="text-brand-700 font-mono text-[11px] tracking-[0.2em] uppercase">
          {copy.eyebrow}
        </p>
        <h2
          id="uganda-heading"
          className="mt-5 max-w-[24ch] font-serif text-[2rem] leading-[1.1] font-medium tracking-[-0.02em] text-balance md:text-[2.6rem]"
        >
          {copy.title}
        </h2>
        <p className="mt-6 max-w-[74ch] text-[17px] leading-[1.75] text-pretty">{copy.lede}</p>

        <div className="border-border mt-12 grid gap-px border bg-neutral-900/10 md:grid-cols-2">
          <div className="bg-background p-7 md:p-9">
            <h3 className="text-muted-foreground font-mono text-[11px] tracking-[0.18em] uppercase">
              {copy.factsLabel}
            </h3>
            <dl className="mt-6 space-y-4">
              {copy.facts.map((fact) => (
                <div key={fact.term} className="border-border border-b pb-4 last:border-0">
                  <dt className="text-foreground text-sm font-semibold">{fact.term}</dt>
                  <dd className="text-muted-foreground mt-1 text-[15px] leading-[1.7]">
                    {fact.detail}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="bg-background flex flex-col p-7 md:p-9">
            <h3 className="text-muted-foreground font-mono text-[11px] tracking-[0.18em] uppercase">
              {copy.whyLabel}
            </h3>
            <p className="mt-6 text-[15px] leading-[1.75]">{copy.why}</p>
            <p className="text-muted-foreground mt-5 text-[13px] leading-[1.7]">
              {copy.whyFootnote}
            </p>
            <div className="mt-auto flex flex-col gap-4 pt-8">
              <ManagedAnchor
                href={UGANDA_SOURCE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-700 tap-area inline-flex items-center gap-2 text-sm font-semibold"
              >
                {copy.sourceLabel}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </ManagedAnchor>
              <Link
                href={{ pathname: '/blog/[slug]', params: { slug: ARTICLE_SLUG[locale] } }}
                className="text-brand-700 tap-area inline-flex items-center gap-2 text-sm font-semibold"
              >
                {copy.articleLabel}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        <h3 className="text-muted-foreground mt-14 font-mono text-[11px] tracking-[0.18em] uppercase">
          {copy.imagesLabel}
        </h3>
        {/* Dreispaltig ab `sm`, nicht zweispaltig: Sieben Motive gehen in
            Dreierzeilen glatt auf (3 + 3 + 1), in Zweierzeilen dagegen nicht —
            dort fiele je eine Zeile auf ein Hochformat und ein flacheres Motiv,
            und die Sortierung nach Seitenverhältnis liefe ins Leere. */}
        <ul className="mt-6 grid gap-6 sm:grid-cols-3">
          {gallery.map((image) => (
            <li key={image.src}>
              <figure>
                {/* Plain <ManagedPlainImage>: static project photography, no LCP role, and the
                    record already carries intrinsic dimensions for the CLS reserve. */}
                { }
                <ManagedPlainImage
                  src={image.src}
                  alt={image.alt[locale]}
                  width={image.width}
                  height={image.height}
                  loading="lazy"
                  decoding="async"
                  className="border-border bg-muted h-auto w-full border"
                />
                <figcaption className="text-muted-foreground mt-3 text-[13px] leading-[1.6]">
                  {image.caption[locale]}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>

        <p className="text-muted-foreground mt-4 max-w-[74ch] text-[13px] leading-[1.7]">
          {copy.imagesNote}
        </p>
      </div>
    </section>
  )
}
