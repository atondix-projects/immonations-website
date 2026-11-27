import { leadResponse, readGuardedJson } from '@/lib/forms/request-guard'
import { parseSearchRequest, searchRequestNotes } from '@/lib/forms/search-request'
import { deliverLead } from '@/lib/leads/deliver'
import { renderLeadPdf } from '@/lib/leads/lead-pdf'
import { leadFieldRows } from '@/lib/leads/lead-presentation'
import { leadSourceLines, parseLeadSource } from '@/lib/leads/lead-source'
import { createConfirmationMailer, createLeadMailer, type LeadMailer } from '@/lib/leads/mailer'
import { createOnOfficeProvider } from '@/lib/onoffice/provider'
import type { OnOfficeLeadAttachment, OnOfficeProvider } from '@/lib/onoffice/types'

// TODO(onOffice): write a real Suchprofil (search criteria linked to the address) instead of a
// note-lead. Tracked in TODO.md, "Production data and conversions".
export async function handleSearchRequest(
  request: Request,
  provider: OnOfficeProvider | null,
  mailer: LeadMailer | null = null,
  confirmationMailer: LeadMailer | null = null,
) {
  const guarded = await readGuardedJson(request, 'search-request')
  if ('error' in guarded) return leadResponse(guarded.error)
  const search = parseSearchRequest(guarded.data)
  if (!search) return leadResponse('invalid')

  const source = parseLeadSource(guarded.data.source)
  const notes = searchRequestNotes(search)
  const address = {
    ...search.identity,
    Email: search.email,
    ...(search.phone ? { Telefon1: search.phone } : {}),
  }
  const consent = { contact: true }
  let attachment: OnOfficeLeadAttachment | undefined
  if (provider) {
    const receivedAt = new Date()
    const criteria = leadFieldRows(notes).filter(([label]) => label !== 'Kennzeichnung')
    try {
      const content = await renderLeadPdf(
        {
          title: 'Suchauftrag',
          name: `${search.identity.Vorname} ${search.identity.Name}`,
          receivedAt,
        },
        (writer) => {
          writer.rows({ title: 'Kontakt', rows: leadFieldRows(address) })
          writer.rows({ title: 'Suchkriterien', rows: criteria })
          writer.rows({ title: 'Einwilligungen', rows: leadFieldRows(consent) })
          writer.rows({
            title: 'Herkunft',
            rows: [
              ['Sprache der Website', search.locale === 'en' ? 'Englisch' : 'Deutsch'],
              ...leadSourceLines(source),
            ],
          })
        },
      )
      const day = receivedAt.toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' })
      attachment = { filename: `Suchauftrag-${day}.pdf`, content }
    } catch {
      console.error('Lead attachment failed: PDF generation', { kind: 'search-request' })
    }
  }
  return deliverLead(
    { provider, mailer, confirmationMailer },
    {
      kind: 'search-request',
      locale: search.locale,
      address,
      notes,
      consent,
      source,
      attachment,
    },
    undefined,
    { kind: 'search-request' },
  )
}

export async function POST(request: Request) {
  return handleSearchRequest(
    request,
    createOnOfficeProvider(),
    createLeadMailer(),
    createConfirmationMailer(),
  )
}
