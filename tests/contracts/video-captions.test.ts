import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { listBellVideos } from '@/lib/content/bell-videos'
import { HOME_INTRO_VIDEO } from '@/lib/content/home-intro-video'
import { TSV_FEEDBACK_VIDEO } from '@/lib/content/tsv-zirndorf'

const ROOT = process.cwd()

function seconds(stamp: string) {
  const [h, m, s] = stamp.split(':').map(Number)
  return (h ?? 0) * 3600 + (m ?? 0) * 60 + (s ?? 0)
}

/** Every video with spoken audio carries a reviewed German WebVTT track (2026-11-20). */
const SPOKEN_VIDEOS = [
  ...listBellVideos().map((item) => ({ src: item.video, captions: item.captions })),
  { src: TSV_FEEDBACK_VIDEO.src, captions: TSV_FEEDBACK_VIDEO.captions },
  { src: HOME_INTRO_VIDEO.src, captions: HOME_INTRO_VIDEO.captions },
]

describe('captions for spoken videos', () => {
  it.each(SPOKEN_VIDEOS)('$src has a valid, released German track', ({ src, captions }) => {
    expect(captions).toEqual([
      { src: src.replace(/\.mp4$/, '.de.vtt'), srcLang: 'de', label: 'Deutsch', default: true },
    ])
    const file = join(ROOT, 'public', captions?.[0]?.src ?? '')
    expect(existsSync(file)).toBe(true)

    const vtt = readFileSync(file, 'utf8')
    expect(vtt.startsWith('WEBVTT\n')).toBe(true)
    expect(vtt, 'review notes must not ship').not.toMatch(/^NOTE\b|ENTWURF|CHECK/m)

    const timings = [...vtt.matchAll(/^(\d\d:\d\d:\d\d\.\d{3}) --> (\d\d:\d\d:\d\d\.\d{3})$/gm)]
    expect(timings.length).toBeGreaterThan(3)
    let previousEnd = 0
    for (const [, start = '', end = ''] of timings) {
      expect(seconds(start)).toBeGreaterThanOrEqual(previousEnd - 0.001)
      expect(seconds(end)).toBeGreaterThan(seconds(start))
      previousEnd = seconds(end)
    }
  })
})
