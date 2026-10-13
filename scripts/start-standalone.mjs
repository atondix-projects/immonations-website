import { cp, mkdir, readdir, readlink, lstat, stat, unlink, symlink } from 'node:fs/promises'
import { dirname, isAbsolute, relative, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import nextEnv from '@next/env'

const root = process.cwd()
const standalone = resolve(root, '.next', 'standalone')
const portFlag = process.argv.indexOf('--port')
const requestedPort = portFlag === -1 ? undefined : process.argv[portFlag + 1]

// Load root env files before server.js changes cwd to .next/standalone.
// Deployment-injected variables keep precedence over local files.
nextEnv.loadEnvConfig(root, false)

await mkdir(resolve(standalone, '.next'), { recursive: true })
await Promise.all([
  cp(resolve(root, 'public'), resolve(standalone, 'public'), { recursive: true, force: true }),
  cp(resolve(root, '.next', 'static'), resolve(standalone, '.next', 'static'), {
    recursive: true,
    force: true,
  }),
])

// Next's output tracing can create file-typed directory symlinks on Windows.
// These fail with EPERM when Node resolves React. Repair only generated links
// whose resolved targets remain inside this standalone checkout.
if (process.platform === 'win32') {
  async function repairLinks(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const path = resolve(directory, entry.name)
      if (entry.isDirectory()) await repairLinks(path)
      else if (entry.isSymbolicLink()) {
        const target = resolve(dirname(path), await readlink(path))
        const within = relative(standalone, target)
        if (within.startsWith('..') || isAbsolute(within)) continue
        if (!(await lstat(target).catch(() => null))?.isDirectory()) continue
        try {
          await stat(path)
        } catch (error) {
          if (error.code !== 'EPERM') throw error
          await unlink(path)
          await symlink(target, path, 'junction')
        }
      }
    }
  }
  await repairLinks(resolve(standalone, 'node_modules'))
}

process.env.PORT = requestedPort ?? process.env.PORT ?? '3000'
process.env.HOSTNAME ??= 'localhost'

await import(pathToFileURL(resolve(standalone, 'server.js')).href)
