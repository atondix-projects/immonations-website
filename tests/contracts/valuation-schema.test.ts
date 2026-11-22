import { describe, expect, it } from 'vitest'
import de from '../../messages/de.json'
import en from '../../messages/en.json'
import {
  CONTACT_FIELDS,
  OCCASION_FIELDS,
  OTHER_LOCATION_FIELDS,
  PROPERTY_FIELDS,
} from '@/lib/valuation/fields'
import { OTHER_CITY, listAtlasCities, listDistricts } from '@/lib/valuation/location'
import { HIGHLIGHT_KEYS } from '@/lib/valuation/highlights'
import { OPTION_SETS, type OptionSetId } from '@/lib/valuation/options'
import { fieldsForStep } from '@/lib/valuation/steps'
import {
  PROPERTY_TYPE_IDS,
  WIZARD_STEP_IDS,
  type Answers,
  type FieldDescriptor,
  type PropertyTypeId,
} from '@/lib/valuation/types'
import {
  hasErrors,
  validateFields,
  validateStep,
  validateValuation,
} from '@/lib/valuation/validation'

/**
 * Vertragstest der Bewertungsstrecke.
 *
 * Der bilinguale Vertrag ist die eigentliche Bruchstelle: ein fehlendes
 * englisches Label fällt in keinem UI-Snapshot auf. Deshalb wird hier jede
 * Feld- und Options-ID gegen *beide* Sprachdateien geprüft.
 */

const LOCALES = { de, en } as const
const CURRENT_YEAR = 2026

type MessageNode = Record<string, unknown>

/** Löst einen Punkt-Pfad in der Sprachdatei auf. */
function lookup(bundle: unknown, path: string): unknown {
  return path
    .split('.')
    .reduce<unknown>(
      (node, key) => (node && typeof node === 'object' ? (node as MessageNode)[key] : undefined),
      bundle,
    )
}

function expectStringInBothLocales(path: string) {
  for (const [locale, bundle] of Object.entries(LOCALES)) {
    const value = lookup(bundle.ValuationWizard, path)
    expect(typeof value, `${locale}: ValuationWizard.${path} must be a string`).toBe('string')
    expect(
      (value as string).trim(),
      `${locale}: ValuationWizard.${path} must not be empty`,
    ).not.toBe('')
  }
}

/** Jede Feld-ID, die die Strecke überhaupt erheben kann. */
const ALL_FIELDS: readonly FieldDescriptor[] = [
  ...OTHER_LOCATION_FIELDS,
  ...PROPERTY_TYPE_IDS.flatMap((id) => PROPERTY_FIELDS[id]),
  ...OCCASION_FIELDS,
  ...CONTACT_FIELDS,
]

const NUREMBERG_DISTRICT = listDistricts('nuernberg')[0] ?? ''

const COMPLETE: Answers = {
  atlasCity: 'nuernberg',
  district: NUREMBERG_DISTRICT,
  livingArea: '80',
  rooms: '3',
  constructionYear: '1995',
  condition: 'maintained',
  occasion: 'sale',
  timing: 'within-12-months',
  salutation: 'ms',
  firstName: 'Anna',
  lastName: 'Bauer',
  email: 'anna@example.de',
  phone: '0911 123456',
  consent: 'yes',
}

describe('valuation schema — one flow', () => {
  it('runs location, property, occasion and result — in that order', () => {
    expect(WIZARD_STEP_IDS).toEqual(['location', 'property', 'occasion', 'result'])
  })
})

describe('valuation schema — bilingual contract', () => {
  it('labels every property type and step in both locales', () => {
    for (const id of PROPERTY_TYPE_IDS) expectStringInBothLocales(`propertyTypes.${id}`)
    for (const step of WIZARD_STEP_IDS) {
      expectStringInBothLocales(`steps.${step}.title`)
      expectStringInBothLocales(`steps.${step}.text`)
      expectStringInBothLocales(`stepNames.${step}`)
    }
  })

  it('labels every field in both locales', () => {
    for (const field of ALL_FIELDS) expectStringInBothLocales(`fields.${field.id}.label`)
  })

  it('uses every option set and labels every option in both locales', () => {
    const referenced = new Set<OptionSetId>()
    for (const field of ALL_FIELDS) {
      if (field.optionSet) referenced.add(field.optionSet)
    }

    // Jedes definierte Set wird auch benutzt — sonst ist es toter Ballast.
    expect([...referenced].sort()).toEqual((Object.keys(OPTION_SETS) as OptionSetId[]).sort())

    for (const setId of referenced) {
      for (const option of OPTION_SETS[setId]) {
        expectStringInBothLocales(`options.${setId}.${option}`)
      }
    }
  })

  it('provides units, location labels, errors and highlight copy in both locales', () => {
    for (const unit of ['sqm', 'year', 'count']) expectStringInBothLocales(`units.${unit}`)
    for (const key of ['city', 'district', 'choose', 'chooseCityFirst', 'otherCity', 'otherNote']) {
      expectStringInBothLocales(`location.${key}`)
    }
    for (const code of ['required', 'min', 'max', 'postcode', 'email', 'futureYear', 'summary']) {
      expectStringInBothLocales(`errors.${code}`)
    }
    expectStringInBothLocales('highlights.title')
    for (const key of HIGHLIGHT_KEYS) expectStringInBothLocales(`highlights.points.${key}`)
    expectStringInBothLocales('request.title')
    expectStringInBothLocales('request.text')
  })

  it('never promises the visitor an emailed result', () => {
    for (const [locale, bundle] of Object.entries(LOCALES)) {
      const wizard = JSON.stringify(bundle.ValuationWizard)
      expect(wizard, `${locale}: wizard copy`).not.toMatch(
        /per E-Mail|Auswertung|by email|analysis goes/i,
      )
    }
  })

  it('no longer promises an online price range in the wizard', () => {
    for (const [locale, bundle] of Object.entries(LOCALES)) {
      const wizard = JSON.stringify(bundle.ValuationWizard)
      expect(wizard, `${locale}: wizard copy`).not.toMatch(/Spanne|price range|first range/i)
    }
  })

  it('keeps the consent label pointing at the privacy policy', () => {
    for (const [locale, bundle] of Object.entries(LOCALES)) {
      const label = lookup(bundle.ValuationWizard, 'fields.consent.label')
      expect(label, `${locale}: consent label must link the privacy policy`).toContain('<link>')
    }
  })
})

describe('valuation schema — fields per property type', () => {
  const ids = (propertyType: PropertyTypeId) =>
    fieldsForStep('property', propertyType, {}).map((field) => field.id)

  it('asks area, rooms, year built and condition for homes', () => {
    expect(ids('apartment')).toEqual(['livingArea', 'rooms', 'constructionYear', 'condition'])
    expect(ids('house')).toEqual([
      'livingArea',
      'plotArea',
      'rooms',
      'constructionYear',
      'condition',
    ])
  })

  it('asks only what the other types need', () => {
    expect(ids('land')).toEqual(['plotArea'])
    expect(ids('apartment-building')).toEqual([
      'totalArea',
      'units',
      'constructionYear',
      'condition',
    ])
    expect(ids('commerce')).toEqual(['usableArea', 'constructionYear', 'condition'])
  })

  it('requires first name, last name, email, phone and consent — nothing else', () => {
    const required = CONTACT_FIELDS.filter((field) => field.status === 'required').map(
      (field) => field.id,
    )
    expect(required).toEqual(['salutation', 'firstName', 'lastName', 'email', 'phone', 'consent'])
  })

  it('keeps the marketing consent optional and separate from the required one', () => {
    const marketing = CONTACT_FIELDS.find((field) => field.id === 'marketingConsent')
    expect(marketing?.status).toBe('optional')
    expect(marketing?.visibleWhen).toBeUndefined()
  })
})

describe('valuation location', () => {
  it('offers the price atlas cities with their districts', () => {
    expect(listAtlasCities().map((city) => city.id)).toContain('nuernberg')
    expect(listDistricts('nuernberg').length).toBeGreaterThan(10)
    expect(listDistricts('berlin')).toEqual([])
  })

  it('requires city and a district that belongs to it', () => {
    expect(validateStep('location', null, {}, CURRENT_YEAR)).toEqual({ atlasCity: 'required' })
    expect(validateStep('location', null, { atlasCity: 'nuernberg' }, CURRENT_YEAR)).toEqual({
      district: 'required',
    })
    expect(
      validateStep('location', null, { atlasCity: 'fuerth', district: 'Gostenhof' }, CURRENT_YEAR),
    ).toEqual({ district: 'required' })
    expect(
      validateStep(
        'location',
        null,
        { atlasCity: 'nuernberg', district: NUREMBERG_DISTRICT },
        CURRENT_YEAR,
      ),
    ).toEqual({})
  })

  it('takes postcode and town instead when the location is outside the atlas', () => {
    const other = { atlasCity: OTHER_CITY }
    expect(validateStep('location', null, other, CURRENT_YEAR)).toEqual({
      postcode: 'required',
      city: 'required',
    })
    expect(
      validateStep('location', null, { ...other, postcode: '905', city: 'Ansbach' }, CURRENT_YEAR),
    ).toEqual({ postcode: 'postcode' })
    expect(
      validateStep(
        'location',
        null,
        { ...other, postcode: '91522', city: 'Ansbach' },
        CURRENT_YEAR,
      ),
    ).toEqual({})
  })
})

describe('valuation validation', () => {
  it('requires a property type before the property step can pass', () => {
    expect(validateStep('property', null, COMPLETE, CURRENT_YEAR)).toEqual({
      propertyType: 'required',
    })
    expect(validateStep('property', 'apartment', COMPLETE, CURRENT_YEAR)).toEqual({})
  })

  it('lets occasion and timing stay blank', () => {
    expect(validateStep('occasion', 'apartment', {}, CURRENT_YEAR)).toEqual({})
  })

  it('lets every property detail stay blank once the type is chosen', () => {
    for (const type of PROPERTY_TYPE_IDS) {
      expect(validateStep('property', type, {}, CURRENT_YEAR), type).toEqual({})
    }
  })

  it('still rejects implausible values in optional fields', () => {
    expect(validateStep('property', 'apartment', { livingArea: '3' }, CURRENT_YEAR)).toEqual({
      livingArea: 'min',
    })
  })

  it('accepts a request with only location, type and contact', () => {
    const minimal: Answers = {
      atlasCity: 'nuernberg',
      district: NUREMBERG_DISTRICT,
      salutation: 'ms',
      firstName: 'Anna',
      lastName: 'Bauer',
      email: 'anna@example.de',
      phone: '0911 123456',
      consent: 'yes',
    }
    for (const type of PROPERTY_TYPE_IDS) {
      expect(validateValuation(type, minimal, CURRENT_YEAR), type).toEqual({})
    }
  })

  it('rejects malformed email addresses, a missing phone and an unchecked consent', () => {
    const errors = validateStep(
      'result',
      'apartment',
      { ...COMPLETE, email: 'anna@example', phone: '', consent: '' },
      CURRENT_YEAR,
    )
    expect(errors).toEqual({ email: 'email', phone: 'required', consent: 'required' })
  })

  it('keeps the property address optional', () => {
    const fields = fieldsForStep('result', 'apartment', COMPLETE)
    expect(fields.find((field) => field.id === 'propertyAddress')?.status).toBe('optional')
    expect(validateStep('result', 'apartment', COMPLETE, CURRENT_YEAR)).toEqual({})
  })

  it('rejects construction years far in the future', () => {
    const field = PROPERTY_FIELDS.apartment.find((entry) => entry.id === 'constructionYear')
    const errors = validateFields(field ? [field] : [], { constructionYear: '2099' }, CURRENT_YEAR)
    expect(errors.constructionYear).toBe('futureYear')
  })

  it('accepts a complete request without the marketing consent', () => {
    expect(hasErrors(validateValuation('apartment', COMPLETE, CURRENT_YEAR))).toBe(false)
  })

  it('does not demand fields of another property type', () => {
    // Land braucht nur die Grundstücksfläche — Wohnfläche & Co. sind ausgeblendet.
    const land = { ...COMPLETE, livingArea: '', rooms: '', plotArea: '650' }
    expect(hasErrors(validateValuation('land', land, CURRENT_YEAR))).toBe(false)
  })
})
