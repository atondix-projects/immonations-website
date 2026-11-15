import { leadResponse, readGuardedJson } from '@/lib/forms/request-guard'
import { deliverLead } from '@/lib/leads/deliver'
import { buildLeadMail, sectionFromNotes } from '@/lib/leads/lead-mail'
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
  const locale = input.locale === 'en' ? 'en' : 'de'
  const email =
    typeof input.email === 'string' ? input.email.trim().slice(0, 254).toLowerCase() : ''

  if (!validEmail(email) || input.privacy !== true) return leadResponse('invalid')

  const source = parseLeadSource(input.source)
  const notes = { Kennzeichnung: 'DOWNLOAD-VORLAGEN' }
  return deliverLead(
    { provider, mailer },
    {
      kind: 'download',
      locale,
      address: { Email: email },
      notes,
      consent: { privacy: true },
      source,
    },
    () =>
      buildLeadMail({
        kind: 'download',
        locale,
        contact: { email },
        sections: [sectionFromNotes('Anfrage', notes)],
        source,
      }),
  )
}

export async function POST(request: Request) {
  return handleDownloads(request, createOnOfficeProvider(), createLeadMailer())
}
