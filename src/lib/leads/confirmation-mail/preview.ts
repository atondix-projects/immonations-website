import { buildConfirmationMail, type ConfirmationMail } from './build'
import type { ConfirmationKind, ConfirmationLocale } from './copy'
import { MAIL_ASSET_PATHS } from './send'

type Env = Readonly<Record<string, string | undefined>>

const DEMO_HOST_SUFFIX = '.sites.atondix.de'
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]'])

/**
 * Die Vorschau ist eine interne Abnahmeseite und darf auf der Produktionsdomain nie erscheinen.
 * Sie ist aktiv auf der Atondix-Demo (`*.sites.atondix.de`), lokal in der Entwicklung oder
 * ausdrücklich mit `MAIL_PREVIEW=true`. Überall sonst antwortet die Route mit 404.
 */
export function isMailPreviewEnabled(host: string | null, env: Env = process.env): boolean {
  if (env.MAIL_PREVIEW === 'true') return true
  if (env.MAIL_PREVIEW === 'false' || !host) return false
  const hostname = host.toLowerCase().replace(/:\d+$/, '')
  if (hostname.endsWith(DEMO_HOST_SUFFIX)) return true
  return env.NODE_ENV !== 'production' && LOCAL_HOSTS.has(hostname)
}

/** Beispieldaten, klar als solche erkennbar. Die Bilder laden relativ von der eigenen Seite. */
export function sampleConfirmationMail(
  kind: ConfirmationKind,
  locale: ConfirmationLocale,
): ConfirmationMail {
  return buildConfirmationMail({
    kind,
    locale,
    to: 'anna.berger@example.de',
    name: 'Anna Berger',
    requestNumber: 'WEB-7K2QMX9D',
    receivedAt: new Date('2026-11-25T13:32:00Z'),
    position: kind === 'application' ? 'real-estate-agent' : undefined,
    replyTo: 'info@immonations.de',
    // Dieselben Rasterbilder wie im echten Versand, nur relativ zur Vorschauseite.
    assets: { logo: MAIL_ASSET_PATHS.logo, mark: MAIL_ASSET_PATHS.mark },
  })
}
