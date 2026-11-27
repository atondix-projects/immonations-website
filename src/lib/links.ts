import { SITE } from '@/lib/seo/site'

const OWN_ORIGIN = new URL(SITE.url).origin

/**
 * Ein Link gilt als extern, wenn er per http(s) auf einen anderen Host als die
 * eigene Website zeigt. Relative Pfade, Anker, `mailto:` und `tel:` sind intern.
 */
export function isExternalHref(href: string | undefined): boolean {
  if (!href || !/^https?:\/\//i.test(href)) return false
  try {
    return new URL(href).origin !== OWN_ORIGIN
  } catch {
    return false
  }
}

/** Externe Ziele öffnen in einem neuen Tab, interne im selben. */
export function externalLinkProps(href: string | undefined) {
  return isExternalHref(href)
    ? ({ target: '_blank', rel: 'noopener noreferrer' } as const)
    : ({} as const)
}
