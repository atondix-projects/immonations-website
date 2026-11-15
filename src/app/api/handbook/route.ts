import { isSpamName } from '@/lib/forms/content-filter'
import { leadResponse, readGuardedJson } from '@/lib/forms/request-guard'
import { deliverLead } from '@/lib/leads/deliver'
import { buildLeadMail, sectionFromNotes } from '@/lib/leads/lead-mail'
import { parseLeadSource } from '@/lib/leads/lead-source'
import { createLeadMailer, type LeadMailer } from '@/lib/leads/mailer'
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
) {
  const guarded = await readGuardedJson(request, 'handbook')
  if ('error' in guarded) return leadResponse(guarded.error)
  const input = guarded.data
  const locale = input.locale === 'en' ? 'en' : 'de'
  const name = text(input.name, 120)
  const email = text(input.email, 254).toLowerCase()
  const situation = text(input.situation, 20)

  if (
    name.length < 2 ||
    isSpamName(name) ||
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
    { provider, mailer },
    {
      kind: 'handbook',
      locale,
      address: { Name: name, Email: email },
      notes,
      consent: { privacy: true },
      source,
    },
    () =>
      buildLeadMail({
        kind: 'handbook',
        locale,
        contact: { name, email },
        sections: [sectionFromNotes('Anfrage', notes)],
        source,
      }),
  )
}

export async function POST(request: Request) {
  return handleHandbook(request, createOnOfficeProvider(), createLeadMailer())
}
