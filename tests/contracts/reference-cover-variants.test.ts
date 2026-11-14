import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import manifest from '../../docs/source-material/reference-cover-variants/manifest.json'
import { listAllReferences } from '@/lib/content/references'
import { getReferenceCoverVariants } from '@/lib/content/reference-cover-variants'

const hash = (data: Buffer) => createHash('sha256').update(data).digest('hex')

describe('pre-encoded reference covers', () => {
  it('covers every published reference without changing its source image', () => {
    const sources = listAllReferences().map((reference) => reference.media[0].src)
    expect(manifest.covers.map((cover) => cover.source).sort()).toEqual(sources.sort())
    for (const cover of manifest.covers) {
      const source = readFileSync(`public${cover.source}`)
      expect(hash(source)).toBe(cover.sourceSha256)
      expect(source.length).toBe(cover.sourceBytes)
      expect(getReferenceCoverVariants(cover.source)?.srcSet).toContain('750w')
      expect(getReferenceCoverVariants(cover.source)?.srcSet).toBe(
        cover.variants.map((variant) => `${variant.src} ${variant.width}w`).join(', '),
      )
    }
    expect(getReferenceCoverVariants('/unknown-cover.webp')).toBeNull()
  })

  it('ships complete AVIF files with immutable content addresses and unchanged proportions', () => {
    for (const cover of manifest.covers) {
      expect(cover.variants.map((variant) => variant.width)).toEqual([
        ...new Set(manifest.widths.map((width) => Math.min(width, cover.sourceWidth))),
      ])
      for (const variant of cover.variants) {
        const file = readFileSync(`public${variant.src}`)
        expect(file.length).toBe(variant.bytes)
        expect(hash(file)).toBe(variant.sha256)
        expect(file.subarray(4, 12).toString()).toBe('ftypavif')
        expect(variant.src).toMatch(
          new RegExp(`cover-${variant.width}-${variant.sha256.slice(0, 12)}\\.avif$`),
        )
        expect(variant.width).toBeLessThanOrEqual(cover.sourceWidth)
        expect(
          Math.abs(variant.height - (variant.width * cover.sourceHeight) / cover.sourceWidth),
        ).toBeLessThanOrEqual(1)
      }
    }
  })
})
