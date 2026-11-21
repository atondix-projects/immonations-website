import { randomUUID } from 'node:crypto'
import { leadResponse } from '@/lib/forms/request-guard'
import type { OnOfficeLeadInput, OnOfficeProvider } from '@/lib/onoffice/types'
import { buildLeadNotice, leadAuditMailRecipient, leadMailRecipient } from './lead-mail'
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
) {
  if (!mailer || !to) {
    audit(reference, channel, 'disabled')
    return
  }
  try {
    await mailer.send(buildLeadNotice({ reference, channel, to }))
    audit(reference, channel, 'accepted')
  } catch {
    audit(reference, channel, 'failed')
  }
}

export async function deliverLead(
  channels: LeadChannels,
  lead: OnOfficeLeadInput,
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
  await Promise.all([
    notify(channels.mailer, 'immonation', leadMailRecipient(), reference),
    notify(channels.mailer, 'atondix', leadAuditMailRecipient(), reference),
  ])
  return Response.json({ ok: true, receiptId: recordId }, { status: 201 })
}
