import { fileURLToPath } from 'node:url'
import { configDefaults, defineConfig } from 'vitest/config'

/**
 * These two suites read the gitignored `assets/` library (logo master, reference source
 * folders), so they can only pass on a checkout that has it. CI sets
 * `SKIP_ASSET_SUITES=1`; locally they always run.
 */
const ASSET_SUITES = [
  'tests/contracts/brand-assets.test.ts',
  'tests/contracts/reference-catalog.test.ts',
]

export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    setupFiles: ['tests/contracts/setup.ts'],
    include: ['tests/contracts/**/*.test.ts'],
    exclude:
      process.env.SKIP_ASSET_SUITES === '1'
        ? [...configDefaults.exclude, ...ASSET_SUITES]
        : configDefaults.exclude,
  },
})
