import { parseContactIdentity } from '@/lib/forms/contact-identity'
import { leadResponse, readGuardedJson } from '@/lib/forms/request-guard'
import { deliverLead } from '@/lib/leads/deliver'
import { parseLeadSource } from '@/lib/leads/lead-source'
import { createConfirmationMailer, createLeadMailer, type LeadMailer } from '@/lib/leads/mailer'
import { createOnOfficeProvider } from '@/lib/onoffice/provider'
import type { OnOfficeProvider } from '@/lib/onoffice/types'

const SITUATIONS = {
  planning: 'Plant einen Verkauf',
  preparing: 'Bereitet einen Verkauf vor',
  informing: 'Möchte sich zunächst informieren',
} as const

function text(value: unknown, maxLength: number) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
}

function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

export async function handleHandbook(
  request: Request,
  provider: OnOfficeProvider | null,
  mailer: LeadMailer | null = null,
  confirmationMailer: LeadMailer | null = null,
) {
  const guarded = await readGuardedJson(request, 'handbook')
  if ('error' in guarded) return leadResponse(guarded.error)
  const input = guarded.data
  const locale = input.locale === 'en' ? 'en' : 'de'
  const identity = parseContactIdentity(input)
  const email = text(input.email, 254).toLowerCase()
  const situation = text(input.situation, 20)

  if (
    !identity ||
    !validEmail(email) ||
    !Object.hasOwn(SITUATIONS, situation) ||
    input.privacy !== true
  ) {
    return leadResponse('invalid')
  }

  const source = parseLeadSource(input.source)
  const notes = {
    Kennzeichnung: 'HANDBUCH',
    Situation: SITUATIONS[situation as keyof typeof SITUATIONS],
  }
  return deliverLead(
    { provider, mailer, confirmationMailer },
    {
      kind: 'handbook',
      locale,
      address: { ...identity, Email: email },
      notes,
      consent: { privacy: true },
      source,
    },
    undefined,
    { kind: 'handbook' },
  )
}

export async function POST(request: Request) {
  return handleHandbook(
    request,
    createOnOfficeProvider(),
    createLeadMailer(),
    createConfirmationMailer(),
  )
}
