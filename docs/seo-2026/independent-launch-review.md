# Independent launch review — 2026-11-13

Reviewed `final-rendered.json` (generation 2026-11-12T19:12:12Z), source, prior handoff and the current schema/seo-audit skills. This is a local production-build review, not live-domain indexing evidence. The artifact has 504 HTML files, 282 indexable records and 274 distinct rendered canonical URLs; two dynamic offer overviews are outside this HTML sample.

## Confirmed issues and disposition

| Priority | Finding and evidence | Action/status |
|---|---|---|
| Before release | All 14 localized JobPosting nodes had `validThrough: 2030-12-31`. `src/lib/content/jobs.ts` explicitly says roles are permanently advertised, so this was an invented deadline. None is expired as of review date. | Fixed: optional `validThrough` in model/builder; removed artificial deadline, preserved original `datePosted: 2026-10-05`. A genuine future deadline can still be supplied. Existing filled-status/noindex behavior remains. |
| Before release | 46 VideoObject occurrences describe eight assets using recording metadata or file-delivery dates as `uploadDate`. `video-metadata.ts` explicitly documents ffprobe `creation_time` / delivery-date provenance. Related source manifests, transcripts and media models establish no first-publication dates. The TSV announcement date is not evidence of the later video's publication. | Fixed conservatively after review approval: preserve dates as `sourceDate`, add optional verified `publication: { date, source }`, and return null until evidence exists. All eight caller sites already guard null or empty lists. Videos, thumbnails, captions and playback are untouched. VideoObject markup and its rich-result eligibility are deferred for these assets pending publication provenance. Do not use launch/build time as a substitute for an earlier unknown publication. |
| Before release | Both HTML sitemap pages have no incoming anchor in sampled published HTML. Eight pages receive incoming anchors only from those orphan sitemaps (listed below). A traversal from both homepages cannot reach these ten pages. | Parent is adding a real footer sitemap link and contextual links. Recheck final artifact after its rebuild. Dynamic offer pages were not in this graph, so this proves sampled-HTML disconnection, not absence of every possible link or discovery via XML sitemap. |
| Follow-up | `guide-page.tsx:48` assigns `guide.updated` to both Article publication and modification. `src/content/guides/types.ts:94` defines it as the last substantive review date, not first publication. | Separate dates when publication evidence exists, or omit unknown publication. Do not invent or advance dates. Reported only; no guide edits in this lane. |
| Low | Founder Person uses a separate `#person` ID under each localized URL (`about/erman-karabacak/page.tsx:76`). Both share name and LinkedIn sameAs, so identity is recoverable, but unnecessarily split. | Optional stable person ID shared across languages; keep localized ProfilePage IDs separate. No launch block or invented author identity. |

## Eight deferred video URLs

- https://www.immonationgmbh.de/videos/property-tours/nuernberg-woernitzstrasse.mp4
- https://www.immonationgmbh.de/videos/testimonials/viktor-emter.mp4
- https://www.immonationgmbh.de/videos/testimonials/markus-burkhardt.mp4
- https://www.immonationgmbh.de/videos/testimonials/sandra-boerschlein.mp4
- https://www.immonationgmbh.de/videos/testimonials/andreas-gugel.mp4
- https://www.immonationgmbh.de/videos/engagement/tsv-marcus-grun-feedback.mp4
- https://www.immonationgmbh.de/videos/engagement/tsv-sponsoringvertrag.mp4
- https://www.immonationgmbh.de/videos/home/website-intro.mp4

Restore an individual video's markup by recording an actual first-publication date plus its evidence, e.g. the original public upload record or a documented release record. Retain recording dates solely as provenance.

## Internal-link evidence

No incoming sampled anchor: `/de/sitemap`, `/en/sitemap`.

Only linked from HTML sitemap: `/de/magazin`, `/en/magazine`, `/de/suchauftrag`, `/en/search-request`, `/de/stimme/carmen-verwold`, `/en/testimonial/carmen-verwold`, `/de/stimme/golocal-nutzer-2022`, `/en/testimonial/golocal-nutzer-2022`. Count excludes self-links, fragments and query variations. These are published pages, unlike deliberately phased/noindex district content.

## Checks without a new blocker

- All sampled indexable hreflang targets resolve to a sampled indexable canonical record and have reciprocal language references. No new canonical/hreflang defect found. This does not replace HTTP validation at release.
- The Organization, office and reviews share their corrected company identity; the firm's one real address is Zirndorf. City pages use Service/areaServed, not invented local offices.
- City hubs contain local context, locally filtered references and city-specific seller links. Testimonial selection deliberately omits cities without an approved local story. No blanket doorway-page or duplication claim is supported by this review; city hub / property sale / market report intents remain distinct.
- Current blog editorial bylines match visible author text and use Organization. Missing author profile links or article covers on other guides are optional enrichment, not required-field failures. No named-person bio was fabricated.
- Existing repaired SearchAction, review-rating and inLanguage issues were not reopened. FAQ semantics are retained without claiming a retired Google FAQ appearance.

## Validation and primary evidence

After the focused fixes: installed Vitest binary, 3 suites / 20 tests passed (`careers`, `video-metadata`, `structured-data`). Video tests preserve source metadata, reject unverified dates, and exercise a temporary verified-publication fixture with a different recording date plus rejection of empty evidence. Changed files formatted; scoped `git diff --check` passed. No install, deployment or commit. `final-rendered.json` must be regenerated by the parent to capture these newer changes.

- [Google JobPosting guidance](https://developers.google.com/search/docs/appearance/structured-data/job-posting): omit validThrough when expiry is unknown or nonexistent; remove filled postings from the jobs experience.
- [Google VideoObject guidance](https://developers.google.com/search/docs/appearance/structured-data/video): uploadDate means first publication, not recording or delivery.
- [Google Article guidance](https://developers.google.com/search/docs/appearance/structured-data/article): distinguish first publication from substantive modification; author URL and representative images are recommendations.

No remaining site-wide indexation blocker was established by this independent review. Launch still requires the previously documented host/redirect and actual production checks; no Search Console or official Rich Results Test completion is asserted here.
