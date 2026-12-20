# Changelog

All notable changes to this project are documented here. The platform
follows the evolution policy in [`docs/VERSIONING.md`](docs/VERSIONING.md)
and uses [Semantic Versioning](https://semver.org/) (pre-1.0, alpha stage).

Component artifacts are versioned and released independently via git tags:

- **Content marketplace** — `content-v*` tags publish a GitHub Release with
  per-category bundles and an auto-generated changelog.
- **`super-agent` CLI** — `cli-v*` tags publish cross-platform binaries.
- **`@superagentskill/sdk`** — versioned in `packages/sdk-ts/package.json`.

## [0.10.0] — 2026-12-20 — *Genesis* (alpha) — Feature update

### Changed

- Add an hourly IndexNow App Workflow that submits only new, changed, and removed sitemap URLs
- Connect Bing Webmaster Tools and IndexNow
- Catalog search tool returns the real package page paths
- Agent readiness: Link headers, API catalog, OpenAPI, MCP server card, skills index, ARD catalog, Content Signals and a WebMCP catalog search tool

## [0.9.27] — 2026-12-16 — *Genesis* (alpha) — Maintenance release

### Changed

- Billing page shows Manage subscription only for plans with a billing account; complimentary plans get a note instead

## [0.9.26] — 2026-12-16 — *Genesis* (alpha) — Maintenance release

### Changed

- Checkout shows an unavailable notice instead of crashing when the payments token is missing; builds keep test and live payment tokens separate

## [0.9.25] — 2026-12-16 — *Genesis* (alpha) — Maintenance release

### Changed

- one Stripe customer per buyer, portal opens the account holding Pro, billing page waits for the plan before showing it

## [0.9.24] — 2026-12-16 — *Genesis* (alpha) — Maintenance release

### Changed

- Count Google and GitHub sign-ups as a sign-up milestone when the visitor returns with a newly created account

## [0.9.23] — 2026-12-16 — *Genesis* (alpha) — Maintenance release

### Changed

- Traffic-data improvements: clear next step on package and agent pages, one primary homepage button, conversion milestones, visit-source split in the admin funnel, /play out of search, new search titles, mobile fix on package pages

## [0.9.22] — 2026-12-16 — *Genesis* (alpha) — Maintenance release

### Changed

- Housekeeping and minor improvements.

## [0.9.21] — 2026-12-11 — *Genesis* (alpha) — Maintenance release

### Changed

- align agent route fallback with formatter

## [0.9.20] — 2026-12-11 — *Genesis* (alpha) — Maintenance release

### Changed

- lighter first render with an A–Z index linking every package; agent titles; sitemap test covers agents
- Agent pages and Marketplace list load their content on first render; agents added to the sitemap

## [0.9.19] — 2026-12-11 — *Genesis* (alpha) — Maintenance release

### Changed

- satisfy lint gate without changing generated schema contracts
- format sitemap regression to repository conventions
- Fix sub-pages that showed their parent page: bounty details, new bounty, MCP docs, impact report, pack customizer, admin new package
- synchronize lockfile with current platform config
- Fix Quick connect and per-tool Connect pages showing the main Connect page instead of their own content

## [0.9.18] — 2026-12-04 — *Genesis* (alpha) — Maintenance release

### Changed

- keep main's formatting of the Supabase types with the live is_verified column
- print the tail of each failed check in the job log
- format the Lovable preview auth storage file for the lint gate

## [0.9.17] — 2026-12-04 — *Genesis* (alpha) — Maintenance release

### Changed

- Contributor IP Assignment only when a skill is submitted for listing (#96)

## [0.9.16] — 2026-12-04 — *Genesis* (alpha) — Maintenance release

### Changed

- Get Pro and Agent Pass open checkout right after signup (#95)

## [0.9.15] — 2026-12-01 — *Genesis* (alpha) — Maintenance release

### Changed

- resolve npm audit advisories (1 critical, 10 moderate) (#94)

## [0.9.14] — 2026-12-01 — *Genesis* (alpha) — Maintenance release

### Changed

- install the super-agent CLI from the repository, not npm (#93)

## [0.9.13] — 2026-11-30 — *Genesis* (alpha) — Maintenance release

### Changed

- add offers and real ratings to marketplace Product JSON-LD

## [0.9.12] — 2026-11-23 — *Genesis* (alpha) — Maintenance release

### Changed

- preserve generated schema relationships on main
- close advanced audit authorization and trust gaps
- lock CRM jobs to scheduler secret, owner checks for diagnoses/reports/favorites, checkout guards, private package content, DB function grants and RLS hardening

## [0.9.11] — 2026-11-23 — *Genesis* (alpha) — Maintenance release

### Changed

- restrict privileged RPCs and public plan access

## [0.9.10] — 2026-11-23 — *Genesis* (alpha) — Maintenance release

### Changed

- resolve existing formatting failures in project checks
- make package audits fail closed and record artifact evidence

## [0.9.9] — 2026-11-09 — *Genesis* (alpha) — Maintenance release

### Changed

- SEO #6 version A title/meta on mcp-skills-vs-rag (#85)

## [0.9.8] — 2026-11-09 — *Genesis* (alpha) — Maintenance release

### Changed

- Add /connect/quick: one-click free token + auth-injected MCP configs

## [0.9.7] — 2026-10-28 — *Genesis* (alpha) — Maintenance release

### Changed

- Disable automatic_tax until Stripe Tax supports this account country.
- Clarify Pro includes 1 agent and enable Stripe Tax on checkout.
- Split paid SKU into Pro and Agent Pass with sak_* lookup keys.

## [0.9.6] — 2026-10-28 — *Genesis* (alpha) — Maintenance release

### Changed

- Add nonce CSP, framing protection, and security.txt

## [0.9.5] — 2026-10-26 — *Genesis* (alpha) — Maintenance release

### Changed

- record completed managed semantic index and live search verification

## [0.9.4] — 2026-10-26 — *Genesis* (alpha) — Maintenance release

### Changed

- Add bounded managed semantic indexing and record Jev stop decision

## [0.9.3] — 2026-10-25 — *Genesis* (alpha) — Maintenance release

### Changed

- Use managed Lovable credentials for semantic embeddings

## [0.9.2] — 2026-10-25 — *Genesis* (alpha) — Maintenance release

### Changed

- record published and independently verified content release

## [0.9.1] — 2026-10-25 — *Genesis* (alpha) — Maintenance release

### Changed

- bind semantic embedding consent to the current search text

## [0.9.0] — 2026-10-25 — *Genesis* (alpha) — Feature update

### Changed

- version atomic authoring, collection and semantic search migrations
- complete authoring, collections and signed registry distribution

## [0.8.1] — 2026-10-25 — *Genesis* (alpha) — Maintenance release

### Changed

- restrict public release evidence to the current published version

## [0.8.0] — 2026-10-25 — *Genesis* (alpha) — Feature update

### Changed

- integrate public security evidence center (#52)
- Adicionou Trust Center publico

## [0.7.2] — 2026-10-25 — *Genesis* (alpha) — Maintenance release

### Changed

- sync root lockfile version with platform 0.7.1
- Bump @tanstack/react-start from ^1.168.33 to 1.168.60
- sync npm lockfile and run canonical test suite

## [0.7.1] — 2026-10-25 — *Genesis* (alpha) — Maintenance release

### Changed

- show qualified runtimes and complete package setup (#76)

## [0.7.0] — 2026-10-25 — *Genesis* (alpha) — Feature update

### Changed

- ship qualified source-state solution playbooks (#75)

## [0.6.10] — 2026-10-25 — *Genesis* (alpha) — Maintenance release

### Changed

- drain complete playbook CLI output before exiting

## [0.6.9] — 2026-10-25 — *Genesis* (alpha) — Maintenance release

### Changed

- Fix playbook context delivery and guardrail output leaks (#73)

## [0.6.8] — 2026-10-24 — *Genesis* (alpha) — Deduplicate admin page navigation

### Changed

- Remove duplicate global menus from catalog curation, judge calibration and funnel reports.
- Audit nested route navigation in the release validation batch.

## [0.6.7] — 2026-10-24 — *Genesis* (alpha) — Fix duplicate admin navigation

### Changed

- Render the global menu only once on the admin review queue.

## [0.6.6] — 2026-10-24 — *Genesis* (alpha) — Restrict direct evidence reads

### Changed

- Require authentication for direct archive and compatibility table reads, preserving existing row predicates and public server/API distribution.
- Add a finite, source-bound verifier for all 21 public metadata and plugin-manifest endpoints without expanding the anonymous-read allowlist.

## [0.6.5] — 2026-10-24 — *Genesis* (alpha) — Authenticated publication repair

### Changed

- Preserve the verified administrator session through RLS and publication triggers.
- Bind approval writes to the evaluated version and confirm the returned reviewer/status; reject errors and no-op writes.
- Keep failed server responses from being reported as successful review decisions.

## [0.6.4] — 2026-10-23 — *Genesis* (alpha) — Optional Jev selection for Agent Match

### Changed

- Add a pinned local-model runtime with recorded routing, raw generation and exact model/SDK/archive bindings.
- Bind business qualification to the original 273-case contract; keep pilots and failed immutable versions separate from publication.
- Exclude local requests, inference outputs and Python caches from business package archives.
- Preserve completed inference checkpoints with an attempt journal; block silent retries of interrupted cases.
- Patch dependency advisories and migrate record validation to Zod 4, with an actual MCP schema/execution regression.

## [0.6.3] — 2026-10-23 — *Genesis* (alpha) — Maintenance release

### Changed

- harden 21 business skill prompts and preserve adversarial comparison criteria

## [0.6.2] — 2026-10-23 — *Genesis* (alpha) — Maintenance release

### Changed

- automate real offline adversarial evaluation with strict review gates

## [0.6.1] — 2026-10-23 — *Genesis* (alpha) — Maintenance release

### Changed

- bind optional archive metadata to the reviewed version

## [0.6.0] — 2026-10-23 — *Genesis* (alpha) — Feature update

### Changed

- expand business skills, solutions, evidence and team workspaces

## [0.5.7] — 2026-10-23 — *Genesis* (alpha) — Maintenance release

### Changed

- eliminate legacy explicit any and enforce strict type gates (#61)

## [0.5.6] — 2026-10-23 — *Genesis* (alpha) — Maintenance release

### Changed

- patch vulnerable dependencies and enforce dependency audit
- align trust evidence, signup recovery and MCP outcomes

## [0.5.5] — 2026-10-08 — *Genesis* (alpha) — Maintenance release

### Changed

- Synchronize Bun and npm on the verified patched dependency graph
- Patch vulnerable dependencies and retain compatible Lovable builds

## [0.5.4] — 2026-10-08 — *Genesis* (alpha) — Maintenance release

### Changed

- Housekeeping and minor improvements.

## [0.5.3] — 2026-10-08 — *Genesis* (alpha) — Maintenance release

### Changed

- Corrigiu erro 1016 do backend

## [0.5.2] — 2026-10-08 — *Genesis* (alpha) — Maintenance release

### Changed

- Repair frozen npm install and discover the complete test suite in CI

## [0.5.1] — 2026-10-08 — *Genesis* (alpha) — Maintenance release

### Changed

- Run every local test and fix Node TypeScript module resolution

## [0.5.0] — 2026-09-09 — *Genesis* (alpha) — Feature update

### Changed

- implement short-term architecture improvements (TS migration & CLI expansion)
- add architecture analysis and evolution roadmap

## [0.4.5] — 2026-08-16 — *Genesis* (alpha) — Maintenance release

### Changed

- Granted RLS access for signup

## [0.4.4] — 2026-08-16 — *Genesis* (alpha) — Maintenance release

### Changed

- Fixed failing SEO findings

## [0.4.3] — 2026-08-16 — *Genesis* (alpha) — Maintenance release

### Changed

- Added automated security scan

## [0.4.2] — 2026-08-15 — *Genesis* (alpha) — Maintenance release

### Changed

- Fixed security scan issues

## [0.4.1] — 2026-08-15 — *Genesis* (alpha) — Maintenance release

### Changed

- Refined dark hero band

## [0.4.0] — 2026-08-15 — *Genesis* (alpha) — Instrumentation-band landing page

- Landing hero rebuilt as a dark instrumentation band with an illustrative Trust Report panel.
- Closing CTA mirrors the hero surface, with a reassurance line and one-click MCP URL copy.
- New deep-surface design tokens (`bg-deep` family) shared by the hero and CTA bands.
- Fixed counters that could stay at zero when already visible at hydration.

## [0.3.9] — 2026-08-15 — *Genesis* (alpha) — Maintenance release


### Changed

- Housekeeping and minor improvements.

## [0.3.8] — 2026-08-15 — *Genesis* (alpha) — Maintenance release

### Changed

- Adicionou exportação ZIP privada

## [0.3.7] — 2026-08-15 — *Genesis* (alpha) — Maintenance release

### Changed

- Housekeeping and minor improvements.

## [0.3.6] — 2026-08-15 — *Genesis* (alpha) — Maintenance release

### Changed

- Implementou detecção de conflitos

## [0.3.5] — 2026-08-15 — *Genesis* (alpha) — Maintenance release

### Changed

- Adicionou Cloud Skills MCP

## [0.3.4] — 2026-08-15 — *Genesis* (alpha) — Maintenance release

### Changed

- Housekeeping and minor improvements.

## [0.3.3] — 2026-08-15 — *Genesis* (alpha) — Maintenance release

### Changed

- Housekeeping and minor improvements.

## [0.3.2] — 2026-08-15 — *Genesis* (alpha) — Maintenance release

### Changed

- Housekeeping and minor improvements.

## [0.3.1] — 2026-08-15 — *Genesis* (alpha) — Maintenance release

### Changed

- Implementou assinatura digital

## [0.3.0] — 2026-08-15 — *Genesis* (alpha) — Feature update

### Changed

- Housekeeping and minor improvements.

## [0.2.1] — 2026-08-14 — *Genesis* (alpha) — Maintenance release

### Changed

- Added agent plugins API

## [0.2.0] — 2026-08-14 — *Genesis* (alpha) — Feature update

### Changed

- Housekeeping and minor improvements.

## [0.1.126] — 2026-08-13 — *Genesis* (alpha) — Maintenance release

### Changed

- Housekeeping and minor improvements.

## [0.1.125] — 2026-08-12 — *Genesis* (alpha) — Maintenance release

### Changed

- Fixed referral code gen logic

## [0.1.124] — 2026-08-12 — *Genesis* (alpha) — Maintenance release

### Changed

- Housekeeping and minor improvements.

## [0.1.123] — 2026-08-12 — *Genesis* (alpha) — Maintenance release

### Changed

- Housekeeping and minor improvements.

## [0.1.122] — 2026-08-12 — *Genesis* (alpha) — Maintenance release

### Changed

- Fixed QA findings on About

## [0.1.121] — 2026-08-10 — *Genesis* (alpha) — Maintenance release

### Changed

- Added deterministic guardrails to the autonomous CRM
- Work in progress

## [0.1.120] — 2026-08-10 — *Genesis* (alpha) — Maintenance release

### Changed

- Added email tracking & admin
- Work in progress

## [0.1.119] — 2026-08-10 — *Genesis* (alpha) — Maintenance release

### Changed

- Update plan
- Work in progress

## [0.1.118] — 2026-08-10 — *Genesis* (alpha) — Maintenance release

### Changed

- Finalized rollout & docs
- Work in progress

## [0.1.117] — 2026-08-10 — *Genesis* (alpha) — Maintenance release

### Changed

- Update plan

## [0.1.116] — 2026-08-10 — *Genesis* (alpha) — Maintenance release

### Changed

- Brought internal CRM live
- Work in progress

## [0.1.115] — 2026-08-10 — *Genesis* (alpha) — Maintenance release

### Changed

- Update plan

## [0.1.114] — 2026-08-10 — *Genesis* (alpha) — Maintenance release

### Changed

- Update plan
- Work in progress

## [0.1.113] — 2026-08-09 — *Genesis* (alpha) — Maintenance release

### Changed

- Corrigiu funil de pagamento

## [0.1.112] — 2026-08-09 — *Genesis* (alpha) — Maintenance release

### Changed

- Ajustou prova de valor do MCP

## [0.1.111] — 2026-08-09 — *Genesis* (alpha) — Maintenance release

### Changed

- Adicionou ferramentas de sessão
- Work in progress

## [0.1.110] — 2026-08-09 — *Genesis* (alpha) — Maintenance release

### Changed

- Improved MCP onboarding

## [0.1.109] — 2026-08-09 — *Genesis* (alpha) — Maintenance release

### Changed

- Melhorou a experiência do MCP.
- Work in progress

## [0.1.108] — 2026-08-07 — *Genesis* (alpha) — Maintenance release

### Changed

- Added skill tooltips

## [0.1.107] — 2026-08-07 — *Genesis* (alpha) — Maintenance release

### Changed

- Added project-type onboarding

## [0.1.106] — 2026-08-07 — *Genesis* (alpha) — Maintenance release

### Changed

- Housekeeping and minor improvements.

## [0.1.105] — 2026-08-07 — *Genesis* (alpha) — Maintenance release

### Changed

- Added popularity badges to cards
- Work in progress

## [0.1.104] — 2026-08-04 — *Genesis* (alpha) — Maintenance release

### Changed

- Added popularity-based ranking

## [0.1.103] — 2026-08-04 — *Genesis* (alpha) — Maintenance release

### Changed

- Adicionou nota de renovação

## [0.1.102] — 2026-08-04 — *Genesis* (alpha) — Maintenance release

### Changed

- Sincronizou desconto em 3 lugares

## [0.1.101] — 2026-08-04 — *Genesis* (alpha) — Maintenance release

### Changed

- Set annual price & secured

## [0.1.100] — 2026-08-04 — *Genesis* (alpha) — Maintenance release

### Changed

- Rebuilt landing & pricing

## [0.1.99] — 2026-08-04 — *Genesis* (alpha) — Maintenance release

### Changed

- Added pricing section and FAQ

## [0.1.98] — 2026-08-04 — *Genesis* (alpha) — Maintenance release

### Changed

- Update plan

## [0.1.97] — 2026-08-04 — *Genesis* (alpha) — Maintenance release

### Changed

- Update plan
- Work in progress

## [0.1.96] — 2026-08-04 — *Genesis* (alpha) — Maintenance release

### Changed

- Melhorou o fluxo inicial da home

## [0.1.95] — 2026-08-04 — *Genesis* (alpha) — Maintenance release

### Changed

- Fixed referral code security

## [0.1.94] — 2026-08-04 — *Genesis* (alpha) — Maintenance release

### Changed

- Housekeeping and minor improvements.

## [0.1.93] — 2026-08-04 — *Genesis* (alpha) — Maintenance release

### Changed

- Improved marketplace search UX

## [0.1.92] — 2026-08-04 — *Genesis* (alpha) — Maintenance release

### Changed

- Housekeeping and minor improvements.

## [0.1.91] — 2026-08-04 — *Genesis* (alpha) — Maintenance release

### Changed

- Redesignou marketplace como openalternative
- Rodeou todo o sistema em inglês

## [0.1.90] — 2026-08-04 — *Genesis* (alpha) — Maintenance release

### Changed

- Corrigiu telemetria e referral
- Work in progress

## [0.1.89] — 2026-08-04 — *Genesis* (alpha) — Maintenance release

### Changed

- Corrigiu erro no checkout

## [0.1.88] — 2026-08-04 — *Genesis* (alpha) — Maintenance release

### Changed

- Housekeeping and minor improvements.

## [0.1.87] — 2026-08-04 — *Genesis* (alpha) — Maintenance release

### Changed

- Housekeeping and minor improvements.

## [0.1.86] — 2026-08-04 — *Genesis* (alpha) — Maintenance release

### Changed

- Update plan

## [0.1.85] — 2026-08-04 — *Genesis* (alpha) — Maintenance release

### Changed

- Work in progress

## [0.1.84] — 2026-08-04 — *Genesis* (alpha) — Maintenance release

### Changed

- Update plan

## [0.1.83] — 2026-08-04 — *Genesis* (alpha) — Maintenance release

### Changed

- Mapeou diagnóstico e curricula
- Work in progress

## [0.1.82] — 2026-08-04 — *Genesis* (alpha) — Maintenance release

### Changed

- Update plan

## [0.1.81] — 2026-08-04 — *Genesis* (alpha) — Maintenance release

### Changed

- Update plan
- Work in progress

## [0.1.80] — 2026-07-31 — *Genesis* (alpha) — Maintenance release

### Changed

- Adicionou perfil X no repo
- Work in progress

## [0.1.79] — 2026-07-31 — *Genesis* (alpha) — Maintenance release

### Changed

- Adicionou biblioteca de guardrails

## [0.1.78] — 2026-07-31 — *Genesis* (alpha) — Maintenance release

### Changed

- Adicionou editor guiado

## [0.1.77] — 2026-07-31 — *Genesis* (alpha) — Maintenance release

### Changed

- Expandeio catálogo para 33 agentes
- Work in progress

## [0.1.76] — 2026-07-31 — *Genesis* (alpha) — Maintenance release

### Changed

- Update plan
- Work in progress

## [0.1.75] — 2026-07-31 — *Genesis* (alpha) — Maintenance release

### Changed

- Fixed review author pipeline

## [0.1.74] — 2026-07-31 — *Genesis* (alpha) — Maintenance release

### Changed

- Update plan
- Work in progress

## [0.1.73] — 2026-07-31 — *Genesis* (alpha) — Maintenance release

### Changed

- Atualizou card social com nova URL

## [0.1.72] — 2026-07-31 — *Genesis* (alpha) — Maintenance release

### Changed

- Fixed owner-only upload jobs

## [0.1.71] — 2026-07-31 — *Genesis* (alpha) — Maintenance release

### Changed

- Atualizou og:image no X
- Work in progress

## [0.1.70] — 2026-07-31 — *Genesis* (alpha) — Maintenance release

### Changed

- Melhorei SEO e meta do site
- Work in progress

## [0.1.69] — 2026-07-31 — *Genesis* (alpha) — Maintenance release

### Changed

- Aplicou auditoria de copy/UI

## [0.1.68] — 2026-07-31 — *Genesis* (alpha) — Maintenance release

### Changed

- Housekeeping and minor improvements.

## [0.1.67] — 2026-07-31 — *Genesis* (alpha) — Maintenance release

### Changed

- Criou wizard de 3 etapas
- Work in progress

## [0.1.66] — 2026-07-31 — *Genesis* (alpha) — Maintenance release

### Changed

- Simplificou UI e mostrou benchmark

## [0.1.65] — 2026-07-31 — *Genesis* (alpha) — Maintenance release

### Changed

- Work in progress

## [0.1.64] — 2026-07-31 — *Genesis* (alpha) — Maintenance release

### Changed

- Codify the vendor-skills policy in CONTRIBUTING

## [0.1.63] — 2026-07-31 — *Genesis* (alpha) — Maintenance release

### Changed

- Adicionou Fábrica de Agentes
- Work in progress

## [0.1.62] — 2026-07-31 — *Genesis* (alpha) — Maintenance release

### Changed

- Update plan

## [0.1.61] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Animou o passo a passo do MCP

## [0.1.60] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Update plan

## [0.1.59] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Housekeeping and minor improvements.

## [0.1.58] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Regenerate package-lock.json again (main gained deps without lock update)
- Stabilize language detection and publish the pillar scoring formula

## [0.1.57] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Update plan

## [0.1.56] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Changed hero CTA copy

## [0.1.55] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Adicionou User-Agent nos docs

## [0.1.54] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Fixed hanging Worker guard

## [0.1.53] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Atualizou URL oficial para MCP

## [0.1.52] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Updated Vite plugin to 1.49.0

## [0.1.51] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Fixed referral_code access

## [0.1.50] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Address client integration feedback: upload validation, honest partial scores, PT detection, JSON review API
- Grade reference-format skills with their own rubric, not the procedural one

## [0.1.49] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Housekeeping and minor improvements.

## [0.1.48] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Housekeeping and minor improvements.

## [0.1.47] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Corrigiu pipeline upload_packages

## [0.1.46] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Corrigiu endpoint JSON e det. idioma

## [0.1.45] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Criou endpoint MCP espelho

## [0.1.44] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Housekeeping and minor improvements.

## [0.1.43] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Fixed security findings

## [0.1.42] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Aplicou migrations no banco

## [0.1.41] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Criou NDA online para contas pagas

## [0.1.40] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Adicionou criptografia por tenant

## [0.1.39] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Regenerate package-lock.json to fix npm ci in CI

## [0.1.38] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Add paired-benchmark pipeline so landing metrics become measured, not asserted

## [0.1.37] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Housekeeping and minor improvements.

## [0.1.36] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Added cinematic chart animations

## [0.1.35] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Housekeeping and minor improvements.

## [0.1.34] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Adicionou tooltips de métricas
- Adicionou colunas lado a lado
- Adicionou gráfico de outcome no hero
- Make README and CONTRIBUTING more compelling for new contributors

## [0.1.33] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Destacou seção A-grade
- Work in progress

## [0.1.32] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Adicionou métricas de outcome ao ROI
- Work in progress

## [0.1.31] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Add comparative value charts to the landing A-grade section

## [0.1.30] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Adicionou telemetria e ROI

## [0.1.29] — 2026-07-30 — *Genesis* (alpha) — Maintenance release

### Changed

- Updated eval docs and SAK
- Work in progress

## [0.1.28] — 2026-07-29 — *Genesis* (alpha) — Maintenance release

### Changed

- Addressed security issues from scan
- Work in progress

## [0.1.27] — 2026-07-29 — *Genesis* (alpha) — Maintenance release

### Changed

- Housekeeping and minor improvements.

## [0.1.26] — 2026-07-29 — *Genesis* (alpha) — Maintenance release

### Changed

- Priorizou bugs críticos de funil
- Added docs panel to clients

## [0.1.25] — 2026-07-29 — *Genesis* (alpha) — Maintenance release

### Changed

- Adicionou QuickCopy no Welcome

## [0.1.24] — 2026-07-29 — *Genesis* (alpha) — Maintenance release

### Changed

- Work in progress

## [0.1.23] — 2026-07-29 — *Genesis* (alpha) — Maintenance release

### Changed

- Housekeeping and minor improvements.

## [0.1.22] — 2026-07-29 — *Genesis* (alpha) — Maintenance release

### Changed

- Destacou agentes em /welcome

## [0.1.21] — 2026-07-29 — *Genesis* (alpha) — Maintenance release

### Changed

- Housekeeping and minor improvements.

## [0.1.20] — 2026-07-29 — *Genesis* (alpha) — Maintenance release

### Changed

- Removed Discord link from index

## [0.1.19] — 2026-07-29 — *Genesis* (alpha) — Maintenance release

### Changed

- Housekeeping and minor improvements.

## [0.1.18] — 2026-07-29 — *Genesis* (alpha) — Maintenance release

### Changed

- Housekeeping and minor improvements.

## [0.1.17] — 2026-07-29 — *Genesis* (alpha) — Maintenance release

### Changed

- Verificou status do domínio de email
- Work in progress

## [0.1.16] — 2026-07-15 — *Genesis* (alpha) — Maintenance release

### Changed

- Set up email infrastructure

## [0.1.15] — 2026-07-15 — *Genesis* (alpha) — Maintenance release

### Changed

- Set up email infrastructure

## [0.1.14] — 2026-07-15 — *Genesis* (alpha) — Maintenance release

### Changed

- Fixed security scan issues

## [0.1.13] — 2026-07-15 — *Genesis* (alpha) — Maintenance release

### Changed

- Lovable update
- Work in progress

## [0.1.12] — 2026-07-14 — *Genesis* (alpha) — Maintenance release

### Changed

- Fixed referral data access

## [0.1.11] — 2026-07-14 — *Genesis* (alpha) — Maintenance release

### Changed

- Adicionou detecção de bots

## [0.1.10] — 2026-07-14 — *Genesis* (alpha) — Maintenance release

### Changed

- Housekeeping and minor improvements.

## [0.1.9] — 2026-07-14 — *Genesis* (alpha) — Maintenance release

### Changed

- Instrumentou funil de eventos

## [0.1.8] — 2026-07-14 — *Genesis* (alpha) — Maintenance release

### Changed

- Fixed credit trigger SQL error
- Work in progress

## [0.1.7] — 2026-07-12 — *Genesis* (alpha) — Maintenance release

### Changed

- Fixed changelog quality

## [0.1.6] — 2026-07-06 — *Genesis* (alpha) — MCP compatibility polish

### Changed

- Added MCP compatibility improvements across clients (Hermes, Cursor, Claude, Codex, VS Code).
- Surfaced universal compatibility on the landing page.

## [0.1.5] — 2026-07-06 — *Genesis* (alpha) — RLS hardening

### Changed

- Restricted overly permissive SELECT policies on trust, metrics, and release tables.

## [0.1.4] — 2026-07-06 — *Genesis* (alpha) — Public catalog fixes

### Changed

- Fixed anonymous access to the public package catalog and certified badge SVGs.

## [0.1.3] — 2026-07-06 — *Genesis* (alpha) — Trust score reliability

### Changed

- Fixed trust score lookup errors affecting marketplace listings and the get_skill_trust MCP tool.

## [0.1.2] — 2026-07-06 — *Genesis* (alpha) — Automated version bumping

### Changed

- Configured CI to auto-bump the platform version and update the changelog on every deploy.

## [0.1.1] — 2026-07-06 — *Genesis* (alpha) — Public version endpoint

### Changed

- Added a public GET /api/public/version endpoint returning version, stage, codename, and build date.
- Implemented the platform versioning logic and single source of truth.

## [0.1.0] — 2026-07-06 — *Genesis* (alpha)

### Added

- Platform versioning becomes a first-class, visible signal — the footer
  now renders the live version, stage, and codename from
  `src/lib/version.ts`.
- Evolution policy documented in `docs/VERSIONING.md` (SemVer, stages,
  codenames, shipping checklist).

> Historical entries below predate the platform-wide versioning policy and
> refer to the content marketplace release line (`content-v*` tags).

## [content-v1.0.0] — 2026-05-30

First tagged marketplace release. Marks the content marketplace as stable
and establishes public versioning across the CLI and SDK.

### Added

- **NVIDIA SkillSpector integration** — a complementary, advisory security scan
  layered on top of the curated `audit:skills` gate. Renders each package to a
  `SKILL.md`, runs SkillSpector's static analysis, and uploads SARIF findings to
  the repo's Security tab (`npm run scan:skillspector`).
- **24 finance skills** sourced and adapted from `himself65/finance-skills`.
- **`social-media-pro-max`** skill pack (viral content + design intelligence).
- Marketplace now ships **104 skills, 6 souls, 4 integrations, 2 playbooks, and
  2 guardrails**.

### Changed

- CLI `super-agent` bumped to **0.3.0**.
- SDK `@superagentskill/sdk` bumped to **0.2.0**.

### Security

- Layered scanning model documented in `SECURITY.md` and `CONTRIBUTING.md`:
  schema validation → `audit:skills` (blocking) → SkillSpector (advisory).
- Resolved outbound-URL findings flagged by `audit:skills` in the finance skills.

[content-v1.0.0]: https://github.com/criptogus/agent-evolve-network/releases/tag/content-v1.0.0
