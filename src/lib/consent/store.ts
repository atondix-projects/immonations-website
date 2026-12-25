export type ConsentChoice = 'all' | 'necessary'
type ConsentRecord =
  'media:yes' | 'media:no' | 'all:yes' | 'all:no' | 'necessary:yes' | 'necessary:no'

const LEGACY_KEY = 'immonation.consent.v1'
const CONSENT_KEY = 'immonation.consent.v2'
const listeners = new Set<() => void>()
let sessionRecord: ConsentRecord | null = null

export function subscribeToConsent(onStoreChange: () => void): () => void {
  listeners.add(onStoreChange)
  window.addEventListener('storage', onStoreChange)
  return () => {
    listeners.delete(onStoreChange)
    window.removeEventListener('storage', onStoreChange)
  }
}

function getConsentRecord() {
  if (sessionRecord) return sessionRecord
  try {
    const value = window.localStorage.getItem(CONSENT_KEY)
    if (
      value === 'media:yes' ||
      value === 'media:no' ||
      value === 'all:yes' ||
      value === 'all:no' ||
      value === 'necessary:yes' ||
      value === 'necessary:no'
    )
      return value
  } catch {
    // When storage is unavailable, the choice applies to this page session.
  }
  return null
}

export function getConsentSnapshot(): ConsentChoice | null {
  const record = getConsentRecord()
  if (record) return record.startsWith('necessary:') ? 'necessary' : 'all'
  try {
    const legacy = window.localStorage.getItem(LEGACY_KEY)
    return legacy === 'all' || legacy === 'necessary' ? legacy : null
  } catch {
    return null
  }
}

export function getServerConsentSnapshot(): ConsentChoice | null {
  return null
}

export function getStatisticsConsent(): boolean | null {
  const record = getConsentRecord()
  return record === null ? null : record.endsWith(':yes')
}

// Older choices did not mention ProvenExpert. A new media opt-in is required for the seal.
export function getSealConsent(): boolean {
  return getConsentRecord()?.startsWith('media:') === true
}

export function getServerStatisticsConsent() {
  return null
}

export function storeConsentChoice(choice: ConsentChoice, statistics: boolean): void {
  const record: ConsentRecord = `${choice === 'all' ? 'media' : 'necessary'}:${statistics ? 'yes' : 'no'}`
  try {
    window.localStorage.setItem(CONSENT_KEY, record)
    sessionRecord = null
  } catch {
    sessionRecord = record
  }
  listeners.forEach((listener) => listener())
}

export const consentPrepaintScript = `try{if(/^(media|all|necessary):(yes|no)$/.test(localStorage.getItem('${CONSENT_KEY}')||''))document.documentElement.setAttribute('data-consent-saved','')}catch{}`
