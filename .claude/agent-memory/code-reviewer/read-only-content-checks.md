---
name: read-only-content-checks
description: How to load TS content modules (guides, *-page.ts, catalog pages) for DE/EN parity checks in read-only reviews without running pnpm scripts
metadata:
  type: reference
---

In read-only reviews (no `pnpm` scripts allowed, see [[branch-review-worktree]]), TS content
modules can be loaded directly with jiti from the pnpm store:

`require('E:/atondix/projekte/immonation/node_modules/.pnpm/jiti@2.7.0/node_modules/jiti').createJiti(__filename, { alias: { '@': '<repo>/src' } })`

`node_modules/jiti` itself is not hoisted. Put the script in the scratchpad. It works for
`src/content/guides/*.ts`, `src/content/*-page.ts` and `getCatalogPage` from
`src/content/catalog-pages.ts`, so you can diff DE/EN shape (section ids, block kinds,
FAQ/row counts) and grep EN strings for German leftovers. The messages JSON loads with
plain `require`.

Known deliberate exceptions, so they are not re-flagged as defects: EN guide section ids
are German anchors (same in both locales by convention); place names keep umlauts (Fürth).
