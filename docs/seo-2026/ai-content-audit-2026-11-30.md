# Immonation AI content and Google Search audit

30 November 2026

## What Google evaluates

Google allows useful content produced with AI, including fully generated text. Its quality guidance asks for accurate, original information that helps the reader complete a task. Generating many unoriginal pages with little added value to manipulate rankings can qualify as scaled content abuse. Google can reduce visibility through automated systems or issue a manual action. Writing style alone cannot establish a page’s authorship or whether Google has acted on it. [Google’s AI content guidance](https://developers.google.com/search/docs/fundamentals/using-gen-ai-content) · [Google’s spam policies](https://developers.google.com/search/docs/essentials/spam-policies#scaled-content)

For Immonation, the strongest evidence is its own sales data with a clear sample and date, documented case studies, and guidance that helps an owner make a specific decision. Google suggests accurate bylines where readers expect one and explaining the use of automation where the production method matters. The same content principles apply in AI Overviews and AI Mode. [People-first content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content) · [Google’s generative Search guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)

## Browser coverage

| Environment | URLs opened | Result |
| --- | ---: | --- |
| Live legacy site | 16 | All sitemap pages returned HTTP 200. All had a canonical. Fifteen had no standard meta description. Nine had zero or multiple non-empty H1s. |
| Bilingual staging sitemap | 314 | All returned HTTP 200 with a main region, one non-empty H1, a description, a self-equivalent production canonical and reciprocal German/English alternates with a German default. Titles and descriptions were unique within the crawl. |
| Additional linked staging pages | 206 | All returned HTTP 200. These are 103 district routes in each language, omitted from the sitemap and marked `noindex` in page metadata. |

Staging sent `X-Robots-Tag: noindex, nofollow` on all 520 pages. The migration check against staging returned 14 permanent redirects for old sitemap paths, a 307 locale redirect for the root and a deliberate 410 for the discontinued rental-management page. The redirect targets are present on staging.

The browser checks used the live and staging sitemaps and followed same-site page links. They covered rendered copy, headings, metadata, JSON-LD parseability and repeated paragraphs. The crawl skipped third-party resources and large media. The editorial pass focused on patterns across the corpus and the pages with the clearest issues. It did not establish the authorship of pages or independently fact-check every statement.

## Risk and changes

| Finding | Evidence and action |
| --- | --- |
| Legacy FAQ repetition and sales claims | Four identical answer paragraphs occur on ten live pages. The FAQ also makes claims about screened buyers and above-average sale speed. The rebuilt site serves distinct pages and replaces these URLs through the migration. |
| Reference pages | Fourteen German and fourteen English detail pages shared an unsupported description of how the sale was managed. The workspace version removes the fallback paragraph and avoids repeating the same starting text in the hero and the case body. Case-specific approaches still render where documented. |
| Market figures | The market report and locality templates now identify the figures as Immonation’s sample. The report explains the Zirndorf comparison using the midpoint of each price range. The Nuremberg price guide links to the city’s figures and distinguishes official city-wide trends from Immonation’s district-level data. [City of Nuremberg market report](https://www.nuernberg.de/internet/stadtportal/grundstuecksmarkt.html) |
| Service and guide copy | German and English copy now explains what happens in a valuation, a virtual viewing and an initial consultation. The sale warning guide gives readers practical questions to ask. Its commission answer describes where the rules for consumer purchases apply. [§ 656b BGB](https://www.gesetze-im-internet.de/bgb/__656b.html) · [§ 656c BGB](https://www.gesetze-im-internet.de/bgb/__656c.html) · [§ 656d BGB](https://www.gesetze-im-internet.de/bgb/__656d.html) |
| English inventory | All 16 English listing detail pages in the staging snapshot use German onOffice description copy. Labels and property facts are available in English. Full English descriptions depend on approved listing copy in the inventory feed. [Google’s multilingual site guidance](https://developers.google.com/search/docs/specialty/international/localized-versions) |

The crawl did not establish a site-wide scaled-content violation. The clearest content risks are repeated factual claims, unqualified conclusions from selected transactions and pages that offer little detail unique to their subject. Keep the 206 district pages out of Search until each has enough verified local substance to justify a separate page.

Local browser verification passed on 54 German and English URLs, including all 28 reference pages that showed the repeated paragraph on staging. It confirmed the new copy, source link and absence of the fallback, with JavaScript disabled. The ten targeted contract suites passed all 178 tests.

The Immonation Domain property was added under the atondix Google account. Its verification TXT record is saved in Cloudflare at the domain apex. Public DNS still uses the previous nameservers, so ownership verification, sitemap submission and the Manual Actions report are pending the cutover. The copy edits are in the workspace. Publication requires the normal release process, including reconciliation of managed content overrides. [Manual actions report](https://support.google.com/webmasters/answer/9044175)
