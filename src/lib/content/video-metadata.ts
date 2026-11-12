import { videoObject } from '@/lib/seo/jsonld'
import { SITE } from '@/lib/seo/site'

type VideoMetadata = {
  /** Recording/delivery date only; never evidence of first publication. */
  sourceDate: string
  /** Verified first publication and its evidence (public URL or internal source record). */
  publication?: { date: string; source: string }
  durationSeconds: number
  /**
   * Where the date comes from. `recorded`: `creation_time` of the original file in
   * `assets/` (the published transcodes carry no metadata). `file-date`: the original has
   * no recording date, so this records when the final cut was delivered.
   */
  basis: 'recorded' | 'file-date'
  /**
   * Language spoken (or shown on screen) in the video — emitted as `inLanguage`. It stays
   * `de` on English pages: the page text is translated, the video is not.
   */
  language: 'de'
}

/**
 * Source dates and running times, keyed by the public
 * video path. Read with ffprobe on 2026-09-22; durations from the published files.
 */
export const VIDEO_METADATA: Readonly<Record<string, VideoMetadata>> = {
  // assets/Objektvideo-Präsentation/Wörnitzstr.mov
  '/videos/property-tours/nuernberg-woernitzstrasse.mp4': {
    sourceDate: '2026-03-04',
    durationSeconds: 38,
    basis: 'recorded',
    language: 'de',
  },
  // assets/Verkäufer Feedback Videos/*
  '/videos/testimonials/viktor-emter.mp4': {
    sourceDate: '2026-06-03',
    durationSeconds: 362,
    basis: 'recorded',
    language: 'de',
  },
  '/videos/testimonials/markus-burkhardt.mp4': {
    sourceDate: '2026-05-07',
    durationSeconds: 150,
    basis: 'recorded',
    language: 'de',
  },
  '/videos/testimonials/sandra-boerschlein.mp4': {
    sourceDate: '2026-05-07',
    durationSeconds: 104,
    basis: 'recorded',
    language: 'de',
  },
  '/videos/testimonials/andreas-gugel.mp4': {
    sourceDate: '2026-08-07',
    durationSeconds: 75,
    basis: 'recorded',
    language: 'de',
  },
  // assets/Spende TSV Zirndorf/*
  '/videos/engagement/tsv-marcus-grun-feedback.mp4': {
    sourceDate: '2026-07-17',
    durationSeconds: 81,
    basis: 'recorded',
    language: 'de',
  },
  '/videos/engagement/tsv-sponsoringvertrag.mp4': {
    sourceDate: '2025-12-22',
    durationSeconds: 37,
    basis: 'recorded',
    language: 'de',
  },
  // assets/Immonation_Website_Hero_v8.mp4 — no recording date in the file.
  '/videos/home/website-intro.mp4': {
    sourceDate: '2026-09-17',
    durationSeconds: 127,
    basis: 'file-date',
    language: 'de',
  },
}

const absolute = (path: string) => (path.startsWith('http') ? path : `${SITE.url}${path}`)

/** Omit VideoObject until a registered video has verified first-publication evidence. */
export function videoObjectFor(
  src: string,
  input: { locale: string; name: string; description: string; thumbnail: string },
) {
  const metadata = VIDEO_METADATA[src]
  if (!metadata?.publication?.date || !metadata.publication.source.trim()) return null

  return videoObject({
    locale: metadata.language,
    name: input.name,
    description: input.description,
    thumbnailUrl: absolute(input.thumbnail),
    contentUrl: absolute(src),
    uploadDate: metadata.publication.date,
    durationSeconds: metadata.durationSeconds,
  })
}
