'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { AlertCircle, Send } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import {
  ContactIdentityFields,
  contactIdentityFormData,
} from '@/components/site/contact/contact-identity-fields'
import { FormSection } from '@/components/site/forms/form-section'
import { useRouter } from '@/i18n/navigation'
import { CONTACT_TOPIC_KEYS, isContactTopic, type ContactTopic } from '@/lib/forms/contact-topics'
import { thankYouHref, thankYouKindForContactTopic } from '@/lib/forms/thank-you-kinds'
import { useSpamGuard } from '@/lib/forms/use-spam-guard'
import { collectLeadSource } from '@/lib/leads/lead-source'
import { trackLead } from '@/lib/analytics/client'
import { cn } from '@/lib/utils'

const FIELD =
  'border-input focus:border-brand-700 min-h-12 w-full border bg-white px-4 text-base font-normal outline-none'
const PROPERTY_REFERENCE = /^[a-zA-Z0-9_-]{1,64}$/

function readPropertyReference(): string | null {
  const reference = new URLSearchParams(window.location.search).get('property')
  return reference && PROPERTY_REFERENCE.test(reference) ? reference : null
}

function subscribeToNothing() {
  return () => {}
}

export function PrototypeContactForm() {
  const t = useTranslations('ContactForm')
  const tSections = useTranslations('FormSections')
  const locale = useLocale()
  const router = useRouter()
  const spamGuard = useSpamGuard()
  const messageRef = useRef<HTMLTextAreaElement>(null)
  const topicRef = useRef<HTMLSelectElement>(null)
  // `?property=` is read from the URL after hydration (server snapshot: none), so no
  // setState inside the effect below.
  const propertyReference = useSyncExternalStore(
    subscribeToNothing,
    readPropertyReference,
    () => null,
  )
  useEffect(() => {
    const search = new URLSearchParams(window.location.search)
    const reference = readPropertyReference()
    if (reference) {
      if (messageRef.current) messageRef.current.value = t('propertyEnquiry', { reference })
      if (topicRef.current) topicRef.current.value = 'buy' satisfies ContactTopic
      return
    }
    // `?topic=new-build` etc.: CTAs elsewhere open the form with the topic preselected.
    const topic = search.get('topic')
    if (isContactTopic(topic) && topicRef.current) topicRef.current.value = topic
  }, [t])
  const [status, setStatus] = useState<'idle' | 'submitting' | 'error'>('idle')

  function resetStatus() {
    if (status !== 'submitting') setStatus('idle')
  }

  return (
    <form
      id="enquiry"
      className="border-border bg-neutral-0 scroll-mt-28 border p-6 sm:p-8"
      onFocus={spamGuard.prime}
      onSubmit={async (event) => {
        event.preventDefault()
        if (status === 'submitting') return
        setStatus('submitting')
        const form = event.currentTarget
        const fields = new FormData(form)
        const altcha = await spamGuard.token()
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            locale,
            ...contactIdentityFormData(fields),
            email: fields.get('email'),
            phone: fields.get('phone'),
            propertyReference,
            topic: fields.get('topic'),
            message: fields.get('message'),
            privacy: fields.get('privacy') === 'yes',
            website: fields.get('website'),
            altcha,
            source: collectLeadSource(),
          }),
        }).catch(() => null)
        if (response?.ok) {
          trackLead(response, 'contact')
          router.push(thankYouHref(thankYouKindForContactTopic(fields.get('topic')), locale))
        } else {
          setStatus('error')
        }
      }}
    >
      <p className="text-brand-700 text-[10px] font-semibold tracking-[0.2em] uppercase">
        {t('eyebrow')}
      </p>
      <h2 className="mt-3 font-serif text-3xl leading-[1.12] font-medium tracking-[-0.02em]">
        {t('title')}
      </h2>
      <p className="text-muted-foreground mt-3 text-sm leading-relaxed">{t('text')}</p>
      <div className="mt-7 flex flex-col gap-8">
        <FormSection legend={tSections('contact')} number={1}>
          <div className="grid gap-5 sm:grid-cols-2">
            <ContactIdentityFields className="sm:col-span-2" onChange={resetStatus} />
            <label className="flex flex-col gap-2 text-sm font-semibold">
              {t('email')}
              <input
                name="email"
                required
                type="email"
                autoComplete="email"
                onChange={resetStatus}
                className={FIELD}
              />
            </label>
            <label className="flex flex-col gap-2 text-sm font-semibold">
              {propertyReference ? t('phoneRequired') : t('phone')}
              <input
                name="phone"
                type="tel"
                autoComplete="tel"
                required={Boolean(propertyReference)}
                onChange={resetStatus}
                className={FIELD}
              />
            </label>
          </div>
        </FormSection>
        <FormSection legend={tSections('request')} number={2}>
          <div className="grid gap-5">
            <label className="flex flex-col gap-2 text-sm font-semibold">
              {t('topic')}
              <select
                ref={topicRef}
                name="topic"
                onChange={resetStatus}
                className={cn(FIELD, 'select-chevron pr-11')}
              >
                {CONTACT_TOPIC_KEYS.map((topic) => (
                  <option key={topic} value={topic}>
                    {t(`topics.${topic}`)}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-2 text-sm font-semibold">
              {t('message')}
              <textarea
                ref={messageRef}
                name="message"
                required
                minLength={5}
                rows={5}
                onChange={resetStatus}
                className="border-input focus:border-brand-700 resize-y border bg-white p-4 text-base outline-none"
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
      <label className="border-border mt-8 flex items-start gap-3 border-t pt-6 text-sm leading-relaxed">
        <input
          name="privacy"
          value="yes"
          type="checkbox"
          required
          onChange={resetStatus}
          className="border-input text-brand-700 mt-1 size-4 shrink-0"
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
      {status === 'error' ? (
        <p
          className="text-destructive mt-5 flex items-start gap-2 text-sm font-semibold"
          role="alert"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {t('error')}
        </p>
      ) : null}
      <p className="text-muted-foreground mt-4 text-xs leading-relaxed">{t('privacyNote')}</p>
    </form>
  )
}
