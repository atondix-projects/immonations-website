import { leadResponse, readGuardedJson } from '@/lib/forms/request-guard'
import { parseSearchRequest, searchRequestNotes } from '@/lib/forms/search-request'
import { createOnOfficeProvider } from '@/lib/onoffice/provider'
import type { OnOfficeProvider } from '@/lib/onoffice/types'

// TODO(onOffice): write a real Suchprofil (search criteria linked to the address) instead of a
// note-lead. Tracked in TODO.md, "Production data and conversions".
export async function handleSearchRequest(request: Request, provider: OnOfficeProvider | null) {
  const guarded = await readGuardedJson(request, 'search-request')
  if ('error' in guarded) return leadResponse(guarded.error)
  const search = parseSearchRequest(guarded.data)
  if (!search) return leadResponse('invalid')
  if (!provider) return leadResponse('not_configured')

  try {
    const receipt = await provider.submitLead({
      kind: 'search-request',
      locale: search.locale,
      address: {
        Name: search.name,
        Email: search.email,
        ...(search.phone ? { Telefon1: search.phone } : {}),
      },
      notes: searchRequestNotes(search),
      consent: { contact: true },
    })
    return Response.json({ ok: true, receiptId: receipt.recordId }, { status: 201 })
  } catch {
    return leadResponse('provider_error')
  }
}

export async function POST(request: Request) {
  return handleSearchRequest(request, createOnOfficeProvider())
}
