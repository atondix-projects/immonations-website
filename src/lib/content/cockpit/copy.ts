import 'server-only'
import { getManagedTree } from './server'
import { getAiPageCopy as fallbackgetAiPageCopy } from '@/content/ai-page'
import { getAppointmentPageCopy as fallbackgetAppointmentPageCopy } from '@/content/appointment-page'
import { getAwardsPageCopy as fallbackgetAwardsPageCopy } from '@/content/awards-page'
import { getGroupPageCopy as fallbackgetGroupPageCopy } from '@/content/group-page'
import { getLandValuePageCopy as fallbackgetLandValuePageCopy } from '@/content/land-value-page'
import { getMagazinePageCopy as fallbackgetMagazinePageCopy } from '@/content/magazine-page'
import { getWarningSignsPageCopy as fallbackgetWarningSignsPageCopy } from '@/content/warning-signs-page'

export async function getAiPageCopy(locale: 'de' | 'en') {
  return getManagedTree('copy_ai_page', locale, fallbackgetAiPageCopy(locale))
}

export async function getAppointmentPageCopy(locale: 'de' | 'en') {
  return getManagedTree('copy_appointment_page', locale, fallbackgetAppointmentPageCopy(locale))
}

export async function getAwardsPageCopy(locale: 'de' | 'en') {
  return getManagedTree('copy_awards_page', locale, fallbackgetAwardsPageCopy(locale))
}

export async function getGroupPageCopy(locale: 'de' | 'en') {
  return getManagedTree('copy_group_page', locale, fallbackgetGroupPageCopy(locale))
}

export async function getLandValuePageCopy(locale: 'de' | 'en') {
  return getManagedTree('copy_land_value_page', locale, fallbackgetLandValuePageCopy(locale))
}

export async function getMagazinePageCopy(locale: 'de' | 'en') {
  return getManagedTree('copy_magazine_page', locale, fallbackgetMagazinePageCopy(locale))
}

export async function getWarningSignsPageCopy(locale: 'de' | 'en') {
  return getManagedTree('copy_warning_signs_page', locale, fallbackgetWarningSignsPageCopy(locale))
}
