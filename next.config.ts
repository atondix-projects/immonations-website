import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'
import { LOCAL_SALE_PAGES, PUBLISHED_LOCAL_SALES } from './src/content/local-sales'

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')
const PREVIEW_HOST = { type: 'host', value: 'immonationgmbh\\.sites\\.atondix\\.de' } as const

/**
 * Umgezogene Seiten. `redirects()` greift vor dem next-intl-Proxy, daher stehen hier die
 * fertig lokalisierten Pfade (ein Sprung, kein Umweg über interne Pfade). Bewusst
 * `statusCode: 301` statt `permanent: true` (das wäre 308). Für Situationsseiten müssen die
 * Einträge zu `MOVED_SITUATIONS` in `src/lib/routing/route-catalog.ts` passen —
 * `tests/contracts/guides.test.ts` (PDF-G-16) prüft das.
 */
const MOVED_PAGES = [
  // Zabo ist der Nürnberger Name für Zerzabelshof.
  { source: '/de/stadtteil/nuernberg/zabo', destination: '/de/stadtteil/nuernberg/zerzabelshof' },
  { source: '/en/district/nuernberg/zabo', destination: '/en/district/nuernberg/zerzabelshof' },
  { source: '/de/districts/nuernberg/zabo', destination: '/de/stadtteil/nuernberg/zerzabelshof' },
  { source: '/en/districts/nuernberg/zabo', destination: '/en/district/nuernberg/zerzabelshof' },
  // „Meine Situation" 01 · Insolvenz
  { source: '/de/nische/insolvenz', destination: '/de/immobilie-verkaufen-insolvenz' },
  { source: '/en/selling-situation/insolvency', destination: '/en/sell-property-insolvency' },
  // „Meine Situation" 02 · Immobilienverrentung
  { source: '/de/nische/verrentung', destination: '/de/immobilienverrentung-nuernberg' },
  {
    source: '/en/selling-situation/property-annuity',
    destination: '/en/property-annuity-nuremberg',
  },
  // „Meine Situation" 03 · Alter & Pflege
  { source: '/de/nische/alter-pflege', destination: '/de/immobilie-verkaufen-pflegeheim' },
  {
    source: '/en/selling-situation/ageing-and-care',
    destination: '/en/sell-property-care-home',
  },
  // „Meine Situation" 04 · Umzug
  { source: '/de/nische/umzug', destination: '/de/immobilie-verkaufen-umzug' },
  { source: '/en/selling-situation/relocation', destination: '/en/sell-property-relocation' },
  // „Meine Situation" 05 · Finanznot
  { source: '/de/nische/finanznot', destination: '/de/immobilie-verkaufen-finanzielle-notlage' },
  {
    source: '/en/selling-situation/financial-distress',
    destination: '/en/sell-property-financial-distress',
  },
  // „Meine Situation" 06 · Vollmacht
  { source: '/de/nische/vollmacht', destination: '/de/immobilie-verkaufen-mit-vollmacht' },
  {
    source: '/en/selling-situation/power-of-attorney',
    destination: '/en/sell-property-power-of-attorney',
  },
  // „Meine Situation" 07 · Gewerbeimmobilie
  { source: '/de/nische/gewerbe', destination: '/de/gewerbeimmobilie-verkaufen-nuernberg' },
  {
    source: '/en/selling-situation/commercial-property',
    destination: '/en/sell-commercial-property-nuremberg',
  },
  // „Meine Situation" 08 · Leerstand
  { source: '/de/nische/leerstand', destination: '/de/leerstehende-immobilie-verkaufen' },
  { source: '/en/selling-situation/vacancy', destination: '/en/sell-vacant-property' },
  // „Meine Situation" Erbfall → Erb-Ratgeber (Kundenvorgabe 17.11.2026, bis dahin Canonical)
  { source: '/de/nische/erbfall', destination: '/de/erbimmobilie-verkaufen' },
  { source: '/en/selling-situation/inheritance', destination: '/en/sell-inherited-property' },
  // Kurzform aus dem Kundenbrief; „erbe" war nie ein Slug.
  { source: '/de/nische/erbe', destination: '/de/erbimmobilie-verkaufen' },
  // Bewertungs-Dankeseite → gemeinsame Dankeseiten unter /danke/<art>
  { source: '/de/bewertung/danke', destination: '/de/danke/bewertung' },
  { source: '/en/valuation/thank-you', destination: '/en/thank-you/valuation' },
] as const

/**
 * Adressen der bisherigen Website (Baukasten, nur Deutsch), eindeutig zugeordnet laut
 * `docs/seo/weiterleitungen-altseite.csv` — Quelle: deren Sitemap plus Internet Archive.
 * Unternehmen und regionaler Preisvergleich sind nach Inhaltsabgleich zugeordnet.
 * Mietverwaltung entfällt laut Nutzerentscheidung (410-Handler).
 * Ohne eigenen Eintrag würde next-intl `/faq` nur mit 307 auf `/de/faq` schicken.
 * Varianten mit Schrägstrich (`/kontakt/`) kürzt Next vorab per 308, dann greift der 301.
 */
const OLD_SITE_PAGES = [
  { source: '/immobilien-angebote', destination: '/de/angebote' },
  { source: '/immobilien', destination: '/de/angebote' },
  { source: '/referenzobjekte', destination: '/de/referenzen' },
  { source: '/verkaufte-objekte', destination: '/de/verkauft' },
  { source: '/suchauftrag', destination: '/de/suchauftrag' },
  { source: '/jobs', destination: '/de/karriere' },
  { source: '/karriere', destination: '/de/karriere' },
  { source: '/immobilienverkauf-mit-der-immonation-gmbh', destination: '/de/verkaufen' },
  { source: '/immobilienmakler-nuernberg-das-sind-wir', destination: '/de/ueber' },
  { source: '/unternehmen', destination: '/de/gruppe' },
  { source: '/neubauprojekt-brunn', destination: '/de#neubau' },
  { source: '/partner', destination: '/de/ueber' },
  { source: '/unsere-partner', destination: '/de/ueber' },
  { source: '/immobilienpreise-nuernberg-furth-erlangen', destination: '/de/preisatlas' },
  { source: '/virtuelle-immobilienbesichtigung', destination: '/de/virtuell' },
  { source: '/finanzierung', destination: '/de/finanzierung' },
  { source: '/faq', destination: '/de/faq' },
  { source: '/kontakt', destination: '/de/kontakt' },
  { source: '/impressum', destination: '/de/impressum' },
  { source: '/agb', destination: '/de/agb' },
  { source: '/datenschutz', destination: '/de/datenschutz' },
  { source: '/cookie-einstellungen', destination: '/de/datenschutz' },
] as const

// Kurzadressen aus dem Kundenfeedback, inklusive der bisher erzeugten Sprachvarianten.
const REQUESTED_SHORTCUTS = [
  { source: '/immobilienbewertung', destination: '/de/bewertung' },
  { source: '/ueber-uns', destination: '/de/ueber' },
  { source: '/immobilie-verkaufen', destination: '/de/verkaufen' },
  { source: '/leistungen', destination: '/de#leistungen' },
  { source: '/team', destination: '/de/ueber' },
] as const

const nextConfig: NextConfig = {
  output: 'standalone',
  // The shared Caddy edge compresses (encode zstd gzip). Next's own gzip would win, because
  // Caddy skips responses that are already encoded. Merge only after the edge encodes —
  // otherwise text responses go out uncompressed (runbook § 2).
  compress: false,
  // Ships ES2022 class static blocks; webpack leaves node_modules syntax alone unless listed
  // here. Unlowered, they break parsing on iOS < 16.4 and the site never hydrates there
  // (`browserslist` in package.json sets the target).
  transpilePackages: ['intl-messageformat'],
  // Das Verkaufshandbuch hängt an der Handbuch-Bestätigung und liegt bewusst nicht in public/.
  outputFileTracingIncludes: {
    '/*': ['./content/blog/**/*'],
    '/api/handbook': ['./content/handbook/**/*'],
  },
  // The root layout lives under `[locale]`, so unmatched URLs need `app/global-not-found.tsx`;
  // without it they get Next.js's unbranded English default.
  experimental: { globalNotFound: true },
  async headers() {
    return [
      // Unhashed media: cache for a day, then revalidate by ETag in the background. Listed
      // first so the immutable rules below (hashed or versioned paths) override them.
      ...['/videos/:path*', '/images/:path*', '/maps/:path*'].map((source) => ({
        source,
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' },
        ],
      })),
      {
        source: '/images/references/:reference/cover-:width-:hash.avif',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      // Region tiles and MapLibre worker carry their date / version in the file name.
      ...['/maps/franken-:date.pmtiles', '/maps/maplibre-gl-worker-:version.mjs'].map((source) => ({
        source,
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      })),
      {
        source: '/fonts/source-serif-4/v1/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/fonts/jost/v1/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/api/atondix/revalidate',
        has: [PREVIEW_HOST],
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ]
  },
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'immonationgmbh\\.de' }],
        destination: 'https://www.immonationgmbh.de/:path*',
        statusCode: 301,
      },
      {
        source: '/api/atondix/preview',
        has: [PREVIEW_HOST],
        destination: 'https://www.immonationgmbh.de/api/atondix/preview',
        permanent: false,
      },
      {
        // Cockpit's signed revalidation callback may still use the old hostname.
        source: '/:path((?!api/atondix/revalidate$).*)',
        has: [PREVIEW_HOST],
        destination: 'https://www.immonationgmbh.de/:path',
        statusCode: 301,
      },
      ...[
        ...MOVED_PAGES,
        // Unprefixed German seller URLs should resolve to their published canonical pages.
        ...LOCAL_SALE_PAGES.filter(({ id }) => PUBLISHED_LOCAL_SALES.includes(id)).map(
          ({ slugs }) => ({
            source: `/${slugs.de}`,
            destination: `/de/${slugs.de}`,
          }),
        ),
        ...OLD_SITE_PAGES,
        ...REQUESTED_SHORTCUTS,
        ...REQUESTED_SHORTCUTS.map(({ source, destination }) => ({
          source: '/de' + source,
          destination,
        })),
      ].map((entry) => ({
        ...entry,
        statusCode: 301 as const,
      })),
    ]
  },
  images: {
    // 50 only for the hero poster, which sits under a 3 px blur; everything else stays at 75.
    qualities: [50, 75],
    remotePatterns: [
      { protocol: 'https', hostname: 'cockpit.atondix.de', pathname: '/api/content-assets/**' },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
        pathname: '/**',
      },
    ],
  },
}

export default withNextIntl(nextConfig)
