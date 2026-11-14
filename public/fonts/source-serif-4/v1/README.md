# Source Serif 4 — delivery revision 1

These twelve WOFF2 files are byte-identical copies of the Source Serif 4 faces previously emitted by this project's Next.js 16.4.5 Google-font loader. `manifest.json` records original names, SHA-256 checksums, styles and Unicode coverage. Both real styles and all six subsets remain available.

The normal Latin face is preloaded explicitly in the root layout. Italic and other subsets load only when used. The shared CSS family and original metric-adjusted fallback are in `src/app/globals.css`. This avoids Next's per-call preload applying to both normal and italic faces while preserving the original typography.

These versioned, hashed URLs are immutable. For a font update, use a new delivery revision and update CSS, the normal preload and manifest together. Do not overwrite an existing asset URL with different bytes.

Copyright and redistribution terms are preserved in `OFL.txt`, obtained from https://raw.githubusercontent.com/google/fonts/main/ofl/sourceserif4/OFL.txt. The original font project is https://github.com/adobe-fonts/source-serif. The font binaries have not been modified.
