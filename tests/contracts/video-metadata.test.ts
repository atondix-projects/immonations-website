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

  it('records an upload date and running time for every published video with sound', () => {
    expect(sources.filter((src) => !VIDEO_METADATA[src])).toEqual([])
    for (const src of sources) {
      const metadata = VIDEO_METADATA[src]
      expect(metadata?.uploadDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(metadata?.durationSeconds).toBeGreaterThan(0)
    }
  })

  it('builds a VideoObject with absolute URLs and an ISO duration', () => {
    const ld = videoObjectFor('/videos/testimonials/markus-burkhardt.mp4', {
      locale: 'de',
      name: 'Markus Burkhardt',
      description: 'Kundenstimme',
      thumbnail: '/images/testimonials/markus-burkhardt.webp',
    })
    expect(ld).toMatchObject({
      '@type': 'VideoObject',
      uploadDate: '2026-05-07',
      duration: 'PT2M30S',
      contentUrl: expect.stringMatching(
        /^https:\/\/.+\/videos\/testimonials\/markus-burkhardt\.mp4$/,
      ),
    })
  })
})
