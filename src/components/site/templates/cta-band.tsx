import { CtaActions, type CtaAction } from './cta-actions'

export type CtaBandProps = {
  title: string
  text?: string
  primary: CtaAction
  secondary?: CtaAction
}

/** Closing conversion band on the normal page ground, separate from the dark footer. */
export function CtaBand({ title, text, primary, secondary }: CtaBandProps) {
  return (
    <section data-closing-cta className="border-border bg-background border-y py-18 md:py-24">
      <div className="mx-auto flex w-full max-w-[1320px] flex-col items-start justify-between gap-10 px-5 sm:px-7 lg:flex-row lg:items-end lg:px-12">
        <div className="flex max-w-full flex-col gap-3">
          <h2 className="text-foreground max-sm:hyphens-headline max-w-[20ch] font-serif text-[2.35rem] leading-[1.04] font-medium tracking-[-0.025em] text-balance md:text-[3.35rem]">
            {title}
          </h2>
          {text ? (
            <p className="text-muted-foreground max-w-[56ch] text-[17px] leading-[1.7]">{text}</p>
          ) : null}
        </div>
        <CtaActions primary={primary} secondary={secondary} />
      </div>
    </section>
  )
}
