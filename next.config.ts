import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

/**
 * Umgezogene Seiten. `redirects()` greift vor dem next-intl-Proxy, daher stehen hier die
 * fertig lokalisierten Pfade (ein Sprung, kein Umweg über interne Pfade). Bewusst
 * `statusCode: 301` statt `permanent: true` (das wäre 308). Für Situationsseiten müssen die
 * Einträge zu `MOVED_SITUATIONS` in `src/lib/routing/route-catalog.ts` passen —
 * `tests/contracts/guides.test.ts` (PDF-G-16) prüft das.
 */
const MOVED_PAGES = [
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
  // Bewertungs-Dankeseite → gemeinsame Dankeseiten unter /danke/<art>
  { source: '/de/bewertung/danke', destination: '/de/danke/bewertung' },
  { source: '/en/valuation/thank-you', destination: '/en/thank-you/valuation' },
] as const

const nextConfig: NextConfig = {
  output: 'standalone',
  async redirects() {
    return MOVED_PAGES.map((entry) => ({ ...entry, statusCode: 301 as const }))
  },
  images: {
    remotePatterns: [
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
