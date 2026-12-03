export const ANALYTICS_ENDPOINT = '/api/analytics'

export const LEAD_FORM_TYPES = ['contact', 'valuation', 'search_request', 'callback'] as const
export const CONTACT_POSITIONS = ['header', 'footer', 'content', 'dock'] as const
export type LeadFormType = (typeof LEAD_FORM_TYPES)[number]
type ContactPosition = (typeof CONTACT_POSITIONS)[number]

export type AnalyticsEvent =
  | { kind: 'pageview' }
  | { kind: 'lead_submitted'; formType: LeadFormType }
  | { kind: 'phone_click' | 'email_click'; position: ContactPosition }

const CAMPAIGN_KEYS = ['utm_source', 'utm_medium', 'utm_campaign'] as const
const campaignValues = {
  utm_source: [
    'google_business_profile',
    'instagram',
    'facebook',
    'linkedin',
    'youtube',
    'tiktok',
    'immonation',
  ],
  utm_medium: ['organic', 'social', 'referral', 'email', 'qr'],
  utm_campaign: [
    'profil',
    'immobilienbewertung',
    'immobilienverkauf',
    'suchauftrag',
    'angebote',
    'signatur',
  ],
} satisfies Record<(typeof CAMPAIGN_KEYS)[number], string[]>

export function readCampaign(params: URLSearchParams) {
  const campaign = new URLSearchParams()
  for (const key of CAMPAIGN_KEYS) {
    const value = params.get(key)
    if (value && campaignValues[key].includes(value)) campaign.set(key, value)
  }
  return campaign.toString()
}

export function externalReferrer(raw: string, websiteHostname: string) {
  try {
    const url = new URL(raw)
    const domain = url.hostname.replace(/^www\./, '')
    if (
      !['https:', 'http:'].includes(url.protocol) ||
      domain === websiteHostname.replace(/^www\./, '') ||
      !/^(?:[a-z0-9-]+\.)+[a-z][a-z0-9-]{1,62}$/.test(domain)
    )
      return undefined
    return `https://${domain}`
  } catch {
    return undefined
  }
}

export function isAnalyticsPath(path: string) {
  return (
    path.length <= 160 &&
    /^\/(de|en)(\/[a-z\d][a-z\d-]*)*\/?$/.test(path) &&
    !/^\/(de|en)\/(danke|thank-you|mail-vorschau|mail-preview|seo|preview|api)(\/|$)/.test(path)
  )
}
