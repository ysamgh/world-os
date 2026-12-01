# SOLTOON WORLD OS — Runtime Integration Specification

Date: 2026-12-01
Target branch: `soltoon/baseline-audit`
Status: implementation contract; not yet wired into runtime

## Product decision

SOLTOON WORLD OS is a product layer over the upstream World Monitor engine. It is not a second dashboard implementation and it must not fork the data plane unnecessarily.

Reuse the existing:
- TypeScript + Vite application entry and variant configuration.
- Panel registry, panel layout manager, tab/focus state and panel persistence.
- Map/globe, map layers and event feeds.
- Source attribution, feed-date/freshness services and existing live-news/video panels.
- Existing test harness and wide-layout regression coverage.

Do not build mock live feeds or fabricate signal counts, timestamps, source names, ratings, or locations.

## Workspace-to-runtime mapping

The following are product workspaces, not claims that nine independent routes already exist. The MVP should implement them as named saved layouts/tabs backed by existing panels.

| SOLTOON workspace | Existing panel IDs to reuse first | MVP purpose |
|---|---|---|
| World Cockpit | `map`, `politics`, `insights`, `strategic-risk`, `live-news`, `cii` | Global situation overview and event triage |
| Live Media Wall | `live-news`, `live-webcams`, `windy-webcams` | Existing authorized embeds and live media; never promise universal streams |
| Social Pulse | `telegram-intel`, `x-intel`, `social-velocity`, `media-perspective` | Public/authorized social signals; expose provider limitations |
| Science & Technology | `science`, `ai`, `tech`, `github`, `hardware`, `cloud`, `tech-readiness` | Science, AI, software and infrastructure signals |
| Markets & Infrastructure | `markets`, `commodities`, `energy-complex`, `supply-chain`, `global-procurement`, `internet-disruptions` | Markets, resources, logistics and infrastructure |
| Expert Network | `thinktanks`, `gov`, `tech`, `science`, `vcblogs` | Discover experts through public institutions, publications and sourced profiles; not a private-person database |
| Trend Radar | `insights`, `gdelt-intel`, `social-velocity`, `markets`, `science`, `github` | Cross-domain trend review; scores must expose method and uncertainty |
| Event Dossier | `investigation-war-room`, `threat-timeline`, `gdelt-intel`, `cross-source-signals`, `media-perspective` | Evidence-led event investigation and timeline |
| Research Archive | `monitors`, `latest-brief`, saved tabs/watchlists | Saved searches and reusable research layouts; retention/auth still require design |

Panel availability is variant-, entitlement- and provider-dependent. The implementation must check the actual panel registry and entitlement state instead of assuming every ID is available in every build.

## First usable release (MVP)

### P0 — Product shell and operator workflow
1. Add SOLTOON workspace navigation using the existing tab/focus/layout mechanisms.
2. Add a first-run workspace preset called **World Cockpit**.
3. Use the existing map + panel grid. On ultrawide displays, keep map and panels simultaneously visible; do not force a fixed 32:9-only mode.
4. Add display presets for 5120×1440, 3840×1080, 2560×1080, 1920×1080, and mobile fallback. Treat these as tested targets, not hard-coded viewport assumptions.
5. Preserve user panel preferences and allow reset to the SOLTOON preset.
6. Keep upstream identity and AGPL notices visible in repository and product legal/about surfaces.

### P1 — Trust and signal quality
1. Every signal/event view must preserve source links and source timestamps when supplied by its provider.
2. Show freshness as live, cached, delayed, stale or unavailable only when the underlying service provides enough evidence to determine it.
3. Clearly label AI-generated summaries and link back to the underlying evidence.
4. Trend ranking must expose its factors (recency, velocity, source diversity, corroboration, relevance, uncertainty). Do not display an opaque score until it is implemented and tested.
5. Separate verified facts, attributed claims, analysis and unresolved reports.

### P2 — Additional workspaces
1. Add the remaining workspace presets as saved panel layouts.
2. Build event dossiers from existing event, timeline and correlation data before adding new providers.
3. Build an expert directory only from public professional profiles, publications and organization pages, with source links and correction/removal process.
4. Add research archive persistence only after choosing a safe auth and storage design.

## Layout contract

- Use existing panel layout and responsive split-layout logic.
- The current split threshold is 1440 CSS px; existing wide-layout E2E tests cover 2537×1270 and resize to 1920×1080.
- Do not alter global grid breakpoints until the new preset has a regression test.
- Required viewport matrix: 5120×1440, 3840×1080, 2560×1080, 1920×1080, 1440×900, 390×844.
- Assertions: no horizontal document overflow; map remains interactive; panel headers/actions remain reachable; no panel is clipped; drag/drop and resize behavior remain intact; keyboard Escape cancels drag.
- Prefer CSS grid/flex constraints and minmax(0, …); avoid fixed pixel widths that create implicit grid columns.

## Data and safety contract

- No synthetic "live" data in production UI.
- No scraping-bypass claims. Use documented APIs, public feeds, authorized embeds and provider-permitted access.
- No private social data collection.
- No API secrets in Vite client variables or committed files.
- Rate-limit, cache and attribute every external provider.
- On provider failure, show unavailable/stale state; never silently replace with invented data.
- Keep raw source content distinct from AI synthesis.
- User-configured watchlists and saved research require explicit retention and deletion semantics.

## Deployment gate

Do not create a public production deployment until:
1. A real checkout can install dependencies and run the focused typecheck.
2. A runtime smoke test confirms the app boots and map/panels render.
3. Wide and mobile viewport tests pass.
4. Required environment variables and provider secrets are inventoried.
5. Build output, server/API requirements, data persistence and rate limits are understood.
6. AGPL-3.0-only obligations and upstream attribution are reviewed.

No Vercel project or paid runtime has been created as part of this audit.

## Acceptance criteria for the next implementation slice

- A user can open the app and select the SOLTOON World Cockpit preset.
- The preset uses real existing panel IDs and no placeholder data.
- The map and panel grid coexist at 32:9 and degrade cleanly to 16:9/mobile.
- Workspace changes do not erase the user's existing saved layout.
- A test verifies preset structure and a browser test verifies visible layout.
- The UI never claims that a panel/provider is live when it is unavailable.
