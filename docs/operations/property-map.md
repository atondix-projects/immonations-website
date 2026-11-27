# Property map (self-hosted)

The map view on `/de/angebote` / `/en/properties` (`?view=map`) runs entirely from this
site: tiles, fonts, icons and the worker come from our own domain, no map provider is
involved, so the map needs no consent banner entry. (The listing photos in the cards beside
it load from onOffice, exactly as on the list view — that is not new with the map.)

| Piece | Where | Source |
|---|---|---|
| Vector tiles, Nürnberg ± 45 km, zoom 0–13 | `public/maps/franken-<date>.pmtiles` (Git LFS, ~34 MB) | OpenStreetMap via the Protomaps daily build |
| Label fonts (Noto Sans) | `public/maps/fonts/` | `protomaps/basemaps-assets`, commit `028c18f` |
| Icons (sprite, `light` flavour) | `public/maps/sprites/v4/` | same commit |
| MapLibre web worker | `public/maps/maplibre-gl-worker-<version>.mjs` | copied from `node_modules` by `pnpm maps:worker`, which `pnpm build` runs first |
| Map style | built at runtime by `@protomaps/basemaps` (`layers(…, namedFlavor('light'))`) | npm |

Code: `src/lib/property-search/map.ts` (asset paths, pin grouping, clustering, short
prices), `src/components/site/property-search/property-map.tsx` (the client map) and
`map-runtime.ts` next to it (worker, protocol, style, popup helpers).

`maplibre-gl`, `pmtiles` and `@protomaps/basemaps` are pinned to exact versions in
`package.json`: the deploy installs without a lockfile, and the worker file, sprite path and
font stacks must match what is installed. Update them deliberately, then follow the steps
below.

`property-map.tsx` imports `maplibre-gl/dist/maplibre-gl.css` directly — the one deliberate
exception to "all CSS in `globals.css`": it is a vendor stylesheet and loads only with the
lazily imported map chunk.

## Privacy

Listings carry `approximateGeo`, rounded to roughly 1 km on the server; exact
coordinates never reach the browser. The map caps the zoom at 14 and says
"Ungefähre Lage (ca. 1 km)" so a pin does not read as an address.

## Updating the tiles

Once or twice a year is plenty — streets in the region change slowly.

1. Install the `pmtiles` CLI (github.com/protomaps/go-pmtiles releases).
2. Pick a build date from <https://maps.protomaps.com/builds/> and extract the region:

   ```powershell
   pmtiles extract https://build.protomaps.com/<YYYYMMDD>.pmtiles public/maps/franken-<YYYY-MM-DD>.pmtiles --bbox=10.5,49.05,11.65,49.85 --maxzoom=13
   ```

   `--maxzoom=14` gives building outlines and minor paths at about 61 MB; 13 is enough
   for "which part of town".
3. Point `MAP_ASSETS.tiles` in `src/lib/property-search/map.ts` at the new file and
   delete the old one. The dated name is what makes the immutable cache header in
   `next.config.ts` safe.
4. If the bbox changes, update `MAP_REGION` in the same file (panning stops there).

## After a `maplibre-gl` update

Run `pnpm maps:worker` and commit the new worker file (the build also copies it, so a
deploy never misses it). `tests/contracts/property-map.test.ts` fails until the worker in
`public/maps/` matches the installed version byte for byte.

## Git LFS

`*.pmtiles` is stored in Git LFS. A checkout without LFS has a ~130-byte pointer instead,
and the map stays grey. The contract test checks the PMTiles header everywhere except CI
(whose checkout skips LFS). After adding a new tile file, `git lfs ls-files` must list it.

## Licences

- Map data © OpenStreetMap contributors, ODbL — the attribution control on the map
  links to <https://www.openstreetmap.org/copyright> and must stay visible.
- Protomaps basemap schema and style: BSD-3-Clause / CC0 (credited in the same control).
- Noto Sans: SIL Open Font License, text in `public/maps/fonts/OFL.txt`.
- MapLibre GL JS: BSD-3-Clause.
