'use client'

import { useTranslations } from 'next-intl'
import { VideoDialog } from '@/components/site/video-dialog'
import { HOME_INTRO_VIDEO } from '@/lib/content/home-intro-video'
import { markTourWatched } from '@/lib/site-tour/offer-policy'
import { cn } from '@/lib/utils'

/**
 * The website tour as a preview tile: in the first-visit card, and for good on the Immo-KI
 * start screen, where `labelled` names it on the tile because no copy stands beside it.
 * Both open the same `VideoDialog` overlay.
 */
export function TourVideo({
  labelled = false,
  className,
}: {
  labelled?: boolean
  className?: string
}) {
  const t = useTranslations('SiteTour')
  const heroT = useTranslations('Home.hero')
  const tDialog = useTranslations('VideoDialog')

  return (
    <VideoDialog
      src={HOME_INTRO_VIDEO.src}
      poster={HOME_INTRO_VIDEO.poster}
      width={HOME_INTRO_VIDEO.width}
      height={HOME_INTRO_VIDEO.height}
      title={heroT('videoTitle')}
      fallback={heroT('videoFallback')}
      labels={{
        play: tDialog('play'),
        close: tDialog('close'),
        transcript: tDialog('transcript'),
      }}
      captions={HOME_INTRO_VIDEO.captions}
      transcript={HOME_INTRO_VIDEO.transcript}
      // Standbild statt Schleife: das Video dauert gut zwei Minuten.
      preview="image"
      // Klein in der Ecke: die Bildmitte gehört dem Gesicht des Sprechers.
      playAppearance="corner"
      // Watched here or in the card: either way the card stops offering itself.
      onOpen={markTourWatched}
      className={cn('aspect-video w-full', className)}
      posterSizes="(min-width: 640px) 340px, 100vw"
      overlay={
        <span className="absolute inset-x-0 bottom-0 z-10 flex min-h-15 items-center justify-between gap-3 p-3 pl-14 text-left">
          {labelled ? <span className="text-sm font-semibold text-white">{t('watch')}</span> : null}
          <span className="ml-auto font-mono text-[11px] text-white/90 tabular-nums">
            {t('duration')}
          </span>
        </span>
      }
    />
  )
}
