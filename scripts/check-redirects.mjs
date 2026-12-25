import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const canonical = 'https://www.immonationgmbh.de'
const apex = 'http://immonationgmbh.de'
const origins = [apex, 'http://www.immonationgmbh.de', 'https://immonationgmbh.de', canonical]
const csv = await readFile(
  new URL('../docs/seo/weiterleitungen-altseite.csv', import.meta.url),
  'utf8',
)
const rows = csv
  .trim()
  .split(/\r?\n/)
  .slice(1)
  .map((line) => line.split(';'))
const expected = new Map(rows.map(([, source, , target]) => [source, target]))
const query = '?ort=F%C3%BCrth&ref=one&ref=two'
let checks = 0

async function check(url, status, target, language = 'de') {
  const response = await fetch(url, {
    headers: { 'accept-language': language },
    redirect: 'manual',
    signal: AbortSignal.timeout(15000),
  })
  const location = response.headers.get('location')
  await response.body?.cancel()
  assert.equal(response.status, status, `${url} returned ${response.status} instead of ${status}`)
  assert.equal(location, target, `${url} redirected to ${location} instead of ${target}`)
  checks++
}

for (const path of ['/', '/de/stadt/zirndorf', '/en/contact', '/robots.txt', '/sitemap.xml']) {
  for (const search of ['', query]) {
    await check(apex + path + search, 308, canonical + path + search)
  }
}
for (const lang of ['de', 'en']) {
  await check(canonical + '/', 307, '/' + lang, lang)
}
for (const source of [
  '/cookie-einstellungen/',
  '/kontakt/',
  '/neubauprojekt-brunn/',
  '/verkaufte-objekte/',
]) {
  const destination = expected.get(source)
  assert.ok(destination?.startsWith('/de'), source)
  for (const search of ['', query]) {
    const target = new URL(destination, canonical)
    target.search = search
    for (const path of [source, source.slice(0, -1)]) {
      await Promise.all(origins.map((origin) => check(origin + path + search, 301, target.href)))
    }
    await check(target.href, 200, null)
  }
}
console.log(`${checks} redirect and destination checks passed.`)
