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
 * Das Poster ist der Frame bei 3,3 s — die kurze Lücke zwischen zwei Untertiteln:
 * Namenseinblendung sichtbar, kein eingebrannter Untertitel im Bild.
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
  poster: '/videos/home/website-intro-poster.webp',
  width: 1280,
  height: 720,
}
