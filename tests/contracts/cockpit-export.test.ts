import { expect, test, vi } from 'vitest'
import { mkdtemp, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { exportCockpitContent } from '../../scripts/export-cockpit-content'
import { managedMessages } from '@/lib/content/cockpit/messages'
import { parseManagedSnapshot } from '@/lib/content/cockpit/model'
import deMessages from '../../messages/de.json'
import enMessages from '../../messages/en.json'
vi.mock('server-only', () => ({}))

test('exports the existing bilingual public content without executing customer input', async () => {
  const directory =
    process.env.COCKPIT_EXPORT_OUTPUT ?? (await mkdtemp(path.join(tmpdir(), 'immonation-cockpit-')))
  const summary = await exportCockpitContent(directory)
  expect(summary.collections).toBeLessThanOrEqual(500)
  expect(summary.entries).toBeGreaterThan(4500)
  expect(summary.articles).toBeGreaterThanOrEqual(6)
  const transfer = JSON.parse(await readFile(path.join(directory, 'transfer.json'), 'utf8'))
  expect(transfer.format).toBe('atondix.site-content.v1')
  const normalized = process.env.COCKPIT_VALIDATED_SNAPSHOT
    ? JSON.parse(await readFile(process.env.COCKPIT_VALIDATED_SNAPSHOT, 'utf8'))
    : transfer
  const snapshot = parseManagedSnapshot(normalized)
  expect(snapshot).not.toBeNull()
  expect(managedMessages(snapshot, 'de', deMessages)).toEqual(deMessages)
  expect(managedMessages(snapshot, 'en', enMessages)).toEqual(enMessages)
  expect(
    transfer.collections.blog.entries.every((entry: { values: { body: Record<string, string> } }) =>
      Object.values(entry.values.body).every(
        (value) => value.includes('<p>') && !value.includes('<ArticleVideo'),
      ),
    ),
  ).toBe(true)
  expect(
    transfer.schema.collections.every(
      (collection: { fields: { id: string; customer: { edit: boolean } }[] }) =>
        collection.fields
          .filter((field) => ['key', 'source'].includes(field.id))
          .every((field) => !field.customer.edit),
    ),
  ).toBe(true)
}, 120000)
