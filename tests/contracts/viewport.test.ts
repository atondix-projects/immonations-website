import { describe, expect, it } from 'vitest'
import { DESKTOP_QUERY, MOBILE_QUERY } from '@/lib/viewport'

describe('viewport queries', () => {
  it('split at Tailwind lg (64rem) without overlap', () => {
    expect(DESKTOP_QUERY).toBe('(min-width: 64rem)')
    expect(MOBILE_QUERY).toBe('(max-width: 63.999rem)')
  })
})
