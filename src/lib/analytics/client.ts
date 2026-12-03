import { getStatisticsConsent } from '@/lib/consent/store'
import {
  ANALYTICS_ENDPOINT,
  externalReferrer,
  isAnalyticsPath,
  readCampaign,
  type AnalyticsEvent,
  type LeadFormType,
} from './events'

const acceptedResponses = new WeakSet<Response>()
let sentPageview = false

export function track(event: AnalyticsEvent) {
  if (
    getStatisticsConsent() !== true ||
    document.documentElement.dataset.analyticsOrigin !== window.location.origin
  )
    return
  const url = new URL(window.location.href)
  if (!isAnalyticsPath(url.pathname)) return

  const campaign = event.kind === 'pageview' ? readCampaign(url.searchParams) : ''
  const referrer =
    event.kind === 'pageview' && !sentPageview
      ? externalReferrer(document.referrer, url.hostname)
      : undefined
  if (event.kind === 'pageview') sentPageview = true
  void fetch(ANALYTICS_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    keepalive: true,
    body: JSON.stringify({
      ...event,
      path: url.pathname,
      ...(campaign ? { campaign } : {}),
      ...(referrer ? { referrer } : {}),
    }),
  }).catch(() => undefined)
}

export function trackLead(response: Response, formType: LeadFormType) {
  // These four APIs return 201 only after onOffice has accepted the lead.
  if (response.status !== 201 || acceptedResponses.has(response)) return
  acceptedResponses.add(response)
  track({ kind: 'lead_submitted', formType })
}
