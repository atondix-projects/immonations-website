import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import manifest from '../../public/fonts/source-serif-4/v1/manifest.json'
import jost from '../../public/fonts/jost/v1/manifest.json'

describe('self-hosted font delivery', () => {
  it('preserves the original normal and italic binaries and Unicode coverage', () => {
    const css = readFileSync('src/app/globals.css', 'utf8')
    for (const [family, count] of [
      [manifest, 12],
      [jost, 6],
    ] as const) {
      expect(family.faces).toHaveLength(count)
      expect(new Set(family.faces.map((face) => `${face.style}:${face.subset}`)).size).toBe(count)
      for (const face of family.faces) {
        const data = readFileSync(path.join('public', face.url))
        expect(data.length).toBe(face.bytes)
        expect(createHash('sha256').update(data).digest('hex')).toBe(face.sha256)
        expect(css).toContain(face.url)
        const rule = css.split('@font-face').find((block) => block.includes(face.url))!
        expect(rule.replace(/\s+/g, '').toLowerCase()).toContain(
          face.unicodeRange.replace(/\s+/g, '').toLowerCase(),
        )
        const paired = family.faces.find(
          (candidate) => candidate.subset === face.subset && candidate.style !== face.style,
        )
        expect(paired?.unicodeRange).toBe(face.unicodeRange)
      }
    }
    expect(readFileSync('public/fonts/source-serif-4/v1/OFL.txt', 'utf8')).toContain(
      'SIL OPEN FONT LICENSE Version 1.1',
    )
    expect(readFileSync('public/fonts/jost/v1/OFL.txt', 'utf8')).toContain(
      'SIL OPEN FONT LICENSE Version 1.1',
    )
  })

  it('preloads the real normal Latin face while retaining metric-compatible fallback', () => {
    const layout = readFileSync('src/app/[locale]/layout.tsx', 'utf8')
    for (const family of [manifest, jost]) {
      const normal = family.faces.find(
        (face) => face.style === 'normal' && face.subset === 'latin',
      )!
      expect(layout).toContain(normal.url)
      for (const face of family.faces.filter((face) => face.style === 'italic')) {
        expect(layout).not.toContain(face.url)
      }
    }
    const css = readFileSync('src/app/globals.css', 'utf8')
    for (const metric of ['87.87%', '28.41%', '117.91%', '111.45%', '39.06%', '96.01%'])
      expect(css).toContain(metric)
  })
})
