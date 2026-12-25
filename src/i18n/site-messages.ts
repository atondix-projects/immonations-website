import { managedMessages } from '@/lib/content/cockpit/messages'
import type { ManagedSnapshot } from '@/lib/content/cockpit/model'

type Messages = typeof import('../../messages/de.json')

export function siteMessages(snapshot: ManagedSnapshot | null, locale: string, source: Messages) {
  const { LegalPrivacy: privacy, ReviewsPage: reviews } = source
  const storageIndex = 6
  const analyticsIndex = storageIndex + 1
  const externalIndex = analyticsIndex + 1
  // Cockpit still indexes sections without the separate analytics section.
  const messages = managedMessages(snapshot, locale, {
    ...source,
    LegalPrivacy: {
      ...privacy,
      sections: privacy.sections.filter((_, index) => index !== analyticsIndex),
    },
  })
  // Keep implementation-specific disclosures in sync with the deployed consent flow.
  // Never mutate the cached Cockpit tree or discard unrelated editorial changes.
  const sections = messages.LegalPrivacy.sections.slice()
  sections.splice(storageIndex, 1, ...privacy.sections.slice(storageIndex, externalIndex))
  const external = sections[externalIndex]!
  const paragraphs = external.paragraphs.slice()
  // Only the ProvenExpert seal and onOffice property photos.
  paragraphs.splice(3, 2, ...privacy.sections[externalIndex]!.paragraphs.slice(3, 5))
  sections[externalIndex] = { ...external, paragraphs }

  const seals = messages.ReviewsPage.seals
  return {
    ...messages,
    CookieConsent: source.CookieConsent,
    LegalPrivacy: { ...messages.LegalPrivacy, sections, note: privacy.note },
    ReviewsPage: {
      ...messages.ReviewsPage,
      seals: {
        ...seals,
        intro: reviews.seals.intro,
        provenexpert: { ...seals.provenexpert, text: reviews.seals.provenexpert.text },
      },
    },
  }
}
