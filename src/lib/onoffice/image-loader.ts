import type { ImageLoaderProps } from 'next/image'

export const PHOTO_PREFIX = '/listing-photos/'
export const PHOTO_WIDTHS = [
  32, 48, 64, 96, 128, 256, 384, 640, 750, 828, 1080, 1200, 1920,
] as const

/** Keep srcset and the CDN width suffix behind the same-origin photo endpoint. */
export function onOfficeImageLoader({ src, width }: Pick<ImageLoaderProps, 'src' | 'width'>) {
  if (!src.startsWith(PHOTO_PREFIX)) return src
  const size = PHOTO_WIDTHS.find((candidate) => candidate >= width) ?? 1920
  return src + '?w=' + size
}
