import { parseContactIdentity } from '@/lib/forms/contact-identity'
import { isSpamName, isSpamText } from '@/lib/forms/content-filter'
import { leadResponse, readGuardedJson } from '@/lib/forms/request-guard'
import { deliverLead } from '@/lib/leads/deliver'
import type { LeadMailSection } from '@/lib/leads/lead-mail'
import { leadSourceLines, parseLeadSource } from '@/lib/leads/lead-source'
import { createConfirmationMailer, createLeadMailer, type LeadMailer } from '@/lib/leads/mailer'
import { createOnOfficeProvider } from '@/lib/onoffice/provider'
import type { OnOfficeLeadAttachment, OnOfficeProvider } from '@/lib/onoffice/types'
import { estimateValue } from '@/lib/valuation/estimate'
import { propertyHighlights } from '@/lib/valuation/highlights'
import { resolveLocation } from '@/lib/valuation/location'
import { toOnOfficeLead } from '@/lib/valuation/onoffice'
import { buildValuationReport, reportMailSections } from '@/lib/valuation/report'
import { renderValuationPdf, valuationPdfFilename } from '@/lib/valuation/report-pdf'
import { isPropertyTypeId, type Answers } from '@/lib/valuation/types'
import { hasErrors, validateValuation } from '@/lib/valuation/validation'

export async function handleValuation(
  request: Request,
  provider: OnOfficeProvider | null,
  mailer: LeadMailer | null = null,
  confirmationMailer: LeadMailer | null = null,
) {
  const guarded = await readGuardedJson(request, 'valuation')
  if ('error' in guarded) return leadResponse(guarded.error)
  const propertyType = guarded.data.propertyType
  const rawAnswers = guarded.data.answers
  if (!isPropertyTypeId(propertyType) || !rawAnswers || typeof rawAnswers !== 'object') {
    return leadResponse('invalid')
  }
  const answers = rawAnswers as Answers
  const location = resolveLocation(answers)
  const spamText = Object.values(answers).some(
    (value) => typeof value === 'string' && (isSpamName(value) || isSpamText(value)),
  )
  if (
    !location ||
    !parseContactIdentity(answers) ||
    spamText ||
    hasErrors(validateValuation(propertyType, answers))
  ) {
    return leadResponse('invalid')
  }

  const locale = guarded.data.locale === 'en' ? 'en' : 'de'
  const source = parseLeadSource(guarded.data.source)
  // Interne Atlas-Spanne fürs Team — der Browser zeigt sie nicht und liefert sie nicht mit.
  const estimate = estimateValue(propertyType, location, answers)
  const onlineRange = estimate.kind === 'range' ? `${estimate.low}–${estimate.high} EUR` : undefined
  const mapped = toOnOfficeLead(propertyType, answers, location, onlineRange)
  let attachment: OnOfficeLeadAttachment | undefined
  let teamMailDetails: readonly LeadMailSection[] | undefined
  if (provider) {
    try {
      const report = buildValuationReport({
        propertyType,
        answers,
        location,
        estimate,
        highlights: propertyHighlights(propertyType, location, answers),
        locale,
      })
      teamMailDetails = reportMailSections(report)
      attachment = {
        filename: valuationPdfFilename(report),
        content: await renderValuationPdf(report, {
          title: 'Herkunft',
          rows: leadSourceLines(source),
        }),
      }
    } catch {
      console.error('Lead attachment failed: valuation PDF generation')
    }
  }

  return deliverLead(
    { provider, mailer, confirmationMailer },
    {
      kind: 'valuation',
      locale,
      address: mapped.address,
      estate: mapped.estate,
      notes: mapped.notes,
      consent: mapped.consent,
      source,
      attachment,
      noteSections: teamMailDetails,
    },
    teamMailDetails,
    { kind: 'valuation' },
  )
}

export async function POST(request: Request) {
  return handleValuation(
    request,
    createOnOfficeProvider(),
    createLeadMailer(),
    createConfirmationMailer(),
  )
}
