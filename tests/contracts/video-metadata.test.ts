import { describe, expect, it } from 'vitest'
import { HOME_INTRO_VIDEO } from '@/lib/content/home-intro-video'
import { listPropertyVideos } from '@/lib/content/property-videos'
import { TESTIMONIAL_IDS, testimonialVideo } from '@/lib/content/testimonials'
import { TSV_FEEDBACK_VIDEO, TSV_SPONSORING_VIDEO } from '@/lib/content/tsv-zirndorf'
import { VIDEO_METADATA, videoObjectFor } from '@/lib/content/video-metadata'

describe('video structured data', () => {
  const sources = [
    HOME_INTRO_VIDEO.src,
    TSV_FEEDBACK_VIDEO.src,
    TSV_SPONSORING_VIDEO.src,
    ...listPropertyVideos().map((video) => video.src),
    ...TESTIMONIAL_IDS.flatMap((id) => {
      const video = testimonialVideo(id)
      return video ? [video.src] : []
    }),
  ]

  it('retains source-date provenance and measured duration for every video with sound', () => {
    expect(sources.filter((src) => !VIDEO_METADATA[src])).toEqual([])
    for (const src of sources) {
      const metadata = VIDEO_METADATA[src]
      expect(metadata?.sourceDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(metadata?.durationSeconds).toBeGreaterThan(0)
      expect(['recorded', 'file-date']).toContain(metadata?.basis)
    }
  })

  const src = '/videos/testimonials/markus-burkhardt.mp4'
  const input = {
    locale: 'de',
    name: 'Markus Burkhardt',
    description: 'Kundenstimme',
    thumbnail: '/images/testimonials/markus-burkhardt.webp',
  }

  it('does not treat recording or delivery dates as first-publication evidence', () => {
    for (const videoSrc of sources) {
      if (!VIDEO_METADATA[videoSrc]?.publication) {
        expect(videoObjectFor(videoSrc, input)).toBeNull()
      }
    }
    expect(videoObjectFor('/videos/unknown.mp4', input)).toBeNull()
  })

  it('uses the verified publication date, not recording date, when evidence is supplied', () => {
    const original = VIDEO_METADATA[src]
    try {
      Object.defineProperty(VIDEO_METADATA, src, {
        value: {
          ...original,
          publication: { date: '2026-09-22', source: 'test publication record' },
        },
        configurable: true,
      })
      const ld = videoObjectFor(src, input)
      expect(ld).toMatchObject({
        '@type': 'VideoObject',
        uploadDate: '2026-09-22',
        duration: 'PT2M30S',
        contentUrl: expect.stringMatching(
          /^https:\/\/.+\/videos\/testimonials\/markus-burkhardt\.mp4$/,
        ),
      })
      Object.defineProperty(VIDEO_METADATA, src, {
        value: { ...original, publication: { date: '2026-09-22', source: ' ' } },
        configurable: true,
      })
      expect(videoObjectFor(src, input)).toBeNull()
    } finally {
      Object.defineProperty(VIDEO_METADATA, src, { value: original, configurable: true })
    }
  })
})
