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
    // Git worktrees that Claude Code sessions check out inside the project.
    '.claude/worktrees/**',
  ]),
])

export default eslintConfig
