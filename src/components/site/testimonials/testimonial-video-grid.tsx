import { ArrowRight } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { JsonLd } from '@/components/site/json-ld'
import { VideoDialog } from '@/components/site/video-dialog'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import type { ResolvedVoice } from '@/lib/content/testimonial-voices'
import {
  HOME_STORY_IDS,
  testimonialCoverClass,
  testimonialImage,
  testimonialVideo,
  type TestimonialStory,
} from '@/lib/content/testimonials'
import { videoObjectFor } from '@/lib/content/video-metadata'

/**
 * „Im Video" der Kundenstimmen-Seite: die vier Video-Interviews, jeweils mit
 * Situation, Objekt und Ort sowie Link zur Referenz, wenn eine bestätigt ist.
 * Eigener Baustein statt `home/customer-stories`, weil dessen Überschrift und
 * Anker (`kundenstimmen`) auf der Startseite festliegen.
 */
export async function TestimonialVideoGrid({
  voices,
  locale,
  anchorId,
  title,
}: {
  voices: readonly ResolvedVoice[]
  locale: Locale
  anchorId: string
  title: string
}) {
  const tTestimonials = await getTranslations('Testimonials')
  const tVideo = await getTranslations('VideoDialog')
  const t = await getTranslations('TestimonialsPage')
  const stories = tTestimonials.raw('items') as TestimonialStory[]
  const voiceById = new Map(voices.map((voice) => [voice.id, voice]))
  const labels = {
    play: tVideo('play'),
    close: tVideo('close'),
    transcript: tVideo('transcript'),
  }

  const items = HOME_STORY_IDS.flatMap((id) => {
    const story = stories.find((item) => item.id === id)
    const voice = voiceById.get(id)
    const video = testimonialVideo(id)
    return story && voice && video ? [{ id, story, voice, video }] : []
  })
  const videoLd = items.flatMap(({ id, story, video }) => {
    const ld = videoObjectFor(video.src, {
      locale,
      name: `${story.name}: ${story.context}`,
      description: story.quote,
      thumbnail: testimonialImage(id),
    })
    return ld ? [ld] : []
  })

  return (
    <section
      id={anchorId}
      className="border-border bg-muted/45 scroll-mt-24 border-y py-16 md:py-24"
    >
      {videoLd.length ? <JsonLd data={videoLd} /> : null}
      <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-7 lg:px-12">
        <h2 className="hyphens-headline max-w-[18ch] font-serif text-[2.35rem] leading-[1.04] font-medium tracking-[-0.025em] text-balance break-words md:text-[3.2rem]">
          {title}
        </h2>

        <ul className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {items.map(({ id, story, voice, video }) => {
            const situation = voice.situations[0]
            const object = t(`voice.objects.${voice.id}`)
            return (
              <li key={id} className="bg-neutral-0 flex min-w-0 flex-col border border-neutral-200">
                <div className="relative aspect-[9/12] overflow-hidden bg-neutral-100">
                  <VideoDialog
                    src={video.src}
                    poster={testimonialImage(id)}
                    width={video.width}
                    height={video.height}
                    title={`${story.name}: ${story.context}`}
                    fallback={tTestimonials('videoFallback')}
                    labels={labels}
                    captions={video.captions}
                    className="size-full"
                    posterClassName={testimonialCoverClass(id)}
                    posterSizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  {situation ? (
                    <p className="text-brand-700 text-[10px] font-semibold tracking-[0.2em] uppercase">
                      {t(`situations.items.${situation}`)}
                    </p>
                  ) : null}
                  <h3 className="mt-3 font-serif text-xl font-semibold">{story.name}</h3>
                  <p className="text-muted-foreground mt-1 text-sm">
                    {voice.place ? `${object} · ${voice.place}` : object}
                  </p>
                  <blockquote className="mt-4 text-[15px] leading-[1.65] text-pretty">
                    “{story.quote}”
                  </blockquote>
                  {voice.referenceId ? (
                    <Link
                      href={{ pathname: '/references/[slug]', params: { slug: voice.referenceId } }}
                      className="text-brand-700 hover:text-brand-800 mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold transition-colors max-lg:min-h-11 max-lg:pt-3"
                    >
                      {t('voice.reference')}
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  ) : null}
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
