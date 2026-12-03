'use client'

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { useRouter } from '@/i18n/navigation'
import { thankYouHref } from '@/lib/forms/thank-you-kinds'
import { useSpamGuard } from '@/lib/forms/use-spam-guard'
import { collectLeadSource } from '@/lib/leads/lead-source'
import { trackLead } from '@/lib/analytics/client'
import { cn } from '@/lib/utils'
import { resolveLocation } from '@/lib/valuation/location'
import { propertyHighlights } from '@/lib/valuation/highlights'
import { readSeed } from '@/lib/valuation/seed'
import { fieldsForStep } from '@/lib/valuation/steps'
import {
  WIZARD_STEP_IDS,
  type AnswerValue,
  type Answers,
  type FieldDescriptor,
  type PropertyTypeId,
} from '@/lib/valuation/types'
import { hasErrors, validateStep, type FieldErrors } from '@/lib/valuation/validation'
import { ValuationContactStep } from './valuation-contact-step'
import { ValuationField } from './valuation-field'
import { ValuationHighlights } from './valuation-highlights'
import { ValuationLocationStep } from './valuation-location-step'
import { ValuationTypePicker } from './valuation-type-picker'

/**
 * Die eine Bewertungsstrecke der Website.
 *
 * Lage (Stadt, Stadtteil) -> Objekt (Art, Fläche, Zimmer, Baujahr, Zustand) ->
 * Anlass & Zeitpunkt -> Einschätzung (Kontaktformular) -> Dankeseite. Eine
 * Online-Preisspanne zeigt die Strecke bewusst nicht (Entscheidung 1.11.2026);
 * stattdessen stehen während der Eingabe kurze Aussagen auf Basis fester Fakten
 * (`highlights.ts`). Die Atlas-Spanne rechnet nur der Server — für das Team.
 * Außer Lage, Objektart und Kontakt ist jede Angabe optional. Startseite und Preisatlas verlinken nur
 * hierher; der Atlas gibt Stadt, Stadtteil und Objektart als geprüfte
 * Query-Parameter mit (`seed.ts`).
 *
 * Validiert wird immer nur gegen die *sichtbaren* Felder eines Schrittes,
 * damit ein ausgeblendetes Pflichtfeld den Abschluss nie blockiert.
 */

const RESULT_STEP = WIZARD_STEP_IDS.length - 1

/** Setzt den Fokus auf das erste fehlerhafte Feld — auch bei Radiogruppen. */
function focusField(fieldId: string) {
  const selector = `vw-${fieldId}`
  const target =
    document.getElementById(selector) ?? document.querySelector<HTMLElement>(`[name="${selector}"]`)
  target?.focus()
  target?.scrollIntoView({ block: 'center', behavior: 'smooth' })
}

export function ValuationWizard() {
  const t = useTranslations('ValuationWizard')
  const locale = useLocale()
  const router = useRouter()
  const spamGuard = useSpamGuard()
  const searchParams = useSearchParams()

  // Vorbelegung aus dem Preisatlas — ungeprüfte Eingabe, `readSeed` filtert.
  const [seed] = useState(() => readSeed(searchParams))
  const [propertyType, setPropertyType] = useState<PropertyTypeId | null>(seed.propertyType)
  const [answers, setAnswers] = useState<Answers>(seed.answers)
  // Steht die Lage schon fest, beginnt die Strecke beim Objekt.
  const [step, setStep] = useState(() => (resolveLocation(seed.answers) ? 1 : 0))
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submissionStatus, setSubmissionStatus] = useState<'idle' | 'submitting' | 'error'>('idle')
  const submittingRef = useRef(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const hasMounted = useRef(false)

  const stepId = WIZARD_STEP_IDS[step] ?? 'location'
  const stepFields = useMemo(
    () => fieldsForStep(stepId, propertyType, answers),
    [stepId, propertyType, answers],
  )
  const highlights = useMemo(
    () => propertyHighlights(propertyType, resolveLocation(answers), answers),
    [propertyType, answers],
  )

  // Fokus beim Schrittwechsel auf die Überschrift — sonst bleibt er am Button.
  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true
      return
    }
    headingRef.current?.focus({ preventScroll: true })
    headingRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [step])

  const update = useCallback((fieldId: string, value: AnswerValue) => {
    setAnswers((current) => ({ ...current, [fieldId]: value }))
    // Ein korrigiertes Feld verliert seinen Fehler sofort — nicht erst beim Weiter.
    setErrors((current) => {
      if (!(fieldId in current)) return current
      return Object.fromEntries(Object.entries(current).filter(([key]) => key !== fieldId))
    })
  }, [])

  function selectType(id: PropertyTypeId) {
    setPropertyType(id)
    setErrors((current) =>
      Object.fromEntries(Object.entries(current).filter(([key]) => key !== 'propertyType')),
    )
  }

  function goBack() {
    setErrors({})
    setSubmissionStatus('idle')
    setStep((current) => Math.max(current - 1, 0))
  }

  async function submitStep() {
    const found = validateStep(stepId, propertyType, answers)
    if (hasErrors(found)) {
      setErrors(found)
      const firstInvalid = Object.keys(found)[0]
      if (firstInvalid) focusField(firstInvalid)
      return
    }

    setErrors({})
    if (step < RESULT_STEP) {
      setStep(step + 1)
      return
    }

    if (!propertyType || submittingRef.current) return
    submittingRef.current = true
    setSubmissionStatus('submitting')
    const altcha = await spamGuard.token()
    const response = await fetch('/api/valuation', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        locale,
        propertyType,
        answers,
        source: collectLeadSource(),
        website: '',
        altcha,
      }),
    }).catch(() => null)
    submittingRef.current = false
    if (!response?.ok) {
      setSubmissionStatus('error')
      return
    }
    // Der Button bleibt bis zur Navigation gesperrt — kein Doppel-Lead.
    trackLead(response, 'valuation')
    router.push(thankYouHref('valuation', locale))
  }

  return (
    <form
      noValidate
      className="border-border bg-neutral-0 flex min-h-[580px] flex-col border p-5 sm:p-7"
      onFocus={spamGuard.prime}
      onSubmit={(event) => {
        event.preventDefault()
        submitStep()
      }}
    >
      <div className="flex items-start justify-between gap-6 border-b border-neutral-200 pb-5">
        <div>
          <p className="text-brand-700 text-[10px] font-semibold tracking-[0.2em] uppercase">
            {t('eyebrow')}
          </p>
          <h2 className="mt-2 font-serif text-2xl leading-tight font-medium">{t('title')}</h2>
        </div>
        <span className="font-mono text-xs text-neutral-500 tabular-nums">
          {t('stepLabel', { current: step + 1, total: WIZARD_STEP_IDS.length })}
        </span>
      </div>

      <div
        className="mt-4 flex gap-1"
        role="progressbar"
        aria-label={t('progressLabel')}
        aria-valuemin={1}
        aria-valuemax={WIZARD_STEP_IDS.length}
        aria-valuenow={step + 1}
        aria-valuetext={t('stepLabel', { current: step + 1, total: WIZARD_STEP_IDS.length })}
      >
        {WIZARD_STEP_IDS.map((id, index) => (
          <span
            key={id}
            className={cn('h-1 flex-1', index <= step ? 'bg-brand-700' : 'bg-neutral-200')}
            aria-hidden="true"
          />
        ))}
      </div>

      <div className="flex flex-1 flex-col pt-8">
        <h3
          ref={headingRef}
          tabIndex={-1}
          className="scroll-mt-28 font-serif text-3xl leading-[1.12] font-medium tracking-[-0.02em] outline-none"
        >
          {t(`steps.${stepId}.title`)}
        </h3>
        <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
          {t(`steps.${stepId}.text`)}
        </p>

        <div className="mt-7">
          {stepId === 'location' ? (
            <div className="flex flex-col gap-7">
              <ValuationLocationStep answers={answers} errors={errors} onChange={update} />
              <ValuationHighlights highlights={highlights} />
            </div>
          ) : null}

          {stepId === 'property' ? (
            <div className="flex flex-col gap-7">
              <ValuationTypePicker
                value={propertyType}
                error={Boolean(errors.propertyType)}
                onChange={selectType}
              />
              <FieldGrid fields={stepFields} answers={answers} errors={errors} onChange={update} />
              <ValuationHighlights highlights={highlights} />
            </div>
          ) : null}

          {stepId === 'occasion' ? (
            <div className="flex flex-col gap-7">
              <FieldGrid fields={stepFields} answers={answers} errors={errors} onChange={update} />
              <ValuationHighlights highlights={highlights} />
            </div>
          ) : null}

          {stepId === 'result' ? (
            <div className="flex flex-col gap-7">
              <ValuationHighlights highlights={highlights} />
              <div>
                <p className="text-sm font-semibold">{t('request.title')}</p>
                <p className="text-muted-foreground mt-1 mb-5 text-sm leading-relaxed">
                  {t('request.text')}
                </p>
                <ValuationContactStep
                  fields={stepFields}
                  answers={answers}
                  errors={errors}
                  onChange={update}
                />
                <div className="border-border bg-muted/50 mt-6 border p-4">
                  <p className="flex items-start gap-2 text-sm leading-relaxed font-semibold">
                    <ShieldCheck
                      className="text-brand-700 mt-0.5 size-4 shrink-0"
                      aria-hidden="true"
                    />
                    {t('trust.headline')}
                  </p>
                  <p className="text-muted-foreground mt-2 text-xs leading-relaxed">
                    {t('trust.doubleOptIn')}
                  </p>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {hasErrors(errors) ? (
          <p className="text-destructive mt-6 text-sm font-semibold" role="alert">
            {t('errors.summary')}
          </p>
        ) : null}
        {submissionStatus === 'error' ? (
          <p className="text-destructive mt-6 text-sm font-semibold" role="alert">
            {t('errors.provider')}
          </p>
        ) : null}
      </div>

      <div className="mt-8 flex items-center justify-between gap-4 border-t border-neutral-200 pt-5">
        <button
          type="button"
          onClick={goBack}
          disabled={step === 0}
          className="inline-flex min-h-11 items-center gap-2 px-2 text-sm font-semibold text-neutral-700 disabled:pointer-events-none disabled:opacity-0"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {t('back')}
        </button>
        <button
          type="submit"
          disabled={submissionStatus === 'submitting'}
          className="bg-brand-700 hover:bg-brand-800 inline-flex min-h-12 items-center gap-2 px-6 text-sm font-semibold text-white transition-colors active:translate-y-px disabled:cursor-wait disabled:opacity-70"
        >
          {submissionStatus === 'submitting'
            ? t('submitting')
            : step === RESULT_STEP
              ? t('finish')
              : step === RESULT_STEP - 1
                ? t('toContact')
                : t('next')}
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </form>
  )
}

function FieldGrid({
  fields,
  answers,
  errors,
  onChange,
}: {
  fields: readonly FieldDescriptor[]
  answers: Answers
  errors: FieldErrors
  onChange: (fieldId: string, value: AnswerValue) => void
}): ReactNode {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {fields.map((field) => (
        <div
          key={field.id}
          className={cn(field.span === 'half' ? 'sm:col-span-1' : 'sm:col-span-2')}
        >
          <ValuationField
            field={field}
            value={answers[field.id]}
            error={errors[field.id]}
            onChange={(value) => onChange(field.id, value)}
          />
        </div>
      ))}
    </div>
  )
}
