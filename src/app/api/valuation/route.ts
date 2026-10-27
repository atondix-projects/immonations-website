import { isSpamName, isSpamText } from '@/lib/forms/content-filter'
import { leadResponse, readGuardedJson } from '@/lib/forms/request-guard'
import { createOnOfficeProvider } from '@/lib/onoffice/provider'
import type { OnOfficeProvider } from '@/lib/onoffice/types'
import { estimateValue } from '@/lib/valuation/estimate'
import { resolveLocation } from '@/lib/valuation/location'
import { toOnOfficeLead } from '@/lib/valuation/onoffice'
import { isPropertyTypeId, type Answers } from '@/lib/valuation/types'
import { hasErrors, validateValuation } from '@/lib/valuation/validation'

export async function handleValuation(request: Request, provider: OnOfficeProvider | null) {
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
  if (!location || spamText || hasErrors(validateValuation(propertyType, answers))) {
    return leadResponse('invalid')
  }
  if (!provider) return leadResponse('not_configured')

  // Die Spanne wird serverseitig neu berechnet — der Browser liefert sie nicht mit.
  const estimate = estimateValue(propertyType, location, answers)
  const onlineRange = estimate.kind === 'range' ? `${estimate.low}–${estimate.high} EUR` : undefined
  const mapped = toOnOfficeLead(propertyType, answers, location, onlineRange)
  try {
    const receipt = await provider.submitLead({
      kind: 'valuation',
      locale: guarded.data.locale === 'en' ? 'en' : 'de',
      address: mapped.address,
      estate: mapped.estate,
      notes: mapped.notes,
      consent: mapped.consent,
    })
    return Response.json({ ok: true, receiptId: receipt.recordId }, { status: 201 })
  } catch {
    return leadResponse('provider_error')
  }
}

export async function POST(request: Request) {
  return handleValuation(request, createOnOfficeProvider())
}
