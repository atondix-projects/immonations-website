import type { VideoCaptionTrack } from '@/components/site/video-dialog'

/**
 * Deutsche WebVTT-Spur, die neben dem Video liegt: `/videos/x/clip.mp4` →
 * `/videos/x/clip.de.vtt`. `tests/contracts/video-captions.test.ts` prüft, dass die
 * Datei existiert und gültiges WebVTT ist.
 */
export function germanCaptionsFor(videoSrc: string): readonly VideoCaptionTrack[] {
  if (!videoSrc.endsWith('.mp4')) throw new Error(`Expected an .mp4 path, got ${videoSrc}`)
  return [
    {
      src: videoSrc.replace(/\.mp4$/, '.de.vtt'),
      srcLang: 'de',
      label: 'Deutsch',
      default: true,
    },
  ]
}
