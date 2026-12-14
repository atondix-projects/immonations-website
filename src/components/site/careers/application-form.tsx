'use client'

import { useState, type ReactNode } from 'react'
import { AlertCircle, Send } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { ContactIdentityFields } from '@/components/site/contact/contact-identity-fields'
import { FormSection } from '@/components/site/forms/form-section'
import { Link, useRouter } from '@/i18n/navigation'
import {
  ATTACHMENT_LIMITS,
  EXPERIENCE_LEVELS,
  MOTIVATION_MAX_LENGTH,
  NOTICE_PERIODS,
  PART_TIME_HOURS,
  QUALIFICATIONS,
  REFERRAL_SOURCES,
  WORKLOADS,
  type ApplicationPosition,
  type Workload,
} from '@/lib/careers/application-options'
import { thankYouHref } from '@/lib/forms/thank-you-kinds'
import { useSpamGuard } from '@/lib/forms/use-spam-guard'
import { collectLeadSource } from '@/lib/leads/lead-source'
import { cn } from '@/lib/utils'

export type PositionOption = { value: ApplicationPosition; label: string }

type Status = 'idle' | 'submitting' | 'error' | 'limited' | 'files'
type FileProblem = 'cvMissing' | 'notPdf' | 'tooLarge' | 'tooMany' | 'totalTooLarge'

const FIELD =
  'border-input focus:border-brand-700 min-h-12 w-full border bg-white px-4 text-base font-normal outline-none'
const LABEL = 'flex flex-col gap-2 text-sm font-semibold'
const CHOICE = 'flex min-h-11 items-center gap-3 text-sm font-normal'
const CHECK = 'accent-brand-700 size-4 shrink-0'
const MB = 1024 * 1024
/** Spiegelt die Server-Prüfung in `application-validation.ts` (Telefon, Startdatum). */
const PHONE_PATTERN = String.raw`[+\(\)\d\s\/.\-]{5,40}`
const MAX_START_DAYS = 3 * 365

function isoDay(offsetDays: number) {
  return new Date(Date.now() + offsetDays * 86_400_000).toISOString().slice(0, 10)
}

function isPdfFile(file: File) {
  return file.type === 'application/pdf' || /\.pdf$/i.test(file.name)
}

function chosen(input: FormDataEntryValue[]): File[] {
  return input.filter((value): value is File => value instanceof File && value.size > 0)
}

function fileProblem(fields: FormData): FileProblem | null {
  const [cv] = chosen(fields.getAll('cv'))
  const documents = chosen(fields.getAll('documents'))
  if (!cv) return 'cvMissing'
  const all = [cv, ...documents]
  if (!all.every(isPdfFile)) return 'notPdf'
  if (documents.length > ATTACHMENT_LIMITS.maxDocuments) return 'tooMany'
  if (all.some((file) => file.size > ATTACHMENT_LIMITS.maxFileBytes)) return 'tooLarge'
  const total = all.reduce((sum, file) => sum + file.size, 0)
  return total > ATTACHMENT_LIMITS.maxTotalBytes ? 'totalTooLarge' : null
}

function Fieldset({
  legend,
  children,
  className,
}: {
  legend: string
  children: ReactNode
  className?: string
}) {
  return (
    <fieldset className={cn('flex flex-col gap-1', className)}>
      <legend className="mb-2 text-sm font-semibold">{legend}</legend>
      {children}
    </fieldset>
  )
}

export function ApplicationForm({
  positions,
  defaultPosition,
  defaultWorkload,
}: {
  positions: readonly PositionOption[]
  defaultPosition: ApplicationPosition
  defaultWorkload?: Workload
}) {
  const t = useTranslations('ApplicationForm')
  const locale = useLocale()
  const router = useRouter()
  const spamGuard = useSpamGuard()
  const [status, setStatus] = useState<Status>('idle')
  const [problem, setProblem] = useState<FileProblem | null>(null)
  const [startMode, setStartMode] = useState<'date' | 'by-arrangement'>('by-arrangement')
  const [workload, setWorkload] = useState<Workload | undefined>(defaultWorkload)
  const [otherQualification, setOtherQualification] = useState(false)
  const [motivationLength, setMotivationLength] = useState(0)
  const limits = {
    fileMb: ATTACHMENT_LIMITS.maxFileBytes / MB,
    totalMb: ATTACHMENT_LIMITS.maxTotalBytes / MB,
    count: ATTACHMENT_LIMITS.maxDocuments,
  }

  function resetStatus() {
    if (status !== 'submitting') setStatus('idle')
  }

  return (
    <form
      className="border-border bg-neutral-0 text-foreground border p-6 sm:p-8"
      onFocus={spamGuard.prime}
      onChange={resetStatus}
      onSubmit={async (event) => {
        event.preventDefault()
        if (status === 'submitting') return
        const fields = new FormData(event.currentTarget)
        const files = fileProblem(fields)
        if (files) {
          setProblem(files)
          setStatus('files')
          return
        }
        setStatus('submitting')
        fields.set('locale', locale)
        const altcha = await spamGuard.token()
        fields.set('altcha', altcha ? JSON.stringify(altcha) : '')
        const source = collectLeadSource()
        if (source) fields.set('source', JSON.stringify(source))
        const response = await fetch('/api/application', { method: 'POST', body: fields }).catch(
          () => null,
        )
        if (response?.ok) {
          router.push(thankYouHref('career', locale))
        } else {
          setStatus(response?.status === 429 ? 'limited' : 'error')
        }
      }}
    >
      <p className="text-muted-foreground text-xs">{t('requiredNote')}</p>

      <div className="mt-6 flex flex-col gap-10">
        <FormSection legend={t('sections.contact')} number={1}>
          <div className="grid gap-5 sm:grid-cols-2">
            <ContactIdentityFields
              className="sm:col-span-2"
              withSalutation={false}
              requiredMark
              nameMinLength={2}
            />
            <label className={LABEL}>
              {t('email')} *
              <input name="email" type="email" required autoComplete="email" className={FIELD} />
            </label>
            <label className={LABEL}>
              {t('phone')} *
              <input
                name="phone"
                type="tel"
                required
                pattern={PHONE_PATTERN}
                autoComplete="tel"
                className={FIELD}
              />
            </label>
            <div className="grid gap-5 sm:col-span-2 sm:grid-cols-[10rem_1fr]">
              <label className={LABEL}>
                {t('postalCode')} *
                <input
                  name="postalCode"
                  required
                  inputMode="numeric"
                  pattern="[A-Za-z0-9 \-]{4,10}"
                  autoComplete="postal-code"
                  className={FIELD}
                />
              </label>
              <label className={LABEL}>
                {t('city')} *
                <input
                  name="city"
                  required
                  minLength={2}
                  autoComplete="address-level2"
                  className={FIELD}
                />
              </label>
            </div>
          </div>
        </FormSection>
        <FormSection legend={t('sections.questions')} number={2}>
          <div className="grid gap-7">
            <label className={LABEL}>
              {t('position')} *
              <select
                name="position"
                required
                defaultValue={defaultPosition}
                className={cn(FIELD, 'select-chevron pr-11')}
              >
                {positions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <Fieldset legend={`${t('start.legend')} *`}>
              <div className="flex flex-wrap gap-x-8">
                {(['by-arrangement', 'date'] as const).map((mode) => (
                  <label key={mode} className={CHOICE}>
                    <input
                      type="radio"
                      name="startMode"
                      value={mode}
                      required
                      checked={startMode === mode}
                      onChange={() => setStartMode(mode)}
                      className={CHECK}
                    />
                    {t(`start.${mode}`)}
                  </label>
                ))}
              </div>
              {startMode === 'date' ? (
                <label className={cn(LABEL, 'mt-2 max-w-xs')}>
                  {t('start.dateField')} *
                  <input
                    name="startDate"
                    type="date"
                    required
                    min={isoDay(0)}
                    max={isoDay(MAX_START_DAYS)}
                    className={FIELD}
                  />
                </label>
              ) : null}
              <label className={cn(LABEL, 'mt-4 max-w-xs')}>
                {t('start.noticePeriod')} *
                <select
                  name="noticePeriod"
                  required
                  defaultValue=""
                  className={cn(FIELD, 'select-chevron pr-11')}
                >
                  <option value="" disabled>
                    {t('choose')}
                  </option>
                  {NOTICE_PERIODS.map((key) => (
                    <option key={key} value={key}>
                      {t(`noticePeriods.${key}`)}
                    </option>
                  ))}
                </select>
              </label>
            </Fieldset>

            <Fieldset legend={`${t('workload.legend')} *`}>
              <div className="grid gap-x-8 sm:grid-cols-2">
                {WORKLOADS.map((key) => (
                  <label key={key} className={CHOICE}>
                    <input
                      type="radio"
                      name="workload"
                      value={key}
                      required
                      checked={workload === key}
                      onChange={() => setWorkload(key)}
                      className={CHECK}
                    />
                    {t(`workload.options.${key}`)}
                  </label>
                ))}
              </div>
              {workload === 'part-time' ? (
                <label className={cn(LABEL, 'mt-2 max-w-xs')}>
                  {t('workload.hours')} *
                  <input
                    name="partTimeHours"
                    type="number"
                    required
                    min={PART_TIME_HOURS.min}
                    max={PART_TIME_HOURS.max}
                    inputMode="numeric"
                    className={FIELD}
                  />
                </label>
              ) : null}
            </Fieldset>

            <label className={cn(LABEL, 'max-w-md')}>
              {t('experience.legend')} *
              <select
                name="experience"
                required
                defaultValue=""
                className={cn(FIELD, 'select-chevron pr-11')}
              >
                <option value="" disabled>
                  {t('choose')}
                </option>
                {EXPERIENCE_LEVELS.map((key) => (
                  <option key={key} value={key}>
                    {t(`experience.options.${key}`)}
                  </option>
                ))}
              </select>
            </label>

            <Fieldset legend={t('qualifications.legend')}>
              {QUALIFICATIONS.map((key) => (
                <label key={key} className={CHOICE}>
                  <input
                    type="checkbox"
                    name="qualifications"
                    value={key}
                    onChange={
                      key === 'other'
                        ? (event) => setOtherQualification(event.target.checked)
                        : undefined
                    }
                    className={CHECK}
                  />
                  {t(`qualifications.options.${key}`)}
                </label>
              ))}
              {otherQualification ? (
                <label className={cn(LABEL, 'mt-2')}>
                  {t('qualifications.other')} *
                  <input
                    name="otherQualification"
                    required
                    minLength={2}
                    maxLength={200}
                    className={FIELD}
                  />
                </label>
              ) : null}
            </Fieldset>

            <label className={cn(LABEL, 'max-w-xs')}>
              {t('salary')}
              <span className="relative">
                <input
                  name="salary"
                  type="number"
                  min={1}
                  step={1}
                  inputMode="numeric"
                  className={cn(FIELD, 'pr-10')}
                />
                <span
                  className="text-muted-foreground pointer-events-none absolute inset-y-0 right-4 flex items-center"
                  aria-hidden="true"
                >
                  €
                </span>
              </span>
            </label>

            <label className={LABEL}>
              {t('motivation.label')} *
              <textarea
                name="motivation"
                required
                minLength={10}
                maxLength={MOTIVATION_MAX_LENGTH}
                rows={5}
                aria-describedby="application-motivation-count"
                onChange={(event) => setMotivationLength(event.target.value.length)}
                className="border-input focus:border-brand-700 resize-y border bg-white p-4 text-base font-normal outline-none"
              />
              <span
                id="application-motivation-count"
                className="text-muted-foreground self-end text-xs font-normal tabular-nums"
              >
                {t('motivation.count', { count: motivationLength, max: MOTIVATION_MAX_LENGTH })}
              </span>
            </label>

            <label className={cn(LABEL, 'max-w-md')}>
              {t('referral.legend')}
              <select
                name="referralSource"
                defaultValue=""
                className={cn(FIELD, 'select-chevron pr-11')}
              >
                <option value="">{t('referral.none')}</option>
                {REFERRAL_SOURCES.map((key) => (
                  <option key={key} value={key}>
                    {t(`referral.options.${key}`)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </FormSection>
        <FormSection
          legend={t('sections.attachments')}
          number={3}
          description={t('attachments.hint', limits)}
        >
          <div className="grid gap-5">
            <label className={LABEL}>
              {t('attachments.cv')} *
              <input
                name="cv"
                type="file"
                required
                accept="application/pdf,.pdf"
                className="file:bg-muted file:text-foreground border-input text-sm font-normal file:mr-4 file:min-h-11 file:border-0 file:px-4 file:font-semibold"
              />
            </label>
            <label className={LABEL}>
              {t('attachments.documents')}
              <input
                name="documents"
                type="file"
                multiple
                accept="application/pdf,.pdf"
                className="file:bg-muted file:text-foreground border-input text-sm font-normal file:mr-4 file:min-h-11 file:border-0 file:px-4 file:font-semibold"
              />
            </label>
          </div>
        </FormSection>
      </div>

      <input
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <label className="border-border mt-10 flex items-start gap-3 border-t pt-6 text-sm leading-relaxed">
        <input name="consent" value="yes" type="checkbox" required className={cn(CHECK, 'mt-1')} />
        <span>
          {t.rich('consent', {
            link: (chunks) => (
              <Link href="/privacy" className="text-brand-700 underline underline-offset-2">
                {chunks}
              </Link>
            ),
          })}{' '}
          *
        </span>
      </label>

      <button
        type="submit"
        disabled={status === 'submitting'}
        className="bg-brand-700 hover:bg-brand-800 mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 px-6 text-sm font-semibold text-white active:translate-y-px disabled:cursor-wait disabled:opacity-70"
      >
        <Send className="size-4" aria-hidden="true" />
        {status === 'submitting' ? t('submitting') : t('submit')}
      </button>
      {status === 'error' || status === 'limited' || status === 'files' ? (
        <p
          className="text-destructive mt-5 flex items-start gap-2 text-sm font-semibold"
          role="alert"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {status === 'files' && problem ? t(`fileErrors.${problem}`, limits) : t(status)}
        </p>
      ) : null}
    </form>
  )
}
