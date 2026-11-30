import type { ImageLoaderProps } from 'next/image'

/** onOffice's image CDN resizes on request via an `@<width>x` suffix and never upscales. */
const ONOFFICE_IMAGE_HOST = 'image.onoffice.de'
/** Width at which onOffice stores listing photos; asking for more returns the same bytes. */
const ONOFFICE_MAX_WIDTH = 1920

/**
 * next/image loader for onOffice listing photos: requests each srcset width from onOffice
 * instead of the 1920 px original (e.g. 92 KB at 640 px versus 520 KB). Any other source is
 * returned unchanged.
 */
export function onOfficeImageLoader({ src, width }: Pick<ImageLoaderProps, 'src' | 'width'>) {
  let url: URL
  try {
    url = new URL(src)
  } catch {
    return src
  }
  if (url.hostname !== ONOFFICE_IMAGE_HOST || url.search || url.pathname.includes('@')) return src
  return `${src}@${Math.min(width, ONOFFICE_MAX_WIDTH)}x`
}
