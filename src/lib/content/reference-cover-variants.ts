import manifest from '@/content/reference-cover-variants.json'

export const REFERENCE_COVER_SIZES = '(min-width: 1024px) 68vw, 100vw'

export function getReferenceCoverVariants(source: string) {
  const cover = manifest.covers.find((entry) => entry.source === source)
  const fallback = cover?.variants.find((variant) => variant.width >= 750) ?? cover?.variants.at(-1)
  if (!cover || !fallback) return null

  return {
    href: fallback.src,
    srcSet: cover.variants.map((variant) => `${variant.src} ${variant.width}w`).join(', '),
  }
}
