import { vi } from 'vitest'

// Contract tests run without Next's request context. Published/preview transport
// and sanitization are exercised separately in cockpit-content.test.ts.
vi.mock('server-only', () => ({}))
vi.mock('@/lib/content/cockpit/server', () => ({
  getManagedState: async () => ({ snapshot: null, preview: false, error: false }),
  getPublishedManagedSnapshot: async () => null,
  getManagedTree: async (_collection: string, _locale: string, fallback: unknown) => fallback,
  invalidateManagedContent: () => {},
}))
