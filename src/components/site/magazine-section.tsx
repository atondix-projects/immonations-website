import { getTranslations } from 'next-intl/server'
import { cn } from '@/lib/utils'
import type { MagazineFlipbookLabels } from './magazine-flipbook'
import { MagazineShelf, type MagazineShelfLabels } from './magazine-shelf'

export async function MagazineSection({
  tone = 'light',
  compact = false,
  showIntro = true,
  showArchive = false,
}: {
  tone?: 'light' | 'muted'
  compact?: boolean
  /** `false` auf der Magazinseite selbst: dort tragen H1 und Einleitung den Titel. */
  showIntro?: boolean
  /** Kacheln aller Ausgaben unter dem Blätterbuch — auf der Magazinseite. */
  showArchive?: boolean
}) {
  const t = await getTranslations('Magazine')
  const labels: MagazineFlipbookLabels = {
    previous: t('reader.previous'),
    next: t('reader.next'),
    firstPage: t('reader.firstPage'),
    pageProgress: t.raw('reader.pageProgress') as string,
    spreadProgress: t.raw('reader.spreadProgress') as string,
    pageAlt: t.raw('reader.pageAlt') as string,
    readerLabel: t('reader.label'),
  }
  const shelf: MagazineShelfLabels = {
    current: t('shelf.current'),
    issue: t.raw('shelf.issue') as string,
    archiveTitle: t('shelf.archiveTitle'),
    archiveText: t('shelf.archiveText'),
    open: t.raw('shelf.open') as string,
    showing: t('shelf.showing'),
  }
  const Heading = compact ? 'h3' : 'h2'

  return (
    <section
      id="magazin"
      className={cn(
        'scroll-mt-24 border-y',
        compact ? 'py-14 md:py-18' : 'py-16 md:py-24',
        tone === 'muted' ? 'bg-muted/50 border-border' : 'bg-background border-border',
      )}
    >
      <div className="mx-auto w-full max-w-[1200px] px-6 lg:px-10">
        {showIntro ? (
          <div className="max-w-[900px]">
            <span className="text-[13px] font-semibold tracking-[0.14em] text-neutral-600 uppercase">
              {t('eyebrow')}
            </span>
            <Heading className="mt-4 font-serif text-3xl leading-[1.12] font-semibold tracking-[-0.02em] text-balance md:text-[42px]">
              {t('title')}
            </Heading>
            <p className="text-muted-foreground mt-5 max-w-[64ch] text-[17px] leading-[1.65] md:text-lg">
              {t('text')}
            </p>
          </div>
        ) : null}

        <MagazineShelf reader={labels} labels={shelf} showArchive={showArchive} />
      </div>
    </section>
  )
}
