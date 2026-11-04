import { describe, expect, it } from 'vitest'
import de from '../../messages/de.json'
import en from '../../messages/en.json'
import {
  listTestimonialVoices,
  VOICE_IDS,
  VOICE_PROPERTY_TYPES,
  VOICE_SITUATIONS,
} from '@/lib/content/testimonial-voices'

/** Seite 15 · Kundenstimmen: Zuordnung der Stimmen aus der Kundenvorlage. */
describe('testimonial voices', () => {
  const voices = listTestimonialVoices()

  it('lists every voice from the template once, each with a quote source', () => {
    expect(voices.map((voice) => voice.id)).toEqual([...VOICE_IDS])
    for (const voice of voices) {
      expect(voice.situations.length, voice.id).toBeGreaterThan(0)
      expect(voice.propertyTypes.length, voice.id).toBeGreaterThan(0)
      if (voice.quoteSource.kind !== 'story') expect(voice.review?.quote, voice.id).toBeTruthy()
    }
  })

  it('fills every situation filter from the template', () => {
    for (const situation of VOICE_SITUATIONS) {
      expect(
        voices.some((voice) => voice.situations.includes(situation)),
        situation,
      ).toBe(true)
    }
  })

  it('links references only where the assignment is already confirmed', () => {
    const linked = Object.fromEntries(
      voices.filter((voice) => voice.referenceId).map((voice) => [voice.id, voice.referenceId]),
    )
    expect(linked).toEqual({
      'andreas-gugel': 'zirndorf-carl-benz',
      'markus-biegel': 'fuerth-mehrfamilienhaus',
      // Bestätigt 2026-11-04.
      'markus-burkhardt': 'zirndorf-gartenwohnung',
      'sandra-boerschlein': 'schwabach-abenberger',
    })
  })

  it('gives every video voice a reference link target', () => {
    const hrefs = Object.fromEntries(voices.map((voice) => [voice.id, voice.referenceHref]))
    expect(hrefs['viktor-emter']).toBe('/references')
    expect(hrefs['herr-sippel']).toEqual({ pathname: '/references', hash: 'kundengeschichten' })
    expect(hrefs['sandra-boerschlein']).toEqual({
      pathname: '/references/[slug]',
      params: { slug: 'schwabach-abenberger' },
    })
  })

  it('has bilingual labels for every voice, situation and property type', () => {
    for (const page of [de.TestimonialsPage, en.TestimonialsPage]) {
      for (const id of VOICE_IDS) expect(page.voice.objects[id], id).toBeTruthy()
      for (const id of VOICE_SITUATIONS) expect(page.situations.items[id], id).toBeTruthy()
      for (const id of VOICE_PROPERTY_TYPES) expect(page.situations.types[id], id).toBeTruthy()
    }
  })
})
