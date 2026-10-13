'use client'

import { useState } from 'react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { ArrowLeft, ArrowRight, Images, Maximize2, X } from 'lucide-react'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { OnOfficeImage } from './onoffice-image'
import { cn } from '@/lib/utils'

export function PropertyGallery({ images, title }: { images: readonly string[]; title: string }) {
  const t = useTranslations('PropertyDetailPage.gallery')
  const [active, setActive] = useState(0)
  if (!images.length) return null
  const previews =
    images.length > 5
      ? [1, Math.floor(images.length / 3), Math.floor((images.length * 2) / 3), images.length - 1]
      : images.slice(1).map((_, index) => index + 1)
  const move = (step: number) =>
    setActive((current) => (current + step + images.length) % images.length)

  return (
    <Sheet>
      <section aria-label={t('label')} className="relative">
        <div className="grid gap-2 lg:grid-cols-[1.5fr_1fr]">
          <SheetTrigger
            onClick={() => setActive(0)}
            aria-label={t('openPhoto', { number: 1 })}
            className="focus-visible:outline-primary group relative block aspect-[4/3] overflow-hidden bg-neutral-200 lg:aspect-auto lg:min-h-[480px]"
          >
            <OnOfficeImage
              src={images[0]!}
              alt={t('photoAlt', { title, number: 1 })}
              priority
              sizes="(min-width: 1024px) 740px, 100vw"
            />
            <span className="absolute right-4 bottom-4 flex size-11 items-center justify-center bg-white text-neutral-900">
              <Maximize2 className="size-5" aria-hidden="true" />
            </span>
          </SheetTrigger>
          {images.length > 1 ? (
            <div className="grid grid-cols-2 gap-2">
              {previews.map((photoIndex, index) => (
                <SheetTrigger
                  key={photoIndex}
                  onClick={() => setActive(photoIndex)}
                  aria-label={t('openPhoto', { number: photoIndex + 1 })}
                  className={cn(
                    'focus-visible:outline-primary group relative aspect-[4/3] overflow-hidden bg-neutral-200 lg:aspect-auto',
                    index > 1 && 'hidden lg:block',
                  )}
                >
                  <OnOfficeImage
                    src={images[photoIndex]!}
                    alt={t('photoAlt', { title, number: photoIndex + 1 })}
                    sizes="(min-width: 1024px) 240px, 50vw"
                  />
                </SheetTrigger>
              ))}
            </div>
          ) : null}
        </div>
        <SheetTrigger
          onClick={() => setActive(0)}
          className="border-border mt-3 inline-flex min-h-11 items-center gap-2 border bg-white px-4 text-sm font-semibold hover:bg-neutral-100 lg:absolute lg:right-4 lg:bottom-4 lg:mt-0"
        >
          <Images className="size-4" aria-hidden="true" />
          {t('viewAll', { count: images.length })}
        </SheetTrigger>
      </section>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="bg-surface-dark text-white data-[side=bottom]:inset-0 data-[side=bottom]:h-dvh data-[side=bottom]:border-0 motion-reduce:transition-none"
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') {
            event.preventDefault()
            move(-1)
          }
          if (event.key === 'ArrowRight') {
            event.preventDefault()
            move(1)
          }
        }}
      >
        <div className="flex items-center justify-between gap-4 px-5 pt-5 sm:px-8">
          <SheetTitle className="max-w-[65ch] text-sm font-medium text-white">{title}</SheetTitle>
          <SheetDescription className="sr-only">{t('instructions')}</SheetDescription>
          <SheetClose
            aria-label={t('close')}
            className="flex size-11 shrink-0 items-center justify-center border border-white/30 hover:bg-white/10"
          >
            <X className="size-5" aria-hidden="true" />
          </SheetClose>
        </div>
        <div className="relative mx-4 min-h-0 flex-1 sm:mx-8">
          <Image
            src={images[active]!}
            alt={t('photoAlt', { title, number: active + 1 })}
            unoptimized
            fill
            sizes="100vw"
            className="object-contain"
          />
        </div>
        <div className="flex items-center justify-center gap-6 px-4 pb-6">
          <button
            type="button"
            onClick={() => move(-1)}
            disabled={images.length < 2}
            aria-label={t('previous')}
            className="flex size-12 items-center justify-center border border-white/30 hover:bg-white/10 disabled:opacity-40"
          >
            <ArrowLeft className="size-5" aria-hidden="true" />
          </button>
          <p role="status" aria-live="polite" className="min-w-20 text-center text-sm tabular-nums">
            {t('counter', { current: active + 1, total: images.length })}
          </p>
          <button
            type="button"
            onClick={() => move(1)}
            disabled={images.length < 2}
            aria-label={t('next')}
            className="flex size-12 items-center justify-center border border-white/30 hover:bg-white/10 disabled:opacity-40"
          >
            <ArrowRight className="size-5" aria-hidden="true" />
          </button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
