/**
 * Prüft beim Serverstart, ob die Produktionsumgebung vollständig ist.
 *
 * Ohne diese Prüfung fällt eine fehlende Variable erst auf, wenn ein Besucher ein
 * Formular abschickt (503) oder der Assistent schweigt. `src/instrumentation.ts`
 * schreibt jede Lücke einmal ins Server-Log; `/api/health` meldet nur, ob alles
 * vollständig ist — welche Variable fehlt, steht ausschließlich im Log.
 * Checkliste für den Server: `docs/operations/release-runbook.md`.
 */

export type ConfigIssue = {
  readonly name: string
  readonly severity: 'error' | 'warning'
  readonly message: string
}

type Env = Readonly<Record<string, string | undefined>>

const filled = (value: string | undefined) => !!value?.trim()

function siteUrlIssue(value: string | undefined): ConfigIssue | null {
  const message = 'must be the public https origin without a trailing slash'
  if (!filled(value)) return { name: 'NEXT_PUBLIC_SITE_URL', severity: 'error', message }
  try {
    const url = new URL(value as string)
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
    if (url.protocol !== 'https:' || local || (value as string).endsWith('/')) {
      return { name: 'NEXT_PUBLIC_SITE_URL', severity: 'error', message }
    }
    return null
  } catch {
    return { name: 'NEXT_PUBLIC_SITE_URL', severity: 'error', message }
  }
}

export function checkProductionConfig(env: Env): readonly ConfigIssue[] {
  const issues: ConfigIssue[] = []
  const missing = (name: string, severity: ConfigIssue['severity'], message: string) => {
    if (!filled(env[name])) issues.push({ name, severity, message })
  }

  const site = siteUrlIssue(env.NEXT_PUBLIC_SITE_URL)
  if (site) issues.push(site)

  // An intentional pause must remain distinguishable from lost deployment settings.
  if (env.ANALYTICS_ENABLED === 'true') {
    const origin = env.ANALYTICS_ORIGIN
    if (!origin || origin !== env.NEXT_PUBLIC_SITE_URL || URL.parse(origin)?.origin !== origin) {
      issues.push({
        name: 'ANALYTICS_ORIGIN',
        severity: 'error',
        message: 'must match the exact public site origin',
      })
    }
    const collector = URL.parse(env.ANALYTICS_UMAMI_URL ?? '')
    if (
      !collector ||
      !['http:', 'https:'].includes(collector.protocol) ||
      collector.username ||
      collector.password ||
      collector.pathname !== '/' ||
      collector.search ||
      collector.hash
    ) {
      issues.push({
        name: 'ANALYTICS_UMAMI_URL',
        severity: 'error',
        message: 'must be an HTTP(S) collector origin',
      })
    }
    if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(env.ANALYTICS_UMAMI_WEBSITE_ID ?? '')) {
      issues.push({
        name: 'ANALYTICS_UMAMI_WEBSITE_ID',
        severity: 'error',
        message: 'must be a configured website UUID',
      })
    }
    if (env.ANALYTICS_TRUST_CADDY === 'true') {
      missing('ANALYTICS_IP_KEY', 'error', 'required for pseudonymous session input')
    } else if (env.ANALYTICS_TRUST_CADDY !== 'false') {
      issues.push({
        name: 'ANALYTICS_TRUST_CADDY',
        severity: 'error',
        message: 'explicitly choose true or false for the proxy trust setting',
      })
    }
  } else if (env.ANALYTICS_ENABLED !== 'false') {
    issues.push({
      name: 'ANALYTICS_ENABLED',
      severity: 'error',
      message: 'set true to measure or false to pause',
    })
  }

  missing('ONOFFICE_API_TOKEN', 'error', 'every form answers 503 without it')
  missing('ONOFFICE_API_SECRET', 'error', 'every form answers 503 without it')
  missing('ALTCHA_HMAC_SECRET', 'error', 'open forms fail once after every restart')

  const smtp = ['LEAD_SMTP_HOST', 'LEAD_SMTP_PORT', 'LEAD_SMTP_USER', 'LEAD_SMTP_PASSWORD']
  for (const name of smtp) missing(name, 'error', 'leads reach onOffice only, no mail to the team')
  missing('LEAD_AUDIT_MAIL_TO', 'error', 'atondix receives no reference notification')
  missing(
    'LEAD_CONFIRMATION_FROM',
    'error',
    'visitors get no confirmation mail although the privacy policy announces one',
  )

  if (env.CHAT_ENABLED !== 'false') {
    missing('OPENROUTER_API_KEY', 'error', '/ki promises a working assistant')
  }
  if (env.TRUST_PROXY !== 'true' && env.CHAT_TRUST_PROXY !== 'true') {
    issues.push({
      name: 'TRUST_PROXY',
      severity: 'warning',
      message: 'rate limits are shared by all visitors until the proxy sets x-real-ip',
    })
  }
  return issues
}
