import { leadResponse, readGuardedJson } from '@/lib/forms/request-guard'
import { createOnOfficeProvider } from '@/lib/onoffice/provider'
import type { OnOfficeProvider } from '@/lib/onoffice/types'

function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

export async function handleDownloads(request: Request, provider: OnOfficeProvider | null) {
  const guarded = await readGuardedJson(request, 'downloads')
  if ('error' in guarded) return leadResponse(guarded.error)
  const input = guarded.data
  const locale = input.locale === 'en' ? 'en' : 'de'
  const email =
    typeof input.email === 'string' ? input.email.trim().slice(0, 254).toLowerCase() : ''

  if (!validEmail(email) || input.privacy !== true) return leadResponse('invalid')
  if (!provider) return leadResponse('not_configured')

  try {
    const receipt = await provider.submitLead({
      kind: 'download',
      locale,
      address: { Email: email },
      notes: { Kennzeichnung: 'DOWNLOAD-VORLAGEN' },
      consent: { privacy: true },
    })
    return Response.json({ ok: true, receiptId: receipt.recordId }, { status: 201 })
  } catch {
    return leadResponse('provider_error')
  }
}

export async function POST(request: Request) {
  return handleDownloads(request, createOnOfficeProvider())
}
