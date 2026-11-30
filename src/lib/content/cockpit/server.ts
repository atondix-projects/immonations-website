import 'server-only'
import { cache } from 'react'
import { cookies, draftMode } from 'next/headers'
import { connection } from 'next/server'
import { createManagedContentClient } from './client'
import { CONTENT_PREVIEW_COOKIE, managedTree } from './model'

const load = createManagedContentClient()
export const invalidateManagedContent = () => load.invalidate()
export const getPublishedManagedSnapshot = cache(async () => load())
export const getManagedState = cache(async () => {
  await connection()
  const token = (await cookies()).get(CONTENT_PREVIEW_COOKIE)?.value
  const preview = !!token || (await draftMode()).isEnabled
  const snapshot = preview ? (token ? await load(token) : null) : await load()
  return { snapshot, preview, error: preview && !snapshot }
})

export async function getManagedTree<T>(
  collection: string,
  locale: string,
  fallback: T,
): Promise<T> {
  return managedTree((await getManagedState()).snapshot, collection, locale, fallback)
}
