'use client'

import { useState, type ReactNode } from 'react'
import { AlertCircle, Send } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import {
  SEARCH_CITY_KEYS,
  SEARCH_FINANCING_KEYS,
  SEARCH_LIMITS,
  SEARCH_PROPERTY_TYPE_KEYS,
  SEARCH_USAGE_KEYS,
} from '@/lib/forms/search-request'
import { thankYouHref } from '@/lib/forms/thank-you-kinds'
import { useSpamGuard } from '@/lib/forms/use-spam-guard'
import { collectLeadSource } from '@/lib/leads/lead-source'
import { useRouter } from '@/i18n/navigation'

type Status = 'idle' | 'submitting' | 'incomplete' | 'error'

const INPUT =
  'border-input focus:border-brand-700 min-h-12 w-full border bg-white px-4 text-base outline-none'
const CHIP =
  'border-input has-[:checked]:border-brand-700 has-[:checked]:bg-brand-50 has-[:focus-visible]:outline-brand-700 flex min-h-12 cursor-pointer items-center gap-3 border bg-white px-4 text-sm font-medium has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2'

function Step({
  number,
  legend,
  children,
}: {
  number: number
  legend: string
  children: ReactNode
}) {
  return (
    <fieldset className="border-border border-t pt-7">
      <legend className="flex items-center gap-3 font-serif text-xl font-medium">
        <span className="bg-brand-700 inline-flex size-7 items-center justify-center font-sans text-xs font-semibold text-white">
          {number}
        </span>
        {legend}
      </legend>
      <div className="mt-5">{children}</div>
    </fieldset>
  )
}

export function SearchRequestForm() {
  const t = useTranslations('SearchRequestForm')
  const locale = useLocale()
  const router = useRouter()
  const spamGuard = useSpamGuard()
  const [status, setStatus] = useState<Status>('idle')

  function resetStatus() {
    if (status !== 'submitting') setStatus('idle')
  }

  return (
    <form
      id="suchauftrag"
      className="border-border bg-neutral-0 flex scroll-mt-24 flex-col gap-8 border p-6 sm:p-8"
      onChange={resetStatus}
      onFocus={spamGuard.prime}
      onSubmit={async (event) => {
        event.preventDefault()
        if (status === 'submitting') return
        const form = event.currentTarget
        const fields = new FormData(form)
        const propertyTypes = fields.getAll('propertyTypes')
        const cities = fields.getAll('cities')
        const districts = String(fields.get('districts') ?? '').trim()
        if (propertyTypes.length === 0 || (cities.length === 0 && !districts)) {
          setStatus('incomplete')
          return
        }
        setStatus('submitting')
        const altcha = await spamGuard.token()
        const response = await fetch('/api/search-request', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            locale,
            propertyTypes,
            cities,
            districts,
            budgetMax: fields.get('budgetMax'),
            areaMin: fields.get('areaMin'),
            roomsMin: fields.get('roomsMin'),
            usage: fields.get('usage'),
            financing: fields.get('financing'),
            name: fields.get('name'),
            email: fields.get('email'),
            phone: fields.get('phone'),
            message: fields.get('message'),
            privacy: fields.get('privacy') === 'yes',
            website: fields.get('website'),
            altcha,
            source: collectLeadSource(),
          }),
        }).catch(() => null)
        if (response?.ok) {
          router.push(thankYouHref('search-request', locale))
        } else {
          setStatus('error')
        }
      }}
    >
      <div>
        <p className="text-brand-700 text-[10px] font-semibold tracking-[0.2em] uppercase">
          {t('eyebrow')}
        </p>
        <h2 className="mt-3 font-serif text-3xl leading-[1.12] font-medium tracking-[-0.02em]">
          {t('title')}
        </h2>
        <p className="text-muted-foreground mt-3 text-sm leading-relaxed">{t('text')}</p>
      </div>

      <Step number={1} legend={t('propertyType.legend')}>
        <div className="grid gap-3 sm:grid-cols-2">
          {SEARCH_PROPERTY_TYPE_KEYS.map((key) => (
            <label key={key} className={CHIP}>
              <input
                type="checkbox"
                name="propertyTypes"
                value={key}
                className="accent-brand-700 size-4"
              />
              {t(`propertyType.options.${key}`)}
            </label>
          ))}
        </div>
      </Step>

      <Step number={2} legend={t('location.legend')}>
        <div className="grid gap-3 sm:grid-cols-3">
          {SEARCH_CITY_KEYS.map((key) => (
            <label key={key} className={CHIP}>
              <input
                type="checkbox"
                name="cities"
                value={key}
                className="accent-brand-700 size-4"
              />
              {t(`location.cities.${key}`)}
            </label>
          ))}
        </div>
        <label className="mt-5 flex flex-col gap-2 text-sm font-semibold">
          {t('location.districts')}
          <input
            name="districts"
            maxLength={300}
            placeholder={t('location.districtsPlaceholder')}
            className={INPUT}
          />
        </label>
      </Step>

      <Step number={3} legend={t('size.legend')}>
        <div className="grid gap-5 sm:grid-cols-3">
          <label className="flex flex-col gap-2 text-sm font-semibold">
            {t('size.budget')}
            <input
              name="budgetMax"
              type="number"
              inputMode="numeric"
              required
              min={SEARCH_LIMITS.budget.min}
              max={SEARCH_LIMITS.budget.max}
              step={1000}
              placeholder="450000"
              className={INPUT}
            />
          </label>
          <label className="flex flex-col gap-2 text-sm font-semibold">
            {t('size.area')}
            <input
              name="areaMin"
              type="number"
              inputMode="numeric"
              min={SEARCH_LIMITS.area.min}
              max={SEARCH_LIMITS.area.max}
              placeholder="90"
              className={INPUT}
            />
          </label>
          <label className="flex flex-col gap-2 text-sm font-semibold">
            {t('size.rooms')}
            <input
              name="roomsMin"
              type="number"
              inputMode="numeric"
              min={SEARCH_LIMITS.rooms.min}
              max={SEARCH_LIMITS.rooms.max}
              placeholder="3"
              className={INPUT}
            />
          </label>
        </div>
        <p className="text-muted-foreground mt-3 text-xs leading-relaxed">{t('size.hint')}</p>
      </Step>

      <Step number={4} legend={t('usage.legend')}>
        <div className="grid gap-3 sm:grid-cols-3">
          {SEARCH_USAGE_KEYS.map((key, index) => (
            <label key={key} className={CHIP}>
              <input
                type="radio"
                name="usage"
                value={key}
                required={index === 0}
                defaultChecked={index === 0}
                className="accent-brand-700 size-4"
              />
              {t(`usage.options.${key}`)}
            </label>
          ))}
        </div>
        <label className="mt-5 flex flex-col gap-2 text-sm font-semibold">
          {t('financing.label')}
          <select name="financing" required defaultValue="open" className={INPUT}>
            {SEARCH_FINANCING_KEYS.map((key) => (
              <option key={key} value={key}>
                {t(`financing.options.${key}`)}
              </option>
            ))}
          </select>
        </label>
      </Step>

      <Step number={5} legend={t('contact.legend')}>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm font-semibold">
            {t('contact.name')}
            <input name="name" required minLength={2} autoComplete="name" className={INPUT} />
          </label>
          <label className="flex flex-col gap-2 text-sm font-semibold">
            {t('contact.email')}
            <input name="email" required type="email" autoComplete="email" className={INPUT} />
          </label>
          <label className="flex flex-col gap-2 text-sm font-semibold sm:col-span-2">
            {t('contact.phone')}
            <input name="phone" type="tel" autoComplete="tel" className={INPUT} />
          </label>
          <label className="flex flex-col gap-2 text-sm font-semibold sm:col-span-2">
            {t('contact.message')}
            <textarea
              name="message"
              rows={4}
              maxLength={2000}
              placeholder={t('contact.messagePlaceholder')}
              className="border-input focus:border-brand-700 resize-y border bg-white p-4 text-base outline-none"
            />
          </label>
        </div>
      </Step>

      <input
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />
      <div>
        <label className="flex items-start gap-3 text-sm leading-relaxed">
          <input
            name="privacy"
            value="yes"
            type="checkbox"
            required
            className="border-input accent-brand-700 mt-1 size-4 shrink-0"
          />
          <span>{t('privacy')}</span>
        </label>
        <button
          type="submit"
          disabled={status === 'submitting'}
          className="bg-brand-700 hover:bg-brand-800 mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 px-6 text-sm font-semibold text-white active:translate-y-px disabled:cursor-wait disabled:opacity-70"
        >
          <Send className="size-4" aria-hidden="true" />
          {status === 'submitting' ? t('submitting') : t('submit')}
        </button>
        {status === 'incomplete' || status === 'error' ? (
          <p
            className="text-destructive mt-5 flex items-start gap-2 text-sm font-semibold"
            role="alert"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {t(status)}
          </p>
        ) : null}
        <p className="text-muted-foreground mt-4 text-xs leading-relaxed">{t('privacyNote')}</p>
      </div>
    </form>
  )
}
