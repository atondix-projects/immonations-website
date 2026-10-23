import { useTranslations } from 'next-intl'
import { ImmonationMark } from '@/components/site/brand/immonation-mark'

/**
 * 3D book mockup for the handbook request section — a stand-in until the real
 * cover artwork exists. Pure CSS transforms; tilts towards the viewer on hover.
 */
export function HandbookBookMockup() {
  const t = useTranslations('DownloadsPage.handbook.cover')

  return (
    <div className="flex justify-center perspective-[1200px]">
      <div
        role="img"
        aria-label={t('label')}
        className="relative h-[300px] w-[216px] rotate-x-4 -rotate-y-24 transition-transform duration-700 ease-out transform-3d hover:-rotate-y-10 motion-reduce:transform-none motion-reduce:transition-none sm:h-[360px] sm:w-[260px]"
      >
        {/* Back cover and page block, set behind the front cover */}
        <div className="bg-surface-dark absolute inset-0 -translate-z-[24px] rounded-[4px_10px_10px_4px]" />
        <div className="absolute inset-y-[5px] right-0 w-[24px] origin-right -rotate-y-90 bg-neutral-100" />

        <div className="from-surface-dark to-brand-700 absolute inset-0 flex flex-col justify-between rounded-[4px_10px_10px_4px] bg-linear-160 p-6 text-white shadow-[18px_22px_40px_rgba(20,23,29,0.35)] sm:px-6 sm:py-8">
          <div aria-hidden="true">
            <ImmonationMark className="h-6 w-auto" />
            <p className="text-brand-200 mt-4 text-[10px] font-semibold tracking-[0.18em] uppercase">
              {t('eyebrow')}
            </p>
          </div>
          <div aria-hidden="true">
            <p className="font-serif text-[22px] leading-tight font-semibold tracking-tight sm:text-2xl">
              {t('title')}
            </p>
            <p className="mt-3 text-xs leading-relaxed text-white/70">{t('subtitle')}</p>
          </div>
          {/* Spine shading where the cover hinges */}
          <div className="absolute inset-y-0 left-3 w-px bg-white/15" aria-hidden="true" />
        </div>
      </div>
    </div>
  )
}
