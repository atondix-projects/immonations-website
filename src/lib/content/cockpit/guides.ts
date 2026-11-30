import 'server-only'
import { getGuide as original, type GuideId } from '@/content/guides'
import { getManagedTree } from './server'
export * from '@/content/guides'
export async function getGuide(id: GuideId) {
  return getManagedTree(`guide_${id.replaceAll('-', '_')}`, 'de', original(id))
}
