#!/usr/bin/env node
/**
 * Smoke test against a running deployment, read-only — it sends no lead.
 *
 *   node scripts/smoke-test.mjs https://www.immonationgmbh.de
 *   node scripts/smoke-test.mjs http://localhost:3100 --allow-incomplete
 *
 * Exits 1 on the first failed group and prints every check. `--allow-incomplete` accepts
 * `configComplete: false` (local runs without production secrets); without it, a deployment
 * with missing secrets fails. Against the demo host the page checks fail by design: it sends
 * `X-Robots-Tag: noindex` on every page. Runbook: docs/operations/release-runbook.md.
 */

const [rawOrigin, ...flags] = process.argv.slice(2)
if (!rawOrigin || !/^https?:\/\//.test(rawOrigin)) {
  console.error('Usage: node scripts/smoke-test.mjs <origin> [--allow-incomplete]')
  process.exit(2)
}
const origin = rawOrigin.replace(/\/$/, '')
const allowIncomplete = flags.includes('--allow-incomplete')
let failures = 0

async function request(path, init = {}) {
  return fetch(`${origin}${path}`, {
    redirect: 'manual',
    signal: AbortSignal.timeout(15_000),
    ...init,
  })
}

async function check(label, run) {
  try {
    const detail = await run()
    console.log(`ok    ${label}${detail ? ` — ${detail}` : ''}`)
  } catch (error) {
    failures += 1
    console.log(`FAIL  ${label} — ${error instanceof Error ? error.message : error}`)
  }
}

function expect(condition, message) {
  if (!condition) throw new Error(message)
}

await check('health endpoint', async () => {
  const response = await request('/api/health')
  expect(response.status === 200, `status ${response.status}`)
  const body = await response.json()
  expect(body.ok === true, 'ok is not true')
  expect(
    body.configComplete || allowIncomplete,
    'configComplete is false — see server log [config]',
  )
  return `configComplete=${body.configComplete}`
})

await check('root redirects to /de', async () => {
  const response = await request('/')
  expect([307, 308].includes(response.status), `status ${response.status}`)
  expect(
    response.headers.get('location')?.endsWith('/de'),
    `location ${response.headers.get('location')}`,
  )
})

await check('website tour MP4 supports byte ranges', async () => {
  const response = await request('/videos/home/website-intro.mp4', {
    headers: { Range: 'bytes=0-15' },
  })
  if (response.status !== 206) {
    await response.body?.cancel()
    throw new Error(`expected status 206, got ${response.status}`)
  }
  const bytes = Buffer.from(await response.arrayBuffer())
  expect(response.headers.get('content-type') === 'video/mp4', 'expected video/mp4')
  expect(bytes.length === 16 && bytes.toString('ascii', 4, 8) === 'ftyp', 'missing MP4 header')
})

for (const path of [
  '/de',
  '/en',
  '/de/kontakt',
  '/de/bewertung',
  '/de/tippgeber',
  '/de/ki',
  '/de/impressum',
  '/de/datenschutz',
]) {
  await check(`page ${path}`, async () => {
    const response = await request(path)
    expect(response.status === 200, `status ${response.status}`)
    const html = await response.text()
    expect(html.includes('<link rel="canonical"'), 'no canonical link')
    expect(html.includes('application/ld+json'), 'no JSON-LD')
    const robots = response.headers.get('x-robots-tag') ?? ''
    if (!origin.includes('localhost')) {
      expect(!/noindex/i.test(robots), `X-Robots-Tag: ${robots}`)
    }
  })
}

await check('sitemap.xml and robots.txt', async () => {
  const sitemap = await request('/sitemap.xml')
  expect(sitemap.status === 200, `sitemap status ${sitemap.status}`)
  const xml = await sitemap.text()
  const urls = xml.match(/<loc>/g)?.length ?? 0
  expect(urls > 100, `only ${urls} URLs`)
  const robots = await (await request('/robots.txt')).text()
  expect(/Sitemap:\s*https?:\/\//.test(robots), 'robots.txt has no sitemap line')
  return `${urls} URLs`
})

await check('spam-protection challenge', async () => {
  const response = await request('/api/challenge')
  expect(response.status === 200, `status ${response.status}`)
  expect(response.headers.get('cache-control') === 'no-store', 'challenge is cacheable')
  const body = await response.json()
  expect(typeof body.signature === 'string', 'no signed challenge')
})

await check('form endpoints refuse foreign origins', async () => {
  const response = await request('/api/contact', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'https://attacker.example' },
    body: '{}',
  })
  expect(response.status === 403, `status ${response.status}`)
})

await check('llms.txt', async () => {
  const response = await request('/llms.txt')
  expect(response.status === 200, `status ${response.status}`)
})

console.log(failures ? `\n${failures} check(s) failed.` : '\nAll checks passed.')
process.exit(failures ? 1 : 0)
