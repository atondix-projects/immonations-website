import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { once } from 'node:events'
import { extractPublicMain, sitemapPaths } from './chat-html.mjs'

// Run the build's public renderer locally, with live CRM/review integrations disabled.
// Never crawl arbitrary visitor URLs or index source files / RSC payloads.
const socket = createServer()
await new Promise((resolve) => socket.listen(0, '127.0.0.1', resolve))
const port = socket.address().port
await new Promise((resolve) => socket.close(resolve))
const origin = `http://localhost:${port}`
const child = spawn(
  process.execPath,
  ['node_modules/next/dist/bin/next', 'start', '--hostname', 'localhost', '--port', String(port)],
  {
    stdio: 'ignore',
    windowsHide: true,
    env: {
      ...process.env,
      CHAT_ENABLED: 'false',
      ONOFFICE_API_TOKEN: '',
      ONOFFICE_API_SECRET: '',
      GOOGLE_BUSINESS_REFRESH_TOKEN: '',
      OPENROUTER_API_KEY: '',
    },
  },
)
const exited = once(child, 'exit')
let startupError
child.on('error', (error) => {
  startupError = error
})
try {
  let ready = false
  for (let attempt = 0; attempt < 120; attempt++) {
    if (startupError || child.exitCode !== null) throw new Error('Corpus renderer failed to start')
    try {
      ready = (await fetch(`${origin}/de`, { signal: AbortSignal.timeout(1000) })).ok
    } catch {
      /* starting */
    }
    if (ready) break
    await new Promise((resolve) => setTimeout(resolve, 500))
  }
  if (!ready) throw new Error('Corpus renderer startup timed out')
  const sitemap = await fetch(`${origin}/sitemap.xml`, { signal: AbortSignal.timeout(20_000) })
  if (!sitemap.ok) throw new Error('Cannot enumerate published routes')
  const paths = sitemapPaths(await sitemap.text())
  if (!paths.includes('/de') || !paths.includes('/en') || paths.length < 20)
    throw new Error('Incomplete public route coverage')
  const documents = []
  // Bounded batches keep a large bilingual corpus from overwhelming the renderer.
  for (let offset = 0; offset < paths.length; offset += 4) {
    await Promise.all(
      paths.slice(offset, offset + 4).map(async (path) => {
        const response = await fetch(`${origin}${path}`, {
          redirect: 'manual',
          signal: AbortSignal.timeout(30_000),
        })
        if (!response.ok) throw new Error(`Public route failed: ${path} (${response.status})`)
        const html = await response.text()
        if (/<meta[^>]*name="robots"[^>]*content="[^"]*noindex/i.test(html))
          throw new Error(`Unexpected noindex route: ${path}`)
        const extracted = extractPublicMain(html)
        if (!extracted.title || extracted.text.length < 40)
          throw new Error(`Missing substantive public content: ${path}`)
        if (/sk-[a-z0-9_-]{12,}|-----BEGIN [A-Z ]*PRIVATE KEY-----/i.test(extracted.text))
          throw new Error(`Credential-like public content: ${path}`)
        const locale = path.split('/')[1]
        // Live inventory belongs only to the request-time public projection.
        if (path === '/de/angebote' || path === '/en/properties')
          extracted.text =
            locale === 'de'
              ? 'Auf unserer Angebotsseite finden Sie die aktuell öffentlich angebotenen Immobilien. Kontaktieren Sie uns bei Fragen zu einem Angebot.'
              : 'Our properties page shows the currently published website listings. Contact us with questions about a property.'
        documents.push({ id: `page:${path}`, locale, url: path, ...extracted })
      }),
    )
    if (offset % 100 === 0)
      console.info(
        `Chat corpus: ${Math.min(offset + 4, paths.length)}/${paths.length} public pages`,
      )
  }
  if (
    documents.length !== paths.length ||
    new Set(documents.map((doc) => doc.url)).size !== paths.length
  )
    throw new Error('Corpus coverage mismatch')
  documents.sort((a, b) => a.url.localeCompare(b.url))
  const corpus = JSON.stringify({ version: 1, generatedAt: new Date().toISOString(), documents })
  await writeFile(join('.next', 'chat-corpus.json'), corpus)
  await mkdir(join('.next', 'standalone', '.next'), { recursive: true })
  await writeFile(join('.next', 'standalone', '.next', 'chat-corpus.json'), corpus)
  console.info(
    `Chat corpus complete: ${documents.length} public pages; server-only standalone artifact included.`,
  )
} finally {
  child.kill()
  await exited
}
