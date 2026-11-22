import { describe, expect, it } from 'vitest'
import { OTHER_CITY, resolveLocation, type ResolvedLocation } from '@/lib/valuation/location'
import { toOnOfficeLead } from '@/lib/valuation/onoffice'
import type { Answers } from '@/lib/valuation/types'

/**
 * Vertragstest für die onOffice-Abbildung der Bewertungsanfrage.
 *
 * Die Abbildung überträgt nichts — sie erzeugt nur den Datensatz. Getestet
 * wird deshalb ausschließlich die Form der Ausgabe.
 */

const APARTMENT: Answers = {
  atlasCity: 'nuernberg',
  district: 'St. Johannis',
  livingArea: '80',
  rooms: '3',
  constructionYear: '1995',
  condition: 'maintained',
  occasion: 'inheritance',
  timing: 'within-3-months',
  salutation: 'ms',
  firstName: 'Anna',
  lastName: 'Bauer',
  email: 'anna.bauer@example.de',
  phone: '0911 1234567',
  consent: 'yes',
}

function locationOf(answers: Answers): ResolvedLocation {
  const location = resolveLocation(answers)
  if (!location) throw new Error('expected a resolvable location')
  return location
}

describe('onOffice handover mapping', () => {
  it('maps contact details onto address master data — without the property location', () => {
    const lead = toOnOfficeLead('apartment', APARTMENT, locationOf(APARTMENT))
    expect(lead.address).toEqual({
      Anrede: 'Frau',
      Vorname: 'Anna',
      Name: 'Bauer',
      Email: 'anna.bauer@example.de',
      Telefon1: '0911 1234567',
    })
  })

  it('maps object details and the district onto estate master data', () => {
    const lead = toOnOfficeLead('apartment', APARTMENT, locationOf(APARTMENT))
    expect(lead.estate).toMatchObject({
      objektart: 'wohnung',
      ort: 'Nürnberg',
      regionaler_zusatz: 'St. Johannis',
      wohnflaeche: '80',
      anzahl_zimmer: '3',
      baujahr: '1995',
      zustand: 'gepflegt',
    })
  })

  it('keeps occasion, timing and online range out of the master data', () => {
    const lead = toOnOfficeLead('apartment', APARTMENT, locationOf(APARTMENT), '300000–360000 EUR')
    expect(lead.notes).toEqual({
      anlass: 'inheritance',
      zeithorizont: 'within-3-months',
      online_spanne: '300000–360000 EUR',
    })
    expect(lead.estate.anlass).toBeUndefined()
    expect(lead.address.anlass).toBeUndefined()
  })

  it('takes postcode and town as typed for a location outside the atlas', () => {
    const other = { ...APARTMENT, atlasCity: OTHER_CITY, postcode: '91522', city: 'Ansbach' }
    const lead = toOnOfficeLead('house', other, locationOf(other))
    expect(lead.estate).toMatchObject({ objektart: 'haus', plz: '91522', ort: 'Ansbach' })
    expect(lead.estate.regionaler_zusatz).toBeUndefined()
    expect(lead.notes.online_spanne).toBeUndefined()
  })

  it('records both consents separately', () => {
    const location = locationOf(APARTMENT)
    expect(toOnOfficeLead('apartment', APARTMENT, location).consent).toEqual({
      valuationContact: true,
      marketing: false,
    })
    expect(
      toOnOfficeLead('apartment', { ...APARTMENT, marketingConsent: 'yes' }, location).consent,
    ).toEqual({ valuationContact: true, marketing: true })
  })

  it('drops values of a previously chosen property type', () => {
    // Erst Wohnung mit Wohnfläche, dann auf Grundstück gewechselt.
    const lead = toOnOfficeLead('land', { ...APARTMENT, plotArea: '650' }, locationOf(APARTMENT))
    expect(lead.estate).toMatchObject({ objektart: 'grundstueck', grundstuecksflaeche: '650' })
    expect(lead.estate.wohnflaeche).toBeUndefined()
    expect(lead.estate.anzahl_zimmer).toBeUndefined()
  })

  it('omits empty fields instead of writing blanks', () => {
    const lead = toOnOfficeLead(
      'apartment',
      { ...APARTMENT, phone: '', constructionYear: '' },
      locationOf(APARTMENT),
    )
    expect(Object.values(lead.address).every((value) => value !== '')).toBe(true)
    expect(Object.values(lead.estate).every((value) => value !== '')).toBe(true)
    expect(lead.address.Telefon1).toBeUndefined()
    expect(lead.estate.baujahr).toBeUndefined()
  })
})
