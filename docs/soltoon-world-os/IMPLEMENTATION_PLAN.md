# SOLTOON WORLD OS — Implementation Plan

> This repository is a fork of `koala73/worldmonitor`. It is not the official World Monitor service or brand.

## Mission

Build a personal, configurable, 32:9 global intelligence command center for the 49-inch ultrawide display, with source provenance, clickable original sources, live media, research and trend monitoring.

## Product principles

- Evidence first: distinguish source facts, analysis, AI synthesis, and uncertainty.
- Provenance: each signal stores source URL, publisher, publication/observation time, retrieval time, and freshness.
- No fake live data: label live, cached, delayed, unavailable, or demo clearly.
- Click-through: headlines, events, experts, research, and media always open their original sources.
- Legal and safe data access: official APIs, public feeds, permitted embeds, and documented access only; no bypass of access controls.
- Display-first, responsive second: optimize a configurable 5120x1440 / 2560x1080 ultrawide cockpit, while retaining mobile usability.
- Modular workspaces: modules share a common signal/event schema and settings, rather than becoming separate apps.

## Workspaces (target)

1. **World Cockpit** — globe/map, global event feed, status/alert ribbon, watchlist.
2. **Live Media Wall** — configurable 4/8/16 tiles; authorized YouTube/Twitch embeds and permitted HLS; channel/source click-through.
3. **Social Pulse** — public/authorized Telegram signals, Bluesky, X via supported API or permitted embeds/links; access limitations explicit.
4. **Science & Technology** — arXiv/OpenAlex/Crossref, GitHub releases and repository activity, AI and science signals.
5. **Markets & Infrastructure** — finance/commodities/energy, supply chain, transport, weather and disaster signals.
6. **Expert Network** — public expert/org profiles, publications and topic expertise, source-linked; no private personal data collection.
7. **Trend Radar** — transparent ranking based on recency, velocity, source diversity, corroboration, relevance, and uncertainty.
8. **Event Dossier** — timeline, entities, source evidence, corroboration, related signals, AI summary with citations, follow/alert controls.
9. **Research Archive** — source records, configurable retention, saved searches and watchlists.

## Shared signal schema (initial contract)

- `id`: stable signal ID
- `type`: news | research | social | market | infrastructure | media | github | expert
- `title`, `summary`
- `source_name`, `source_url`, `source_type`
- `published_at`, `observed_at`, `retrieved_at`
- `location` (optional: label, country, lat, lon)
- `entities` (typed references)
- `tags`
- `score` (explainable component scores)
- `confidence`, `verification_state`
- `freshness_state`: live | cached | delayed | unavailable
- `related_signal_ids`

## Delivery phases

### Phase 0 — Baseline & legal/technical inventory
- Confirm upstream relationship and AGPL obligations.
- Map variants, data providers, environment variables, deployment architecture, and build/test commands.
- Establish fork identity, branding, and contribution boundaries.
- Avoid modifying upstream core until inventory and first smoke test are complete.

### Phase 1 — Personal Observatory MVP
- Create SOLTOON-branded entry and dashboard identity while preserving attribution and license notices.
- Add an ultrawide display preset and panel density/layout preset.
- Establish a user watchlist and saved signals.
- Add a compact source/freshness legend and click-through behavior audit.
- Smoke-test build and primary dashboards.

### Phase 2 — Research & social signals
- Integrate supported public feeds and research APIs.
- Normalize sources into the shared signal contract.
- Add source diversity and corroboration indicators.
- Make API keys optional and keep secrets server-side.

### Phase 3 — Live Media Wall
- Add configurable media layouts (4/8/16) and saved layouts.
- Support only official/permitted embeds or documented streams.
- Provide fallback/source links and explicit unavailable states.

### Phase 4 — Event dossiers & Trend Radar
- Merge related signals into event clusters with a transparent scoring explanation.
- Build event timeline and evidence panel.
- Separate AI interpretation from sourced claims.

### Phase 5 — Deployment & reliability
- Choose deployment after measuring app/backend dependencies and cost.
- Configure secrets, monitoring, backups, update process, and access controls.
- Run regression, security, performance, and license checks before public deployment.

## Initial acceptance criteria

- The dashboard is usable in fullscreen on a 32:9 display.
- Every displayed signal has a source and timestamps, or is explicitly marked as a local/demo item.
- AI-generated text is clearly labeled and links to supporting sources.
- Live/cached/delayed/unavailable states are visible.
- Media playback is sourced and follows provider/embed rules.
- No secrets are committed.
- Existing upstream license/attribution notices remain intact.

## Risks / constraints

- The upstream fork is substantial (about 404 MB repository size metadata); clone, dependency install, and deployment resource costs must be assessed.
- Upstream uses AGPL-3.0. Modified network-served software may trigger source-disclosure obligations; review license and preserve notices.
- Some providers require API credentials, have rate limits, or restrict redistribution/embedding.
- A broad “all social platforms” scope is not realistic without provider access. Prioritize legally accessible signals and source links.
- No paid hosting, API subscriptions, or infrastructure purchases until a working MVP and resource estimate are available.

## Status

- [x] Fork verified: `ysamgh/world-os`
- [x] Parent verified: `koala73/worldmonitor`
- [x] Repository write access verified
- [ ] Baseline build and smoke test
- [ ] SOLTOON identity and ultrawide preset
- [ ] Research/social integrations
- [ ] Media wall
- [ ] Event dossier and trend radar
- [ ] Deployment
