import { parseContactIdentity } from '@/lib/forms/contact-identity'
import { leadResponse, readGuardedJson } from '@/lib/forms/request-guard'
import { deliverLead } from '@/lib/leads/deliver'
import { parseLeadSource } from '@/lib/leads/lead-source'
import { createLeadMailer, type LeadMailer } from '@/lib/leads/mailer'
import { createOnOfficeProvider } from '@/lib/onoffice/provider'
import type { OnOfficeProvider } from '@/lib/onoffice/types'

function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

export async function handleDownloads(
  request: Request,
  provider: OnOfficeProvider | null,
  mailer: LeadMailer | null = null,
) {
  const guarded = await readGuardedJson(request, 'downloads')
  if ('error' in guarded) return leadResponse(guarded.error)
  const input = guarded.data
  const identity = parseContactIdentity(input)
  const locale = input.locale === 'en' ? 'en' : 'de'
  const email =
    typeof input.email === 'string' ? input.email.trim().slice(0, 254).toLowerCase() : ''

  if (!identity || !validEmail(email) || input.privacy !== true) return leadResponse('invalid')

  const source = parseLeadSource(input.source)
  const notes = { Kennzeichnung: 'DOWNLOAD-VORLAGEN' }
  return deliverLead(
    { provider, mailer },
    {
      kind: 'download',
      locale,
      address: { ...identity, Email: email },
      notes,
      consent: { privacy: true },
      source,
    },
  )
}

export async function POST(request: Request) {
  return handleDownloads(request, createOnOfficeProvider(), createLeadMailer())
}
