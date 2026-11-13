# Performance / Local SEO — prelaunch follow-up, 13 November 2026

The main domain remains `https://www.immonationgmbh.de`. Release changes target the noindex customer demo only. Existing unrelated work in the original checkout is excluded.

## Implemented

- Serialize only translations used by client islands; keep complete server translations and all published copy. DE/EN payload contracts prevent missing namespaces and oversized global messages.
- Preserve Jost and Source Serif 4, reduce the latter's font payload by using its standard optical size, and stop preloading non-critical Geist Mono.
- Render hero headings, introductory copy and primary actions visibly before hydration. Retain subtle motion and the house experience.
- Stop preloading the below-fold process image and the mobile valuation decoration; retain the desktop decoration.
- Render the consent notice on the server. A small prepaint check hides it for valid stored decisions; external-media consent remains unknown/denied on the server. Blocked storage continues to work in session memory.
- Avoid speculative navigation requests from the fixed mobile action bar. Gate decorative mouse trails by actual hover capability and reduced-motion preference; visible evidence/statistics remain rendered.
- Give the actual reference-detail LCP image explicit high fetch priority.
- Consolidate the established Google Maps CID; connect business identity with `sameAs` / `hasMap`, email and homepage opening hours. Add visible shared office/contact details to the footer, in both languages.
- Record the user's asset-ownership confirmation. It does not establish video first-publication dates.

## Measurement protocol and baseline

Lighthouse 13.6.0, Chrome 157 on this workstation, cold browser per run, standard simulated mobile settings; desktop uses its desktop preset. Fifteen cases cover DE/EN home, valuation, seller, listings, city, property type, contact, article, reference and atlas. Home mobile is repeated three times. Compare the same public demo origin and presets after deployment; localhost iterations are diagnostic, not a public before/after claim. Full raw reports remain ignored under `output/performance/`; compact results will be attached here after deployment.

Baseline mobile home median: score **74**, LCP **6.04 s**, TBT **145 ms**, CLS **0**, transfer **1.144 MB**. Valuation LCP **5.44 s**, listings **5.72 s**, reference **4.23 s**. Other sampled mobile templates already reached 97–99 performance points. Desktop home scored 100. The baseline had no initial third-party/media transfer.

Local iteration 2: valuation and listings each scored 100 with approximately 1.21 s simulated LCP and zero CLS. Homepage still needed investigation (5.16 s simulated LCP, 0.58 s observed unthrottled LCP); reference priority and hover-only markup changes followed this iteration. These are diagnostics, not final production results.

An independent source review found model sensitivity in Lighthouse 13.6's Lantern LCP calculation: text uses its narrower FCP graph only when the raw FCP/LCP timestamps are exactly equal. Home iteration 3 differs by 1 microsecond (both round to 601 ms observed) and uses the broader graph, producing 5.112 s simulated LCP. Valuation/listings have exact equality and take the fast path. Reference images also use the broader model. This does not prove good field performance: controlled DevTools-throttled measurements on the same public origin are required in addition to the default simulation. Do not change application content to target this cutoff. The LCP reference image is already eager, discoverable, high priority and only about 43 KB. The remaining verified low-impact cleanup removes the below-fold flipbook's 25 KB cover preload.

### Controlled browser results and narrow follow-up

The existing public demo's three DevTools-throttled mobile home runs measured median LCP **7.385 s**, FCP **5.335 s**, TBT **756.6 ms**, transfer **1.149 MB**. The same old release measured valuation LCP 4.597 s and reference LCP 3.726 s. These are actual browser-throttled results, not Lantern estimates; see `performance-baseline-devtools.json`.

Local HTTP/1.1 runs of merged release `edda093` measured home LCP **3.803 / 3.699 s**, FCP **2.620 / 2.616 s**, TBT **979 / 877 ms**, zero CLS and approximately **753 KB** transfer. These are not a valid public before/after comparison because the origin/protocol differ.

The trace identified progressive HTML parsing and layout as the reason the fixed consent paragraph first painted late. The paragraph first paints at 3724.713 ms; Geist Mono loads later at 3743.993 ms, excluding that font as its prerequisite. Before LCP, layout/style dominates; substantial React scripting follows LCP and remains a separate responsiveness concern.

Moving the identical fixed notice immediately after the skip link is a controlled local A/B: mobile LCP becomes **2.683 / 2.675 s**, zero CLS, unchanged payload and appearance. The two-run median improves by **1.073 s (28.6%)**. TBT remains **895 / 830 ms**, so this follow-up does not certify field INP or eliminate hydration work. No fonts, animations or visible content were removed. The reference sample remains within run-to-run variability (2.768 s before, 2.894 s after).

PRs #21 and #22 are merged. Release `b2fbc4f610d970e65b31bced61c674e84aad3255` was deployed successfully through the existing site service and a newly approved AtondixSSH grant. Operation `cmwf3l7k30001z6nv9grf4z55` verified that exact SHA. Node remained 22.23.5 before and after a fresh base-image check; the original GitHub origin was restored. All 276 public content URLs passed online metadata, schema, footer NAP, early-consent, sitemap, retirement and social-image checks. The main domain remains untouched; the demo remains noindex. See [current results](PRELAUNCH-RESULT.md) and [deployment receipt](prelaunch-deployment-receipt.json).

Public mobile-home medians on the same demo: standard Lighthouse score 74 → 97, simulated LCP 6.038 → 1.774 s, actually throttled LCP 7.385 → 2.627 s, transferred data 1.149 → 0.742 MB (35.4% less). The latter LCP is still slightly above the good threshold. All measured CLS values remained below 0.1; one desktop run reached 0.08665, followed by 0.00038 in both repeats (scores 99 and 100). Retain the outlier in the record rather than discarding it.

The earlier FCP changes TBT's measurement window. In matched 2600–8000 ms windows, the independent trace review found roughly 1995 ms baseline versus 2004 ms deployed task excess. The public React core chunk is unchanged. The actual workload is not eliminated, but the larger reported TBT is not equivalent to a newly introduced JavaScript regression. Runs also vary substantially in host benchmark index. Future work should target verified document layout/hydration costs rather than delaying useful paint to lower TBT.

## Verification / remaining external work

Formatting, lint (zero errors; one pre-existing radio ARIA warning), typechecking, 420 local contract tests, production generation of 521 routes plus all 276 public chat documents passed. Release branch and main CI passed the complete 235-browser-test suite. Public release verification passed all 276 canonical content URLs. Local consent tests include fresh/stored/invalid choices, blocked storage, no server-side third-party embeds, mobile menus, validation and office facts in DE/EN.

Local facts and public evidence are documented in [local-seo-prelaunch.md](local-seo-prelaunch.md). Google Business Profile ownership, pin, categories and special hours require its authorized account; no listing changes or fictitious offices were created. Existing root/WWW launch configuration and redirect/indexing checks remain separate from this demo deployment.

Good Core Web Vitals require real visitor data at the 75th percentile: LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1. Lighthouse TBT is a laboratory diagnostic, not measured field INP. No prelaunch run can certify future field CWV or rankings. See [web.dev Core Web Vitals](https://web.dev/articles/vitals) and [Google LocalBusiness guidance](https://developers.google.com/search/docs/appearance/structured-data/local-business).
