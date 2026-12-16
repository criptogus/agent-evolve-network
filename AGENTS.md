# Technical decisions

- Stripe customers resolve by `metadata.userId`, then email, before creating one; the portal opens `pickPortalCustomer` (active Pro first). Why: Search lags new customers, and split customers hid Pro from the portal.
- Pro entitlements use explicit price lookup keys and all matching subscriptions in the current payments environment through `subscription-entitlements.ts` and `auth/pro-subscription.server.ts`; standalone Agent Pass is separate. Why: a paid seat or newest subscription must not grant or hide Pro access.

- `src/integrations/supabase/database.ts` merges hand-written schema contracts (`optional-schema.ts`, `platform-schema.ts`) only for entries missing from the generated `types.ts`; generated entries always win. Why: intersecting duplicate table definitions with different `Relationships` breaks supabase-js embedded-resource type parsing (embedded selects like `packages(slug)` fail to resolve).

- Scheduled callbacks under `/api/public/*` authenticate with the managed cron secret via `authenticateCronRequest` (`integrations/supabase/cron-auth.ts`), never with publishable/anon keys. Why: the publishable key ships to every browser.
- Public catalog surfaces read classification from `packages.vertical` (DB-synced from the latest version's rules) and never select `package_versions` content for non-owners. Why: version rules/prompts are author/purchaser-only data.
- Conversion milestones go to the built-in visitor analytics as `project.*` events (`window.__lovableEvents?.track?.(...)` in the handler, registered in `.lovable/events.json`), next to any `useTrack` call for the admin funnel table. Why: only those events can be joined with page views and visit sources.
- A route marked `noindex` is never listed in `sitemap[.]xml.tsx`. Why: submitting pages we ask Google not to index wastes crawl budget and raises Search Console warnings.
- HTML responses stay `Cache-Control: no-store` (`response-security.server.ts`) while the CSP uses a per-request nonce; speed public pages up with in-isolate TTL caches, not shared HTML caching. Why: a cached document would reuse another request's nonce.
- `vite.config.ts` never copies `VITE_*` keys into `process.env`, and `.env.development` / `.env.production` (publishable payments tokens only) stay tracked in git. Why: Vite prefers `process.env` over the mode's env file, which put the live token into non-production builds; and builds from a checkout without those files have no payments token.
- A missing or unrecognized payments token resolves to `null` (`paymentsEnvironmentFromToken`) and the checkout shows an "unavailable" notice; it never throws during render and never falls back to live. Why: a throw in render took the whole pricing page down.
