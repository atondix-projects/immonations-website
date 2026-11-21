'use client'

import { useEffect, useRef, useState } from 'react'
import { AlertCircle, ArrowLeft, Check } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { Button } from '@/components/ui/button'
import { useSpamGuard } from '@/lib/forms/use-spam-guard'
import { collectLeadSource } from '@/lib/leads/lead-source'

type Status = 'idle' | 'submitting' | 'sent' | 'error' | 'limited'

const FIELD =
  'focus:border-brand-700 focus:ring-brand-700/20 min-h-11 w-full border border-neutral-300 bg-white px-3 text-base text-neutral-900 outline-none focus:ring-[3px]'

/**
 * Rückrufwunsch inside the assistant. A plain form outside the model: what the visitor
 * types here goes to `/api/chat-lead` only, and the conversation is never sent along.
 */
export function ChatCallbackForm({ onBack }: { onBack: () => void }) {
  const t = useTranslations('Chat.callback')
  const locale = useLocale()
  const { prime, token } = useSpamGuard()
  const heading = useRef<HTMLHeadingElement>(null)
  const done = useRef<HTMLParagraphElement>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [reachError, setReachError] = useState(false)

  useEffect(() => {
    heading.current?.focus()
    prime()
  }, [prime])
  useEffect(() => {
    if (status === 'sent') done.current?.focus()
  }, [status])

  async function submit(form: HTMLFormElement) {
    const fields = new FormData(form)
    const phone = String(fields.get('phone') ?? '').trim()
    const email = String(fields.get('email') ?? '').trim()
    if (!phone && !email) {
      setReachError(true)
      form.querySelector<HTMLInputElement>('#chat-callback-phone')?.focus()
      return
    }
    setStatus('submitting')
    const altcha = await token()
    const response = await fetch('/api/chat-lead', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        locale,
        name: fields.get('name'),
        phone,
        email,
        message: fields.get('message'),
        privacy: fields.get('consent') === 'yes',
        website: fields.get('website'),
        altcha,
        source: collectLeadSource(),
      }),
    }).catch(() => null)
    if (response?.ok) setStatus('sent')
    else setStatus(response?.status === 429 ? 'limited' : 'error')
  }

  if (status === 'sent') {
    return (
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-6">
        <div className="my-auto" role="status">
          <Check className="text-brand-700 size-7" aria-hidden="true" />
          <p
            ref={done}
            tabIndex={-1}
            className="mt-3 font-serif text-[26px] leading-tight font-medium text-balance outline-none"
          >
            {t('sentTitle')}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-neutral-700">{t('sentText')}</p>
        </div>
        <Button
          type="button"
          onClick={onBack}
          className="bg-brand-700 hover:bg-brand-800 mt-6 min-h-12 w-full rounded-none text-base text-white"
        >
          {t('backToChat')}
        </Button>
      </div>
    )
  }

  return (
    <form
      onChange={() => {
        if (status === 'error' || status === 'limited') setStatus('idle')
      }}
      onInput={(event) => {
        const target = event.target as HTMLInputElement
        if (reachError && (target.name === 'phone' || target.name === 'email')) setReachError(false)
      }}
      onSubmit={(event) => {
        event.preventDefault()
        if (status !== 'submitting') void submit(event.currentTarget)
      }}
      className="flex min-h-0 flex-1 flex-col"
      aria-labelledby="chat-callback-title"
    >
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5">
        <h3
          ref={heading}
          id="chat-callback-title"
          tabIndex={-1}
          className="font-serif text-[24px] leading-tight font-medium text-balance outline-none"
        >
          {t('title')}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-neutral-700">{t('text')}</p>

        <div className="mt-5 space-y-4">
          <label className="block text-sm font-medium" htmlFor="chat-callback-name">
            {t('name')}
            <input
              id="chat-callback-name"
              name="name"
              required
              minLength={2}
              maxLength={120}
              autoComplete="name"
              className={`${FIELD} mt-1.5`}
            />
          </label>
          <fieldset aria-describedby="chat-callback-reach">
            <legend className="text-sm font-medium">{t('reach')}</legend>
            <p id="chat-callback-reach" className="mt-0.5 text-xs text-neutral-600">
              {t('reachHint')}
            </p>
            <label className="mt-2 block text-sm" htmlFor="chat-callback-phone">
              {t('phone')}
              <input
                id="chat-callback-phone"
                name="phone"
                type="tel"
                maxLength={40}
                autoComplete="tel"
                aria-invalid={reachError || undefined}
                aria-describedby={reachError ? 'chat-callback-reach-error' : undefined}
                className={`${FIELD} mt-1.5`}
              />
            </label>
            <label className="mt-3 block text-sm" htmlFor="chat-callback-email">
              {t('email')}
              <input
                id="chat-callback-email"
                name="email"
                type="email"
                maxLength={254}
                autoComplete="email"
                aria-invalid={reachError || undefined}
                className={`${FIELD} mt-1.5`}
              />
            </label>
            {reachError ? (
              <p
                id="chat-callback-reach-error"
                role="alert"
                className="text-destructive mt-2 flex items-start gap-1.5 text-sm font-medium"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                {t('reachError')}
              </p>
            ) : null}
          </fieldset>
          <label className="block text-sm font-medium" htmlFor="chat-callback-message">
            {t('message')}
            <textarea
              id="chat-callback-message"
              name="message"
              rows={2}
              maxLength={1000}
              className={`${FIELD} mt-1.5 field-sizing-content max-h-32 resize-none py-2.5`}
            />
          </label>
          <p className="text-xs leading-relaxed text-neutral-600">{t('noTranscript')}</p>
          <input
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />
          <label
            className="flex items-start gap-3 text-xs leading-relaxed text-neutral-700"
            htmlFor="chat-callback-consent"
          >
            <input
              id="chat-callback-consent"
              name="consent"
              value="yes"
              required
              type="checkbox"
              className="accent-brand-700 mt-0.5 size-4 shrink-0"
            />
            <span>
              {t.rich('consent', {
                link: (chunks) => (
                  <Link href="/privacy" className="text-brand-700 underline underline-offset-2">
                    {chunks}
                  </Link>
                ),
              })}
            </span>
          </label>
        </div>
        {status === 'error' || status === 'limited' ? (
          <p
            role="alert"
            className="mt-4 bg-neutral-50 p-3 text-sm leading-relaxed text-neutral-700"
          >
            {t(status === 'limited' ? 'limited' : 'error')}
          </p>
        ) : null}
      </div>
      <div className="shrink-0 px-4 pt-3">
        <Button
          type="submit"
          disabled={status === 'submitting'}
          className="bg-brand-700 hover:bg-brand-800 min-h-12 w-full rounded-none text-base text-white disabled:cursor-wait disabled:opacity-70"
        >
          {status === 'submitting' ? t('submitting') : t('submit')}
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={onBack}
          className="-ml-2 min-h-11 gap-1.5 rounded-none px-2 text-sm font-medium text-neutral-700 hover:text-neutral-900"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {t('back')}
        </Button>
      </div>
    </form>
  )
}
