import 'server-only'
import * as original from '@/lib/content/references'
import type { Locale } from '@/i18n/routing'
import { getManagedTree } from './server'
export * from '@/lib/content/references'
const resolve = (record: original.ReferenceRecord) =>
  getManagedTree(`reference_${record.id.replaceAll('-', '_')}`, 'de', record)
export async function getReference(id: string) {
  const value = original.getReference(id)
  return value ? resolve(value) : undefined
}
export async function listAllReferences() {
  return Promise.all(original.listAllReferences().map(resolve))
}
export async function listLocalizedReferences(locale: Locale) {
  return (await listAllReferences()).map((record) => original.localizeReference(record, locale))
}
export async function listReferencesByCity(city: string) {
  return Promise.all(original.listReferencesByCity(city).map(resolve))
}
export async function listReferencesByPropertyType(
  type: Parameters<typeof original.listReferencesByPropertyType>[0],
) {
  return Promise.all(original.listReferencesByPropertyType(type).map(resolve))
}
export async function listReferencesForListing(
  listing: Parameters<typeof original.listReferencesForListing>[0],
) {
  return Promise.all(original.listReferencesForListing(listing).map(resolve))
}
export async function listReferencesForSellerGuide(key: string) {
  return Promise.all(original.listReferencesForSellerGuide(key).map(resolve))
}
export async function getReferenceDetail(id: string) {
  const record = await getReference(id)
  if (!record) return undefined
  return {
    id: record.id,
    requests: record.metrics?.inquiries ?? record.metrics?.requests ?? '',
    viewings: record.metrics?.viewings ?? '',
    duration: record.metrics?.duration ?? '',
    result: record.narrative.outcome,
    challenge: record.narrative.challenge,
    approach: record.narrative.approach,
    ...(record.review ? { review: record.review } : {}),
  }
}
export async function listReferenceReviews() {
  return (await listAllReferences()).flatMap((record) =>
    record.review ? [{ id: record.id, ...record.review }] : [],
  )
}
