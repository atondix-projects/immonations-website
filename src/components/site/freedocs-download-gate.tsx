'use client'
import { ManagedAnchor } from '@/components/site/managed-anchor'

import { useEffect, useId, useState, type FormEvent, type ReactNode } from 'react'
import { Download, LockKeyhole, Mail } from 'lucide-react'
import { useLocale } from 'next-intl'
import {
  ContactIdentityFields,
  contactIdentityFormData,
} from '@/components/site/contact/contact-identity-fields'
import { useSpamGuard } from '@/lib/forms/use-spam-guard'
import { collectLeadSource } from '@/lib/leads/lead-source'
import { cn } from '@/lib/utils'
import type { FreeDocCategory, FreeDocId } from '@/lib/content/freedocs'

const STORAGE_KEY = 'immonation-freedocs-unlocked'

export type FreeDocGateItem = {
  id: FreeDocId
  href: string
  category: FreeDocCategory
  title: string
  description: string
  downloadLabel: string
}

export type FreeDocGateCopy = {
  eyebrow: string
  emailLabel: string
  emailPlaceholder: string
  continueLabel: string
  submitting: string
  invalid: string
  consentRequired: string
  error: string
  consent: ReactNode
  helper: string
  unlockedHint: string
  lockedCta: string
  fileType: string
  categories: Record<FreeDocCategory, string>
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

export function FreedocsDownloadGate({
  docs,
  copy,
}: {
  docs: FreeDocGateItem[]
  copy: FreeDocGateCopy
}) {
  const locale = useLocale()
  const spamGuard = useSpamGuard()
  const emailId = useId()
  const consentId = useId()
  const errorId = useId()
  const [email, setEmail] = useState('')
  const [consent, setConsent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [unlocked, setUnlocked] = useState(false)

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        if (sessionStorage.getItem(STORAGE_KEY) === '1') {
          setUnlocked(true)
        }
      } catch {
        // sessionStorage may be unavailable
      }
    })

    return () => cancelAnimationFrame(frame)
  }, [])

  function unlock() {
    setUnlocked(true)
    try {
      sessionStorage.setItem(STORAGE_KEY, '1')
    } catch {
      // ignore persistence failures
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    const value = email.trim()
    if (!isValidEmail(value)) {
      setError(copy.invalid)
      return
    }
    if (!consent) {
      setError(copy.consentRequired)
      return
    }
    if (!event.currentTarget.reportValidity()) return
    setError(null)
    setSubmitting(true)
    const fields = new FormData(event.currentTarget)
    const altcha = await spamGuard.token()
    const response = await fetch('/api/downloads', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        locale,
        ...contactIdentityFormData(fields),
        email: value,
        privacy: true,
        website: fields.get('website'),
        altcha,
        source: collectLeadSource(),
      }),
    }).catch(() => null)
    setSubmitting(false)
    if (response?.ok) {
      unlock()
    } else {
      setError(copy.error)
    }
  }

  const categories = (['handover', 'tenancy'] as const).filter((category) =>
    docs.some((doc) => doc.category === category),
  )

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start lg:gap-14">
      <form
        className="border-border bg-background border p-6 shadow-sm sm:p-8"
        onFocus={spamGuard.prime}
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="flex items-center gap-3">
          <Mail className="text-primary size-5" aria-hidden="true" />
          <p className="text-primary text-[11px] font-semibold tracking-[0.16em] uppercase">
            {copy.eyebrow}
          </p>
        </div>

        {unlocked ? null : <ContactIdentityFields className="mt-6" />}

        <label className="mt-6 flex flex-col gap-2 text-sm font-semibold" htmlFor={emailId}>
          {copy.emailLabel}
          <input
            id={emailId}
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder={copy.emailPlaceholder}
            value={email}
            disabled={unlocked}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            onChange={(event) => {
              setEmail(event.target.value)
              if (error) setError(null)
            }}
            className="border-input focus:border-brand-700 focus:ring-brand-500/20 disabled:bg-muted/40 min-h-12 border bg-white px-4 text-base outline-none focus:ring-[3px] disabled:cursor-not-allowed"
          />
        </label>

        <p className="text-muted-foreground mt-3 text-xs leading-relaxed">{copy.helper}</p>

        <input
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />

        {unlocked ? null : (
          <label
            className="text-muted-foreground border-border mt-6 flex items-start gap-3 border-t pt-5 text-xs leading-relaxed"
            htmlFor={consentId}
          >
            <input
              id={consentId}
              name="privacy"
              type="checkbox"
              checked={consent}
              onChange={(event) => {
                setConsent(event.target.checked)
                if (error) setError(null)
              }}
              className="border-input text-primary focus:ring-brand-500 mt-0.5 size-4 shrink-0"
            />
            <span>{copy.consent}</span>
          </label>
        )}

        {error ? (
          <p id={errorId} className="text-destructive mt-3 text-sm font-medium" role="alert">
            {error}
          </p>
        ) : null}

        {unlocked ? (
          <p className="text-success mt-5 text-sm font-semibold" role="status">
            {copy.unlockedHint}
          </p>
        ) : (
          <button
            type="submit"
            disabled={submitting}
            className="bg-primary text-primary-foreground hover:bg-brand-700 mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 px-6 text-sm font-semibold transition-colors active:translate-y-px disabled:cursor-wait disabled:opacity-70"
          >
            {submitting ? copy.submitting : copy.continueLabel}
          </button>
        )}
      </form>

      <div className="grid gap-8">
        {categories.map((category) => {
          const categoryDocs = docs.filter((doc) => doc.category === category)
          return (
            <div key={category} className="grid gap-4">
              <p className="text-muted-foreground text-[12px] font-semibold tracking-[0.14em] uppercase">
                {copy.categories[category]}
              </p>
              <ul className="border-border divide-border divide-y border-y">
                {categoryDocs.map((doc) => (
                  <li
                    key={doc.id}
                    className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8"
                  >
                    <div className="max-w-[52ch] min-w-0">
                      <h3 className="text-[17px] leading-snug font-semibold">{doc.title}</h3>
                      <p className="text-muted-foreground mt-1.5 text-sm leading-relaxed">
                        {doc.description}
                      </p>
                      <p className="text-muted-foreground mt-2 text-xs tracking-wide uppercase">
                        {copy.fileType}
                      </p>
                    </div>

                    {unlocked ? (
                      <ManagedAnchor
                        href={doc.href}
                        download
                        className="bg-primary text-primary-foreground hover:bg-brand-700 inline-flex shrink-0 items-center justify-center gap-2 self-start px-5 py-3 text-sm font-semibold transition-colors active:translate-y-px"
                      >
                        <Download className="size-4" aria-hidden="true" />
                        {doc.downloadLabel}
                      </ManagedAnchor>
                    ) : (
                      <span
                        className={cn(
                          'text-muted-foreground inline-flex shrink-0 items-center gap-2 self-start px-1 py-3 text-sm font-medium',
                        )}
                      >
                        <LockKeyhole className="size-4" aria-hidden="true" />
                        {copy.lockedCta}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>
    </div>
  )
}
