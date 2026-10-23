'use client'

import { useTranslations } from 'next-intl'
import { VideoDialog } from '@/components/site/video-dialog'
import { HOME_INTRO_VIDEO } from '@/lib/content/home-intro-video'
import { markTourWatched } from '@/lib/site-tour/offer-policy'

/**
 * Die Website-Tour als großes Vorschaubild auf der Gründerseite — derselbe Clip wie
 * im Tour-Angebot unten rechts (`corner-dock/tour-video.tsx`), in dem Erman Karabacak
 * selbst durch die Website führt. Wer ihn hier ansieht, bekommt die Tour nicht noch
 * einmal angeboten.
 */
export function FounderVideo() {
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
      preview="image"
      // Das Thumbnail trägt Abspielknopf, Laufzeit und Namenszeile schon im Bild.
      playAppearance="none"
      onOpen={markTourWatched}
      className="aspect-video w-full"
      posterSizes="(min-width: 1024px) 720px, 100vw"
    />
  )
}
