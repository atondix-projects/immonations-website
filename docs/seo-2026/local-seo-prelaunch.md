# Local SEO prelaunch audit — 2026-11-13

Scope: read-only application/source audit plus bounded public-source checks. No production changes, account access, directory edits, new profiles, submissions or customer messages. This report does not measure Maps rankings or verify GBP account status. The main domain remains **https://www.immonationgmbh.de**.

## Decision

The implementation consistently represents one actual office in Zirndorf and services in surrounding cities. No verified conflicting NAP was found in the checked records. Local content and internal links are already substantial. The remaining safe code work is small: consolidate the existing Google profile/map reference into business identity markup, keep shared office facts consistent across callers, and optionally expose concise contact facts in the footer. Verified coordinates and GBP account settings remain owner checks, not facts to invent.

## Canonical location record

| Field | Source value | Evidence / confidence |
| --- | --- | --- |
| Trading/legal name | Immonation / Immonation GmbH | `src/lib/seo/site.ts`; first-party live imprint; municipal business listing. High. |
| Customer-facing office | Nürnberger Straße 18, 90513 Zirndorf, DE | Same sources; contact and directions pages. High. |
| Main phone | +49 911 21283890; display 0911 / 212 838 90 | Same digits in source, first-party and municipal records. Formatting differences are not NAP conflicts. High. |
| Email | info@immonations.de | Same across source, live imprint and municipal record. Its different domain is intentional existing evidence; do not replace it from the website domain. High. |
| Website | https://www.immonationgmbh.de | Existing live site and municipal listing; `SITE.url` unchanged. High. |
| Regular hours | Monday–Friday 09:00–18:00; Saturday 10:30–14:00; Sunday closed; other appointments by arrangement | DE/EN contact copy, `OFFICE_OPENING_HOURS`, FAQ and `llms-full.txt`; publicly corroborated by Gelbe Seiten. High for source consistency; current staffing/holiday exceptions require owner confirmation. |
| Existing Google profile | https://www.google.com/maps?cid=3199252424447906498 | `src/lib/content/google-reviews.ts`, reused by review portal links. Direct Maps retrieval was inaccessible in this audit; profile identity/pin not independently reverified. |
| Coordinates | Not established | Builder supports optional geo; no verified coordinates supplied. Leave absent until the actual office pin is checked. |
| Service coverage | Zirndorf, Nürnberg, Fürth, Erlangen, Schwabach, Forchheim and surrounding communities; website describes about 60 km | Existing site content. These are service areas, not additional offices or GBP profiles. |

## Precise code opportunities

| Priority | File / finding | Implementable change | Completion check |
| --- | --- | --- | --- |
| P2 | `src/lib/seo/jsonld.ts`: `localBusiness()` emits the shared `/#organization` RealEstateAgent entity, but no `sameAs` or `hasMap`. Layout Organization has social `sameAs`; review-page entity has directory URLs. | Put the already existing Google CID URL in a lightweight shared business-facts module or `SITE`, then reference it from existing review exports and the business schema. Add `hasMap` and include the Google identity with verified social `sameAs` values. Avoid importing `google-reviews.ts` into schema code because it also contains review-fetching dependencies. Keep the shared entity ID. Optional semantic completeness; not a guaranteed ranking uplift. | Inspect emitted JSON-LD on DE/EN home, contact, directions and reviews: one business identity, same map URL, no fictitious office or rating aggregate. |
| P2 | `src/app/[locale]/page.tsx`: home caller supplies only name/address; contact and directions callers supply email and `OFFICE_OPENING_HOURS`. | Consider shared defaults for existing verified office email/hours, or pass them explicitly to the home caller if corresponding office information remains represented on the site. Do not introduce a second hours record or guessed holiday exceptions. | Compare home/contact/directions output and visible DE/EN office facts; all supplied values agree. Missing optional properties alone are not a broken schema implementation. |
| P3 | `src/components/site/contact/office-visit.tsx`: directions handoff already uses official Maps Directions API syntax and canonical street address, but not a verified Place ID. | Keep the valid address-based route. Only add `destination_place_id` when the actual office Place ID is owner-verified. Never use a city centroid for office geo. | Open route handoff and check it ends at the actual office, not merely the street/city. |
| P3 | `src/components/site/site-footer.tsx`: contact/directions links present, but no visible address or phone in footer. | Optional compact address and click-to-call contact block from `SITE`, using existing translation conventions. Helpful to visitors arriving directly on city/service articles; no requirement to repeat full hours on every page. | Mobile/desktop footer stays readable; tel target removes spaces and reaches the established main number. |

## Existing strengths to retain

- `src/app/[locale]/locations/[slug]/page.tsx` uses `Service` with `areaServed`, not fabricated LocalBusiness entities per city. `src/lib/content/locations.ts` identifies Zirndorf as the company base and phrases other cities as coverage.
- City pages include contextual `LocalSaleLinks`, matching local references, sold-video records, handover evidence and a matching testimonial only where records exist. The CTA returns to valuation/contact. Preserve these safeguards instead of manufacturing proof for empty cities.
- `src/components/site/local-sales/local-sale-links.tsx` filters links through `PUBLISHED_LOCAL_SALES`; no reason to expose unpublished routes for keyword coverage.
- DE/EN office address and regular hours match. Existing JSON-LD builders share `/#organization`; externally aggregated/self-serving review stars were already removed by the preceding schema audit.
- The source already has municipal and industry citations. A mass directory-creation campaign is not justified by this audit.

## Public citation checks

Observed 2026-11-13 via public search/open retrieval, which may use cached pages. This is a bounded sample, not a complete citation inventory. No review count is certified from these sources.

| Public record | Observation | Action |
| --- | --- | --- |
| [Existing live imprint](https://www.immonationgmbh.de/impressum) | Same legal name, street, city/postcode, main phone and email. | Retain NAP and domain in relaunch; existing legacy-path redirect plan remains relevant. |
| [Zirndorf Marketing business listing](https://www.zirndorf-tourismus.de/immonation-gmbh) | Same NAP, email and website; additionally displays an existing mobile contact. Its page describes office visits and has office photos. | No correction established. Owner may separately confirm the extra mobile is still intended as public contact. Do not copy it into the site without that need. |
| [Gelbe Seiten](https://www.gelbeseiten.de/gsbiz/bac2ab1f-5897-4bbb-b409-7544620007a0) | Same name/address/phone/domain and regular hours; abbreviated Straße is equivalent. Description retains approximately 40 sales/year while new source says over 60. | Owner/editorial housekeeping after verifying current factual business figures; not a NAP blocker. No listing edit made. |
| [Existing Google CID](https://www.google.com/maps?cid=3199252424447906498) | Exists as the project's established profile URL; Maps content could not be fetched here. | Owner verifies identity, pin, status and website in GBP. Do not claim verified ownership, category correctness or current hours from source constants alone. |

## Owner/account actions and launch verification

These are remaining external checks, not evidence of defects:

1. In the existing GBP, confirm ownership/verification and the real-world business name, primary category, main phone, website, street address and map pin. Retain the existing profile rather than create a fresh one for launch. If customers visit the office, confirm staffing/signage and customer-facing hours before retaining public-address/hybrid settings.
2. Confirm regular hours plus upcoming holiday/special hours. Use actual supported cities/postcodes for GBP service areas; website prose about a 60 km catchment does not mean GBP accepts a radius field. Do not create Nürnberg/Fürth/Erlangen offices or separate profiles from service coverage.
3. Once the unchanged main domain serves the new release, inspect home/contact/directions in Google Rich Results Test and the Schema.org validator; check the actual route/pin, phone/mail links, canonical URLs and legacy redirects. No production-domain switch is needed.
4. Record baseline GBP actions and Search Console local query/page data from the authorized account. Measure qualified calls, inquiries and route requests after launch. No Maps position claim can be made from a generic remote search.

## Primary guidance checked

- [Google LocalBusiness structured data](https://developers.google.com/search/docs/appearance/structured-data/local-business): use truthful business facts and the specific business subtype; validate supported features. Extra optional fields do not guarantee presentation.
- [Google business representation guidelines](https://support.google.com/business/answer/3038177): accurate real location; customer-facing location must meet Google's real-world requirements; avoid duplicate profiles.
- [Google service areas](https://support.google.com/business/answer/9157481?hl=en): distinguish service-area and hybrid businesses; areas use cities/postcodes rather than a radius.

No application files changed by this audit. No dependencies installed or package scripts executed.
