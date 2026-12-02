# SOLTOON WORLD OS — Data Provenance & Freshness Audit

Date: 2026-12-02
Branch: `soltoon/baseline-audit`
Scope: current workspace panel catalog, panel freshness aggregation, feed-date handling, and shared source-provenance registry.
Status: baseline audit; no new provider integrations or UI claims added.

## Executive finding

The upstream engine already has useful data-trust infrastructure. It is not yet a complete provenance layer for all SOLTOON workspaces.

Three distinct concerns must remain separate:

1. **Freshness** — when source content was last updated and whether it is stale.
2. **Provenance** — which publisher/provider supplied a record, with its source URL and source timestamp.
3. **Interpretation** — AI summaries, classifications, correlations, and analyst conclusions derived from source records.

The current code provides meaningful freshness for a subset of sources and a large publisher classification registry. It does not establish that every workspace panel has complete source URL, timestamp, and freshness coverage.

## Existing mechanisms verified in code

### 1. Data freshness tracker

File: `src/services/data-freshness.ts`

- Maintains source state with `lastUpdate`, `lastError`, `itemCount`, `enabled`, `healthStatus`, and an evidence marker.
- Accepts client-session updates and cadence-aware seed-health updates from `/api/health`.
- Uses freshness states `fresh`, `stale`, `very_stale`, `no_data`, `disabled`, and `error`.
- Uses source-specific `maxStaleMin` when supplied by health data; otherwise default thresholds are 15 minutes, 2 hours, and 6 hours.
- Has explicit panel-to-source mappings for a subset of panels.
- Returns a panel freshness summary only when every mapped source is health-mapped and has seed-health evidence. A panel without sufficient evidence returns `null`; it must not be rendered as live.

Important distinction: `recordUpdate()` can record a browser-session update, but `getSourcesForPanel()` deliberately requires seed-health evidence. Therefore session activity alone does not make a panel header freshness badge eligible.

### 2. Existing panel-to-source coverage

The explicit freshness map and source metadata currently cover these panel IDs:

`strategic-risk`, `cii`, `live-news`, `intel`, `gdelt-intel`, `protests`, `ucdp-events`, `polymarket`, `economic`, `trade-policy`, `supply-chain`, `security-advisories`, `sanctions-pressure`, `radiation-watch`, `displacement`, `climate`, `population-exposure`, `giving`, `internet-disruptions`, `outages`, `military`, `shipping`, and `natural`.

This list is not proof that all those panels currently have live seed-health evidence. It identifies code-level mappings only.

### 3. Publisher classification

File: `shared/source-provenance.ts`

- Defines source types such as wire, government, intelligence, mainstream, market, technology, other, and unknown.
- Unreviewed sources default to `unknown`; this is the correct fail-closed behavior.
- Includes additional trust/risk metadata for X accounts and Telegram channels.

This registry classifies publishers. It is not, by itself, a per-record source URL store, an ingestion timestamp, or a panel freshness clock.

### 4. Feed timestamp integrity

File: `src/services/feed-date.ts`

- Missing, malformed, or implausibly future feed dates are explicitly marked missing.
- `effectivePubDateMs()` excludes missing-date records from freshness ranking.
- The synthesized display date must not be mistaken for a source-provided publication timestamp.

This is a strong anti-false-freshness safeguard and should be preserved.

## Workspace coverage matrix

The matrix compares the nine SOLTOON workspace panel IDs against the existing code-level panel freshness mappings. “Mapped” means a mapping exists; it does not guarantee current health evidence or complete record-level provenance.

| Workspace | Panels with code-level freshness mapping | Panels without mapping |
|---|---|---|
| World Cockpit | `strategic-risk`, `cii`, `live-news` | `politics`, `insights` |
| Live Media Wall | `live-news` | `live-webcams`, `windy-webcams` |
| Social Pulse | — | `telegram-intel`, `x-intel`, `social-velocity`, `media-perspective` |
| Science & Technology | — | `science`, `ai`, `tech`, `github`, `hardware`, `cloud`, `tech-readiness` |
| Markets & Infrastructure | `supply-chain`, `internet-disruptions` | `markets`, `commodities`, `energy-complex`, `global-procurement` |
| Expert Network | — | `thinktanks`, `gov`, `tech`, `science`, `vcblogs` |
| Trend Radar | `gdelt-intel` | `insights`, `social-velocity`, `markets`, `science`, `github` |
| Event Dossier | `gdelt-intel` | `investigation-war-room`, `threat-timeline`, `media-perspective` |
| Research Archive | — | `monitors`, `latest-brief` |

## Gaps and risks

### P0 — Avoid false trust signals

1. Do not label a workspace or panel “Live” merely because the UI is open or the panel renders.
2. Do not infer freshness from a synthesized display timestamp when the publisher omitted its timestamp.
3. Do not treat publisher type/classification as independent corroboration.
4. Do not turn a missing mapping into “fresh”; represent it as “not instrumented” or omit the badge.
5. A workspace-level status must not be “fresh” if one of its critical visible panels has no measurable evidence.

### P1 — Complete coverage with evidence

1. Build a verified panel-to-source inventory for every workspace panel.
2. For each source, record the canonical provider/publisher identity, permitted source URL pattern, source timestamp semantics, ingestion/check timestamp, expected update cadence, and health endpoint coverage.
3. Distinguish event publication time from ingestion time and health-check time.
4. Define source-specific freshness thresholds from provider cadence. Do not apply a universal 15-minute threshold to daily or monthly datasets.
5. Add panel mappings only after confirming the panel's actual data dependencies. Do not guess source IDs from panel names.

### P2 — Expose provenance in product UI

1. Show source link and publisher for each evidence item where available.
2. Show “published at” separately from “collected at”.
3. Display freshness states only when the relevant evidence exists.
4. Label AI synthesis separately and link every material claim to its underlying evidence.
5. Expose unavailable, delayed, partial-coverage, and uninstrumented states without fabricating timestamps or counts.

## Recommended implementation sequence

1. **Inventory first:** inspect each panel's actual loader/service and enumerate its source dependencies.
2. **Contract second:** define a typed provenance record and a typed panel coverage manifest. Reuse existing source IDs and freshness services.
3. **Tests third:** add contract tests that fail when a workspace panel is unclassified, a source mapping references an unknown source, or a panel claims freshness without seed-health evidence.
4. **UI fourth:** add a compact evidence/freshness disclosure to panels using existing display services; keep “not instrumented” distinct from “no data”.
5. **Workspace roll-up last:** calculate workspace status only after criticality and coverage rules are explicit.

## Non-goals for this slice

- No fabricated feeds, sample counts, timestamps, or source URLs.
- No new paid provider, API key, VPS, or hosted database.
- No broad refactor of upstream freshness logic.
- No public deployment or merge to `main`.

## Acceptance criteria

- Every panel in the nine-workspace catalog has an explicit audit classification: mapped, intentionally not applicable, or instrumentation gap.
- Every mapped source ID resolves to a real source state and documented health behavior.
- Source publication time and ingestion/check time are never conflated.
- Missing timestamp and missing freshness evidence never produce a “fresh/live” claim.
- Tests cover unknown mappings, partial evidence, no-data, disabled, stale, and error states.
