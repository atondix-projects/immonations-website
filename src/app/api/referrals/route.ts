import { isSpamName, isSpamText } from '@/lib/forms/content-filter'
import { leadResponse, readGuardedJson } from '@/lib/forms/request-guard'
import { deliverLead } from '@/lib/leads/deliver'
import { buildLeadMail, sectionFromNotes } from '@/lib/leads/lead-mail'
import { parseLeadSource } from '@/lib/leads/lead-source'
import { createLeadMailer, type LeadMailer } from '@/lib/leads/mailer'
import { createOnOfficeProvider } from '@/lib/onoffice/provider'
import type { OnOfficeProvider } from '@/lib/onoffice/types'

const PROPERTY_TYPES = {
  house: 'Haus',
  apartment: 'Wohnung',
  'apartment-building': 'Mehrfamilienhaus',
  land: 'Grundstück',
  other: 'Sonstiges',
} as const

const TIMELINES = {
  now: 'So bald wie möglich',
  'three-months': 'Innerhalb von 3 Monaten',
  'six-months': 'Innerhalb von 6 Monaten',
  later: 'Später',
  unknown: 'Noch nicht bekannt',
} as const

function text(value: unknown, maxLength: number) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
}

function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

function isKey<T extends object>(table: T, value: string): value is Extract<keyof T, string> {
  return Object.hasOwn(table, value)
}

export async function handleReferral(
  request: Request,
  provider: OnOfficeProvider | null,
  mailer: LeadMailer | null = null,
) {
  const guarded = await readGuardedJson(request, 'referral')
  if ('error' in guarded) return leadResponse(guarded.error)
  const input = guarded.data
  const locale = input.locale === 'en' ? 'en' : 'de'
  const name = text(input.name, 100)
  const email = text(input.email, 254).toLowerCase()
  const phone = text(input.phone, 40)
  const propertyType = text(input.propertyType, 30)
  const location = text(input.location, 120)
  const timeline = text(input.timeline, 30)
  const note = text(input.note, 1000)

  if (
    name.length < 2 ||
    !validEmail(email) ||
    phone.length < 5 ||
    location.length < 2 ||
    !isKey(PROPERTY_TYPES, propertyType) ||
    !isKey(TIMELINES, timeline) ||
    input.ownerConsent !== 'yes' ||
    input.privacy !== 'yes' ||
    isSpamName(name) ||
    isSpamName(location) ||
    isSpamText(note)
  ) {
    return leadResponse('invalid')
  }

  const source = parseLeadSource(input.source)
  const notes = {
    Kennzeichnung: 'TIPPGEBER',
    Objektart: PROPERTY_TYPES[propertyType],
    'Ort / PLZ': location,
    Zeitrahmen: TIMELINES[timeline],
    ...(note ? { Hinweis: note } : {}),
  }
  return deliverLead(
    { provider, mailer },
    {
      kind: 'referral',
      locale,
      address: { Name: name, Email: email, Telefon1: phone },
      notes,
      consent: { privacy: true, ownerInformed: true },
      source,
    },
    () =>
      buildLeadMail({
        kind: 'referral',
        locale,
        contact: { name, email, phone },
        sections: [sectionFromNotes('Empfehlung', notes)],
        source,
      }),
  )
}

export async function POST(request: Request) {
  return handleReferral(request, createOnOfficeProvider(), createLeadMailer())
}
