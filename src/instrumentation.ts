/** Läuft einmal beim Start jeder Serverinstanz (Next.js-Konvention, siehe `next/dist/docs`). */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  if (process.env.NODE_ENV !== 'production') return
  if (process.env.NEXT_PHASE === 'phase-production-build') return

  const { checkProductionConfig } = await import('@/lib/ops/runtime-config')
  for (const issue of checkProductionConfig(process.env)) {
    const line = `[config] ${issue.name}: ${issue.message}`
    if (issue.severity === 'error') console.error(line)
    else console.warn(line)
  }
}
