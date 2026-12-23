import { createHash } from 'node:crypto'
import { getManagedState, getPublishedManagedSnapshot } from './cockpit/server'
import { managedPosts, postSummary } from './cockpit/blog'
import { routing } from '@/i18n/routing'
import { SITE } from '@/lib/seo/site'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'

type LocaleKey = (typeof routing.locales)[number]

type PostFaq = {
  question: string
  answer: string
}

type PostFrontmatter = {
  title: string
  description: string
  date: string
  translationKey?: string
  tags?: string[]
  cover?: string
  author?: string
  authorType?: 'Person' | 'Organization'
  authorUrl?: string
  faqs?: PostFaq[]
}

export type PostSummary = PostFrontmatter & {
  slug: string
  locale: LocaleKey
}

export type PostFull = PostSummary & {
  body: string
  bodyFormat?: 'html'
  legacyBodyHash?: string
  legacySlug?: string
}

const FOUNDER_ARTICLE_SLUGS = new Set([
  'sponsoring-tsv-zirndorf-leichtathletik',
  'tsv-zirndorf-athletics-sponsorship',
  'bildungsspende-uganda',
  'uganda-education-donation',
])

/** Cockpit assigns its own translation keys. The legacy slug survives an editorial rename. */
export function isFounderArticle(post: Pick<PostFull, 'slug' | 'legacySlug'>) {
  return (
    FOUNDER_ARTICLE_SLUGS.has(post.slug) ||
    (post.legacySlug !== undefined && FOUNDER_ARTICLE_SLUGS.has(post.legacySlug))
  )
}

/** Existing editorial bylines identify a team; unknown bylines remain named people. */
export function getPostAuthor(post: Pick<PostFrontmatter, 'author' | 'authorType' | 'authorUrl'>) {
  const authorName = post.author ?? SITE.legalName
  const isCompanyAuthor = [SITE.legalName, 'Immonation Redaktion', 'Immonation Editorial'].includes(
    authorName,
  )
  return {
    authorName,
    authorType: post.authorType ?? (isCompanyAuthor ? 'Organization' : 'Person'),
    authorUrl: post.authorUrl ?? (isCompanyAuthor ? SITE.url : undefined),
  } as const
}

const CONTENT_ROOT = path.join(process.cwd(), 'content', 'blog')

async function readPostsForLocale(
  locale: LocaleKey,
  publishedOnly = false,
): Promise<PostSummary[]> {
  const managed = managedPosts(
    publishedOnly ? await getPublishedManagedSnapshot() : (await getManagedState()).snapshot,
    locale,
  )
  if (managed) return managed.map(postSummary)
  const dir = path.join(CONTENT_ROOT, locale)
  let entries: string[]
  try {
    entries = await fs.readdir(dir)
  } catch {
    return []
  }
  const mdxFiles = entries.filter((e) => e.endsWith('.mdx'))

  const posts = await Promise.all(
    mdxFiles.map(async (file) => {
      const slug = file.replace(/\.mdx$/, '')
      const raw = await fs.readFile(path.join(dir, file), 'utf8')
      const { data } = matter(raw)
      const fm = data as PostFrontmatter
      return { ...fm, slug, locale }
    }),
  )
  return posts.sort((a, b) => +new Date(b.date) - +new Date(a.date))
}

export async function listPosts(locale: LocaleKey): Promise<PostSummary[]> {
  return readPostsForLocale(locale)
}

/**
 * Every (locale, slug) combination — used by the sitemap and `generateStaticParams`.
 */
export async function listAllPosts(): Promise<PostSummary[]> {
  const lists = await Promise.all(
    routing.locales.map((loc) => readPostsForLocale(loc as LocaleKey)),
  )
  return lists.flat()
}
export async function listAllPublishedPosts(): Promise<PostSummary[]> {
  return (
    await Promise.all(routing.locales.map((locale) => readPostsForLocale(locale, true)))
  ).flat()
}

export async function getPost(locale: LocaleKey, slug: string): Promise<PostFull | null> {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null
  const managed = managedPosts((await getManagedState()).snapshot, locale)
  if (managed) {
    const post = managed.find((post) => post.slug === slug)
    if (!post) return null
    if (
      post.legacySlug &&
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(post.legacySlug) &&
      post.legacyBodyHash === createHash('sha256').update(post.body).digest('hex')
    ) {
      try {
        const { content } = matter(
          await fs.readFile(path.join(CONTENT_ROOT, locale, `${post.legacySlug}.mdx`), 'utf8'),
        )
        return { ...post, body: content, bodyFormat: undefined }
      } catch {
        /* A removed repository article uses its safe managed HTML. */
      }
    }
    return post
  }
  const file = path.join(CONTENT_ROOT, locale, `${slug}.mdx`)
  try {
    const raw = await fs.readFile(file, 'utf8')
    const { data, content } = matter(raw)
    const fm = data as PostFrontmatter
    return { ...fm, slug, locale, body: content }
  } catch {
    return null
  }
}

/**
 * Neighbours of `slug` inside its own locale. The list is sorted newest first,
 * so the entry before it is the newer post and the entry after it the older one.
 */
export async function getAdjacentPosts(
  locale: LocaleKey,
  slug: string,
): Promise<{ newer: PostSummary | null; older: PostSummary | null }> {
  const posts = await readPostsForLocale(locale)
  const index = posts.findIndex((post) => post.slug === slug)
  if (index === -1) return { newer: null, older: null }
  return {
    newer: posts[index - 1] ?? null,
    older: posts[index + 1] ?? null,
  }
}

const WORDS_PER_MINUTE = 200

/** Rounded reading time in minutes, markdown syntax stripped out first. */
export function readingTimeMinutes(body: string): number {
  const words = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_`[\]()!|-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE))
}

export async function getPostAlternates(
  post: Pick<PostSummary, 'locale' | 'slug' | 'translationKey'>,
): Promise<Partial<Record<LocaleKey, string>>> {
  const paths: Partial<Record<LocaleKey, string>> = {
    [post.locale]: post.slug,
  }

  if (!post.translationKey) return paths

  const allPosts = await listAllPosts()
  for (const candidate of allPosts) {
    if (candidate.translationKey === post.translationKey) {
      paths[candidate.locale] = candidate.slug
    }
  }

  return paths
}

/** Locale-specific slug for the “spot real reviews” guide. */
export const REAL_REVIEWS_POST_SLUG = {
  de: 'echte-bewertungen-immobilienmakler',
  en: 'real-google-reviews-real-estate-agents',
} as const satisfies Record<LocaleKey, string>
