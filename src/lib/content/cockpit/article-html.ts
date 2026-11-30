import { parseFragment, type DefaultTreeAdapterTypes } from 'parse5'
import type { TocItem } from '@/lib/content/toc'
import { localized, safeManagedUrl, type ManagedSnapshot } from './model'

const tags = new Set([
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'ul',
  'ol',
  'li',
  'a',
  'h2',
  'h3',
  'h4',
  'blockquote',
  'hr',
  'img',
  'video',
  'table',
  'thead',
  'tbody',
  'tr',
  'th',
  'td',
  'code',
  'pre',
])
const dropped = new Set(['script', 'style', 'iframe', 'object', 'embed', 'template', 'svg', 'math'])
const escape = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const media = (src: string, video: boolean) =>
  !/[\u0000-\u0020\u007f\\]/.test(src) &&
  !src.includes('..') &&
  (new RegExp(video ? '^/videos/[A-Za-z0-9_./-]+$' : '^/images/[A-Za-z0-9_./-]+$').test(src) ||
    (!video && /^https:\/\/cockpit\.atondix\.de\/api\/content-assets\/[A-Za-z0-9_-]+$/.test(src)))

export function prepareArticleHtml(
  input: string,
  snapshot: ManagedSnapshot | null = null,
  locale = 'de',
): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = [],
    seen = new Map<string, number>()
  if (input.length > 100000) return { html: '', toc }
  const text = (node: DefaultTreeAdapterTypes.ChildNode): string =>
    'value' in node ? node.value : 'childNodes' in node ? node.childNodes.map(text).join('') : ''
  function render(node: DefaultTreeAdapterTypes.ChildNode, depth = 0): string {
    if (depth > 100) return ''
    if ('value' in node) return escape(node.value)
    if (!('tagName' in node) || dropped.has(node.tagName)) return ''
    const children = node.childNodes.map((child) => render(child, depth + 1)).join('')
    if (!tags.has(node.tagName)) return children
    const attr = (name: string) => node.attrs.find((item) => item.name === name)?.value ?? ''
    let attributes = ''
    if (node.tagName === 'a') {
      const original = attr('href'),
        entry = snapshot?.collections.links?.entries.find(
          (entry) => entry.values.source === original,
        ),
        replacement = localized(entry?.values.link, locale)
      const href = safeManagedUrl(
        replacement && typeof replacement === 'object' && 'href' in replacement
          ? replacement.href
          : original,
      )
      if (href) attributes = ` href="${escape(href)}" rel="noopener noreferrer"`
    }
    if (node.tagName === 'h2' || node.tagName === 'h3') {
      const title = text(node).trim(),
        base =
          title
            .normalize('NFKD')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '') || 'section'
      const count = seen.get(base) ?? 0
      seen.set(base, count + 1)
      const id = count ? `${base}-${count}` : base
      toc.push({ id, title, level: node.tagName === 'h2' ? 2 : 3 })
      attributes += ` id="${id}"`
    }
    if (node.tagName === 'br' || node.tagName === 'hr') return `<${node.tagName}>`
    if (node.tagName === 'img' || node.tagName === 'video') {
      let src = attr('src'),
        alt = attr('alt')
      const video = node.tagName === 'video'
      if (!media(src, video)) return ''
      const entry = snapshot?.collections[video ? 'video_media' : 'media']?.entries.find(
        (entry) =>
          entry.values.source === src ||
          (!video && Array.isArray(entry.values.aliases) && entry.values.aliases.includes(src)),
      )
      const image = entry?.values.image
      if (
        !video &&
        image &&
        typeof image === 'object' &&
        'url' in image &&
        typeof image.url === 'string' &&
        /^https:\/\/cockpit\.atondix\.de\/api\/content-assets\/[A-Za-z0-9_-]+$/.test(image.url)
      ) {
        src = image.url
        if ('alt' in image && typeof image.alt === 'string') alt = image.alt
      }
      const replacement = video ? localized(entry?.values.link, locale) : null
      const url =
        replacement && typeof replacement === 'object' && 'href' in replacement
          ? safeManagedUrl(replacement.href)
          : null
      if (url && /^(?:https:\/\/|\/videos\/)/.test(url)) src = url
      return video
        ? `<video src="${escape(src)}" controls preload="none">${children}</video>`
        : `<img src="${escape(src)}" alt="${escape(alt.slice(0, 500))}" loading="lazy" decoding="async">`
    }
    return `<${node.tagName}${attributes}>${children}</${node.tagName}>`
  }
  return {
    html: parseFragment(input)
      .childNodes.map((node) => render(node))
      .join(''),
    toc,
  }
}
