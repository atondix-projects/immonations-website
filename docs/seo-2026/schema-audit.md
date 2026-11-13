# Structured data audit — 2026-11-12

Scope: schema builders, existing callers, bilingual blog frontmatter and safe JSON-LD rendering. No new marketing claims or fabricated business details.

## Implemented

- Removed WebSite SearchAction because `/de/search` and `/en/search` do not exist. Kept WebSite/site-name data. Search-box retirement alone would not require deleting valid schema; the nonexistent action was misleading.
- Connected Organization, RealEstateAgent, office, publisher, service provider and employer through the production `/#organization` identifier. Reviews no longer create separate business identities per language. The office uses the specific RealEstateAgent subtype. Added the existing public logo and canonical address/contact facts to Organization.
- Removed inLanguage from Organization, RealEstateAgent, Person and Service, outside that property's schema.org domains. Kept language on content and both supported languages on the shared WebSite.
- Corrected Immonation Redaktion/Editorial article bylines from Person to Organization. Added optional authorType/authorUrl frontmatter; unknown people receive no invented profile. The default author is an Organization. Blog Open Graph metadata passes publication date and authors to the metadata builder.
- Resolved existing image paths to absolute production URLs. Articles retain real covers only; no irrelevant logo substitutes for missing photography. Added Article identifiers and URLs. Modification dates appear only when supplied, never from build timestamps or publication dates.
- Removed externally sourced aggregateRating from the company's own reviews schema. Visible source ratings and the RealEstateAgent entity/public review profiles remain. This aligns with Google policy, not a schema.org restriction: self-serving reviews are ineligible for stars, and Google also prohibits aggregating reviews/ratings from other websites for this feature.
- Retained useful FAQPage, Service, DefinedTermSet, CreativeWork, VideoObject, JobPosting and ProfilePage builders. No promise of rich results or AI citations is made.

## Verification

`tests/contracts/structured-data.test.ts` covers shared business identity, absence of the nonexistent search and republished rating, language-property domains, every current blog byline and cover file, author/date fallbacks, and script-termination escaping. JsonLd already follows the installed Next.js 16 guide and required no change.

Result: all 5 contract tests passed with the installed Vitest binary. Changed TypeScript/TSX files were formatted with the installed Prettier binary. An initial test assertion was corrected to accept the standard trailing slash produced by URL normalization.

These are local contracts, not Google Rich Results Test, Search Console URL Inspection or indexing checks. Those external checks still apply after release. No production deployment was made in this lane.

## Primary references checked

- [Google: Article](https://developers.google.com/search/docs/appearance/structured-data/article) — author type/profile URL, representative images and dates.
- [Google: Organization](https://developers.google.com/search/docs/appearance/structured-data/organization) — organization identity, logo, address and contacts.
- [Google: review snippets](https://developers.google.com/search/docs/appearance/structured-data/review-snippet) — external aggregation and self-serving business reviews.
- [Google: search-box retirement](https://developers.google.com/search/blog/2024/10/sitelinks-search-box) — WebSite remains useful after the feature's removal.
- [Schema.org: inLanguage](https://schema.org/inLanguage) — property domains.
- Installed `node_modules/next/dist/docs/01-app/02-guides/json-ld.md` — native scripts and escaping the less-than character.

Remaining editorial opportunities: add genuine representative covers where absent and verified profiles for future named authors. Neither was invented to fill optional fields.
