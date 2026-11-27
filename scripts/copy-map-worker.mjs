#!/usr/bin/env node
/**
 * Copies MapLibre's web worker next to the region map in `public/maps/`.
 *
 * MapLibre resolves its worker relative to its own module URL, which no longer exists once
 * the bundler has split it into chunks — so the page sets the worker URL explicitly. The
 * file name carries the installed version: a dependency update produces a new file, and
 * `tests/contracts/property-map.test.ts` fails until this script has been run again.
 *
 *   pnpm maps:worker
 */
import { copyFile, readdir, readFile, unlink } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)
const packageJson = require.resolve('maplibre-gl/package.json', { paths: [root] })
const { version } = JSON.parse(await readFile(packageJson, 'utf8'))
const source = join(dirname(packageJson), 'dist', 'maplibre-gl-worker.mjs')
const target = join(root, 'public', 'maps', `maplibre-gl-worker-${version}.mjs`)

for (const name of await readdir(join(root, 'public', 'maps'))) {
  if (/^maplibre-gl-worker-.+\.mjs$/.test(name) && !target.endsWith(name)) {
    await unlink(join(root, 'public', 'maps', name))
  }
}
await copyFile(source, target)
console.log(`MapLibre worker ${version} → public/maps/${target.split(/[\\/]/).pop()}`)
