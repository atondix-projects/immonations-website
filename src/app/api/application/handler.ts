import { buildApplicationMail } from '@/lib/careers/application-mail'
import { APPLICATION_MAX_BODY_BYTES } from '@/lib/careers/application-options'
import { parseApplication } from '@/lib/careers/application-validation'
import { leadResponse, readGuardedMultipart } from '@/lib/forms/request-guard'
import { buildLeadNotice, leadAuditMailRecipient, leadMailRecipient } from '@/lib/leads/lead-mail'
import { createRequestNumber } from '@/lib/leads/deliver'
import { parseLeadSource } from '@/lib/leads/lead-source'
import { sendConfirmation } from '@/lib/leads/confirmation-mail/send'
import { createConfirmationMailer, createLeadMailer, type LeadMailer } from '@/lib/leads/mailer'

type Channel = 'immonation' | 'atondix' | 'visitor'

function audit(reference: string, channel: Channel, status: string) {
  console.info(JSON.stringify({ event: 'website_application', reference, channel, status }))
}

/**
 * Abrechnungshinweis an Atondix wie bei den übrigen Formularen (Entscheidung 2026-11-22):
 * nur Referenz, keine Bewerberdaten. Ein Fehler hier ändert nichts an der Antwort.
 */
async function notifyAudit(mailer: LeadMailer, teamTo: string, reference: string) {
  const to = leadAuditMailRecipient()
  if (!to || to.toLowerCase() === teamTo.toLowerCase()) {
    audit(reference, 'atondix', 'disabled')
    return
  }
  try {
    // Applications never reach onOffice, so there is no record number to bill against.
    await mailer.send(buildLeadNotice({ to, recordId: null, requestNumber: reference }))
    audit(reference, 'atondix', 'accepted')
  } catch {
    audit(reference, 'atondix', 'failed')
  }
}

function sourceField(value: FormDataEntryValue | null): unknown {
  if (typeof value !== 'string' || !value) return undefined
  try {
    return JSON.parse(value) as unknown
  } catch {
    return undefined
  }
}

/**
 * Bewerbungen gehen bewusst nur per Mail an das Team (`LEAD_MAIL_TO`, sonst info@…) und nicht
 * nach onOffice: Bewerberdaten gehören nicht ins Vertriebs-CRM. Da die Mail der einzige Kanal
 * ist, meldet die Route Erfolg erst, wenn der SMTP-Server sie angenommen hat. Danach folgt
 * der Atondix-Abrechnungshinweis (`LEAD_AUDIT_MAIL_TO`).
 */
export async function handleApplication(
  request: Request,
  mailer: LeadMailer | null,
  confirmationMailer: LeadMailer | null = null,
) {
  const guarded = await readGuardedMultipart(request, 'application', {
    maxBytes: APPLICATION_MAX_BODY_BYTES,
  })
  if ('error' in guarded) return leadResponse(guarded.error)

  const application = await parseApplication(guarded.data)
  if (!application) return leadResponse('invalid')

  if (!mailer) {
    console.error('Application rejected: mail delivery is not configured')
    return leadResponse('not_configured')
  }

  // Same short WEB-… number in the team mail and the billing notice, so both can be matched.
  const reference = createRequestNumber()
  const source = parseLeadSource(sourceField(guarded.data.get('source')))
  const teamTo = leadMailRecipient()
  try {
    await mailer.send(buildApplicationMail(teamTo, reference, application, source))
  } catch {
    audit(reference, 'immonation', 'failed')
    return leadResponse('provider_error')
  }
  audit(reference, 'immonation', 'accepted')
  await Promise.all([
    notifyAudit(mailer, teamTo, reference),
    sendConfirmation(confirmationMailer, {
      kind: 'application',
      locale: application.locale,
      to: application.email,
      name: `${application.firstName} ${application.lastName}`,
      requestNumber: reference,
      position: application.position,
    }).then((status) => audit(reference, 'visitor', status)),
  ])
  return Response.json({ ok: true }, { status: 201 })
}

export async function POST(request: Request) {
  return handleApplication(request, createLeadMailer(), createConfirmationMailer())
}
