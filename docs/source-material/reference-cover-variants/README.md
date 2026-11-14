# Reference cover AVIF variants

These responsive files derive only from the existing, approved `public/images/references/<id>/cover.webp` images. Source WebP files, motifs, crops, alt text, captions and layout remain unchanged. Output paths are `public/images/references/<id>/cover-<width>-<sha256prefix12>.avif`, so changed bytes produce a new URL. The original reference-image provenance remains in `../reference-public-derivatives.csv`; `public-derivative-map.csv` maps this additional generation to each existing source and records both source and output SHA-256 hashes.

Regenerate from the repository root:

```powershell
node scripts/generate-reference-cover-variants.mjs
node scripts/generate-reference-cover-variants.mjs --check
```

The generator resolves Sharp through the installed Next.js package, uses one image-processing thread and processes files sequentially. It preserves the source aspect ratio and never enlarges a source. Requested widths are 480, 750, 1080 and 1600 pixels, capped at each original width. AVIF quality is 55, effort 4. This deliberately retains a higher quality setting than the installed Next optimizer's conversion of quality 75 to AVIF quality 47 (`Math.round(75 * 50 / 80)`, effort 3 in `next/dist/server/image-optimizer/transform.js`). `manifest.json` records codec/library versions and all image dimensions, sizes and hashes. With the same source files and codec versions, regeneration produces the same files and manifest; no timestamps enter generated output.

Only the first image in the reference detail gallery uses the AVIF source. Its responsive `type="image/avif"` preload and `<picture><source>` use identical `srcset` and `sizes`. React server rendering hoists the preload to the document head because it includes `href`. The existing Next Image remains the eager, high-priority WebP fallback, with its additional preload disabled while an AVIF source exists. Browsers without AVIF support retain that fallback. The remaining gallery images and all other image consumers are unchanged.

The static files avoid request-time AVIF encoding and are served directly. This does not promise a particular LCP result: existing public image requests were already optimizer cache hits. The intended benefit is a smaller initial transfer that can finish before the first long layout task. Public cold-cache measurement, browser verification of a single cover download and visual comparison at mobile/desktop widths remain required before release.
