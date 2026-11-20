import { checkProductionConfig } from '@/lib/ops/runtime-config'

export const dynamic = 'force-dynamic'

/**
 * Lebenszeichen für Uptime-Monitor und Docker-`HEALTHCHECK`. Antwortet immer 200,
 * solange der Prozess läuft. `configComplete` sagt nur, ob Produktionsvariablen fehlen —
 * welche, steht im Server-Log (`[config] …`), nicht hier.
 */
export function GET() {
  const configComplete = !checkProductionConfig(process.env).some(
    (issue) => issue.severity === 'error',
  )
  return Response.json({ ok: true, configComplete }, { headers: { 'cache-control': 'no-store' } })
}
