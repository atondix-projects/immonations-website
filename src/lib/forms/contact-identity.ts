import { isSpamName } from './content-filter'

const ONOFFICE_SALUTATIONS = { mr: 'Herr', ms: 'Frau' } as const

export const SALUTATIONS = ['mr', 'ms'] as const
export const CONTACT_NAME_MAX_LENGTH = 80

export function onOfficeSalutation(value: unknown): string | undefined {
  if (value === 'mr' || value === 'ms') return ONOFFICE_SALUTATIONS[value]
  return undefined
}

export function parseContactIdentity(input: Record<string, unknown>) {
  const salutation = onOfficeSalutation(input.salutation)
  const firstName = typeof input.firstName === 'string' ? input.firstName.trim() : ''
  const lastName = typeof input.lastName === 'string' ? input.lastName.trim() : ''

  if (
    salutation === undefined ||
    !firstName ||
    !lastName ||
    firstName.length > CONTACT_NAME_MAX_LENGTH ||
    lastName.length > CONTACT_NAME_MAX_LENGTH ||
    isSpamName(firstName) ||
    isSpamName(lastName)
  ) {
    return null
  }

  return { Anrede: salutation, Vorname: firstName, Name: lastName }
}
