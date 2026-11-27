import { contactTopicNotes, isContactTopic } from '@/lib/forms/contact-topics'
import { parseContactIdentity } from '@/lib/forms/contact-identity'
import { isSpamText } from '@/lib/forms/content-filter'
import { leadResponse, readGuardedJson } from '@/lib/forms/request-guard'
import { deliverLead } from '@/lib/leads/deliver'
import { parseLeadSource } from '@/lib/leads/lead-source'
import { createConfirmationMailer, createLeadMailer, type LeadMailer } from '@/lib/leads/mailer'
import { createOnOfficeProvider } from '@/lib/onoffice/provider'
import type { OnOfficeProvider } from '@/lib/onoffice/types'

function text(value: unknown, maxLength: number) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
}

function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

export async function handleContact(
  request: Request,
  provider: OnOfficeProvider | null,
  mailer: LeadMailer | null = null,
  confirmationMailer: LeadMailer | null = null,
) {
  const guarded = await readGuardedJson(request, 'contact')
  if ('error' in guarded) return leadResponse(guarded.error)
  const input = guarded.data
  const locale = input.locale === 'en' ? 'en' : 'de'
  const identity = parseContactIdentity(input)
  const email = text(input.email, 254).toLowerCase()
  const phone = text(input.phone, 40)
  const propertyReference = text(input.propertyReference, 65)
  const topic = input.topic
  const message = text(input.message, 4000)
  if (
    !identity ||
    !validEmail(email) ||
    (propertyReference.length > 0 &&
      (!/^[a-zA-Z0-9_-]{1,64}$/.test(propertyReference) || !phone)) ||
    !isContactTopic(topic) ||
    message.length < 5 ||
    input.privacy !== true ||
    isSpamText(message)
  ) {
    return leadResponse('invalid')
  }

  const source = parseLeadSource(input.source)
  const notes = { ...contactTopicNotes(topic), Nachricht: message }
  return deliverLead(
    { provider, mailer, confirmationMailer },
    {
      kind: 'contact',
      locale,
      address: { ...identity, Email: email, ...(phone ? { Telefon1: phone } : {}) },
      notes,
      consent: { contact: true },
      source,
    },
    undefined,
    { kind: topic === 'new-build' ? 'new-build' : 'contact' },
  )
}

export async function POST(request: Request) {
  return handleContact(
    request,
    createOnOfficeProvider(),
    createLeadMailer(),
    createConfirmationMailer(),
  )
}
