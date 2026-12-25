import type { Locale } from '@/i18n/routing'
import { getLocationHubCopy, type LocationHubSlug } from '@/content/locations/copy'

export type LocationGuide = {
  locale: Locale
  slug: string
  name: string
  title: string
  metaTitle: string
  description: string
  lede: string
  answer: string
  localFocus: string[]
  sections: Array<{ heading: string; body: string }>
  faq: Array<{ question: string; answer: string }>
}

const cityFacts = {
  zirndorf: {
    name: 'Zirndorf',
    de: {
      context:
        'Als Unternehmensstandort ist Zirndorf der Ausgangspunkt unserer Beratung. Gewachsene Wohnlagen, familiengeprägte Quartiere und die Nähe zu Fürth und Nürnberg verlangen eine mikrolokale Einordnung.',
      focuses: [
        'Stadtteile und Mikrolagen',
        'Eigennutzer und Familien',
        'Kurze Wege zum lokalen Team',
      ],
    },
    en: {
      context:
        'Zirndorf is our home base. Established neighborhoods, family-oriented residential areas, and proximity to Fürth and Nuremberg require a micro-local assessment.',
      focuses: [
        'Neighborhood context',
        'Owner-occupiers and families',
        'Direct access to the local team',
      ],
    },
  },
  nuernberg: {
    name: 'Nürnberg',
    de: {
      context:
        'Nürnberg vereint dichte innerstädtische Quartiere, Altbau, Einfamilienhauslagen und große Unterschiede zwischen den Mikrolagen. Eine pauschale Stadtaussage reicht für die Verkaufsstrategie nicht aus.',
      focuses: [
        'Quartiersgenaue Positionierung',
        'Altbau und Eigentumswohnungen',
        'Breite regionale Käufernachfrage',
      ],
    },
    en: {
      context:
        'Nuremberg combines dense urban districts, period apartments, family-home areas, and major differences between micro-locations. A city-wide generalization is not enough for a sales strategy.',
      focuses: [
        'District-specific positioning',
        'Period homes and apartments',
        'Broad regional buyer demand',
      ],
    },
  },
  fuerth: {
    name: 'Fürth',
    de: {
      context:
        'Fürth verbindet Gründerzeitquartiere, ruhige Wohnlagen und eine enge Verflechtung mit Nürnberg und dem Landkreis. Objektart, Gebäudezustand und unmittelbares Umfeld prägen die Nachfrage.',
      focuses: [
        'Altbau und Denkmalkontext',
        'Wohnlagen in Stadt und Landkreis',
        'Zielgruppen zwischen Fürth und Nürnberg',
      ],
    },
    en: {
      context:
        'Fürth combines late-19th-century districts, quieter residential areas, and close links with Nuremberg and the surrounding county. Property type, condition, and immediate setting shape demand.',
      focuses: [
        'Period-property context',
        'City and county locations',
        'Buyer groups across Fürth and Nuremberg',
      ],
    },
  },
  erlangen: {
    name: 'Erlangen',
    de: {
      context:
        'Erlangen ist durch Wissenschaft, Technologie, internationale Arbeitgeber und knappen Wohnraum geprägt. Für Verkauf und Käuferansprache sind Lage, Pendelwege und Objektqualität besonders relevant.',
      focuses: [
        'Wissenschafts- und Technologiestandort',
        'Internationale Käufergruppen',
        'Wohnungen und familiengerechte Häuser',
      ],
    },
    en: {
      context:
        'Erlangen is shaped by science, technology, international employers, and limited housing supply. Location, commuting links, and property quality are especially relevant to positioning.',
      focuses: [
        'Science and technology hub',
        'International buyer groups',
        'Apartments and family homes',
      ],
    },
  },
  schwabach: {
    name: 'Schwabach',
    de: {
      context:
        'Schwabach verbindet eigenständige Stadtqualität mit kurzen Wegen nach Nürnberg. Altstadt, familiengeprägte Wohnlagen und Ortsteile am Stadtrand brauchen jeweils eine eigene Einordnung.',
      focuses: [
        'Familien und Eigennutzer',
        'Altstadt und gewachsene Ortsteile',
        'Anbindung an den Nürnberger Süden',
      ],
    },
    en: {
      context:
        'Schwabach combines an independent city identity with short connections to Nuremberg. Its old town, family-oriented areas, and outer districts each require a distinct assessment.',
      focuses: [
        'Families and owner-occupiers',
        'Old town and established districts',
        'Connections to southern Nuremberg',
      ],
    },
  },
} as const satisfies Record<LocationHubSlug, unknown>

function createLocation(locale: Locale, slug: keyof typeof cityFacts): LocationGuide {
  const city = cityFacts[slug]
  const localized = city[locale]
  const isGerman = locale === 'de'
  const hubCopy = getLocationHubCopy(slug, locale)
  const agentTitle = isGerman
    ? `Immobilienmakler für ${city.name}`
    : `Real-estate agent for ${city.name}`

  return {
    locale,
    slug,
    name: city.name,
    title:
      slug === 'nuernberg'
        ? isGerman
          ? 'Immobilien in Nürnberg: Stadtteile & Verkauf'
          : 'Property in Nuremberg: districts & selling'
        : slug === 'zirndorf'
          ? isGerman
            ? 'Immobilienmakler Zirndorf'
            : 'Real estate agent in Zirndorf'
          : agentTitle,
    metaTitle:
      slug === 'nuernberg'
        ? isGerman
          ? 'Nürnberg: Stadtteile, Immobilienmarkt & Verkauf'
          : 'Nuremberg: districts, property market & selling'
        : slug === 'zirndorf'
          ? isGerman
            ? 'Immobilienmakler Zirndorf – Bewertung & Verkauf'
            : 'Zirndorf real estate agent – Valuation & sales'
          : agentTitle,
    description: isGerman
      ? `Immobilienverkauf und Immobilienbewertung in ${city.name}: lokal eingeordnet, professionell vermarktet und persönlich begleitet.`
      : `Property sales and valuation in ${city.name}: locally assessed, professionally marketed, and personally guided.`,
    lede: localized.context,
    answer: isGerman
      ? `Immonation begleitet Eigentümer in ${city.name} mit Vor-Ort-Bewertung, einer objektbezogenen Verkaufsstrategie, Premium-Vermarktung und einem festen Ansprechpartner bis zum Notartermin.`
      : `Immonation supports owners in ${city.name} with an on-site valuation, property-specific sales strategy, premium marketing, and one dedicated contact through the notary appointment.`,
    localFocus: [...localized.focuses],
    sections: [...hubCopy.sections],
    faq: [...hubCopy.faq],
  }
}

const locationSlugs = Object.keys(cityFacts) as Array<keyof typeof cityFacts>

export function listLocations(locale: Locale) {
  return locationSlugs.map((slug) => createLocation(locale, slug))
}

export function listAllLocations() {
  return (['de', 'en'] as const).flatMap((locale) => listLocations(locale))
}

export function getLocation(locale: Locale, slug: string) {
  if (!locationSlugs.includes(slug as keyof typeof cityFacts)) return undefined
  return createLocation(locale, slug as keyof typeof cityFacts)
}
