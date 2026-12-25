import { companyImageUrl, SITE } from './site'

type Thing = Record<string, unknown>

const ctx = { '@context': 'https://schema.org' as const }
const organizationId = `${SITE.url}/#organization`
const websiteId = `${SITE.url}/#website`
const logoUrl = `${SITE.url}/brand/immonation-logo.svg`
export const FOUNDER_PROFILE_URL = `${SITE.url}/de/ueber/erman-karabacak`
export const FOUNDER_PERSON_ID = `${FOUNDER_PROFILE_URL}#person`

function absoluteUrl(url: string | undefined): string | undefined {
  return url ? new URL(url, `${SITE.url}/`).href : undefined
}

export function organization(input: {
  locale: string
  url: string
  name: string
  site?: typeof SITE
}): Thing {
  const managedSite = input.site ?? SITE

  return {
    ...ctx,
    '@type': 'Organization',
    '@id': organizationId,
    name: input.name,
    legalName: managedSite.legalName,
    vatID: managedSite.vatId,
    url: input.url,
    logo: logoUrl,
    image: companyImageUrl(input.locale),
    founder: { '@id': FOUNDER_PERSON_ID },
    address: { '@type': 'PostalAddress', ...managedSite.address },
    telephone: managedSite.contact.phone,
    email: managedSite.contact.email,
    sameAs: [...Object.values(managedSite.socials), managedSite.googleMapsUrl],
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: managedSite.contact.email,
        telephone: managedSite.contact.phone,
        availableLanguage: [...managedSite.locales],
      },
    ],
  }
}

export function website(input: { locale: string; url: string; name: string }): Thing {
  return {
    ...ctx,
    '@type': 'WebSite',
    '@id': websiteId,
    url: input.url,
    name: input.name,
    inLanguage: [...SITE.locales],
    publisher: { '@id': organizationId },
  }
}

export function breadcrumbList(items: Array<{ name: string; url: string }>): Thing {
  return {
    ...ctx,
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

export function itemList(
  items: Array<{ name: string; description?: string; image?: string; url?: string }>,
): Thing {
  return {
    ...ctx,
    '@type': 'ItemList',
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'CreativeWork',
        name: item.name,
        description: item.description,
        image: absoluteUrl(item.image),
        url: item.url,
      },
    })),
  }
}

export function definedTermSet(input: {
  locale: string
  url: string
  name: string
  description: string
  terms: Array<{ name: string; description: string }>
}): Thing {
  return {
    ...ctx,
    '@type': 'DefinedTermSet',
    '@id': `${input.url}#glossary`,
    url: input.url,
    name: input.name,
    description: input.description,
    inLanguage: input.locale,
    hasDefinedTerm: input.terms.map((term) => ({
      '@type': 'DefinedTerm',
      name: term.name,
      description: term.description,
      inDefinedTermSet: `${input.url}#glossary`,
    })),
  }
}

export function creativeWork(input: {
  locale: string
  url: string
  name: string
  description: string
  image?: string
}): Thing {
  return {
    ...ctx,
    '@type': 'CreativeWork',
    '@id': input.url,
    url: input.url,
    name: input.name,
    description: input.description,
    image: absoluteUrl(input.image),
    inLanguage: input.locale,
    publisher: { '@id': organizationId },
  }
}

export function faqPage(qa: Array<{ question: string; answer: string }>): Thing {
  return {
    ...ctx,
    '@type': 'FAQPage',
    mainEntity: qa.map((entry) => ({
      '@type': 'Question',
      name: entry.question,
      acceptedAnswer: { '@type': 'Answer', text: entry.answer },
    })),
  }
}

export function article(input: {
  locale: string
  url: string
  title: string
  description: string
  datePublished: string
  dateModified?: string
  image?: string
  authorName?: string
  /** An editorial team rather than a named person, e.g. "Immonation Redaktion". */
  authorType?: 'Person' | 'Organization'
  /** A verified author profile or organization page; never inferred for a named person. */
  authorUrl?: string
}): Thing {
  return {
    ...ctx,
    '@type': 'Article',
    '@id': `${input.url}#article`,
    url: input.url,
    inLanguage: input.locale,
    headline: input.title,
    description: input.description,
    image: absoluteUrl(input.image),
    datePublished: input.datePublished,
    dateModified: input.dateModified,
    author: {
      '@type': input.authorType ?? (input.authorName ? 'Person' : 'Organization'),
      '@id': input.authorName ? undefined : organizationId,
      name: input.authorName ?? SITE.legalName,
      url: absoluteUrl(input.authorUrl) ?? (input.authorName ? undefined : SITE.url),
    },
    publisher: { '@id': organizationId },
    mainEntityOfPage: { '@type': 'WebPage', '@id': input.url },
  }
}

/** ISO 8601 duration, e.g. 38 s → `PT38S`, 150 s → `PT2M30S`. */
function isoDuration(totalSeconds: number): string {
  const seconds = Math.round(totalSeconds)
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return `PT${minutes ? `${minutes}M` : ''}${rest || !minutes ? `${rest}S` : ''}`
}

export function videoObject(input: {
  locale: string
  name: string
  description: string
  /** Absolute URLs. */
  thumbnailUrl: string
  contentUrl: string
  /** ISO date. */
  uploadDate: string
  durationSeconds: number
}): Thing {
  return {
    ...ctx,
    '@type': 'VideoObject',
    inLanguage: input.locale,
    name: input.name,
    description: input.description,
    thumbnailUrl: input.thumbnailUrl,
    contentUrl: input.contentUrl,
    uploadDate: input.uploadDate,
    duration: isoDuration(input.durationSeconds),
    publisher: { '@id': organizationId },
  }
}

export function service(input: {
  locale: string
  url: string
  name: string
  description: string
  areaServed?: string
  serviceType?: string
}): Thing {
  return {
    ...ctx,
    '@type': 'Service',
    name: input.name,
    description: input.description,
    serviceType: input.serviceType,
    areaServed: input.areaServed,
    provider: { '@id': organizationId },
    url: input.url,
  }
}

/**
 * Stellenanzeige für Google Jobs. `description` ist HTML (Google verlangt die vollständige
 * Anzeige mit Absätzen und Listen) und wird aus denselben Texten gebaut, die die Seite zeigt.
 * Ohne Gehaltsangabe — die Kundenvorlage nennt keine.
 */
export function jobPosting(input: {
  url: string
  title: string
  description: string
  datePosted: string
  validThrough?: string
  employmentType: string
}): Thing {
  return {
    ...ctx,
    '@type': 'JobPosting',
    title: input.title,
    description: input.description,
    url: input.url,
    datePosted: input.datePosted,
    validThrough: input.validThrough,
    employmentType: input.employmentType,
    directApply: false,
    hiringOrganization: {
      '@type': 'Organization',
      '@id': organizationId,
      name: SITE.legalName,
      sameAs: SITE.url,
    },
    jobLocation: {
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        ...SITE.address,
        addressRegion: 'BY',
      },
    },
  }
}

/**
 * Named specialist employed by the organization. Used where a page's authority
 * rests on a specific, identifiable person (E-E-A-T signal).
 */
export function person(input: {
  locale: string
  url: string
  name: string
  jobTitle: string
  description: string
  knowsAbout?: string[]
  alumniOf?: string
  /** Stable node id, so a ProfilePage can point at this person. */
  id?: string
  givenName?: string
  familyName?: string
  /** Absolute URL. */
  image?: string
  sameAs?: string[]
}): Thing {
  return {
    ...ctx,
    '@type': 'Person',
    '@id': input.id,
    url: input.url,
    name: input.name,
    givenName: input.givenName,
    familyName: input.familyName,
    image: absoluteUrl(input.image),
    sameAs: input.sameAs?.length ? input.sameAs : undefined,
    jobTitle: input.jobTitle,
    description: input.description,
    knowsAbout: input.knowsAbout,
    alumniOf: input.alumniOf ? { '@type': 'CollegeOrUniversity', name: input.alumniOf } : undefined,
    worksFor: { '@id': organizationId },
    mainEntityOfPage: { '@type': 'WebPage', '@id': input.url },
  }
}

/** Page whose main subject is one person — pairs with `person({ id })`. */
export function profilePage(input: {
  locale: string
  url: string
  name: string
  personId: string
}): Thing {
  return {
    ...ctx,
    '@type': 'ProfilePage',
    '@id': `${input.url}#webpage`,
    url: input.url,
    name: input.name,
    inLanguage: input.locale,
    mainEntity: { '@id': input.personId },
    isPartOf: { '@id': websiteId },
  }
}

/** `dayOfWeek` uses schema.org DayOfWeek names; times are local `HH:MM`. */
export type OpeningHours = {
  dayOfWeek: string[]
  opens: string
  closes: string
}

export function localBusiness(input: {
  site?: typeof SITE
  locale: string
  name: string
  address: {
    streetAddress: string
    postalCode: string
    addressLocality: string
    addressCountry: string
  }
  geo?: { latitude: number; longitude: number }
  telephone?: string
  email?: string
  openingHours?: OpeningHours[]
}): Thing {
  const managedSite = input.site ?? SITE

  return {
    ...ctx,
    '@type': 'RealEstateAgent',
    '@id': organizationId,
    name: input.name,
    legalName: managedSite.legalName,
    logo: logoUrl,
    image: companyImageUrl(input.locale),
    address: { '@type': 'PostalAddress', ...input.address },
    geo: input.geo ? { '@type': 'GeoCoordinates', ...input.geo } : undefined,
    telephone: input.telephone ?? managedSite.contact.phone,
    email: input.email ?? managedSite.contact.email,
    hasMap: managedSite.googleMapsUrl,
    sameAs: [...Object.values(managedSite.socials), managedSite.googleMapsUrl],
    openingHoursSpecification: input.openingHours?.map((slot) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: slot.dayOfWeek,
      opens: slot.opens,
      closes: slot.closes,
    })),
    url: managedSite.url,
  }
}

/**
 * The same business entity on the reviews page, linked to its review profiles.
 * Third-party ratings remain visible but are not republished as aggregateRating:
 * Google excludes externally aggregated and self-serving business review snippets.
 */
export function realEstateAgent(input: {
  locale: string
  url: string
  name: string
  description: string
  sameAs: string[]
}): Thing {
  return {
    ...ctx,
    '@type': 'RealEstateAgent',
    '@id': organizationId,
    name: input.name,
    legalName: SITE.legalName,
    url: SITE.url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': input.url },
    logo: logoUrl,
    image: companyImageUrl(input.locale),
    description: input.description,
    address: { '@type': 'PostalAddress', ...SITE.address },
    telephone: SITE.contact.phone,
    email: SITE.contact.email,
    sameAs: input.sameAs,
  }
}

/**
 * Office hours of the Zirndorf branch, for structured data.
 * These times are also stated as prose in `ContactPage.office.hours` and
 * `ContactPage.channels.phone.note` (both locales), in the `opening-hours` FAQ
 * entry, and in `public/llms-full.txt` — change them together.
 */
export const OFFICE_OPENING_HOURS: OpeningHours[] = [
  {
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: '09:00',
    closes: '18:00',
  },
  { dayOfWeek: ['Saturday'], opens: '10:30', closes: '14:00' },
]
