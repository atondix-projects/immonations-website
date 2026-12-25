import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { once } from 'node:events'
import { request } from 'node:http'
import { writeFile } from 'node:fs/promises'

const socket = createServer()
await new Promise((resolve) => socket.listen(0, '127.0.0.1', resolve))
const port = socket.address().port
await new Promise((resolve) => socket.close(resolve))
const origin = `http://localhost:${port}`
const child = spawn(
  process.execPath,
  ['node_modules/next/dist/bin/next', 'start', '--hostname', 'localhost', '--port', String(port)],
  {
    stdio: 'ignore',
    windowsHide: true,
    env: {
      ...process.env,
      ONOFFICE_API_TOKEN: '',
      ONOFFICE_API_SECRET: '',
      GOOGLE_BUSINESS_REFRESH_TOKEN: '',
      CHAT_ENABLED: 'false',
    },
  },
)
const exited = once(child, 'exit')
try {
  let ready = false
  for (let attempt = 0; attempt < 120; attempt++) {
    if (child.exitCode !== null) throw new Error('Production renderer exited')
    try {
      ready = (await fetch(`${origin}/de`, { signal: AbortSignal.timeout(1000) })).ok
    } catch {
      /* starting */
    }
    if (ready) break
    await new Promise((resolve) => setTimeout(resolve, 500))
  }
  assert(ready, 'Production renderer startup')
  const checks = []
  for (const pathname of [
    '/de',
    '/en',
    '/de/angebote',
    '/en/properties',
    '/de/opengraph-image',
    '/en/opengraph-image',
    '/robots.txt',
    '/sitemap.xml',
    '/llms.txt',
    '/llms-full.txt',
    '/de/bewertung',
    '/de/grundstueck-verkaufen-schwabach',
    '/en/sell-land-schwabach',
  ]) {
    const response = await fetch(`${origin}${pathname}`, {
      redirect: 'manual',
      signal: AbortSignal.timeout(30000),
    })
    assert.equal(response.status, 200, pathname)
    const type = response.headers.get('content-type')
    if (pathname.endsWith('/opengraph-image')) {
      assert.match(type, /^image\//)
      assert((await response.arrayBuffer()).byteLength > 1000)
    } else {
      const body = await response.text()
      if (pathname === '/sitemap.xml') {
        const urls = [...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]))
        const paths = new Set(urls.map((url) => url.pathname))
        assert.equal(paths.size, urls.length, 'Sitemap URLs must be unique')
        assert(urls.every((url) => url.origin === 'https://www.immonationgmbh.de'))
        for (const path of [
          '/de',
          '/en',
          '/de/haus-verkaufen-schwabach',
          '/en/sell-house-schwabach',
          '/de/wohnung-verkaufen-schwabach',
          '/en/sell-apartment-schwabach',
          '/de/referenzen/zirndorf-marienbader',
          '/en/references/zirndorf-marienbader',
        ]) {
          assert(paths.has(path), `Missing sitemap page: ${path}`)
        }
        for (const path of ['/de/grundstueck-verkaufen-schwabach', '/en/sell-land-schwabach']) {
          assert(paths.has(path), `Missing sitemap page: ${path}`)
        }
      }
      if (pathname.endsWith('-schwabach')) {
        assert(body.includes(`rel="canonical" href="https://www.immonationgmbh.de${pathname}"`))
        assert.doesNotMatch(body, /<meta[^>]+noindex/i)
        assert.match(
          body,
          /href="https:\/\/www\.schwabach\.de\/[^"]+gutachterausschuss-stadt-schwabach\.html"/,
        )
        assert.match(body, /BayernAtlas/)
      }
      if (pathname === '/robots.txt')
        assert(body.includes('Sitemap: https://www.immonationgmbh.de/sitemap.xml'))
      if (pathname.startsWith('/llms'))
        assert.match(body, /^# Immonation/, `${pathname} must serve the Immonation text`)
      if (type?.includes('text/html'))
        assert(body.includes('rel="canonical" href="https://www.immonationgmbh.de/'))
    }
    assert.equal(
      response.headers.get('x-robots-tag'),
      null,
      'Local/main host must remain indexable',
    )
    checks.push({ pathname, status: response.status, contentType: type })
  }
  for (const pathname of ['/mietverwaltung', '/professionelle-mietverwaltung']) {
    const response = await fetch(`${origin}${pathname}`, { redirect: 'manual' })
    assert.equal(response.status, 410, pathname)
    assert.equal(response.headers.get('x-robots-tag'), 'noindex, follow')
    checks.push({ pathname, status: response.status })
  }
  for (const [pathname, target] of [
    ['/unternehmen', '/de/gruppe'],
    ['/immobilienpreise-nuernberg-furth-erlangen', '/de/preisatlas'],
    ['/partner', '/de/ueber'],
    ['/immobilienbewertung', '/de/bewertung'],
    ['/ueber-uns', '/de/ueber'],
    ['/immobilie-verkaufen', '/de/verkaufen'],
    ['/leistungen', '/de#leistungen'],
    ['/team', '/de/ueber'],
    ['/de/immobilienbewertung', '/de/bewertung'],
    ['/de/nische/erbfall', '/de/erbimmobilie-verkaufen'],
  ]) {
    const response = await fetch(`${origin}${pathname}`, { redirect: 'manual' })
    assert.equal(response.status, 301, pathname)
    const destination = new URL(response.headers.get('location'), origin)
    assert.equal(destination.pathname + destination.hash, target)
    checks.push({ pathname, status: response.status, target })
  }
  // Node's fetch discards a custom Host header; node:http sends the host under test.
  const withHost = (host, pathname, options = {}) =>
    new Promise((resolve, reject) => {
      const req = request(
        `${origin}${pathname}`,
        { headers: { Host: host }, timeout: 30000, ...options },
        (response) => {
          response.resume()
          resolve(response)
        },
      ).on('error', reject)
      req.end(options.method === 'POST' ? '{}' : undefined)
    })
  for (const host of [
    'immonationgmbh.sites.atondix.de',
    'www.immonationgmbh.de',
    'immonationgmbh.de',
  ]) {
    const response = await withHost(host, '/de/angebote?source=seo-check')
    const robots = response.headers['x-robots-tag'] ?? null
    if (host !== 'www.immonationgmbh.de') {
      assert.equal(response.statusCode, 301, host)
      assert.equal(
        response.headers.location,
        'https://www.immonationgmbh.de/de/angebote?source=seo-check',
      )
    } else {
      assert.equal(response.statusCode, 200, host)
      assert.doesNotMatch(response.headers.link ?? '', /hreflang=/i, host)
    }
    assert.equal(robots, null, host)
    checks.push({ host, xRobotsTag: robots, status: response.statusCode })
  }
  const previewHost = 'immonationgmbh.sites.atondix.de'
  const rootRedirect = await withHost(previewHost, '/')
  assert.equal(rootRedirect.statusCode, 301)
  assert.equal(new URL(rootRedirect.headers.location).href, 'https://www.immonationgmbh.de/')
  const previewLogin = await withHost(previewHost, '/api/atondix/preview?token=test')
  assert.equal(previewLogin.statusCode, 307)
  assert.equal(
    previewLogin.headers.location,
    'https://www.immonationgmbh.de/api/atondix/preview?token=test',
  )
  const callback = await withHost(previewHost, '/api/atondix/revalidate', { method: 'POST' })
  assert.equal(callback.statusCode, 401, 'Unsigned Cockpit callback must stay protected')
  assert.equal(callback.headers['x-robots-tag'], 'noindex, nofollow')
  await writeFile(
    'docs/seo-2026/http-verification.json',
    JSON.stringify({ checkedAt: new Date().toISOString(), checks }, null, 2) + '\n',
  )
  console.log(`SEO production HTTP checks passed: ${checks.length}`)
} finally {
  child.kill()
  await exited
}
