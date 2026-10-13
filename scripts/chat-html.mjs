import { parse } from 'parse5'

export function extractPublicMain(html) {
  const document = parse(html)
  const find = (node, tag) =>
    node.tagName === tag
      ? node
      : (node.childNodes ?? []).map((child) => find(child, tag)).find(Boolean)
  const main = find(document, 'main')
  if (!main) throw new Error('Missing public main content')
  const ignored = new Set([
    'script',
    'style',
    'template',
    'noscript',
    'svg',
    'form',
    'button',
    'input',
    'textarea',
    'select',
    'nav',
  ])
  function text(node) {
    if (ignored.has(node.tagName)) return ''
    if (
      node.attrs?.some(
        (attr) =>
          attr.name === 'hidden' ||
          (attr.name === 'aria-hidden' && attr.value === 'true') ||
          (attr.name === 'style' && /display\s*:\s*none|visibility\s*:\s*hidden/i.test(attr.value)),
      )
    )
      return ''
    if (node.nodeName === '#text') return node.value
    const value = (node.childNodes ?? []).map(text).join(' ')
    return ['p', 'h1', 'h2', 'h3', 'li', 'dt', 'dd', 'section', 'article'].includes(node.tagName)
      ? `\n${value}\n`
      : value
  }
  const content = text(main)
    .replace(/[ \t]+/g, ' ')
    .replace(/\s*\n\s*/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
  const heading = find(main, 'h1')
  return { title: heading ? text(heading).trim() : '', text: content }
}

export function sitemapPaths(xml) {
  // URL hosts from the sitemap are never fetched; only validated localized paths are used.
  const paths = new Set()
  for (const match of xml.matchAll(/(?:<loc>|\bhref=")([^<"]+)/g)) {
    const url = new URL(match[1].replace(/&amp;/g, '&'))
    if (!/^\/(de|en)(?:\/[a-z0-9-]+)*$/.test(url.pathname) || url.search || url.hash)
      throw new Error('Invalid public sitemap URL')
    if (/^\/(?:de\/objekt|en\/property)\//.test(url.pathname)) continue
    paths.add(url.pathname)
  }
  return [...paths].sort()
}
