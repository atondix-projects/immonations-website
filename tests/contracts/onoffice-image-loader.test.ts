import { describe, expect, it } from 'vitest'
import { onOfficeImageLoader } from '@/lib/onoffice/image-loader'

const photo = 'https://image.onoffice.de/smart20/Objekte/Immonation/1301/cc5447db.jpg'

describe('onOffice image loader', () => {
  it('asks onOffice for the rendered width so next/image gets a real srcset', () => {
    expect(onOfficeImageLoader({ src: photo, width: 640 })).toBe(`${photo}@640x`)
    expect(onOfficeImageLoader({ src: photo, width: 1080 })).toBe(`${photo}@1080x`)
  })

  it('caps the width at the size onOffice stores, since it never upscales', () => {
    expect(onOfficeImageLoader({ src: photo, width: 3840 })).toBe(`${photo}@1920x`)
  })

  it('leaves other hosts, local paths, already sized and query URLs untouched', () => {
    for (const src of [
      'https://example.com/photo.jpg',
      '/images/references/a/cover.webp',
      `${photo}@828x`,
      `${photo}?v=2`,
      'not a url',
    ])
      expect(onOfficeImageLoader({ src, width: 640 })).toBe(src)
  })
})
