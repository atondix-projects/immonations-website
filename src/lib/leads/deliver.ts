import { leadResponse } from '@/lib/forms/request-guard'
import type { OnOfficeLeadInput, OnOfficeProvider } from '@/lib/onoffice/types'
import type { LeadMail } from './lead-mail'
import type { LeadMailer } from './mailer'

export type LeadChannels = {
  readonly provider: OnOfficeProvider | null
  readonly mailer: LeadMailer | null
}

/**
 * Gibt eine geprüfte Anfrage an beide Kanäle weiter: onOffice und Lead-Mail.
 *
 * onOffice entscheidet über Erfolg oder Fehler der Antwort, so wie bisher. Die Mail
 * geht danach hinterher; scheitert sie, wird das protokolliert, die Anfrage gilt aber
 * als angekommen — sie liegt ja in onOffice. Die Mail wird erst gebaut, wenn ein
 * Mailer da ist (`buildMail` ist deshalb eine Funktion): Das Bewertungs-PDF entsteht
 * so nur, wenn es auch verschickt wird.
 */
export async function deliverLead(
  channels: LeadChannels,
  lead: OnOfficeLeadInput,
  buildMail: () => LeadMail | Promise<LeadMail>,
): Promise<Response> {
  if (!channels.provider) {
    console.error('Lead rejected: onOffice is not configured', { kind: lead.kind })
    return leadResponse('not_configured')
  }

  let recordId: string
  try {
    recordId = (await channels.provider.submitLead(lead)).recordId
  } catch (error) {
    // Nur Art und Fehlertext — keine Kontaktdaten ins Log.
    console.error('Lead failed: onOffice rejected or was unreachable', {
      kind: lead.kind,
      error: (error instanceof Error ? error.message : String(error)).slice(0, 200),
    })
    return leadResponse('provider_error')
  }

  if (channels.mailer) {
    try {
      await channels.mailer.send(await buildMail())
    } catch {
      console.error('Lead mail failed; the lead is stored in onOffice', {
        kind: lead.kind,
      })
    }
  }

  return Response.json({ ok: true, receiptId: recordId }, { status: 201 })
}
