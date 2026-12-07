import { PATHNAMES } from '@/i18n/pathnames'
import { LOCAL_SALE_PAGES, type LocalSalePage } from '@/content/local-sales'
import { JOBS } from '@/lib/content/jobs'
import { THANK_YOU_KIND_KEYS, THANK_YOU_KINDS } from '@/lib/forms/thank-you-kinds'
import { REFERENCE_IDS } from '@/lib/content/reference-ids'
import { REFERENCES_WITHOUT_CASE_TEXT } from '@/lib/content/reference-indexing'

export type CatalogLocale = 'de' | 'en'
type RoutePhase = 1 | 2 | 3 | 4
type RouteStatus = 'published' | 'noindex' | 'phased' | 'reserved'
type IndexingState = 'index' | 'noindex' | 'excluded'
type ContentStatus = 'substantive' | 'draft' | 'reserved'

export type RouteRecord = {
  id: string
  internal: string
  paths: Record<CatalogLocale, string>
  phase: RoutePhase
  status: RouteStatus
  indexing: IndexingState
  indexableLocales?: readonly CatalogLocale[]
  contentStatus: ContentStatus
  priority: number
  changefreq: 'weekly' | 'monthly' | 'yearly'
}

type StaticRouteDefinition = Omit<RouteRecord, 'paths' | 'indexing' | 'contentStatus'> & {
  internal: keyof typeof PATHNAMES
}

export const STATIC_ROUTES: StaticRouteDefinition[] = [
  route('home', '/', 1, 'published', 1, 'weekly'),
  route('valuation', '/property-valuation', 1, 'published', 0.9, 'monthly'),
  route('price-atlas', '/price-atlas', 1, 'published', 0.8, 'monthly'),
  route('sell', '/sell', 1, 'published', 0.9, 'monthly'),
  route('selling-situations', '/selling-situations', 1, 'published', 0.8, 'monthly'),
  route('living-area', '/floor-plans', 1, 'published', 0.7, 'monthly'),
  route('buyer-search', '/buyer-search', 1, 'published', 0.7, 'monthly'),
  route('virtual-tour', '/virtual-tour', 1, 'published', 0.7, 'monthly'),
  route('ai', '/ai', 1, 'published', 0.5, 'monthly'),
  route('warning-signs', '/sale-warning-signs', 1, 'published', 0.7, 'monthly'),
  route('referrers', '/referrers', 1, 'published', 0.5, 'monthly'),
  route('appointment', '/appointment', 1, 'published', 0.7, 'monthly'),
  route('properties', '/buy', 1, 'published', 0.8, 'weekly'),
  route('search-request', '/search-request', 1, 'published', 0.6, 'monthly'),
  route('financing', '/financing', 1, 'published', 0.6, 'monthly'),
  route('market-data', '/market-data', 1, 'published', 0.8, 'monthly'),
  route('market', '/market', 1, 'published', 0.7, 'monthly'),
  route('cities', '/locations', 1, 'published', 0.8, 'monthly'),
  route('land-value', '/land-value', 1, 'published', 0.7, 'monthly'),
  route('news', '/blog', 1, 'published', 0.7, 'weekly'),
  route('glossary', '/glossary', 1, 'published', 0.6, 'monthly'),
  route('faq', '/faq', 1, 'published', 0.7, 'monthly'),
  route('downloads', '/downloads', 1, 'published', 0.5, 'monthly'),
  route('about', '/about', 1, 'published', 0.6, 'monthly'),
  route('about:erman-karabacak', '/about/erman-karabacak', 1, 'published', 0.6, 'monthly'),
  route('magazine', '/magazine', 1, 'published', 0.6, 'monthly'),
  route('references', '/references', 1, 'published', 0.8, 'monthly'),
  route('sold', '/sold', 1, 'published', 0.7, 'monthly'),
  route('reviews', '/reviews', 1, 'published', 0.7, 'monthly'),
  route('testimonials', '/testimonials', 1, 'published', 0.7, 'monthly'),
  route('awards', '/awards', 1, 'published', 0.6, 'yearly'),
  route('engagement', '/engagement', 1, 'published', 0.5, 'yearly'),
  route('group', '/group', 1, 'published', 0.5, 'yearly'),
  route('careers', '/careers', 1, 'published', 0.5, 'monthly'),
  route('partners', '/partners', 1, 'published', 0.5, 'monthly'),
  route('contact', '/contact', 1, 'published', 0.7, 'yearly'),
  route('imprint', '/imprint', 1, 'published', 0.3, 'yearly'),
  route('privacy', '/privacy', 1, 'published', 0.3, 'yearly'),
  route('terms', '/terms', 1, 'published', 0.3, 'yearly'),
  route('withdrawal', '/withdrawal', 1, 'published', 0.3, 'yearly'),
  route('directions', '/directions', 4, 'published', 0.4, 'yearly'),
  route('staging', '/staging', 1, 'published', 0.7, 'monthly'),
  route('video', '/video', 4, 'published', 0.5, 'monthly'),
  route('social', '/social', 4, 'published', 0.4, 'monthly'),
  route('html-sitemap', '/html-sitemap', 4, 'published', 0.3, 'monthly'),
  route('seo', '/seo', 4, 'noindex', 0, 'yearly'),
  // Interne Abnahmeseite, nur auf der Demo erreichbar (siehe isMailPreviewEnabled).
  route('mail-preview', '/mail-preview', 4, 'reserved', 0, 'yearly'),
  route('guide:speculation-tax', '/speculation-tax', 1, 'published', 0.7, 'monthly'),
  route('guide:sell-without-agent', '/sell-without-agent', 1, 'published', 0.7, 'monthly'),
  route(
    'guide:property-prices-nuremberg-2026',
    '/property-prices-nuremberg-2026',
    1,
    'published',
    0.7,
    'monthly',
  ),
  route('guide:energy-certificate', '/energy-certificate', 1, 'published', 0.7, 'monthly'),
  route('guide:documents-checklist', '/documents-checklist', 1, 'published', 0.7, 'monthly'),
  route(
    'guide:sell-renovation-property',
    '/sell-renovation-property',
    1,
    'published',
    0.7,
    'monthly',
  ),
  route('guide:immonation-experiences', '/immonation-experiences', 1, 'published', 0.6, 'monthly'),
  route('guide:sales-process', '/sales-process', 1, 'published', 0.7, 'monthly'),
  route('guide:valuation-methods', '/valuation-methods', 1, 'published', 0.7, 'monthly'),
  route('guide:agent-commission', '/agent-commission', 1, 'published', 0.7, 'monthly'),
  route(
    'guide:sell-inherited-property',
    '/sell-inherited-property',
    1,
    'published',
    0.7,
    'monthly',
  ),
  route('guide:sell-in-divorce', '/sell-in-divorce', 1, 'published', 0.7, 'monthly'),
  route(
    'guide:early-repayment-penalty',
    '/early-repayment-penalty',
    1,
    'published',
    0.7,
    'monthly',
  ),
  route('guide:notary-appointment', '/notary-appointment', 1, 'published', 0.7, 'monthly'),
  route('guide:sell-rented-apartment', '/sell-rented-apartment', 1, 'published', 0.7, 'monthly'),
  route('guide:purchase-costs', '/purchase-costs', 1, 'published', 0.7, 'monthly'),
  route('guide:sell-in-insolvency', '/sell-in-insolvency', 1, 'published', 0.8, 'monthly'),
  route('guide:property-annuity', '/property-annuity', 1, 'published', 0.8, 'monthly'),
  route('guide:sell-for-care-home', '/sell-for-care-home', 1, 'published', 0.8, 'monthly'),
  route('guide:sell-when-relocating', '/sell-when-relocating', 1, 'published', 0.8, 'monthly'),
  route(
    'guide:sell-in-financial-distress',
    '/sell-in-financial-distress',
    1,
    'published',
    0.8,
    'monthly',
  ),
  route(
    'guide:sell-with-power-of-attorney',
    '/sell-with-power-of-attorney',
    1,
    'published',
    0.8,
    'monthly',
  ),
  route(
    'guide:sell-commercial-property',
    '/sell-commercial-property',
    1,
    'published',
    0.8,
    'monthly',
  ),
  route('guide:sell-vacant-property', '/sell-vacant-property', 1, 'published', 0.8, 'monthly'),
]

const PROPERTY_TYPES = [
  ['haus', 'house'],
  ['wohnung', 'apartment'],
  ['grundstueck', 'land'],
  ['mehrfamilienhaus', 'apartment-building'],
] as const

const SITUATIONS = [
  ['trennung', 'separation'],
  ['sanierung', 'renovation'],
  ['kapitalanlage', 'investment-property'],
] as const

const CITIES = ['nuernberg', 'fuerth', 'erlangen', 'zirndorf', 'schwabach'] as const

export const DISTRICTS = {
  nuernberg: [
    'almoshof',
    'altenfurt',
    'baerenschanze',
    'boxdorf',
    'brunn',
    'buch',
    'buchenbuehl',
    'dutzendteich',
    'eberhardshof',
    'eibach',
    'erlenstegen',
    'fischbach',
    'galgenhof',
    'gartenstadt',
    'gebersdorf',
    'gibitzenhof',
    'gleisshammer',
    'gostenhof',
    'grossgruendlach',
    'hasenbuck',
    'hoefen',
    'hohe-marter',
    'katzwang',
    'kornburg',
    'kraftshof',
    'langwasser',
    'laufamholz',
    'leyh',
    'maiach',
    'marienvorstadt',
    'maxfeld',
    'moegeldorf',
    'neunhof',
    'reichelsdorf',
    'rennweg',
    'roethenbach',
    'sandreuth',
    'schafhof',
    'schniegling',
    'schoppershof',
    'st-jobst',
    'st-johannis',
    'st-peter',
    'st-sebald',
    'steinbuehl',
    'suendersbuehl',
    'tafelhof',
    'thon',
    'tullnau',
    'veilhof',
    'werderau',
    'wetzendorf',
    'woehrd',
    'worzeldorf',
    'zabo',
    'zerzabelshof',
    'ziegelstein',
    'zollhaus',
    'suedstadt',
    'kettlersiedlung',
  ],
  fuerth: [
    'altstadt',
    'innenstadt',
    'suedstadt',
    'dambach',
    'burgfarrnbach',
    'poppenreuth',
    'ronhof',
    'stadeln',
    'vach',
    'unterfarrnbach',
    'oberfuerberg',
    'hardhoehe',
    'espan',
    'sack',
    'atzenhof',
  ],
  erlangen: [
    'innenstadt',
    'roethelheimpark',
    'alterlangen',
    'sieglitzhof',
    'bruck',
    'buechenbach',
    'frauenaurach',
    'tennenlohe',
    'eltersdorf',
    'dechsendorf',
    'kosbach',
    'anger',
    'burgberg',
  ],
  zirndorf: [
    'zirndorf-stadt',
    'weiherhof',
    'bronnamberg',
    'wintersdorf',
    'leichendorf',
    'anwanden',
    'banderbach',
    'lind',
  ],
  schwabach: [
    'altstadt',
    'limbach',
    'wolkersdorf',
    'penzendorf',
    'unterreichenbach',
    'dietersdorf',
    'forsthof',
  ],
} as const

const TESTIMONIALS = ['carmen-verwold', 'golocal-nutzer-2022'] as const

function route(
  id: string,
  internal: keyof typeof PATHNAMES,
  phase: RoutePhase,
  status: RouteStatus,
  priority: number,
  changefreq: RouteRecord['changefreq'],
): StaticRouteDefinition {
  return { id, internal, phase, status, priority, changefreq }
}

function localizedTemplate(internal: keyof typeof PATHNAMES, locale: CatalogLocale) {
  const value = PATHNAMES[internal]
  if (typeof value === 'string') return value
  return value[locale]
}

function dynamicRoute(
  id: string,
  internal: keyof typeof PATHNAMES,
  replacements: Record<string, string>,
  localizedReplacements: Partial<Record<CatalogLocale, Record<string, string>>>,
  phase: RoutePhase,
  priority: number,
  status: RouteStatus = 'published',
): RouteRecord {
  const pathFor = (locale: CatalogLocale) => {
    const values = { ...replacements, ...localizedReplacements[locale] }
    return localizedTemplate(internal, locale).replace(
      /\[([^\]]+)\]/g,
      (_, key: string) => values[key] ?? '',
    )
  }

  return {
    id,
    internal,
    paths: { de: pathFor('de'), en: pathFor('en') },
    phase,
    status,
    indexing: status === 'published' ? 'index' : status === 'reserved' ? 'excluded' : 'noindex',
    contentStatus:
      status === 'phased' ? 'draft' : status === 'reserved' ? 'reserved' : 'substantive',
    priority,
    changefreq: 'monthly',
  }
}

function staticRecord(definition: StaticRouteDefinition): RouteRecord {
  return {
    ...definition,
    indexing:
      definition.status === 'published'
        ? 'index'
        : definition.status === 'noindex'
          ? 'noindex'
          : 'excluded',
    contentStatus:
      definition.status === 'reserved'
        ? 'reserved'
        : definition.status === 'phased'
          ? 'draft'
          : 'substantive',
    paths: {
      de: localizedTemplate(definition.internal, 'de'),
      en: localizedTemplate(definition.internal, 'en'),
    },
  }
}

/**
 * Lokale Verkaufsseiten, die freigegeben sind. Alle übrigen bleiben `phased` (noindex, nicht
 * in der Sitemap). `tests/contracts/local-sales.test.ts` lässt nur Seiten zu, die die
 * Veröffentlichungsschranke in `localSaleReadiness` bestehen.
 */
export const PUBLISHED_LOCAL_SALES: readonly LocalSalePage['id'][] = [
  // Freigegeben 2026-09-22 (Texte geprüft). Grundstück Forchheim folgt 2026-11-17 mit der
  // Bodenrichtwertliste des Gutachterausschusses Landkreis Forchheim (Stichtag 01.01.2026).
  'house-nuernberg',
  'apartment-nuernberg',
  'land-nuernberg',
  'house-fuerth',
  'apartment-fuerth',
  'land-fuerth',
  'house-erlangen',
  'apartment-erlangen',
  'land-erlangen',
  'house-zirndorf',
  'apartment-zirndorf',
  'land-zirndorf',
  'house-forchheim',
  'apartment-forchheim',
  'land-forchheim',
  'house-schwabach',
  'apartment-schwabach',
]

/** Lokale Verkaufsseiten als feste Einträge — ihre Pfade stehen einzeln in `PATHNAMES`. */
const LOCAL_SALE_ROUTES: RouteRecord[] = LOCAL_SALE_PAGES.map((page) =>
  staticRecord(
    route(
      `local-sale:${page.id}`,
      page.internal as keyof typeof PATHNAMES,
      3,
      PUBLISHED_LOCAL_SALES.includes(page.id) ? 'published' : 'phased',
      0.8,
      'monthly',
    ),
  ),
)

// These German district pages have local sales evidence or their own sourced valuation copy.
const PUBLISHED_DISTRICTS_DE = new Set([
  'district:nuernberg:gleisshammer',
  'district:nuernberg:werderau',
  'district:nuernberg:hasenbuck',
  'district:nuernberg:dutzendteich',
  'district:nuernberg:schafhof',
  'district:nuernberg:zerzabelshof',
  'district:fuerth:suedstadt',
  'district:fuerth:altstadt',
  'district:fuerth:vach',
  'district:nuernberg:boxdorf',
  'district:nuernberg:st-jobst',
  'district:schwabach:wolkersdorf',
])

const DYNAMIC_ROUTES: RouteRecord[] = [
  ...PROPERTY_TYPES.map(([de, en]) =>
    dynamicRoute(`property-type:${de}`, '/sell/[slug]', { slug: de }, { en: { slug: en } }, 1, 0.8),
  ),
  ...SITUATIONS.map(([de, en]) =>
    dynamicRoute(
      `situation:${de}`,
      '/situations/[slug]',
      { slug: de },
      { en: { slug: en } },
      2,
      0.8,
    ),
  ),
  ...CITIES.map((city) =>
    dynamicRoute(`city:${city}`, '/locations/[slug]', { slug: city }, {}, 3, 0.8),
  ),
  ...Object.entries(DISTRICTS).flatMap(([city, districts]) =>
    districts.map((slug) => {
      const id = `district:${city}:${slug}`
      const published = PUBLISHED_DISTRICTS_DE.has(id)
      const record = dynamicRoute(
        id,
        '/districts/[city]/[slug]',
        { city, slug },
        {},
        3,
        0.7,
        published ? 'published' : 'phased',
      )
      if (published) record.indexableLocales = ['de']
      return record
    }),
  ),
  ...TESTIMONIALS.map((slug) =>
    dynamicRoute(`testimonial:${slug}`, '/testimonials/[slug]', { slug }, {}, 4, 0.6),
  ),
  // Referenzen ohne objektspezifischen Text: noindex, follow und nicht in der Sitemap
  // (Kundenvorgabe 17.11.2026), bis ein echter Text vorliegt.
  ...REFERENCE_IDS.map((slug) =>
    dynamicRoute(
      `reference:${slug}`,
      '/references/[slug]',
      { slug },
      {},
      1,
      0.7,
      REFERENCES_WITHOUT_CASE_TEXT.includes(slug) ? 'noindex' : 'published',
    ),
  ),
  // Besetzte Stellen bleiben erreichbar, fallen aber aus Index und Sitemap.
  ...JOBS.map((job) =>
    dynamicRoute(
      `job:${job.id}`,
      '/careers/[slug]',
      { slug: job.slugs.de },
      { en: { slug: job.slugs.en } },
      1,
      0.6,
      job.status === 'open' ? 'published' : 'phased',
    ),
  ),
  // Dankeseiten: noindex, nie in der Sitemap — der Katalog braucht sie nur für den Sprachwechsel.
  ...THANK_YOU_KIND_KEYS.map((kind) =>
    dynamicRoute(
      `thank-you:${kind}`,
      '/thank-you/[kind]',
      { kind: THANK_YOU_KINDS[kind].de },
      { en: { kind: THANK_YOU_KINDS[kind].en } },
      1,
      0.1,
      'noindex',
    ),
  ),
]

export const ROUTE_CATALOG: readonly RouteRecord[] = [
  ...STATIC_ROUTES.map(staticRecord),
  ...LOCAL_SALE_ROUTES,
  ...DYNAMIC_ROUTES,
]

export function getRouteById(id: string) {
  return ROUTE_CATALOG.find((routeRecord) => routeRecord.id === id)
}

export function getRouteByPath(locale: CatalogLocale, path: string) {
  return ROUTE_CATALOG.find((routeRecord) => routeRecord.paths[locale] === path)
}

/**
 * Pages that overlap a stronger page and defer to it: their canonical and hreflang point at
 * the target, and they stay out of the sitemap. Decided 2026-09-22 — the short situation
 * pages compete with the full guides on the same search intent, so the guide is the main page.
 */
export const CANONICAL_TARGETS: Readonly<Record<string, keyof typeof PATHNAMES>> = {
  'situation:sanierung': '/sell-renovation-property',
  'situation:trennung': '/sell-in-divorce',
  'situation:kapitalanlage': '/sell-rented-apartment',
}

export function getCanonicalTarget(id: string): keyof typeof PATHNAMES | undefined {
  return CANONICAL_TARGETS[id]
}

export type MovedSituation = {
  /** Frühere Slugs unter `/situations/[slug]` (`/de/nische/…`, `/en/selling-situation/…`). */
  slugs: Record<CatalogLocale, string>
  /** Interner Routenschlüssel der neuen Seite. */
  target: keyof typeof PATHNAMES
}

/**
 * Situation pages that moved to their own URL („Meine Situation" templates 01–08, October
 * 2026). Unlike `CANONICAL_TARGETS`, the old page no longer exists: it is gone from
 * `SITUATIONS` and the situation seeds, `next.config.ts` answers both old paths with a 301 to
 * the localized target, and the `/selling-situations` hub links the target directly.
 * `tests/contracts/guides.test.ts` (PDF-G-16) keeps the three in sync.
 */
export const MOVED_SITUATIONS: readonly MovedSituation[] = [
  { slugs: { de: 'insolvenz', en: 'insolvency' }, target: '/sell-in-insolvency' },
  { slugs: { de: 'verrentung', en: 'property-annuity' }, target: '/property-annuity' },
  { slugs: { de: 'alter-pflege', en: 'ageing-and-care' }, target: '/sell-for-care-home' },
  { slugs: { de: 'umzug', en: 'relocation' }, target: '/sell-when-relocating' },
  {
    slugs: { de: 'finanznot', en: 'financial-distress' },
    target: '/sell-in-financial-distress',
  },
  {
    slugs: { de: 'vollmacht', en: 'power-of-attorney' },
    target: '/sell-with-power-of-attorney',
  },
  {
    slugs: { de: 'gewerbe', en: 'commercial-property' },
    target: '/sell-commercial-property',
  },
  { slugs: { de: 'leerstand', en: 'vacancy' }, target: '/sell-vacant-property' },
  // Erbfall: bis 2026-11-19 Situationsseite mit Canonical auf den Ratgeber, jetzt 301.
  { slugs: { de: 'erbfall', en: 'inheritance' }, target: '/sell-inherited-property' },
]

export function getMovedSituationTarget(slug: string): keyof typeof PATHNAMES | undefined {
  return MOVED_SITUATIONS.find((entry) => entry.slugs.de === slug || entry.slugs.en === slug)
    ?.target
}

export function listIndexableRoutes(locale?: CatalogLocale) {
  return ROUTE_CATALOG.filter(
    (routeRecord) =>
      routeRecord.status === 'published' &&
      !isRouteNoindex(routeRecord, locale) &&
      !CANONICAL_TARGETS[routeRecord.id],
  )
}

/**
 * Single source of truth for the `noindex` value a page hands to `buildMetadata`.
 *
 * `buildMetadata` takes a plain boolean and never consults this catalog, so a page that
 * forgets to pass this stays indexable no matter what its catalog entry says. Route this
 * through one helper rather than re-deriving it per page: the district route and the
 * generic catalog-page route previously branched on different fields (`indexing` vs
 * `status`), which agreed only by accident of the data.
 */
export function isRouteNoindex(
  routeRecord: Pick<RouteRecord, 'indexing' | 'indexableLocales'>,
  locale?: CatalogLocale,
) {
  return (
    routeRecord.indexing !== 'index' ||
    Boolean(
      locale && routeRecord.indexableLocales && !routeRecord.indexableLocales.includes(locale),
    )
  )
}
