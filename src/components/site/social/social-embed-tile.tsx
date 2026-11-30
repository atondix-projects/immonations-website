'use client'
import { ManagedAnchor } from '@/components/site/managed-anchor'

import Image from '@/components/site/managed-image'
import { ArrowUpRight, Play } from 'lucide-react'
import { useState } from 'react'
import { ImmonationMark } from '@/components/site/brand/immonation-mark'
import { useExternalMediaConsent } from '@/components/site/consent/use-consent'
import { cn } from '@/lib/utils'
import type { SocialEmbed, SocialThumbnail } from '@/lib/content/social-channels'

export type SocialEmbedLabels = {
  views: string
  play: string
  playAria: string
  watchOn: string
  thumbnailAlt: string
  consentNote: string
}

/**
 * `inline` spielt den Player der Plattform direkt in der Kachel ab (Startseite),
 * `link` führt auf den Originalbeitrag (Social-Seite).
 */
export type SocialTileMode = 'inline' | 'link'

/**
 * Ein echter Social-Beitrag als Kachel.
 *
 * Die Kachel zeigt das **echte Standbild des Beitrags**, lokal ausgeliefert
 * (`scripts/fetch-social-thumbnails.mjs`) — kein Ersatzbild und kein Hotlink auf
 * das Plattform-CDN. Eine Beschriftung steht bewusst nicht auf dem Bild; Ort und
 * Objektart tragen nur `aria-label` und `alt`.
 *
 * Im Modus `inline` ersetzt der Klick das Standbild durch den **echten Player**
 * im selben Rahmen. Dass der Player erst dann lädt, ist die Zwei-Klick-Lösung:
 * Erst der Klick überträgt IP-Adresse und Gerätedaten an TikTok, Instagram oder
 * YouTube, und erst dann dürfen diese Anbieter etwas auf dem Gerät speichern
 * (§ 25 TDDDG, Art. 6 Abs. 1 lit. a DSGVO). Der Hinweistext auf der Kachel benennt
 * das, damit der Klick eine informierte Einwilligung ist.
 *
 * Auch mit Einwilligung für externe Medien (`Alle erlauben` im Cookie-Hinweis)
 * bleibt der Klick: Die Einbett-URLs tragen `autoplay=1`, ohne Klick liefen alle
 * Player gleichzeitig an. Es entfällt nur der Hinweistext.
 *
 * Im Modus `link` — und immer, wenn sich keine Einbettung bilden lässt — ist die
 * Kachel ein schlichter Link auf den Beitrag. Dann geht nichts an die Plattform,
 * bevor der Besucher sie selbst aufruft.
 */
export function SocialEmbedTile({
  mode,
  embed,
  href,
  thumbnail,
  platformName,
  label,
  views,
  labels,
  sizes,
  priority = false,
  className,
}: {
  mode: SocialTileMode
  embed: SocialEmbed | null
  href: string
  thumbnail?: SocialThumbnail
  platformName: string
  label: string
  views: string
  labels: SocialEmbedLabels
  sizes: string
  priority?: boolean
  className?: string
}) {
  const hasExternalMediaConsent = useExternalMediaConsent()
  const [isPlaying, setIsPlaying] = useState(false)
  const playable = mode === 'inline' && embed !== null

  const shell = cn(
    'bg-surface-dark group relative block overflow-hidden rounded-xl',
    'focus-visible:ring-brand-400 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none',
    className,
  )

  if (playable && isPlaying) {
    return (
      <div className={shell}>
        <iframe
          src={embed.url}
          title={`${platformName}: ${label}`}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 size-full border-0"
        />
      </div>
    )
  }

  const backdrop = thumbnail ? (
    <Image
      src={thumbnail.src}
      alt={labels.thumbnailAlt}
      fill
      sizes={sizes}
      priority={priority}
      loading={priority ? undefined : 'lazy'}
      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
    />
  ) : (
    <>
      <span
        className="from-brand-600/30 pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b to-transparent"
        aria-hidden="true"
      />
      <ImmonationMark className="pointer-events-none absolute -right-8 -bottom-10 h-40 opacity-[0.14]" />
    </>
  )

  const overlay = (
    <>
      {/* Der Verlauf trägt die Schrift über dem Standbild — sonst steht weiße
          Schrift je nach Objektfoto auf hellem Himmel. */}
      <span
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 via-35% to-black/40"
        aria-hidden="true"
      />
      <span className="relative flex h-full flex-col justify-between p-3.5 sm:p-4">
        <span className="flex items-start justify-between gap-2">
          <span className="rounded-full border border-white/15 bg-black/40 px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] text-white uppercase backdrop-blur-md">
            {platformName}
          </span>
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-black/40 text-white backdrop-blur-md transition-colors group-hover:bg-white group-hover:text-neutral-900">
            {playable ? (
              <Play className="size-4 translate-x-px fill-current" aria-hidden="true" />
            ) : (
              <ArrowUpRight className="size-4" aria-hidden="true" />
            )}
          </span>
        </span>

        {/* Eigene Fläche statt nur Verlauf: Standbilder tragen oft eingebrannten
            Untertitel-Text, der sonst durch die Aufrufzahl scheint. */}
        <span className="-mx-3.5 -mb-3.5 flex min-w-0 flex-col gap-1 border-t border-white/10 bg-black/75 px-3.5 pt-3 pb-3.5 backdrop-blur-md sm:-mx-4 sm:-mb-4 sm:px-4 sm:pb-4">
          <span className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
            <span className="font-serif text-[1.5rem] leading-none font-medium tracking-[-0.03em] text-white tabular-nums sm:text-[1.75rem]">
              {views}
            </span>
            <span className="text-[10px] font-semibold tracking-[0.14em] text-white/70 uppercase">
              {labels.views}
            </span>
          </span>
          <span className="mt-1.5 inline-flex items-center gap-1 text-[12px] font-semibold text-white">
            {playable ? labels.play : labels.watchOn}
            {playable ? null : <ArrowUpRight className="size-3.5" aria-hidden="true" />}
          </span>
          {playable && !hasExternalMediaConsent ? (
            <span className="mt-1 text-[10.5px] leading-snug text-pretty text-white/55">
              {labels.consentNote}
            </span>
          ) : null}
        </span>
      </span>
    </>
  )

  if (!playable) {
    return (
      <ManagedAnchor
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${labels.watchOn}: ${label} — ${views} ${labels.views}`}
        className={shell}
      >
        {backdrop}
        {overlay}
      </ManagedAnchor>
    )
  }

  return (
    <button
      type="button"
      onClick={() => setIsPlaying(true)}
      aria-label={`${labels.playAria}: ${label} — ${views} ${labels.views}`}
      className={cn(shell, 'w-full cursor-pointer text-left')}
    >
      {backdrop}
      {overlay}
    </button>
  )
}
