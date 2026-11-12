import { readdir, readFile, mkdir, writeFile, access } from 'node:fs/promises'
import path from 'node:path'
import { parse } from 'parse5'

// Audit rendered production HTML, rather than assuming metadata builders are used correctly.
const args = process.argv.slice(2)
const output = args[args.indexOf('--output') + 1] || 'docs/seo-2026/rendered-audit.json'
const root = path.resolve('.next/server/app')
const site = 'https://www.immonationgmbh.de'
async function files(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  return (
    await Promise.all(
      entries.map((e) =>
        e.isDirectory() ? files(path.join(dir, e.name)) : path.join(dir, e.name),
      ),
    )
  ).flat()
}
function walk(node, fn) {
  fn(node)
  for (const child of node.childNodes || []) walk(child, fn)
}
function text(node) {
  return node.nodeName === '#text' ? node.value : (node.childNodes || []).map(text).join(' ')
}
function compact(value) {
  return value.replace(/\s+/g, ' ').trim()
}
function attrs(node) {
  return Object.fromEntries((node.attrs || []).map((a) => [a.name, a.value]))
}
const rows = []
for (const file of (await files(root)).filter(
  (f) => /[/\\](de|en)([/\\]|\.html$)/.test(f) && f.endsWith('.html'),
)) {
  const dom = parse(await readFile(file, 'utf8'))
  const row = {
    file: path.relative(root, file).replaceAll('\\', '/'),
    title: '',
    description: '',
    lang: '',
    canonical: '',
    alternates: {},
    meta: {},
    h1: [],
    schemas: [],
    links: [],
    images: [],
    issues: [],
  }
  walk(dom, (n) => {
    const a = attrs(n)
    if (n.tagName === 'html') row.lang = a.lang
    if (n.tagName === 'title') row.title = compact(text(n))
    if (n.tagName === 'h1') row.h1.push(compact(text(n)))
    if (n.tagName === 'meta') row.meta[a.name || a.property] = a.content
    if (n.tagName === 'link' && a.rel === 'canonical') row.canonical = a.href
    if (n.tagName === 'link' && a.rel === 'alternate' && a.hreflang)
      row.alternates[a.hreflang] = a.href
    if (n.tagName === 'a' && a.href) row.links.push(a.href)
    if (n.tagName === 'img') row.images.push({ src: a.src, alt: a.alt })
    if (n.tagName === 'script' && a.type === 'application/ld+json') {
      try {
        const data = JSON.parse(text(n))
        row.schemas.push(...(Array.isArray(data) ? data : [data]))
      } catch {
        row.issues.push('invalid-jsonld')
      }
    }
  })
  row.description = row.meta.description || ''
  row.noindex = /noindex/.test(row.meta.robots || '')
  for (const key of ['title', 'description', 'canonical'])
    if (!row[key]) row.issues.push(`missing-${key}`)
  if (row.h1.length !== 1) row.issues.push(`h1-count:${row.h1.length}`)
  for (const key of [
    'og:title',
    'og:description',
    'og:url',
    'og:image',
    'twitter:card',
    'twitter:image',
  ])
    if (!row.meta[key]) row.issues.push(`missing-${key}`)
  if (row.canonical && !row.canonical.startsWith(site + '/'))
    row.issues.push('wrong-canonical-origin')
  if (!row.schemas.length) row.issues.push('missing-jsonld')
  if (!row.alternates[row.lang]) row.issues.push('missing-self-hreflang')
  row.links = [...new Set(row.links)]
  row.schemaTypes = [
    ...new Set(
      row.schemas.flatMap(
        (s) => s['@type'] || (s['@graph'] || []).flatMap((n) => n['@type'] || []),
      ),
    ),
  ]
  rows.push(row)
}
const byUrl = new Map(rows.map((r) => [r.canonical, r]))
const knownPaths = new Set(
  rows.flatMap((row) => [new URL(row.canonical).pathname, `/${row.file.replace(/\.html$/, '')}`]),
)
// Offers are server-rendered from the live provider and do not produce static HTML files.
for (const value of ['/', '/de/angebote', '/en/properties']) knownPaths.add(value)
const redirects = JSON.parse(await readFile('.next/routes-manifest.json', 'utf8')).redirects
const checkedAssets = new Map()
const unresolvedLinks = new Map()
for (const row of rows) {
  for (const href of row.links) {
    if (/^(?:mailto:|tel:|javascript:)/.test(href)) continue
    const url = new URL(href, row.canonical)
    if (url.origin !== site || url.pathname.startsWith('/api/') || knownPaths.has(url.pathname))
      continue
    if (redirects.some((redirect) => new RegExp(redirect.regex).test(url.pathname))) continue
    if (!checkedAssets.has(url.pathname)) {
      checkedAssets.set(
        url.pathname,
        await access(path.join('public', decodeURIComponent(url.pathname))).then(
          () => true,
          () => false,
        ),
      )
    }
    if (!checkedAssets.get(url.pathname))
      unresolvedLinks.set(url.pathname, [
        ...(unresolvedLinks.get(url.pathname) || []),
        row.canonical,
      ])
  }
  for (const [lang, url] of Object.entries(row.alternates)) {
    const other = byUrl.get(url)
    if (!other) row.issues.push(`alternate-missing:${lang}:${url}`)
    else if (!row.noindex && other.noindex) row.issues.push(`alternate-noindex:${lang}`)
    else if (!row.noindex && other.alternates[row.lang] !== row.canonical)
      row.issues.push(`alternate-nonreciprocal:${lang}`)
  }
  for (const image of [row.meta['og:image'], row.meta['twitter:image']].filter(Boolean)) {
    const url = new URL(image, site)
    if (url.origin === site && !url.pathname.endsWith('/opengraph-image')) {
      try {
        await access(path.join('public', decodeURIComponent(url.pathname)))
      } catch {
        row.issues.push(`social-image-missing:${url.pathname}`)
      }
    }
  }
}
function duplicates(key) {
  const groups = new Map()
  for (const r of rows.filter((r) => !r.noindex)) {
    const value = key(r)
    if (!value) continue
    groups.set(value, [...(groups.get(value) || []), r.canonical])
  }
  return [...groups]
    .filter(([, urls]) => new Set(urls).size > 1)
    .map(([value, urls]) => ({ value, urls: [...new Set(urls)] }))
}
const published = new Set(rows.filter((row) => !row.noindex).map((row) => row.canonical))
const edges = new Map([...published].map((url) => [url, new Set()]))
for (const row of rows.filter((row) => !row.noindex)) {
  for (const href of row.links) {
    const target = new URL(href, row.canonical)
    target.hash = ''
    target.search = ''
    if (published.has(target.href)) edges.get(row.canonical).add(target.href)
  }
}
const reached = new Set([`${site}/de`, `${site}/en`])
const queue = [...reached]
for (let index = 0; index < queue.length; index++) {
  for (const target of edges.get(queue[index]) || []) {
    if (!reached.has(target)) {
      reached.add(target)
      queue.push(target)
    }
  }
}
const summary = {
  generatedAt: new Date().toISOString(),
  htmlPages: rows.length,
  indexable: rows.filter((r) => !r.noindex).length,
  issueCounts: Object.fromEntries(
    [...new Set(rows.flatMap((r) => r.issues.map((i) => i.split(':')[0])))].map((i) => [
      i,
      rows.filter((r) => r.issues.some((x) => x.split(':')[0] === i)).length,
    ]),
  ),
  duplicateTitles: duplicates((r) => r.title),
  duplicateDescriptions: duplicates((r) => r.description),
  duplicateH1s: duplicates((r) => r.h1.join(' ')),
  unresolvedInternalLinks: [...unresolvedLinks].map(([path, sources]) => ({
    path,
    sources: [...new Set(sources)],
  })),
  orphanCanonicalPages: [...published].filter((url) => !reached.has(url)),
}
await mkdir(path.dirname(output), { recursive: true })
await writeFile(output, JSON.stringify({ summary, pages: rows }, null, 2) + '\n')
await writeFile(output.replace(/\.json$/, '.summary.json'), JSON.stringify(summary, null, 2) + '\n')
console.log(JSON.stringify(summary, null, 2))
if (
  args.includes('--strict') &&
  (Object.keys(summary.issueCounts).length ||
    unresolvedLinks.size ||
    summary.duplicateTitles.length ||
    summary.duplicateDescriptions.length ||
    summary.orphanCanonicalPages.length)
)
  process.exitCode = 1
