import { randomBytes, randomUUID } from 'node:crypto'
import { leadResponse } from '@/lib/forms/request-guard'
import type { OnOfficeLeadInput, OnOfficeProvider } from '@/lib/onoffice/types'
import {
  buildLeadNotice,
  buildTeamLeadMail,
  leadAuditMailRecipient,
  leadMailRecipient,
  type LeadMail,
  type LeadMailSection,
} from './lead-mail'
import type { ConfirmationKind } from './confirmation-mail/copy'
import { sendConfirmation, type ConfirmationResult } from './confirmation-mail/send'
import type { LeadMailer } from './mailer'

type LeadChannels = {
  readonly provider: OnOfficeProvider | null
  readonly mailer: LeadMailer | null
  /** Absender für Eingangsbestätigungen an Besucher (`createConfirmationMailer`). */
  readonly confirmationMailer?: LeadMailer | null
}

/** Welche Eingangsbestätigung der Besucher bekommt; ohne Angabe bekommt er keine. */
export type LeadConfirmation = { readonly kind: ConfirmationKind }

type MailChannel = 'immonation' | 'atondix'
type MailResult = 'accepted' | 'failed' | 'disabled' | 'shared'

const REQUEST_NUMBER_ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'

/** Short, human-readable request number shared by the team mail and the billing notice. */
export function createRequestNumber(): string {
  const code = Array.from(randomBytes(8), (byte) => REQUEST_NUMBER_ALPHABET.charAt(byte % 32))
  return `WEB-${code.join('')}`
}

function audit(
  reference: string,
  channel: 'received' | MailChannel | 'visitor',
  status: 'open' | MailResult | ConfirmationResult,
) {
  console.info(JSON.stringify({ event: 'website_lead', reference, channel, status }))
}

async function notify(
  mailer: LeadMailer | null,
  channel: MailChannel,
  to: string | undefined,
  reference: string,
  buildMail: (to: string) => LeadMail,
) {
  if (!mailer || !to) {
    audit(reference, channel, 'disabled')
    return
  }
  try {
    await mailer.send(buildMail(to))
    audit(reference, channel, 'accepted')
  } catch {
    audit(reference, channel, 'failed')
  }
}

export async function deliverLead(
  channels: LeadChannels,
  lead: OnOfficeLeadInput,
  teamMailDetails?: readonly LeadMailSection[],
  confirmation?: LeadConfirmation,
): Promise<Response> {
  if (!channels.provider) {
    console.error('Lead rejected: onOffice is not configured', { kind: lead.kind })
    return leadResponse('not_configured')
  }

  const reference = randomUUID()
  const requestNumber = createRequestNumber()
  let recordId: string
  try {
    recordId = (await channels.provider.submitLead({ ...lead, reference, requestNumber })).recordId
  } catch {
    console.error('Lead failed: onOffice rejected or was unreachable', { kind: lead.kind })
    return leadResponse('provider_error')
  }

  audit(reference, 'received', 'open')
  const teamTo = leadMailRecipient()
  const auditTo = leadAuditMailRecipient()
  const sharedMailbox = teamTo.toLowerCase() === auditTo?.toLowerCase()
  await Promise.all([
    sharedMailbox
      ? audit(reference, 'immonation', 'shared')
      : notify(channels.mailer, 'immonation', teamTo, reference, (to) =>
          buildTeamLeadMail(to, lead, teamMailDetails),
        ),
    notify(channels.mailer, 'atondix', auditTo, reference, (to) =>
      buildLeadNotice({ to, recordId, requestNumber }),
    ),
    confirmation
      ? sendConfirmation(channels.confirmationMailer, {
          kind: confirmation.kind,
          locale: lead.locale,
          to: lead.address.Email,
          name: [lead.address.Vorname, lead.address.Name].filter(Boolean).join(' '),
          requestNumber,
        }).then((status) => audit(reference, 'visitor', status))
      : undefined,
  ])
  return Response.json({ ok: true, receiptId: recordId }, { status: 201 })
}
