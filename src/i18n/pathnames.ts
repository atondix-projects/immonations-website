export const PATHNAMES = {
  '/': '/',
  '/property-valuation': { de: '/bewertung', en: '/valuation' },
  '/thank-you/[kind]': { de: '/danke/[kind]', en: '/thank-you/[kind]' },
  '/price-atlas': { de: '/preisatlas', en: '/price-atlas' },
  '/sell': { de: '/verkaufen', en: '/sell' },
  '/sell/[slug]': { de: '/objektart/[slug]', en: '/property-type/[slug]' },
  '/selling-situations': { de: '/nischen', en: '/selling-situations' },
  '/situations/[slug]': { de: '/nische/[slug]', en: '/selling-situation/[slug]' },
  '/floor-plans': { de: '/wohnflaeche', en: '/living-area' },
  '/buyer-search': { de: '/suchkunden', en: '/active-buyers' },
  '/virtual-tour': { de: '/virtuell', en: '/virtual-viewing' },
  '/ai': { de: '/ki', en: '/ai' },
  '/sale-warning-signs': {
    de: '/warnsignale-immobilienverkauf',
    en: '/property-sale-warning-signs',
  },
  '/referrers': { de: '/tippgeber', en: '/referrers' },
  '/appointment': { de: '/termin', en: '/appointment' },
  '/buy': { de: '/angebote', en: '/properties' },
  '/search-request': { de: '/suchauftrag', en: '/search-request' },
  '/financing': { de: '/finanzierung', en: '/financing' },
  '/market-data': { de: '/marktdaten', en: '/market-data' },
  '/market': { de: '/markt', en: '/property-market' },
  '/locations': { de: '/staedte', en: '/cities' },
  '/locations/[slug]': { de: '/stadt/[slug]', en: '/city/[slug]' },
  '/districts/[city]/[slug]': {
    de: '/stadtteil/[city]/[slug]',
    en: '/district/[city]/[slug]',
  },
  '/land-value': { de: '/bodenrichtwert', en: '/land-value' },
  '/blog': { de: '/news', en: '/news' },
  '/blog/[slug]': { de: '/news/[slug]', en: '/news/[slug]' },
  '/glossary': { de: '/lexikon', en: '/glossary' },
  '/faq': { de: '/faq', en: '/faq' },
  '/downloads': { de: '/downloads', en: '/downloads' },
  '/about': { de: '/ueber', en: '/about' },
  '/about/erman-karabacak': { de: '/ueber/erman-karabacak', en: '/about/erman-karabacak' },
  '/magazine': { de: '/magazin', en: '/magazine' },
  '/references': { de: '/referenzen', en: '/references' },
  '/references/[slug]': { de: '/referenzen/[slug]', en: '/references/[slug]' },
  '/sold': { de: '/verkauft', en: '/sold-properties' },
  '/reviews': { de: '/bewertungen', en: '/reviews' },
  '/testimonials': { de: '/kundenstimmen', en: '/testimonials' },
  '/testimonials/[slug]': { de: '/stimme/[slug]', en: '/testimonial/[slug]' },
  '/awards': { de: '/auszeichnungen', en: '/awards' },
  '/engagement': { de: '/engagement', en: '/engagement' },
  '/group': { de: '/gruppe', en: '/group' },
  '/careers': { de: '/karriere', en: '/careers' },
  '/careers/[slug]': { de: '/karriere/[slug]', en: '/careers/[slug]' },
  '/partners': { de: '/partnermakler', en: '/partner-agents' },
  '/contact': { de: '/kontakt', en: '/contact' },
  '/imprint': { de: '/impressum', en: '/imprint' },
  '/privacy': { de: '/datenschutz', en: '/privacy' },
  '/terms': { de: '/agb', en: '/terms' },
  '/withdrawal': { de: '/widerruf', en: '/withdrawal' },
  '/directions': { de: '/anfahrt', en: '/directions' },
  '/staging': { de: '/ki-visualisierung-home-staging', en: '/ai-visualisation-home-staging' },
  '/video': { de: '/video', en: '/video' },
  '/social': { de: '/social', en: '/social' },
  '/html-sitemap': { de: '/sitemap', en: '/sitemap' },
  '/seo': { de: '/seo', en: '/seo' },
  '/mail-preview': { de: '/mail-vorschau', en: '/mail-preview' },
  '/properties/[slug]': { de: '/objekt/[slug]', en: '/property/[slug]' },
  // Ratgeber-Seiten (Kundenvorlage September 2026) — bewusst ohne Menüeintrag.
  '/speculation-tax': { de: '/spekulationssteuer-immobilie', en: '/speculation-tax-property' },
  '/sell-without-agent': {
    de: '/immobilie-verkaufen-ohne-makler',
    en: '/sell-property-without-agent',
  },
  '/property-prices-nuremberg-2026': {
    de: '/immobilienpreise-nuernberg-2026',
    en: '/property-prices-nuremberg-2026',
  },
  '/energy-certificate': {
    de: '/energieausweis-pflicht-kosten',
    en: '/energy-certificate-requirements-cost',
  },
  '/documents-checklist': {
    de: '/immobilie-verkaufen-checkliste-unterlagen',
    en: '/sell-property-documents-checklist',
  },
  '/sell-renovation-property': {
    de: '/sanierungsbeduerftige-immobilie-verkaufen',
    en: '/sell-property-in-need-of-renovation',
  },
  // Grundlagen-Ratgeber (Runde 3 Teil B, Phase C).
  '/sales-process': { de: '/ablauf-immobilienverkauf', en: '/property-sale-process' },
  '/valuation-methods': { de: '/immobilie-bewerten-verfahren', en: '/property-valuation-methods' },
  '/agent-commission': { de: '/maklerprovision-bayern', en: '/estate-agent-commission-bavaria' },
  '/sell-inherited-property': { de: '/erbimmobilie-verkaufen', en: '/sell-inherited-property' },
  '/sell-in-divorce': { de: '/immobilie-verkaufen-scheidung', en: '/sell-property-divorce' },
  '/early-repayment-penalty': {
    de: '/vorfaelligkeitsentschaedigung',
    en: '/early-repayment-penalty-property-sale',
  },
  '/notary-appointment': {
    de: '/notartermin-kaufvertrag',
    en: '/notary-appointment-purchase-contract',
  },
  '/sell-rented-apartment': { de: '/vermietete-wohnung-verkaufen', en: '/sell-rented-apartment' },
  '/purchase-costs': {
    de: '/kaufnebenkosten-grunderwerbsteuer',
    en: '/purchase-costs-property-transfer-tax',
  },
  // „Meine Situation"-Seiten (Umsetzungsvorlagen Oktober 2026) — ersetzen `/situations/[slug]`.
  '/sell-in-insolvency': {
    de: '/immobilie-verkaufen-insolvenz',
    en: '/sell-property-insolvency',
  },
  '/property-annuity': {
    de: '/immobilienverrentung-nuernberg',
    en: '/property-annuity-nuremberg',
  },
  '/sell-for-care-home': {
    de: '/immobilie-verkaufen-pflegeheim',
    en: '/sell-property-care-home',
  },
  '/sell-when-relocating': {
    de: '/immobilie-verkaufen-umzug',
    en: '/sell-property-relocation',
  },
  '/sell-in-financial-distress': {
    de: '/immobilie-verkaufen-finanzielle-notlage',
    en: '/sell-property-financial-distress',
  },
  '/sell-with-power-of-attorney': {
    de: '/immobilie-verkaufen-mit-vollmacht',
    en: '/sell-property-power-of-attorney',
  },
  '/sell-commercial-property': {
    de: '/gewerbeimmobilie-verkaufen-nuernberg',
    en: '/sell-commercial-property-nuremberg',
  },
  '/sell-vacant-property': {
    de: '/leerstehende-immobilie-verkaufen',
    en: '/sell-vacant-property',
  },
  // Objektart × Stadt (Runde 3, B2). Bewusst 15 feste Einträge statt eines dynamischen
  // '/[localSale]': Ein Platzhalter für ein einzelnes Segment würde next-intls Weiterleitung
  // interner Pfade (z. B. /de/property-valuation → /de/bewertung) aushebeln. Der interne
  // Schlüssel ist der deutsche Slug; `tests/contracts/local-sales.test.ts` hält die Liste
  // synchron zu `src/content/local-sales`.
  '/haus-verkaufen-nuernberg': { de: '/haus-verkaufen-nuernberg', en: '/sell-house-nuremberg' },
  '/wohnung-verkaufen-nuernberg': {
    de: '/wohnung-verkaufen-nuernberg',
    en: '/sell-apartment-nuremberg',
  },
  '/grundstueck-verkaufen-nuernberg': {
    de: '/grundstueck-verkaufen-nuernberg',
    en: '/sell-land-nuremberg',
  },
  '/haus-verkaufen-fuerth': { de: '/haus-verkaufen-fuerth', en: '/sell-house-fuerth' },
  '/wohnung-verkaufen-fuerth': { de: '/wohnung-verkaufen-fuerth', en: '/sell-apartment-fuerth' },
  '/grundstueck-verkaufen-fuerth': { de: '/grundstueck-verkaufen-fuerth', en: '/sell-land-fuerth' },
  '/haus-verkaufen-erlangen': { de: '/haus-verkaufen-erlangen', en: '/sell-house-erlangen' },
  '/wohnung-verkaufen-erlangen': {
    de: '/wohnung-verkaufen-erlangen',
    en: '/sell-apartment-erlangen',
  },
  '/grundstueck-verkaufen-erlangen': {
    de: '/grundstueck-verkaufen-erlangen',
    en: '/sell-land-erlangen',
  },
  '/haus-verkaufen-zirndorf': { de: '/haus-verkaufen-zirndorf', en: '/sell-house-zirndorf' },
  '/wohnung-verkaufen-zirndorf': {
    de: '/wohnung-verkaufen-zirndorf',
    en: '/sell-apartment-zirndorf',
  },
  '/grundstueck-verkaufen-zirndorf': {
    de: '/grundstueck-verkaufen-zirndorf',
    en: '/sell-land-zirndorf',
  },
  '/haus-verkaufen-forchheim': { de: '/haus-verkaufen-forchheim', en: '/sell-house-forchheim' },
  '/wohnung-verkaufen-forchheim': {
    de: '/wohnung-verkaufen-forchheim',
    en: '/sell-apartment-forchheim',
  },
  '/grundstueck-verkaufen-forchheim': {
    de: '/grundstueck-verkaufen-forchheim',
    en: '/sell-land-forchheim',
  },
  '/haus-verkaufen-schwabach': { de: '/haus-verkaufen-schwabach', en: '/sell-house-schwabach' },
  '/wohnung-verkaufen-schwabach': {
    de: '/wohnung-verkaufen-schwabach',
    en: '/sell-apartment-schwabach',
  },
  '/grundstueck-verkaufen-schwabach': {
    de: '/grundstueck-verkaufen-schwabach',
    en: '/sell-land-schwabach',
  },
  '/immonation-experiences': {
    de: '/immonation-erfahrungen',
    en: '/immonation-reviews-experiences',
  },
} as const

/** Interne Pfade ohne dynamisches Segment — die darf `Link` als einfachen String bekommen. */
export type StaticPathname = {
  [K in keyof typeof PATHNAMES]: K extends `${string}[${string}` ? never : K
}[keyof typeof PATHNAMES]
