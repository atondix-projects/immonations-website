'use client'

import { useTranslations } from 'next-intl'
import {
  ContactIdentityFields,
  type IdentityFieldId,
} from '@/components/site/contact/contact-identity-fields'
import { FormSection } from '@/components/site/forms/form-section'
import { cn } from '@/lib/utils'
import type { AnswerValue, Answers, FieldDescriptor } from '@/lib/valuation/types'
import type { FieldErrors } from '@/lib/valuation/validation'
import { ValuationField } from './valuation-field'

const IDENTITY_IDS: readonly IdentityFieldId[] = ['salutation', 'firstName', 'lastName']
const IDENTITY_ERROR_ID = 'vw-identity-error'

function isIdentityField(id: string): id is IdentityFieldId {
  return (IDENTITY_IDS as readonly string[]).includes(id)
}

/**
 * Schritt „Kontakt“ der Bewertungsstrecke: Kontaktdaten (Anrede + Name in einer Zeile,
 * E-Mail, Telefon), Objektadresse und — abgesetzt — die Einwilligungen.
 */
export function ValuationContactStep({
  fields,
  answers,
  errors,
  onChange,
}: {
  fields: readonly FieldDescriptor[]
  answers: Answers
  errors: FieldErrors
  onChange: (fieldId: string, value: AnswerValue) => void
}) {
  const t = useTranslations('ValuationWizard')
  const tSections = useTranslations('FormSections')

  const consents = fields.filter((field) => field.kind === 'checkbox')
  const property = fields.filter((field) => field.id === 'propertyAddress')
  // Alles Übrige (E-Mail, Telefon, künftige Felder) gehört zu den Kontaktdaten.
  const reach = fields.filter(
    (field) =>
      !isIdentityField(field.id) && field.kind !== 'checkbox' && field.id !== 'propertyAddress',
  )

  const identityValues = Object.fromEntries(
    IDENTITY_IDS.map((id) => [id, typeof answers[id] === 'string' ? answers[id] : '']),
  )
  const identityError = IDENTITY_IDS.map((id) => errors[id]).find(Boolean)

  return (
    <div className="flex flex-col gap-8">
      <FormSection legend={tSections('contact')}>
        <div className="grid gap-6 sm:grid-cols-2">
          <ContactIdentityFields
            className="sm:col-span-2"
            values={identityValues}
            onValueChange={(id, value) => onChange(id, value)}
            invalid={Object.fromEntries(IDENTITY_IDS.map((id) => [id, Boolean(errors[id])]))}
            describedBy={IDENTITY_ERROR_ID}
          >
            {identityError ? (
              <p
                id={IDENTITY_ERROR_ID}
                role="alert"
                className="text-destructive mt-2 text-sm font-semibold"
              >
                {t(`errors.${identityError}`)}
              </p>
            ) : null}
          </ContactIdentityFields>
          <FieldList fields={reach} answers={answers} errors={errors} onChange={onChange} />
        </div>
      </FormSection>

      {property.length > 0 ? (
        <FormSection legend={tSections('property')}>
          <FieldList fields={property} answers={answers} errors={errors} onChange={onChange} />
        </FormSection>
      ) : null}

      <div className="border-border flex flex-col gap-4 border-t pt-6">
        <FieldList fields={consents} answers={answers} errors={errors} onChange={onChange} />
      </div>
    </div>
  )
}

function FieldList({
  fields,
  answers,
  errors,
  onChange,
}: {
  fields: readonly FieldDescriptor[]
  answers: Answers
  errors: FieldErrors
  onChange: (fieldId: string, value: AnswerValue) => void
}) {
  return fields
    .filter((field) => !isIdentityField(field.id))
    .map((field) => (
      <div key={field.id} className={cn(field.span === 'half' ? 'sm:col-span-1' : 'sm:col-span-2')}>
        <ValuationField
          field={field}
          value={answers[field.id]}
          error={errors[field.id]}
          onChange={(value) => onChange(field.id, value)}
        />
      </div>
    ))
}
