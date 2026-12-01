# SOLTOON WORLD OS — Technical Baseline Audit

Date: 2026-12-01
Repository: `ysamgh/world-os`
Audited upstream: `koala73/worldmonitor`
Branch: `soltoon/baseline-audit`

## Verified repository facts

- Fork is public and writable by the connected GitHub integration.
- Parent/source repository: `koala73/worldmonitor`.
- Default branch: `main`.
- Fork metadata size: approximately 404,199 KB (GitHub repository size metadata; actual local checkout/disk requirements may differ).
- Version in package manifest: `2.11.9`.
- Package license: `AGPL-3.0-only`.
- Package name remains `world-monitor`; official World Monitor branding and identity must not be presented as Soltoon's own or imply official status.
- Recursive Git tree inspection returned 12,055 entries, not truncated.

## Application / technology structure

- Frontend: TypeScript + Vite; package scripts include `dev`, multiple variant dev commands, `build`, `build:full`, typecheck, lint, data tests and Playwright E2E.
- Frontend entry: `src/main.ts`; HTML entry: `index.html`.
- Multiple variants exist: full, tech, finance, happy, commodity, energy.
- Significant backend/API surface exists in `api/`, `server/`, `workers/`, plus Convex components and MCP server implementation.
- Existing map infrastructure includes globe and map engines, map layer catalog, map component families and interaction utilities.
- Existing source/data integrations include RSS proxy, YouTube embed/live helpers, MCP tools, markets, infrastructure, maritime, aviation, climate, cyber, conflict and other signal services.
- Existing CI/test infrastructure includes TypeScript checks, linting, unit/data tests and Playwright E2E suites.
- Build is not a lightweight static-only Vite app: build script includes generated docs/facts, crawlable corpus, sitemap, blog build, Pro test build, typecheck, and Vite. This needs careful deployment target selection.

## Initial execution strategy

1. **Avoid a blind full build immediately.** It may trigger substantial dependency installs and generation steps. First run prereq checks and assess package manager/lockfile, build requirements, deployment assumptions and environment variables.
2. **Keep upstream changes isolated.** Work in `soltoon/baseline-audit`; do not push experiments directly to `main`.
3. **Use feature configuration and existing components before adding parallel implementations.** The app already has variants, map, panel system, data source, provenance, and media infrastructure.
4. **Soltoon identity is a separate product layer.** Create new brand assets/metadata/configuration; preserve upstream attribution, notices and AGPL license.
5. **MVP definition:** user-selectable wide display layout, focused watchlist, Soltoon identity, source/freshness metadata visibility, and clear click-through behavior.
6. **Avoid claiming integrations that do not exist.** X/Telegram/social network coverage will be assessed individually; use documented API/public feeds/authorized embeds. No scraping bypass or private data collection.
7. **Deployment decision deferred.** Assess serverless compatibility, backend persistence, rate-limits, secrets, data retention, resource requirements and total cost before choosing Cloudflare/Vercel/VPS.

## Baseline findings — strengths

- Large pre-existing live intelligence capability; no need to recreate map, feeds, news panels, MCP or many data services from scratch.
- Variant system and panel architecture are good extension points for configurable workspaces.
- Existing source attribution, content-age/freshness, RSS proxy and safe outbound-fetch controls are useful foundations.
- MCP/API surfaces provide potential agent interoperability.
- Existing test infrastructure is a major advantage, but must be narrowed to a practical first smoke-test set.

## Risks / blockers

- AGPL-3.0-only: review obligations before distributing modified versions or running modified software as a network service; retain notices and offer corresponding source as required.
- Repository is large and build pipeline has many generated/optional components.
- Some integrations may require API keys, vendor limits, subscriptions or provider-specific restrictions.
- A 32:9 experience needs layout validation at 5120×1440 and 2560×1080; merely scaling the existing UI is not enough.
- Some requested social and live-video sources cannot be guaranteed universally; coverage and availability must be transparent.
- GitHub connector allows repo file edits and commits but does not provide a runtime environment here. **Build/test has not been executed in a local checkout.** This audit is repository/API inspection only.

## Recommended next implementation slice

- Add Soltoon product identity metadata/docs (not yet replacing upstream brand across the entire app).
- Identify existing wide-screen/dashboard preset and map/dashboard layout control entry points.
- Implement a dedicated Soltoon ultrawide preset using the existing panel/layout system.
- Add an MVP workspace definition and watchlist UX.
- Test through an environment that can install dependencies and run Vite/build/test commands. Do not claim test success until logs are available.

## Evidence inspected

- `package.json`: package version, license, scripts and dependencies.
- `src/main.ts`: app entry and startup flow.
- `index.html`: current upstream title, metadata and canonical identity.
- GitHub repository metadata and recursive tree.
- `README.md`: upstream features and usage surfaces.
