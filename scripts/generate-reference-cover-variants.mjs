import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const require = createRequire(import.meta.url)
const sharp = createRequire(require.resolve('next/package.json'))('sharp')
const publicRoot = join(root, 'public')
const coverRoot = join(publicRoot, 'images', 'references')
const evidenceRoot = join(root, 'docs', 'source-material', 'reference-cover-variants')
const widths = [480, 750, 1080, 1600]
const encoding = { quality: 55, effort: 4 }
const checkOnly = process.argv.includes('--check')
const sha256 = (buffer) => createHash('sha256').update(buffer).digest('hex')
const publicPath = (path) => `/${relative(publicRoot, path).split(sep).join('/')}`

sharp.concurrency(1)

async function generateCover(id) {
  const sourcePath = join(coverRoot, id, 'cover.webp')
  const source = await readFile(sourcePath)
  const metadata = await sharp(source).metadata()
  if (!metadata.width || !metadata.height) throw new Error(`Missing dimensions: ${sourcePath}`)

  const variants = []
  for (const width of [...new Set(widths.map((value) => Math.min(value, metadata.width)))]) {
    const { data, info } = await sharp(source)
      .resize({ width, withoutEnlargement: true })
      .avif(encoding)
      .toBuffer({ resolveWithObject: true })
    const hash = sha256(data)
    const outputPath = join(coverRoot, id, `cover-${width}-${hash.slice(0, 12)}.avif`)
    await writeFile(outputPath, data)
    variants.push({
      src: publicPath(outputPath),
      width: info.width,
      height: info.height,
      bytes: data.length,
      sha256: hash,
    })
  }

  console.log(
    `${id}: ${variants.map((variant) => `${variant.width}px=${variant.bytes}B`).join(', ')}`,
  )
  return {
    id,
    source: publicPath(sourcePath),
    sourceWidth: metadata.width,
    sourceHeight: metadata.height,
    sourceBytes: source.length,
    sourceSha256: sha256(source),
    variants,
  }
}

async function verifyManifest() {
  const manifest = JSON.parse(await readFile(join(evidenceRoot, 'manifest.json'), 'utf8'))
  for (const cover of manifest.covers) {
    const source = await readFile(join(publicRoot, cover.source.slice(1)))
    if (sha256(source) !== cover.sourceSha256) throw new Error(`Source changed: ${cover.source}`)
    for (const variant of cover.variants) {
      const buffer = await readFile(join(publicRoot, variant.src.slice(1)))
      const metadata = await sharp(buffer).metadata()
      if (
        buffer.length !== variant.bytes ||
        sha256(buffer) !== variant.sha256 ||
        metadata.width !== variant.width ||
        metadata.height !== variant.height ||
        metadata.format !== 'heif' ||
        metadata.compression !== 'av1' ||
        !variant.src.endsWith(`-${variant.sha256.slice(0, 12)}.avif`) ||
        variant.width > cover.sourceWidth
      ) {
        throw new Error(`Variant differs from manifest: ${variant.src}`)
      }
    }
  }
  console.log(
    `Verified ${manifest.covers.length} covers and ${manifest.covers.flatMap((cover) => cover.variants).length} AVIF variants; source hashes unchanged.`,
  )
}

if (checkOnly) {
  await verifyManifest()
} else {
  const entries = await readdir(coverRoot, { withFileTypes: true })
  const ids = entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()
  const covers = []
  for (const id of ids) {
    try {
      await readFile(join(coverRoot, id, 'cover.webp'))
    } catch (error) {
      if (error.code === 'ENOENT') continue
      throw error
    }
    covers.push(await generateCover(id))
  }
  await mkdir(evidenceRoot, { recursive: true })
  const manifest = { schemaVersion: 1, widths, encoding, versions: sharp.versions, covers }
  await writeFile(join(evidenceRoot, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`)
  await writeFile(
    join(root, 'src', 'content', 'reference-cover-variants.json'),
    `${JSON.stringify({ covers: covers.map(({ source, variants }) => ({ source, variants: variants.map(({ src, width }) => ({ src, width })) })) }, null, 2)}\n`,
  )
  const rows = [
    'reference_id,source_public_path,source_sha256,variant_public_path,width,height,bytes,sha256',
  ]
  for (const cover of covers) {
    for (const variant of cover.variants) {
      rows.push(
        [
          cover.id,
          cover.source,
          cover.sourceSha256,
          variant.src,
          variant.width,
          variant.height,
          variant.bytes,
          variant.sha256,
        ].join(','),
      )
    }
  }
  await writeFile(join(evidenceRoot, 'public-derivative-map.csv'), `${rows.join('\n')}\n`)
  await verifyManifest()
}
