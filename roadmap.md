# Roadmap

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
- [ ] Live subscription portal: no saved customer-portal settings found in live Stripe; owner must save them in Stripe (Settings → Billing → Customer portal) so live customers can manage or cancel.
