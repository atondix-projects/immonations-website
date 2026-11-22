'use client'

import type { ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { CONTACT_NAME_MAX_LENGTH, SALUTATIONS } from '@/lib/forms/contact-identity'
import { cn } from '@/lib/utils'

/**
 * Anrede, Vorname und Nachname als *ein* segmentiertes Feld: ein gemeinsamer Rahmen,
 * Trennstriche zwischen den Segmenten, je Segment ein kleines sichtbares Label.
 * Die Spaltenaufteilung hängt an der Breite des Formulars (Container-Query), nicht am
 * Viewport — das Chat-Rückruf-Formular ist auch auf dem Desktop schmal.
 *
 * Ungesteuert (Formulare mit `FormData`) oder gesteuert über `values` + `onValueChange`
 * (Bewertungsassistent). Ohne Anrede (`withSalutation={false}`) für die Bewerbung.
 */
export type IdentityFieldId = 'salutation' | 'firstName' | 'lastName'
type IdentityValues = Partial<Record<IdentityFieldId, string>>

const SEGMENT =
  'focus-within:bg-brand-50/60 relative flex min-w-0 flex-col justify-center px-3 py-2 transition-colors'
const SEGMENT_LABEL = 'text-muted-foreground text-[11px] leading-4 font-semibold'
const CONTROL =
  'w-full min-w-0 bg-transparent text-base leading-7 font-normal outline-none disabled:cursor-not-allowed'
const NAME_FIELDS = ['firstName', 'lastName'] as const

export function ContactIdentityFields({
  className,
  disabled,
  onChange,
  withSalutation = true,
  legend,
  requiredMark,
  nameMinLength,
  values,
  onValueChange,
  invalid,
  describedBy,
  children,
}: {
  className?: string
  disabled?: boolean
  onChange?: () => void
  withSalutation?: boolean
  /** Ersetzt die Standard-Überschrift „Name“ (z. B. mit Pflicht-Sternchen). */
  legend?: string
  /** Hängt „ *“ an — für Formulare, die Pflichtfelder so kennzeichnen. */
  requiredMark?: boolean
  nameMinLength?: number
  values?: IdentityValues
  onValueChange?: (field: IdentityFieldId, value: string) => void
  invalid?: Partial<Record<IdentityFieldId, boolean>>
  describedBy?: string
  /** Platz für Fehlermeldungen unter der Zeile. */
  children?: ReactNode
}) {
  const t = useTranslations('ContactIdentity')
  const controlled = values !== undefined
  const anyInvalid = Boolean(invalid && Object.values(invalid).some(Boolean))

  function valueProps(field: IdentityFieldId) {
    return controlled
      ? {
          value: values?.[field] ?? '',
          onChange: (event: { target: { value: string } }) =>
            onValueChange?.(field, event.target.value),
        }
      : { defaultValue: '' }
  }

  function a11yProps(field: IdentityFieldId) {
    return {
      'aria-invalid': invalid?.[field] ? true : undefined,
      'aria-describedby': invalid?.[field] ? describedBy : undefined,
    }
  }

  return (
    <fieldset className={cn('@container min-w-0', className)} onChange={onChange}>
      <legend className="mb-2 text-sm font-semibold">
        {legend ?? t('legend')}
        {requiredMark ? ' *' : null}
      </legend>
      <div
        className={cn(
          'border-input focus-within:border-brand-700 grid border bg-white transition-colors',
          withSalutation
            ? 'grid-cols-[minmax(6.5rem,7.5rem)_1fr] @xs:grid-cols-[minmax(6.5rem,7.5rem)_1fr_1fr]'
            : 'grid-cols-2',
          anyInvalid && 'border-destructive',
          disabled && 'opacity-60',
        )}
      >
        {withSalutation ? (
          <label className={SEGMENT}>
            <span className={SEGMENT_LABEL}>{t('salutation')}</span>
            <select
              name="salutation"
              required
              autoComplete="honorific-prefix"
              disabled={disabled}
              {...valueProps('salutation')}
              {...a11yProps('salutation')}
              className={cn(CONTROL, 'cursor-pointer appearance-none pr-5')}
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
            <ChevronDown
              className="text-muted-foreground pointer-events-none absolute right-2.5 bottom-3.5 size-4"
              aria-hidden="true"
            />
          </label>
        ) : null}
        {NAME_FIELDS.map((name) => (
          <label
            key={name}
            className={cn(
              SEGMENT,
              'border-input',
              name === 'firstName' && withSalutation && 'border-l',
              name === 'lastName' &&
                (withSalutation
                  ? // Schmal: Nachname rutscht in eine zweite Zeile über die volle Breite.
                    'col-span-2 border-t @xs:col-span-1 @xs:border-t-0 @xs:border-l'
                  : 'border-l'),
            )}
          >
            <span className={SEGMENT_LABEL}>{t(name)}</span>
            <input
              name={name}
              required
              autoComplete={name === 'firstName' ? 'given-name' : 'family-name'}
              minLength={nameMinLength}
              maxLength={CONTACT_NAME_MAX_LENGTH}
              disabled={disabled}
              {...valueProps(name)}
              {...a11yProps(name)}
              className={CONTROL}
            />
          </label>
        ))}
      </div>
      {children}
    </fieldset>
  )
}

export function contactIdentityFormData(fields: FormData) {
  return {
    salutation: fields.get('salutation'),
    firstName: fields.get('firstName'),
    lastName: fields.get('lastName'),
  }
}
