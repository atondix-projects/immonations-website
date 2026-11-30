import { SITE } from '../src/lib/seo/site'
import { COPY as inline_directions } from '../src/content/managed-inline/directions'
import { COPY as inline_glossary } from '../src/content/managed-inline/glossary'
import { COPY as inline_reference_labels } from '../src/content/managed-inline/reference_labels'
import { COPY as inline_tsv_feedback } from '../src/content/managed-inline/tsv_feedback'
import { COPY as inline_tsv } from '../src/content/managed-inline/tsv'
import { COPY as inline_uganda } from '../src/content/managed-inline/uganda'
/** Export the existing public copy as an importable Cockpit draft. Never reads environment files. */
import { createHash } from 'node:crypto'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { compileMDX } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import matter from 'gray-matter'
import deMessages from '../messages/de.json'
import enMessages from '../messages/en.json'
import { getCatalogPage, type CatalogPageId } from '../src/content/catalog-pages'
import { getAiPageCopy } from '../src/content/ai-page'
import { getAppointmentPageCopy } from '../src/content/appointment-page'
import { getAwardsPageCopy } from '../src/content/awards-page'
import { getGroupPageCopy } from '../src/content/group-page'
import { getLandValuePageCopy } from '../src/content/land-value-page'
import { getMagazinePageCopy } from '../src/content/magazine-page'
import { getWarningSignsPageCopy } from '../src/content/warning-signs-page'
import { getNavigation } from '../src/content/navigation'
import { getMobileNavigation } from '../src/content/mobile-navigation'
import { FAQ_ENTRIES, FAQ_CATEGORY_ORDER } from '../src/content/faqs/entries'
import { GUIDES } from '../src/content/guides'
import { listAllLocations } from '../src/lib/content/locations'
import { listAllSellerGuides } from '../src/lib/content/seller-guides'
import { listAllSituationGuides } from '../src/lib/content/situations'
import { listAllReferences } from '../src/lib/content/references'
import { getMarketDataCopy, getMarketOverviewCopy } from '../src/lib/content/market-insights'
import { safeManagedUrl } from '../src/lib/content/cockpit/model'
import { prepareArticleHtml } from '../src/lib/content/cockpit/article-html'

export async function exportCockpitContent(output: string) {
  type Entry = { id: string; status: 'published'; values: Record<string, unknown> }
  type Field = {
    id: string
    label: string
    type: string
    localized?: boolean
    repeatable?: boolean
    required?: boolean
    richText?: string
    maxLength?: number
    unique?: boolean
    customer: { view: boolean; edit: boolean }
    options?: { value: string; label: string }[]
  }
  const schema = {
    version: 1,
    locales: ['de', 'en'],
    internalPaths: [] as string[],
    collections: [] as {
      id: string
      label: string
      kind: 'list' | 'singleton'
      customer: {
        view: boolean
        create: boolean
        update: boolean
        delete: boolean
        reorder: boolean
      }
      maxEntries: number
      fields: Field[]
    }[],
  }
  const collections: Record<string, { entries: Entry[] }> = {}
  const hash = (key: string) =>
    `entry_${createHash('sha256').update(key).digest('hex').slice(0, 32)}`
  const rights = { view: true, edit: true },
    readonly = { view: true, edit: false }
  const field = (id: string, label: string, type: string, extra: Partial<Field> = {}): Field => ({
    id,
    label,
    type,
    customer: rights,
    ...extra,
  })
  function add(id: string, label: string, fields: Field[], entries: Entry[], crud = false) {
    if (!entries.length && !crud) return
    schema.collections.push({
      id,
      label,
      kind: 'list',
      maxEntries: 10000,
      customer: { view: true, create: crud, update: true, delete: crud, reorder: crud },
      fields,
    })
    collections[id] = { entries }
  }
  const protectedKeys = new Set([
    'id',
    'slug',
    'locale',
    'translationKey',
    'icon',
    'type',
    'category',
    'categoryId',
    'status',
    'internal',
    'citySlug',
    'sourceFolder',
    'routeId',
    'key',
    'hiddenFromList',
    'width',
    'height',
    'priority',
    'requiresRelease',
    'publication',
    'provenance',
    'consent',
    'role',
    'releaseStatus',
    'noindex',
  ])
  function tree(id: string, label: string, de: unknown, en: unknown) {
    const values = new Map<string, Record<string, unknown>>()
    function walk(value: unknown, keys: string[], locale: 'de' | 'en') {
      if (!id.startsWith('messages_') && keys.some((key) => protectedKeys.has(key))) return
      if (
        value &&
        typeof value === 'object' &&
        !Array.isArray(value) &&
        !id.startsWith('messages_') &&
        'de' in value &&
        'en' in value
      ) {
        walk((value as Record<string, unknown>)[locale], keys, locale)
        return
      }
      if (Array.isArray(value)) {
        value.forEach((item, index) => walk(item, [...keys, String(index)], locale))
        return
      }
      if (value && typeof value === 'object') {
        Object.entries(value).forEach(([key, item]) => walk(item, [...keys, key], locale))
        return
      }
      if (typeof value !== 'string') return
      const key = keys.join('.'),
        current = values.get(key) ?? { key }
      const url = /^(?:\/(?!\/)|https:|mailto:|tel:|#)/.test(value) && safeManagedUrl(value)
      const kind = url
        ? /\.(?:png|webp|avif|jpe?g|svg)(?:\?|$)/i.test(value)
          ? 'media'
          : 'links'
        : 'text'
      current.kind = kind
      const fieldId = url ? 'link' : 'text'
      current[fieldId] = {
        ...((current[fieldId] as Record<string, unknown>) ?? {}),
        [locale]: url ? { href: value, label: value.slice(0, 500) } : value,
      }
      values.set(key, current)
    }
    walk(de, [], 'de')
    walk(en, [], 'en')
    for (const kind of ['text', 'links', 'media']) {
      const entries = [...values.values()]
        .filter((value) => value.kind === kind)
        .map((value) => {
          const copy = { ...value }
          delete copy.kind
          return { id: hash(`${id}:${value.key}`), status: 'published' as const, values: copy }
        })
      add(
        id + (kind === 'text' ? '' : `_${kind}`),
        `${label}${kind === 'links' ? ' · Links' : kind === 'media' ? ' · Bilder' : ''}`,
        [
          field('key', 'Inhalt', 'text', { customer: readonly }),
          kind === 'text'
            ? field('text', 'Text', 'textarea', { localized: true, maxLength: 20000 })
            : field('link', 'Ziel', 'link', { localized: true }),
          ...(kind === 'media'
            ? [field('image', 'Bild ersetzen', 'image', { localized: true })]
            : []),
        ],
        entries,
      )
    }
  }
  const de = deMessages as Record<string, unknown>,
    en = enMessages as Record<string, unknown>
  for (const namespace of Object.keys(de))
    tree(`messages_${namespace}`, `Texte · ${namespace}`, de[namespace], en[namespace])
  const ids: CatalogPageId[] = [
    'selling-situations',
    'buyer-search',
    'virtual-tour',
    'ai',
    'warning-signs',
    'appointment',
    'market-data',
    'market',
    'glossary',
    'magazine',
    'sold',
    'reviews',
    'testimonials',
    'awards',
    'engagement',
    'group',
    'partners',
    'directions',
    'video',
    'social',
    'html-sitemap',
    'seo',
  ]
  for (const id of ids)
    tree(
      `catalog_${id.replaceAll('-', '_')}`,
      `Seite · ${id}`,
      getCatalogPage(id, 'de'),
      getCatalogPage(id, 'en'),
    )
  const copies = {
    ai_page: getAiPageCopy,
    appointment_page: getAppointmentPageCopy,
    awards_page: getAwardsPageCopy,
    group_page: getGroupPageCopy,
    land_value_page: getLandValuePageCopy,
    magazine_page: getMagazinePageCopy,
    warning_signs_page: getWarningSignsPageCopy,
  }
  for (const [id, read] of Object.entries(copies))
    tree(`copy_${id}`, `Seitenabschnitte · ${id}`, read('de'), read('en'))
  tree(
    'inline_directions',
    'Seitenbausteine · directions',
    inline_directions.de,
    inline_directions.en,
  )
  tree('inline_glossary', 'Seitenbausteine · glossary', inline_glossary.de, inline_glossary.en)
  tree(
    'inline_reference_labels',
    'Seitenbausteine · reference_labels',
    inline_reference_labels.de,
    inline_reference_labels.en,
  )
  tree(
    'inline_tsv_feedback',
    'Seitenbausteine · tsv_feedback',
    inline_tsv_feedback.de,
    inline_tsv_feedback.en,
  )
  tree('inline_tsv', 'Seitenbausteine · tsv', inline_tsv.de, inline_tsv.en)
  tree('inline_uganda', 'Seitenbausteine · uganda', inline_uganda.de, inline_uganda.en)
  const siteCopy = {
    contact: SITE.contact,
    address: SITE.address,
    socials: SITE.socials,
    googleMapsUrl: SITE.googleMapsUrl,
  }
  tree('site', 'Unternehmen · Kontakt und Adresse', siteCopy, siteCopy)
  for (const collection of schema.collections.filter(
    (collection) => collection.id === 'site' || collection.id.startsWith('site_'),
  )) {
    for (const field of collection.fields) field.localized = false
    for (const entry of collections[collection.id]!.entries)
      for (const key of ['text', 'link'])
        if (entry.values[key] && typeof entry.values[key] === 'object')
          entry.values[key] = (entry.values[key] as Record<string, unknown>).de
  }
  const officeHours = Object.fromEntries(
    ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((day, index) => [
      day,
      index === 6
        ? { closed: true, open: '', close: '' }
        : {
            closed: false,
            open: index === 5 ? '10:30' : '09:00',
            close: index === 5 ? '14:00' : '18:00',
          },
    ]),
  )
  add(
    'office_hours',
    'Unternehmen · Bürozeiten',
    [field('hours', 'Öffnungszeiten', 'hours', { required: true })],
    [{ id: 'office', status: 'published', values: { hours: officeHours } }],
  )
  const officeCollection = schema.collections.find(
    (collection) => collection.id === 'office_hours',
  )!
  officeCollection.kind = 'singleton'
  officeCollection.maxEntries = 1
  tree('navigation', 'Navigation · Desktop', getNavigation('de'), getNavigation('en'))
  tree(
    'mobile_navigation',
    'Navigation · Mobil',
    getMobileNavigation('de'),
    getMobileNavigation('en'),
  )
  tree('market_data', 'Marktdaten', getMarketDataCopy('de'), getMarketDataCopy('en'))
  tree(
    'market_overview',
    'Marktübersicht',
    getMarketOverviewCopy('de'),
    getMarketOverviewCopy('en'),
  )
  for (const guide of GUIDES)
    tree(
      `guide_${guide.id.replaceAll('-', '_')}`,
      `Ratgeber · ${guide.copy.de.shortTitle}`,
      guide,
      guide,
    )
  for (const record of listAllReferences())
    tree(
      `reference_${record.id.replaceAll('-', '_')}`,
      `Referenz · ${record.title.de}`,
      record,
      record,
    )
  for (const [prefix, records] of [
    ['location', listAllLocations()],
    ['seller', listAllSellerGuides()],
    ['situation', listAllSituationGuides()],
  ] as const) {
    const groups = new Map<string, { de?: unknown; en?: unknown }>()
    for (const record of records) {
      const key = 'translationKey' in record ? record.translationKey : record.slug
      const pair = groups.get(key) ?? {}
      pair[record.locale] = record
      groups.set(key, pair)
    }
    for (const [key, pair] of groups)
      tree(`${prefix}_${key.replaceAll('-', '_')}`, `${prefix} · ${key}`, pair.de, pair.en)
  }
  add(
    'faqs',
    'FAQ · Fragen und Antworten',
    [
      field('question', 'Frage', 'text', { localized: true, required: true }),
      field('answer', 'Antwort', 'textarea', { localized: true, required: true, maxLength: 20000 }),
      field('category', 'Kategorie', 'select', {
        required: true,
        options: FAQ_CATEGORY_ORDER.map((value) => ({ value, label: value })),
      }),
      field('tags', 'Seitenzuordnung', 'text', { repeatable: true }),
      field('priority', 'Priorität', 'number'),
    ],
    FAQ_ENTRIES.map((entry) => ({
      id: entry.id,
      status: 'published',
      values: {
        question: { de: entry.de.question, en: entry.en.question },
        answer: { de: entry.de.answer, en: entry.en.answer },
        category: entry.category,
        tags: entry.tags,
        priority: entry.priority,
      },
    })),
    true,
  )

  const posts = new Map<string, Entry>()
  for (const locale of ['de', 'en'] as const) {
    for (const filename of await fs.readdir(`content/blog/${locale}`)) {
      if (!filename.endsWith('.mdx')) continue
      const { data, content } = matter(
        await fs.readFile(`content/blog/${locale}/${filename}`, 'utf8'),
      )
      const { content: compiled } = await compileMDX({
        source: content,
        components: {
          ArticleVideo: (props: Record<string, string>) =>
            React.createElement('video', { src: props.src, controls: true, preload: 'none' }),
        },
        options: { mdxOptions: { remarkPlugins: [remarkGfm] } },
      })
      const body = prepareArticleHtml(renderToStaticMarkup(compiled))
        .html.replace(/ id="[^"]*"/g, '')
        .trim()
      const key = String(data.translationKey ?? filename.replace(/\.mdx$/, '')),
        entry: Entry = posts.get(key) ?? {
          id: hash(`blog:${key}`),
          status: 'published',
          values: {
            date:
              typeof data.date === 'string'
                ? data.date
                : new Date(data.date).toISOString().slice(0, 10),
            author: data.author ?? '',
          },
        }
      for (const [key, value] of Object.entries({
        slug: filename.replace(/\.mdx$/, ''),
        title: data.title,
        description: data.description,
        body,
        legacyBodyHash: createHash('sha256').update(body).digest('hex'),
        legacySlug: filename.replace(/\.mdx$/, ''),
        coverUrl: data.cover ?? '',
        tags: data.tags ?? [],
        faqQuestions: (data.faqs ?? []).map((faq: Record<string, string>) => faq.question),
        faqAnswers: (data.faqs ?? []).map((faq: Record<string, string>) => faq.answer),
      }))
        entry.values[key] = { ...((entry.values[key] as object) ?? {}), [locale]: value }
      posts.set(key, entry)
    }
  }
  add(
    'blog',
    'Blog · Artikel',
    [
      field('title', 'Titel', 'text', { localized: true, required: true }),
      field('slug', 'URL-Kürzel', 'slug', {
        localized: true,
        required: true,
        unique: true,
        maxLength: 160,
      }),
      field('description', 'Beschreibung', 'textarea', { localized: true, maxLength: 500 }),
      field('date', 'Datum', 'date', { required: true }),
      field('author', 'Autor', 'text'),
      field('body', 'Artikel', 'richtext', {
        localized: true,
        required: true,
        richText: 'article',
        maxLength: 100000,
      }),
      field('legacyBodyHash', 'Bestandsabgleich', 'text', { localized: true, customer: readonly }),
      field('legacySlug', 'Bisheriger Artikel', 'text', { localized: true, customer: readonly }),
      field('coverUrl', 'Bisheriges Titelbild', 'link', { localized: true }),
      field('cover', 'Titelbild ersetzen', 'image', { localized: true }),
      field('tags', 'Schlagwörter', 'text', { localized: true, repeatable: true }),
      field('faqQuestions', 'FAQ-Fragen', 'text', { localized: true, repeatable: true }),
      field('faqAnswers', 'FAQ-Antworten in derselben Reihenfolge', 'textarea', {
        localized: true,
        repeatable: true,
      }),
    ],
    [...posts.values()],
    true,
  )

  async function files(dir: string): Promise<string[]> {
    return (
      await Promise.all(
        (await fs.readdir(dir, { withFileTypes: true })).map((entry) =>
          entry.isDirectory() ? files(path.join(dir, entry.name)) : [path.join(dir, entry.name)],
        ),
      )
    ).flat()
  }
  const media = (await files('public/images'))
    .filter((filename) => /\.(?:png|webp|avif|jpe?g)$/i.test(filename))
    .map((filename) => '/' + filename.replaceAll('\\', '/').replace(/^public\//, ''))
  const mediaGroups = new Map<string, string[]>()
  for (const source of media) {
    const key = source.replace(/-(?:[0-9]+)-[a-f0-9]+\.(?:avif|webp)$/i, '.webp')
    const aliases = mediaGroups.get(key) ?? []
    aliases.push(source)
    mediaGroups.set(key, aliases)
  }
  add(
    'media',
    'Medien · Website-Bilder',
    [
      field('source', 'Bisheriges Motiv', 'text', { customer: readonly }),
      field('aliases', 'Bildvarianten', 'text', {
        repeatable: true,
        customer: { view: false, edit: false },
      }),
      field('name', 'Bezeichnung', 'text'),
      field('image', 'Motiv ersetzen', 'image'),
    ],
    [...mediaGroups].map(([source, aliases]) => ({
      id: hash(`media:${source}`),
      status: 'published',
      values: { source, aliases },
    })),
  )
  schema.collections.find((collection) => collection.id === 'media')!.customer.create = true
  const videos = (await files('public/videos'))
    .filter((filename) => /\.(?:mp4|webm)$/i.test(filename))
    .map((filename) => '/' + filename.replaceAll('\\', '/').replace(/^public\//, ''))
  add(
    'video_media',
    'Medien · Video-Ziele',
    [
      field('source', 'Bisheriges Video', 'text', { customer: readonly }),
      field('link', 'Neues Video-Ziel', 'link', { localized: true }),
    ],
    videos.map((source) => ({
      id: hash(`video:${source}`),
      status: 'published',
      values: { source },
    })),
  )
  const links = new Set<string>()
  for (const filename of await files('src')) {
    if (!/\.(?:ts|tsx)$/.test(filename) || filename.replaceAll('\\', '/').includes('/cockpit/'))
      continue
    const source = await fs.readFile(filename, 'utf8')
    for (const match of source.matchAll(
      /["'`](https:\/\/[^\s"'`<>${}]+|mailto:[^\s"'`<>${}]+|tel:[+0-9()-]+|\/[a-z0-9][a-z0-9/_-]*|\/)["'`]/gi,
    )) {
      const value = match[1]!
      if (
        safeManagedUrl(value) &&
        !/^\/(?:api|images|videos|fonts|maps|_next)(?:\/|$)/.test(value) &&
        !value.includes('schema.org')
      )
        links.add(value)
    }
  }
  schema.internalPaths = [...links].filter((value) => value.startsWith('/')).sort()
  add(
    'links',
    'Links · Website-Ziele',
    [
      field('source', 'Bisheriges Ziel', 'text', { customer: readonly }),
      field('link', 'Neues Ziel', 'link', { localized: true }),
    ],
    [...links]
      .sort()
      .map((source) => ({ id: hash(`link:${source}`), status: 'published', values: { source } })),
  )
  if (schema.collections.length > 500) throw new Error('Collection limit exceeded')
  if (!output) throw new Error('Pass an output directory outside the repository.')
  await fs.mkdir(output, { recursive: true })
  await fs.writeFile(path.join(output, 'schema.json'), JSON.stringify(schema, null, 2) + '\n')
  await fs.writeFile(
    path.join(output, 'transfer.json'),
    JSON.stringify({ format: 'atondix.site-content.v1', schema, collections }, null, 2) + '\n',
  )
  return {
    collections: schema.collections.length,
    entries: Object.values(collections).reduce((count, value) => count + value.entries.length, 0),
    articles: posts.size,
    media: media.length,
    links: links.size,
  }
}
