# World Cockpit — Data Flow Trace

Date: 2026-12-02
Branch: `soltoon/baseline-audit`
Scope: map, politics, insights, strategic-risk, live-news, cii.

This is a code-path trace, not a live production health check. No provider was contacted from this audit and no current data age or availability is asserted.

## Executive summary

World Cockpit is already backed by real upstream data services. The main gap is the absence of one consistent, panel-scoped contract describing the evidence behind each visible output.

A critical mismatch exists between Strategic Risk's actual data path and its freshness abstraction:

- `StrategicRiskPanel.refresh()` obtains scores from `fetchCachedRiskScores()`, backed by `IntelligenceServiceClient.getRiskScores()` and a circuit-breaker cache.
- Its freshness display reads global `dataFreshness.getSummary()` and `dataFreshness.getAllSources()`, not `getPanelFreshness('strategic-risk')`.
- The `strategic-risk` mapping points to `CORE_SOURCES = ['gdelt', 'rss']`. These are not a complete dependency manifest for the canonical risk-score RPC.
- The visible freshness chips are therefore a global feed-health sample, not complete provenance/freshness evidence for the canonical risk score.

Do not fix this by guessing source IDs. The risk-score service needs authoritative computation metadata and dependency coverage.

## Panel-by-panel trace

### Map

**Runtime:** `MapContainer`, created in `src/app/panel-layout.ts`.

**Inputs:** configured map layers and services invoked by `src/app/data-loader.ts`. The full-variant map enables several broad layers (conflicts, hotspots, sanctions, weather, natural events); other layers are optional or disabled by default.

The loader includes news-derived hotspot activity, natural events/USGS, weather alerts, protests/conflicts and other layer-specific fetch paths.

**Gap:** the map is a composite surface. A single “map updated” timestamp would be misleading. Coverage must be enumerated per enabled visible layer and actual source ID. A disabled layer is not a failed source; an enabled but uninstrumented layer is not fresh.

### Politics / World News

**Runtime:** category-specific `NewsPanel`, mounted lazily by `PanelLayoutManager`.

**Loading:** `DataLoader.loadNews()` resolves enabled categories, calls `runNewsLoadPass()`, and commits category items. Category loading uses the configured feed catalog/digest and RSS service.

**Record-level fields:** `fetchFeed()` parses feed/publisher name, title, article URL and publication date. The date parser tracks missing or invalid publication dates. The news UI has publisher attribution/provenance rendering.

**Gap:** `dataFreshness.recordUpdate('rss', ...)` is global RSS activity, not necessarily the precise category-specific source set displayed. Category digest freshness and RSS fetch freshness are distinct signals. The loader separately tracks whether a committed digest was served stale.

### Insights

**Runtime:** `InsightsPanel`.

**Primary path:** `fetchServerInsights()` reads a validated server snapshot from bootstrap hydration or `/api/bootstrap?keys=insights`. The payload includes `generatedAt`, `briefProvider`, `status`, `topStories`, optional coverage provenance, and `worldBriefSources` with source name, URL and optional publication time.

**Fallback/cache:** the panel can early-paint a locally persisted brief and marks that early content as cached. The loader validates snapshots against `isAcceptedInsightsSnapshot()`; stale/invalid hydrated data is not accepted.

**Interpretation boundary:** this is an AI synthesis surface. The generated brief must remain distinct from source stories and citations. `generatedAt` is synthesis snapshot generation time, not the publication time of underlying articles. Optional `sourceAgeRange` is the age window of source material and must remain separate.

**Gap:** no panel-specific generic freshness mapping exists for `insights`. It has richer provenance in its payload than the generic tracker. Expose the existing metadata through a typed evidence contract instead of inventing another clock.

### Strategic Risk

**Runtime:** `StrategicRiskPanel`.

**Primary path:** `fetchCachedRiskScores()` calls generated `IntelligenceServiceClient.getRiskScores()`, with bootstrap hydration, in-memory circuit-breaker caching and localStorage persistence. Empty fallback data carries null timestamps and is not accepted as a successful score response.

**Timestamp semantics:** each CII record preserves upstream `computedAt`; the strategic-risk aggregate timestamp is derived from the maximum CII timestamp because the current RPC response has no dedicated strategic-risk computation timestamp. This is weaker than a server-issued aggregate `computedAt`.

**Freshness display:** the panel reads global `dataFreshness.getSummary()`; its chips sample the six most concerning globally tracked sources. The explicit `strategic-risk` mapping aliases `CORE_SOURCES = ['gdelt', 'rss']`, but this mapping is not used by the panel to compute its visible freshness surface.

**Required fix:** add authoritative metadata to the risk-score response (aggregate `computedAt`, stale/degraded status and dependency coverage/version). Then define panel freshness from that metadata and actual score dependencies. Until then, label the existing chips as global feed health, not “risk score sources”.

### Live News

**Runtime:** `LiveNewsPanel`.

**Data path:** configured live channels are loaded from built-in defaults and user storage. Stream resolution/playback is handled by live-video services. This is a live media playback surface, not an RSS news feed.

**Freshness semantics:** stream state (live / ended / unavailable / embed blocked) is not equivalent to data freshness. A channel can be reachable while its broadcast is not live; an embed can fail independently of the broadcast.

**Gap:** the `live-news` freshness mapping to `rss` is semantically wrong if it is intended to describe this video-player panel. RSS belongs to readable news, not the Live News stream player. Do not use RSS freshness to badge video playback.

### CII

**Runtime:** `CIIPanel`.

**Data path:** country scores come from cached risk-score data. Each CII score preserves the upstream computed timestamp; absent timestamps remain null.

**Gap:** the `cii` panel map also aliases the two `CORE_SOURCES`. This is a coarse hard-gate for Strategic Risk, not a complete per-country CII input manifest. CII should expose score computation time and degraded/stale state from the canonical response; per-source details require a server-side dependency manifest.

## Confirmed semantic issues

| Priority | Issue | Evidence | Safe response |
|---|---|---|---|
| P1 | Strategic Risk freshness is not panel-scoped | Panel reads global summary/source list | Label global feed-health sample explicitly; do not claim it validates the risk-score RPC |
| P1 | Live News freshness points at RSS | Component is a live video channel player | Replace only after defining stream-health semantics |
| P1 | Risk aggregate timestamp is derived from latest CII timestamp | RPC has no dedicated aggregate timestamp | Add server-issued aggregate `computedAt` |
| P1 | CII dependency coverage is represented by two CORE_SOURCES | Mapping is a hard-gate, not full dependency graph | Publish dependency coverage from scoring service |
| P2 | Insights has richer provenance than generic tracker | Snapshot has generation time, source URLs, publisher and optional source pub dates | Expose existing payload metadata |
| P2 | Map combines heterogeneous layers | Loader fans out across layer-specific services | Track freshness per active layer/source |
| P2 | News category freshness and RSS freshness differ | Digest tracks served-stale; RSS service tracks feed fetches | Keep category digest status separate from RSS transport health |

## Proposed typed contract (design only; not wired)

```ts
type EvidenceState =
  | 'live' | 'cached' | 'delayed' | 'partial'
  | 'unavailable' | 'not-instrumented';

interface PanelEvidence {
  panelId: string;
  state: EvidenceState;
  generatedAt?: string;
  collectedAt?: string;
  sourcePublishedAt?: string;
  sources: Array<{
    sourceId: string;
    publisher: string;
    url?: string;
    state: EvidenceState;
    publishedAt?: string;
    collectedAt?: string;
  }>;
  limitations: string[];
}
```

Optional fields remain absent when the provider does not supply them. `not-instrumented` must never become `live`.

## Implementation decisions

1. Do not add a broad workspace freshness badge yet.
2. Check all consumers before changing the `live-news` to RSS mapping.
3. Prioritize backend/RPC metadata for risk computation time and dependency coverage.
4. Reuse Insights snapshot source URLs and timestamps.
5. Model Map freshness per active layer/source.
6. Add contract and mapping tests before UI changes.

## Acceptance criteria

- Strategic Risk no longer presents global RSS/GDELT activity as complete risk-score freshness.
- Live News stream state is separate from RSS freshness.
- Aggregate risk timestamp comes from the scoring service, not a client-side max of child records.
- Every visible World Cockpit panel is classified as mapped, composite/per-layer, cached-snapshot, stream-state or instrumentation-gap.
- No source URL, timestamp, provider identity or freshness value is fabricated.

## Follow-up correction (2026-12-02)

The RSS-to-`live-news` freshness mapping has now been removed from `src/services/data-freshness.ts`. RSS is named explicitly as an article-feed source and no longer makes the live video player display an RSS freshness badge. This is intentionally fail-closed: stream playback state remains separate until a real stream-health contract is implemented.

Regression coverage: `tests/soltoon-data-freshness-semantics.test.mts` asserts that Live News has no RSS-derived panel freshness while the existing Strategic Risk/CII hard-gate mappings remain available. The Strategic Risk/CII mappings are still only coarse hard-gates, not full score-dependency provenance.
