import { getManagedTree, getManagedState } from '@/lib/content/cockpit/server'
import { ManagedPlainImage } from '@/components/site/managed-plain-image'
import { ManagedAnchor } from '@/components/site/managed-anchor'
import { prepareArticleHtml } from '@/lib/content/cockpit/article-html'
import type { Metadata } from 'next'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { hasLocale } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { MDXRemote } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import { Link } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import {
  getAdjacentPosts,
  getPost,
  getPostAuthor,
  getPostAlternates,
  readingTimeMinutes,
  type PostSummary,
} from '@/lib/content/blog'
import { imageDimensions } from '@/lib/content/article-images'
import { extractToc, rehypeHeadingIds } from '@/lib/content/toc'
import { buildMetadata } from '@/lib/seo/metadata'
import { JsonLd } from '@/components/site/json-ld'
import { ImmonationMark } from '@/components/site/brand/immonation-mark'
import { ArticleToc } from '@/components/site/blog/article-toc'
import { ReadingProgress } from '@/components/site/blog/reading-progress'
import { ArticleVideo } from '@/components/site/blog/article-video'
import { MdxTable } from '@/components/site/blog/mdx-table'
import { ReferenceProofRail } from '@/components/site/references/reference-proof-rail'
import type { VideoDialogLabels } from '@/components/site/video-dialog'
import { article, breadcrumbList, faqPage } from '@/lib/seo/jsonld'
import { localizePath } from '@/lib/seo/routes'
import { SITE as SITE_FALLBACK } from '@/lib/seo/site'
import { externalLinkProps } from '@/lib/links'
import { listAllReferences } from '@/lib/content/cockpit/references'
import { FOUNDER } from '@/lib/content/founder'

export const dynamic = 'force-dynamic'

const ARTICLES_ABOUT_FOUNDER = new Set(['sponsoring-tsv-zirndorf', 'bildungsspende-uganda'])

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const post = await getPost(locale, slug)
  if (!post) notFound()
  const alternates = await getPostAlternates(post)
  const localizedPaths = Object.fromEntries(
    Object.entries(alternates).map(([loc, localizedSlug]) => [
      loc,
      localizePath('/blog/[slug]', loc as (typeof routing.locales)[number]).replace(
        '[slug]',
        localizedSlug,
      ),
    ]),
  )

  return buildMetadata({
    locale,
    path: `/blog/${slug}`,
    title: post.title,
    description: post.description,
    image: post.cover,
    article: {
      publishedTime: post.date,
      authors: [getPostAuthor(post).authorName],
    },
    localizedPaths,
    availableLocales: Object.keys(alternates) as (typeof routing.locales)[number][],
  })
}

/**
 * `scroll-mt` on the headings keeps anchor jumps clear of the fixed header —
 * the TOC relies on it instead of doing its own scroll math.
 */
const HEADING_SCROLL_MARGIN = 'scroll-mt-[calc(var(--header-height)+2rem)]'

/**
 * Die Karte wird pro Anfrage gebaut, weil `ArticleVideo` die übersetzten
 * Bedienbeschriftungen des Overlays braucht. MDX selbst kann sie nicht liefern —
 * dort steht nur, welcher Clip gemeint ist.
 */
function createMdxComponents({
  videoLabels,
  videoFallback,
}: {
  videoLabels: VideoDialogLabels
  videoFallback: string
}) {
  return {
    h2: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
      <h2
        className={`${HEADING_SCROLL_MARGIN} max-sm:hyphens-headline mt-14 mb-4 font-serif text-[1.9rem] leading-[1.15] font-medium tracking-[-0.02em] text-balance first:mt-0 md:text-[2.25rem]`}
        {...props}
      />
    ),
    h3: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
      <h3
        className={`${HEADING_SCROLL_MARGIN} mt-10 mb-3 font-serif text-xl leading-snug font-medium text-balance md:text-2xl`}
        {...props}
      />
    ),
    p: (props: React.HTMLAttributes<HTMLParagraphElement>) => (
      <p className="text-foreground/90 mb-5 text-[17px] leading-[1.75] text-pretty" {...props} />
    ),
    ul: (props: React.HTMLAttributes<HTMLUListElement>) => (
      <ul
        className="marker:text-brand-600 mb-5 ml-5 list-disc space-y-2 text-[17px] leading-[1.7]"
        {...props}
      />
    ),
    ol: (props: React.HTMLAttributes<HTMLOListElement>) => (
      <ol
        className="marker:text-brand-600 mb-5 ml-5 list-decimal space-y-2 text-[17px] leading-[1.7]"
        {...props}
      />
    ),
    a: (props: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
      <ManagedAnchor
        className="text-brand-700 decoration-brand-300 hover:decoration-brand-600 underline underline-offset-4 transition-colors"
        {...externalLinkProps(props.href)}
        {...props}
      />
    ),
    blockquote: (props: React.BlockquoteHTMLAttributes<HTMLQuoteElement>) => (
      <blockquote
        className="border-brand-600 text-foreground/85 my-8 border-l-2 py-1 pl-6 text-[18px] leading-[1.7] italic"
        {...props}
      />
    ),
    strong: (props: React.HTMLAttributes<HTMLElement>) => (
      <strong className="text-foreground font-semibold" {...props} />
    ),
    hr: (props: React.HTMLAttributes<HTMLHRElement>) => (
      <hr className="border-border my-12" {...props} />
    ),
    /* Article images stay plain <ManagedPlainImage>: markdown syntax carries only src/alt, so
       next/image has no dimensions to work with. Intrinsic width/height come from
       the image registry instead (`imageDimensions`), which keeps the browser from
       reflowing the article once a lazy image decodes. The paragraph that follows
       an image carries the caption as normal emphasised prose. */
    img: ({ src, alt, ...rest }: React.ImgHTMLAttributes<HTMLImageElement>) => (
      <ManagedPlainImage
        {...rest}
        {...imageDimensions(typeof src === 'string' ? src : undefined)}
        src={typeof src === 'string' ? src : undefined}
        alt={alt ?? ''}
        className="border-border bg-muted my-8 h-auto w-full border"
        loading="lazy"
        decoding="async"
      />
    ),
    /* Markdown-Tabellen werden zur RecordList (siehe MdxTable) — kein <table>. */
    table: MdxTable,
    code: (props: React.HTMLAttributes<HTMLElement>) => (
      <code className="bg-muted rounded-sm px-1.5 py-0.5 font-mono text-[0.9em]" {...props} />
    ),
    pre: (props: React.HTMLAttributes<HTMLPreElement>) => (
      <pre
        tabIndex={0}
        className="border-border bg-muted/50 my-8 overflow-x-auto border p-5 font-mono text-[13px] leading-relaxed"
        {...props}
      />
    ),
    /* `width`/`height` kommen als String an: Ausdrucksattribute (`width={1080}`)
       überleben diese MDX-Pipeline nicht — siehe `ArticleVideo`. */
    ArticleVideo: (props: {
      src: string
      poster: string
      width: string
      height: string
      title: string
    }) => <ArticleVideo {...props} fallback={videoFallback} labels={videoLabels} />,
  }
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const SITE = await getManagedTree('site', 'de', SITE_FALLBACK)

  const { locale, slug } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)

  const post = await getPost(locale, slug)
  if (!post) notFound()

  const nav = await getTranslations('Nav')
  const t = await getTranslations('BlogPost')
  const referencesT = await getTranslations('ReferencesPage')
  const tVideo = await getTranslations('VideoDialog')

  const mdxComponents = createMdxComponents({
    videoLabels: { play: tVideo('play'), close: tVideo('close') },
    videoFallback: t('videoFallback'),
  })

  const articleHtml =
    post.bodyFormat === 'html'
      ? prepareArticleHtml(post.body, (await getManagedState()).snapshot, locale)
      : null
  const toc = articleHtml?.toc ?? extractToc(post.body)
  const minutes = readingTimeMinutes(post.body)
  const { newer, older } = await getAdjacentPosts(locale, slug)

  const blogPath = localizePath('/blog', locale)
  const postPath = localizePath('/blog/[slug]', locale).replace('[slug]', slug)
  const url = `${SITE.url}/${locale}${postPath}`
  const structuredData = [
    breadcrumbList([
      { name: nav('home'), url: `${SITE.url}/${locale}` },
      { name: nav('blog'), url: `${SITE.url}/${locale}${blogPath}` },
      { name: post.title, url },
    ]),
    article({
      locale,
      url,
      title: post.title,
      description: post.description,
      datePublished: post.date,
      image: post.cover,
      ...getPostAuthor(post),
    }),
    ...(post.faqs?.length ? [faqPage(post.faqs)] : []),
  ]

  const tocNode =
    toc.length > 0 ? (
      <ArticleToc items={toc} label={t('toc.label')} ariaLabel={t('toc.aria')} />
    ) : null

  return (
    <div className="bg-background">
      <JsonLd data={structuredData} />
      <ReadingProgress />

      <header className="border-border border-b">
        <div className="mx-auto w-full max-w-[1320px] px-5 pt-14 pb-12 sm:px-7 md:pt-20 md:pb-16 lg:px-12">
          <Link
            href="/blog"
            className="text-muted-foreground hover:text-brand-700 inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] uppercase transition-colors"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            {t('backToOverview')}
          </Link>

          <h1 className="hyphens-headline mt-7 max-w-[20ch] font-serif text-[2.6rem] leading-[1.02] font-medium tracking-[-0.03em] text-balance break-words md:text-[3.8rem] lg:text-[4.4rem]">
            {post.title}
          </h1>

          <p className="text-muted-foreground mt-7 max-w-[62ch] text-[1.05rem] leading-[1.75] text-pretty">
            {post.description}
          </p>

          <dl className="text-muted-foreground mt-10 flex flex-wrap items-baseline gap-x-5 gap-y-2 font-mono text-[11px] tracking-[0.18em] uppercase">
            <div>
              <dt className="sr-only">{t('meta.published')}</dt>
              <dd>
                <time dateTime={post.date}>
                  {new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(
                    new Date(post.date),
                  )}
                </time>
              </dd>
            </div>
            <span aria-hidden="true" className="bg-border h-px w-6" />
            <div>
              <dt className="sr-only">{t('meta.readingTimeLabel')}</dt>
              <dd>{t('meta.readingTime', { minutes })}</dd>
            </div>
            {post.author ? (
              <>
                <span aria-hidden="true" className="bg-border h-px w-6" />
                <div>
                  <dt className="sr-only">{t('meta.author')}</dt>
                  <dd>{post.author}</dd>
                </div>
              </>
            ) : null}
          </dl>
        </div>
      </header>

      {/* Collapsed on small screens, where a sticky rail has nowhere to live. */}
      {tocNode ? (
        <div className="border-border mx-auto w-full max-w-[1320px] border-b px-5 sm:px-7 lg:hidden">
          <details className="group py-4">
            <summary className="text-foreground flex cursor-pointer list-none items-center justify-between text-sm font-medium">
              {t('toc.mobileToggle')}
              <span
                aria-hidden="true"
                className="text-muted-foreground font-mono text-xs transition-transform duration-150 group-open:rotate-180 motion-reduce:transition-none"
              >
                ↓
              </span>
            </summary>
            <div className="mt-4 pb-2">{tocNode}</div>
          </details>
        </div>
      ) : null}

      <div className="mx-auto w-full max-w-[1320px] px-5 py-14 sm:px-7 md:py-20 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] lg:gap-16 xl:gap-24">
          {/* The article stays first in the DOM — the sidebar is placed left
              purely by grid position, so crawlers and answer engines still hit
              the prose before a link list. */}
          <article
            id="article-content"
            className="max-w-[70ch] min-w-0 lg:col-start-2 lg:row-start-1"
          >
            {articleHtml ? (
              <div
                className="[&_a]:underline [&_a]:underline-offset-4 [&_blockquote]:my-8 [&_blockquote]:border-l-2 [&_blockquote]:pl-6 [&_h2]:mt-14 [&_h2]:mb-4 [&_h2]:scroll-mt-24 [&_h2]:font-serif [&_h2]:text-3xl [&_h3]:mt-10 [&_h3]:mb-3 [&_h3]:scroll-mt-24 [&_h3]:font-serif [&_h3]:text-2xl [&_img]:my-8 [&_img]:h-auto [&_img]:w-full [&_li]:mb-2 [&_ol]:ml-5 [&_ol]:list-decimal [&_p]:mb-5 [&_p]:text-[17px] [&_p]:leading-[1.75] [&_table]:w-full [&_td]:border [&_td]:p-3 [&_th]:border [&_th]:p-3 [&_ul]:ml-5 [&_ul]:list-disc [&_video]:my-8 [&_video]:w-full"
                dangerouslySetInnerHTML={{ __html: articleHtml.html }}
              />
            ) : (
              <MDXRemote
                source={post.body}
                components={mdxComponents}
                options={{
                  mdxOptions: {
                    remarkPlugins: [remarkGfm],
                    rehypePlugins: [rehypeHeadingIds],
                  },
                }}
              />
            )}
            {post.translationKey && ARTICLES_ABOUT_FOUNDER.has(post.translationKey) && (
              <p className="mt-8 text-base">
                <Link
                  href="/about/erman-karabacak"
                  className="text-brand-700 hover:text-brand-800 font-medium underline underline-offset-4"
                >
                  {t('founderProfile', { name: `${FOUNDER.givenName} ${FOUNDER.familyName}` })}
                </Link>
              </p>
            )}
            {/* Schlussmarke: das CI-Element als typografisches Endezeichen des
                Artikels — dekorativ, daher ohne Label. */}
            <div className="border-border mt-14 flex justify-center border-t pt-8">
              <ImmonationMark className="h-5" />
            </div>
          </article>

          {tocNode ? (
            <aside className="hidden lg:sticky lg:top-[calc(var(--header-height)+2.5rem)] lg:col-start-1 lg:row-start-1 lg:block lg:self-start">
              {tocNode}
            </aside>
          ) : null}
        </div>
      </div>

      {/* No frontmatter FAQ block here on purpose: posts that declare `faqs`
          also spell the same Q&A out in their MDX body, so rendering both
          would duplicate them. The frontmatter still drives faqPage() JSON-LD. */}

      <ReferenceProofRail
        references={(await listAllReferences()).slice(0, 3)}
        locale={locale}
        eyebrow={referencesT('gallery.eyebrow')}
        title={referencesT('proof.title')}
        text={referencesT('proof.text')}
        referenceLabel={referencesT('gallery.referenceLabel')}
      />

      {newer || older ? (
        <nav
          aria-label={t('pagination.aria')}
          className="mx-auto w-full max-w-[1320px] px-5 py-14 sm:px-7 md:py-20 lg:px-12"
        >
          <ul className="border-border grid gap-px border-y md:grid-cols-2">
            {older ? (
              <AdjacentLink post={older} direction="older" label={t('pagination.older')} />
            ) : null}
            {newer ? (
              <AdjacentLink post={newer} direction="newer" label={t('pagination.newer')} />
            ) : null}
          </ul>
        </nav>
      ) : null}
    </div>
  )
}

function AdjacentLink({
  post,
  direction,
  label,
}: {
  post: PostSummary
  direction: 'older' | 'newer'
  label: string
}) {
  const Icon = direction === 'older' ? ArrowLeft : ArrowRight
  return (
    <li className="min-w-0">
      <Link
        href={{ pathname: '/blog/[slug]', params: { slug: post.slug } }}
        className="group hover:bg-muted/60 flex h-full flex-col gap-3 py-8 transition-colors duration-150 motion-reduce:transition-none md:px-6"
      >
        <span className="text-muted-foreground flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] uppercase">
          {direction === 'older' ? <Icon className="size-3.5" aria-hidden="true" /> : null}
          {label}
          {direction === 'newer' ? <Icon className="size-3.5" aria-hidden="true" /> : null}
        </span>
        <span className="group-hover:text-brand-700 font-serif text-xl leading-snug font-medium text-balance transition-colors md:text-2xl">
          {post.title}
        </span>
        <ArrowUpRight
          className="text-muted-foreground mt-auto size-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
          aria-hidden="true"
        />
      </Link>
    </li>
  )
}
