import { CONTACT_TOPICS, contactTopicNotes, isContactTopic } from '@/lib/forms/contact-topics'
import { isSpamName, isSpamText } from '@/lib/forms/content-filter'
import { leadResponse, readGuardedJson } from '@/lib/forms/request-guard'
import { deliverLead } from '@/lib/leads/deliver'
import { buildLeadMail, sectionFromNotes } from '@/lib/leads/lead-mail'
import { parseLeadSource } from '@/lib/leads/lead-source'
import { createLeadMailer, type LeadMailer } from '@/lib/leads/mailer'
import { createOnOfficeProvider } from '@/lib/onoffice/provider'
import type { OnOfficeProvider } from '@/lib/onoffice/types'

function text(value: unknown, maxLength: number) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
}

function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

/** Formularbezeichnung in der Lead-Mail: Neubau und Karriere laufen über dieses Formular. */
const MAIL_LABELS: Partial<Record<keyof typeof CONTACT_TOPICS, string>> = {
  'new-build': 'Neubau-Anfrage',
  career: 'Bewerbung / Karriere',
}

export async function handleContact(
  request: Request,
  provider: OnOfficeProvider | null,
  mailer: LeadMailer | null = null,
) {
  const guarded = await readGuardedJson(request, 'contact')
  if ('error' in guarded) return leadResponse(guarded.error)
  const input = guarded.data
  const locale = input.locale === 'en' ? 'en' : 'de'
  const name = text(input.name, 120)
  const email = text(input.email, 254).toLowerCase()
  const phone = text(input.phone, 40)
  const topic = input.topic
  const message = text(input.message, 4000)
  if (
    name.length < 2 ||
    !validEmail(email) ||
    !isContactTopic(topic) ||
    message.length < 5 ||
    input.privacy !== true ||
    isSpamName(name) ||
    isSpamText(message)
  ) {
    return leadResponse('invalid')
  }

  const source = parseLeadSource(input.source)
  const notes = { ...contactTopicNotes(topic), Nachricht: message }
  return deliverLead(
    { provider, mailer },
    {
      kind: 'contact',
      locale,
      address: { Name: name, Email: email, ...(phone ? { Telefon1: phone } : {}) },
      notes,
      consent: { contact: true },
      source,
    },
    () =>
      buildLeadMail({
        kind: 'contact',
        label: MAIL_LABELS[topic],
        locale,
        contact: { name, email, phone },
        sections: [sectionFromNotes('Anfrage', notes)],
        source,
      }),
  )
}

export async function POST(request: Request) {
  return handleContact(request, createOnOfficeProvider(), createLeadMailer())
}
