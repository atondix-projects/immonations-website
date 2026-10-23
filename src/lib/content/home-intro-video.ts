/**
 * Vorstellungsvideo der Startseite — öffnet aus dem Website-Tour-Knopf unten rechts
 * (`corner-dock/site-tour.tsx`). Geschäftsführer Erman Karabacak begrüßt die
 * Besucher und führt durch die Website — Bewertung, Preisatlas, Vermarktung,
 * KI-Visualisierung, Kundenstimmen, Auszeichnungen und Kontakt.
 *
 * Quelle ist `assets/Immonation_Website_Hero_v8.mp4` (1920×1080, 2:07). Die
 * öffentliche Fassung ist eine H.264-Transkodierung auf 1280×720 (CRF 26, AAC
 * 112k, faststart) — die eingeblendeten Website-Screens bleiben darin lesbar.
 *
 * Das Poster ist ein gestaltetes Thumbnail (`assets/Immonation_Website_Hero_Thumbnail.jpg`)
 * mit eingebautem Abspielknopf und Laufzeit — die Kachel legt deshalb keinen eigenen
 * Knopf darüber (`playAppearance="none"` in `corner-dock/tour-video.tsx`).
 *
 * Die deutschen Untertitel sind fest ins Bild gebrannt. Eine WebVTT-Spur für
 * Screenreader und Übersetzung steht noch aus; eine nachgelieferte Datei wird
 * hier unter `captions` eingetragen, eine Codeänderung ist nicht nötig.
 */

import type { ReactNode } from 'react'
import type { VideoCaptionTrack } from '@/components/site/video-dialog'

export type IntroVideoMedia = {
  src: string
  poster: string
  width: number
  height: number
  captions?: readonly VideoCaptionTrack[]
  transcript?: ReactNode
}

export const HOME_INTRO_VIDEO: IntroVideoMedia = {
  src: '/videos/home/website-intro.mp4',
  poster: '/videos/home/website-intro-thumbnail.webp',
  width: 1280,
  height: 720,
}
