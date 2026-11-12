import { mkdir, writeFile } from 'node:fs/promises'
import { parse } from 'parse5'

const site = 'https://www.immonationgmbh.de'
const sitemapResponse = await fetch(`${site}/sitemap.xml`, { signal: AbortSignal.timeout(30000) })
if (!sitemapResponse.ok) throw new Error(`Sitemap HTTP ${sitemapResponse.status}`)
const sitemap = await sitemapResponse.text()
const urls = [...new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]))]
function walk(node, fn) {
  fn(node)
  for (const child of node.childNodes || []) walk(child, fn)
}
function text(node) {
  return node.nodeName === '#text' ? node.value : (node.childNodes || []).map(text).join(' ')
}
const pages = []
for (let offset = 0; offset < urls.length; offset += 4) {
  pages.push(
    ...(await Promise.all(
      urls.slice(offset, offset + 4).map(async (url) => {
        try {
          const response = await fetch(url, { signal: AbortSignal.timeout(30000) })
          const row = {
            url,
            finalUrl: response.url,
            status: response.status,
            title: '',
            h1: [],
            canonical: '',
            alternates: {},
            meta: {},
            schemaTypes: [],
            issues: [],
          }
          walk(parse(await response.text()), (node) => {
            const attrs = Object.fromEntries((node.attrs || []).map((a) => [a.name, a.value]))
            if (node.tagName === 'title') row.title = text(node).trim()
            if (node.tagName === 'h1') row.h1.push(text(node).replace(/\s+/g, ' ').trim())
            if (node.tagName === 'meta') row.meta[attrs.name || attrs.property] = attrs.content
            if (node.tagName === 'link' && attrs.rel === 'canonical') row.canonical = attrs.href
            if (node.tagName === 'link' && attrs.hreflang)
              row.alternates[attrs.hreflang] = attrs.href
            if (node.tagName === 'script' && attrs.type === 'application/ld+json') {
              try {
                const data = JSON.parse(text(node))
                row.schemaTypes.push(
                  ...(Array.isArray(data) ? data : [data]).flatMap(
                    (s) => s['@type'] || (s['@graph'] || []).flatMap((n) => n['@type'] || []),
                  ),
                )
              } catch {
                row.issues.push('invalid-jsonld')
              }
            }
          })
          if (row.status !== 200) row.issues.push(`http:${row.status}`)
          if (!row.title) row.issues.push('missing-title')
          if (!row.meta.description) row.issues.push('missing-description')
          if (!row.canonical) row.issues.push('missing-canonical')
          if (row.h1.length !== 1) row.issues.push(`h1-count:${row.h1.length}`)
          for (const key of ['og:title', 'og:description', 'og:url', 'og:image', 'twitter:card'])
            if (!row.meta[key]) row.issues.push(`missing-${key}`)
          if (!row.schemaTypes.length) row.issues.push('missing-jsonld')
          return row
        } catch (error) {
          return { url, issues: [`fetch-error:${error.message}`] }
        }
      }),
    )),
  )
}
const robots = await fetch(`${site}/robots.txt`, { signal: AbortSignal.timeout(30000) }).then((r) =>
  r.text(),
)
const report = {
  checkedAt: new Date().toISOString(),
  scope:
    'All URLs in public production sitemap; existing Baukasten site, distinct from local Next.js repository.',
  sitemapUrls: urls.length,
  robots,
  pages,
}
await mkdir('docs/seo-2026', { recursive: true })
await writeFile('docs/seo-2026/live-baseline.json', JSON.stringify(report, null, 2) + '\n')
console.log(
  JSON.stringify({
    sitemapUrls: urls.length,
    pagesFetched: pages.length,
    issues: pages.reduce((a, p) => a + p.issues.length, 0),
  }),
)
