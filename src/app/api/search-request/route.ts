import { leadResponse, readGuardedJson } from '@/lib/forms/request-guard'
import { parseSearchRequest, searchRequestNotes } from '@/lib/forms/search-request'
import { deliverLead } from '@/lib/leads/deliver'
import { buildLeadMail, sectionFromNotes } from '@/lib/leads/lead-mail'
import { parseLeadSource } from '@/lib/leads/lead-source'
import { createLeadMailer, type LeadMailer } from '@/lib/leads/mailer'
import { createOnOfficeProvider } from '@/lib/onoffice/provider'
import type { OnOfficeProvider } from '@/lib/onoffice/types'

// TODO(onOffice): write a real Suchprofil (search criteria linked to the address) instead of a
// note-lead. Tracked in TODO.md, "Production data and conversions".
export async function handleSearchRequest(
  request: Request,
  provider: OnOfficeProvider | null,
  mailer: LeadMailer | null = null,
) {
  const guarded = await readGuardedJson(request, 'search-request')
  if ('error' in guarded) return leadResponse(guarded.error)
  const search = parseSearchRequest(guarded.data)
  if (!search) return leadResponse('invalid')

  const source = parseLeadSource(guarded.data.source)
  const notes = searchRequestNotes(search)
  return deliverLead(
    { provider, mailer },
    {
      kind: 'search-request',
      locale: search.locale,
      address: {
        Name: search.name,
        Email: search.email,
        ...(search.phone ? { Telefon1: search.phone } : {}),
      },
      notes,
      consent: { contact: true },
      source,
    },
    () =>
      buildLeadMail({
        kind: 'search-request',
        locale: search.locale,
        contact: { name: search.name, email: search.email, phone: search.phone },
        sections: [sectionFromNotes('Suchprofil', notes)],
        source,
      }),
  )
}

export async function POST(request: Request) {
  return handleSearchRequest(request, createOnOfficeProvider(), createLeadMailer())
}
