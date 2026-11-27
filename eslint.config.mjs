import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import prettier from 'eslint-config-prettier'

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  globalIgnores([
    '.next/**',
    'output/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    'src/components/ui/**',
    // Minified MapLibre worker, copied from node_modules by scripts/copy-map-worker.mjs.
    'public/maps/*.mjs',
    // Git worktrees that Claude Code sessions check out inside the project.
    '.claude/worktrees/**',
  ]),
])

export default eslintConfig
