# Roadmap

## IndexNow reliability (2026-12-26)

- [x] Replace per-URL pauses with one bounded bulk request, preserving published v1 runs.
- [x] Test release-sized and maximum batches, failure handling, and compilation; do not publish.

## MCP reliability (2026-12-26)

- [x] Reject unsupported GET notification streams without hanging; preserve POST and discovery GET.
- [x] Throttle personal-token activity writes consistently across verification paths, without changing authentication.
- [x] Run regression tests and preview endpoint checks; publication remains a separate action.

## Search engine setup (2026-12-20)

- [x] Google Search Console: `https://superagentskill.com/` is verified; the existing sitemap was downloaded with 750 submitted URLs and no errors or warnings.
- [x] Bing Webmaster Tools: ownership verified and the published sitemap submitted successfully.
- [x] IndexNow: root key is live and the provider accepted all 750 initial sitemap URLs with HTTP 200.
- [x] Automatic IndexNow: hourly App Workflow detects changed URLs, establishes its baseline without resubmitting the catalog, and submits only later changes; schedules activate on publication.
- [x] Founder attribution: the published site-wide Gustavo Caetano link is present without `nofollow`.

## Traffic-data improvements (2026-12-16)

- [x] 1. Next-step block on package and agent pages (Quick connect with the package carried over, related items)
- [x] 2. Single primary button on the homepage, repeated after proof blocks
- [x] 3. Server response time: `Server-Timing` header added, homepage counts cached
- [ ] 3b. Slow first response after idle (server start, ~1.3–2 s measured on the published site): read `Server-Timing` after publishing to confirm, then decide how to cut it. HTML cannot be edge-cached while the CSP uses a per-request nonce.
- [x] 4. `/play` set to noindex and removed from the sitemap; admin funnel split by visit source
- [x] 5. Conversion milestones sent as `project.*` events (email signup, token, install, checkout start/complete)
- [x] 5b. Google and GitHub sign-ups count as a signup milestone when the visitor returns signed in to a newly created account.
- [x] 6. Mobile: package page no longer overflows the screen
- [x] 7. Search titles/descriptions for `/`, agent pages and `/community`

## Earlier

- [x] Checkout verification in test mode: Pro yearly, Agent Pass (2 seats), portal and cancellation checked; Pro monthly opened at $29 but the automated payment did not go through (stopped by Stripe's bot check).
- [x] Live subscription portal configured (cancel at period end, card/invoices/billing details; no plan switching or pausing); portal session opens for the live active subscriber.

## Agent readiness report (2026-12-16)

- [x] Link headers on HTML pages, API catalog, OpenAPI description, MCP server card, Agent Skills index + skill file, ARD catalog, Content Signals in robots.txt (all uses allowed), WebMCP catalog search tool
- [ ] DNS-AID records: need SVCB/HTTPS record types and DNSSEC, which the domain's DNS tools here cannot create. Waiting on platform support.
