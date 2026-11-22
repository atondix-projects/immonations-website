'use client'

import { useTranslations } from 'next-intl'
import { CONTACT_NAME_MAX_LENGTH, SALUTATIONS } from '@/lib/forms/contact-identity'
import { cn } from '@/lib/utils'

export function ContactIdentityFields({
  className,
  fieldClassName,
  disabled,
  onChange,
}: {
  className?: string
  fieldClassName?: string
  disabled?: boolean
  onChange?: () => void
}) {
  const t = useTranslations('ContactIdentity')

  return (
    <div className={cn('grid gap-4 sm:grid-cols-2', className)} onChange={onChange}>
      <label className="flex flex-col gap-2 text-sm font-semibold sm:col-span-2">
        {t('salutation')}
        <select
          name="salutation"
          required
          defaultValue=""
          autoComplete="honorific-prefix"
          disabled={disabled}
          className={cn(
            'border-input focus:border-brand-700 min-h-12 border bg-white px-4 text-base outline-none',
            fieldClassName,
          )}
        >
          <option value="" disabled>
            {t('placeholder')}
          </option>
          {SALUTATIONS.map((salutation) => (
            <option key={salutation} value={salutation}>
              {t(salutation)}
            </option>
          ))}
        </select>
      </label>
      {(['firstName', 'lastName'] as const).map((name) => (
        <label key={name} className="flex flex-col gap-2 text-sm font-semibold">
          {t(name)}
          <input
            name={name}
            required
            autoComplete={name === 'firstName' ? 'given-name' : 'family-name'}
            maxLength={CONTACT_NAME_MAX_LENGTH}
            disabled={disabled}
            className={cn(
              'border-input focus:border-brand-700 min-h-12 border bg-white px-4 text-base outline-none',
              fieldClassName,
            )}
          />
        </label>
      ))}
    </div>
  )
}

export function contactIdentityFormData(fields: FormData) {
  return {
    salutation: fields.get('salutation'),
    firstName: fields.get('firstName'),
    lastName: fields.get('lastName'),
  }
}
