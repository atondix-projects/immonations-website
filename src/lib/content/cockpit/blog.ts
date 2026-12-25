import type { PostFull, PostSummary } from '@/lib/content/blog'
import type { Locale } from '@/i18n/routing'
import { refreshImportedGoogleCount } from '../google-rating'
import { localized, type ManagedSnapshot } from './model'

export function managedPosts(snapshot: ManagedSnapshot | null, locale: Locale): PostFull[] | null {
  const collection = snapshot?.collections.blog
  if (!collection) return null
  const used = new Set<string>()
  return collection.entries
    .flatMap((entry) => {
      const value = entry.values,
        read = (key: string) => localized(value[key], locale)
      const slug = read('slug'),
        title = read('title'),
        description = read('description'),
        body = read('body'),
        date = value.date
      if (
        typeof slug !== 'string' ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
        used.has(slug) ||
        typeof title !== 'string' ||
        !title.trim() ||
        typeof description !== 'string' ||
        typeof body !== 'string' ||
        !body.trim() ||
        typeof date !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        !Number.isFinite(Date.parse(date))
      )
        return []
      used.add(slug)
      // Keep imported HTML intact for the legacy body hash check in getPost().
      const reviewArticle = [
        'echte-bewertungen-immobilienmakler',
        'real-google-reviews-real-estate-agents',
      ].includes(String(read('legacySlug') ?? slug))
      const copy = (text: string) => (reviewArticle ? refreshImportedGoogleCount(text) : text)
      const cover = read('cover'),
        fallbackCover = read('coverUrl')
      const coverUrl =
        cover && typeof cover === 'object' && 'url' in cover ? cover.url : fallbackCover
      const faqs = Array.isArray(read('faqQuestions'))
        ? (read('faqQuestions') as unknown[]).flatMap((question, index) => {
            const answer = (read('faqAnswers') as unknown[] | undefined)?.[index]
            return typeof question === 'string' && typeof answer === 'string'
              ? [{ question, answer: copy(answer) }]
              : []
          })
        : []
      return [
        {
          slug,
          locale,
          title,
          description: copy(description),
          date,
          body,
          bodyFormat: 'html',
          legacyBodyHash:
            typeof read('legacyBodyHash') === 'string'
              ? (read('legacyBodyHash') as string)
              : undefined,
          legacySlug:
            typeof read('legacySlug') === 'string' ? (read('legacySlug') as string) : undefined,
          translationKey: entry.id,
          tags: Array.isArray(read('tags'))
            ? (read('tags') as unknown[]).filter((tag): tag is string => typeof tag === 'string')
            : [],
          author: typeof value.author === 'string' ? value.author : undefined,
          cover: typeof coverUrl === 'string' ? coverUrl : undefined,
          faqs,
        } satisfies PostFull,
      ]
    })
    .sort((a, b) => +new Date(b.date) - +new Date(a.date))
}

export function postSummary(post: PostFull): PostSummary {
  return Object.fromEntries(
    Object.entries(post).filter(
      ([key]) => !['body', 'bodyFormat', 'legacyBodyHash', 'legacySlug'].includes(key),
    ),
  ) as PostSummary
}
