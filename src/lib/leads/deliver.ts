import { randomUUID } from 'node:crypto'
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
import type { LeadMailer } from './mailer'

type LeadChannels = {
  readonly provider: OnOfficeProvider | null
  readonly mailer: LeadMailer | null
}

type MailChannel = 'immonation' | 'atondix'
type MailResult = 'accepted' | 'failed' | 'disabled'

function audit(reference: string, channel: 'received' | MailChannel, status: 'open' | MailResult) {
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
): Promise<Response> {
  if (!channels.provider) {
    console.error('Lead rejected: onOffice is not configured', { kind: lead.kind })
    return leadResponse('not_configured')
  }

  const reference = randomUUID()
  let recordId: string
  try {
    recordId = (await channels.provider.submitLead({ ...lead, reference })).recordId
  } catch {
    console.error('Lead failed: onOffice rejected or was unreachable', { kind: lead.kind })
    return leadResponse('provider_error')
  }

  audit(reference, 'received', 'open')
  const teamTo = leadMailRecipient()
  const auditTo = leadAuditMailRecipient()
  const distinctTeamTo = teamTo.toLowerCase() === auditTo?.toLowerCase() ? undefined : teamTo
  await Promise.all([
    notify(channels.mailer, 'immonation', distinctTeamTo, reference, (to) =>
      buildTeamLeadMail(to, reference, lead, teamMailDetails),
    ),
    notify(channels.mailer, 'atondix', auditTo, reference, (to) =>
      buildLeadNotice({ reference, to }),
    ),
  ])
  return Response.json({ ok: true, receiptId: recordId }, { status: 201 })
}
