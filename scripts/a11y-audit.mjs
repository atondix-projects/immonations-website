#!/usr/bin/env node
/**
 * axe-core WCAG 2.0–2.2 A/AA audit of a running build, desktop (1366 px) and mobile (375 px),
 * with reduced motion.
 *
 *   node scripts/a11y-audit.mjs http://localhost:3100 /de /de/kontakt /en …
 *   node scripts/a11y-audit.mjs http://localhost:3100            # every sitemap URL
 *
 * Writes output/a11y-audit.json and exits 1 if any page has a violation. axe-core comes in
 * through eslint-plugin-jsx-a11y (eslint-config-next), so no extra dependency is needed.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { chromium } from '@playwright/test'

// pnpm keeps transitive packages private: walk eslint-config-next → jsx-a11y → axe-core.
const fromRoot = createRequire(import.meta.url)
const fromConfig = createRequire(fromRoot.resolve('eslint-config-next'))
const axePath = createRequire(fromConfig.resolve('eslint-plugin-jsx-a11y')).resolve(
  'axe-core/axe.min.js',
)

const [rawOrigin = 'http://localhost:3100', ...given] = process.argv.slice(2)
const origin = rawOrigin.replace(/\/$/, '')
const paths = given.length
  ? given
  : [...(await (await fetch(`${origin}/sitemap.xml`)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(
      ([, loc]) => new URL(loc).pathname,
    )

const VIEWPORTS = [
  ['desktop', { width: 1366, height: 900 }],
  ['mobile', { width: 375, height: 812 }],
]
const browser = await chromium.launch()
const results = []
for (const [label, viewport] of VIEWPORTS) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce' })
  const page = await context.newPage()
  for (const path of paths) {
    await page.goto(origin + path, { waitUntil: 'networkidle', timeout: 60_000 }).catch(() => {})
    await page.addScriptTag({ path: axePath })
    const violations = await page.evaluate(async () => {
      const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
      const run = await window.axe.run(document, {
        runOnly: { type: 'tag', values: tags },
        resultTypes: ['violations'],
      })
      return run.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        count: v.nodes.length,
        nodes: v.nodes
          .slice(0, 4)
          .map((n) => ({ target: n.target.join(' '), html: n.html.slice(0, 200) })),
      }))
    })
    results.push({ path, viewport: label, violations })
    console.log(label, path, violations.map((v) => `${v.id}(${v.count})`).join(' ') || 'clean')
  }
  await context.close()
}
await browser.close()

mkdirSync('output', { recursive: true })
writeFileSync('output/a11y-audit.json', JSON.stringify(results, null, 2))
const failing = results.filter((r) => r.violations.length).length
console.log(
  failing ? `\n${failing} page/viewport combination(s) with violations.` : '\nNo violations.',
)
process.exit(failing ? 1 : 0)
