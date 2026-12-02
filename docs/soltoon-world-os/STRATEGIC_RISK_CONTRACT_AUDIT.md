# Strategic Risk / CII RPC Contract Audit

Date: 2026-12-02
Audited branch: `soltoon/baseline-audit`
Audited commit: `53c7a1f9008debd1f4315d924e47040f0e0b8c00`

## Executive finding

The current risk-score service has meaningful server-side health instrumentation, but the public RPC response exposes only two aggregate runtime flags: `degraded` and `stale`. It does not expose a server-issued aggregate computation timestamp, an aggregate methodology version, or the per-input coverage report. The browser adapter therefore cannot present a complete and auditable risk-score evidence state.

Do not synthesize these missing fields in the browser.

## Verified contract

### Proto and generated client

- Proto response: `proto/worldmonitor/intelligence/v1/get_risk_scores.proto`.
- Current response fields: `cii_scores`, `strategic_risks`, `degraded`, and `stale`.
- Per-country `CiiScore` in `proto/worldmonitor/intelligence/v1/intelligence.proto` carries `computed_at` and `methodology_version`.
- `StrategicRisk` has no dedicated computation timestamp or methodology field.
- Generated client interface `src/generated/client/worldmonitor/intelligence/v1/service_client.ts` matches this response. Generated files must not be hand-edited; change proto and regenerate using the repository's sebuf workflow.

### Server computation and cache

- Handler: `server/worldmonitor/intelligence/v1/get-risk-scores.ts`.
- `buildRiskScoresPayload()` captures `nowMs`, reads score inputs, computes CII records, then computes the strategic-risk roll-up.
- Each CII record carries its own `computedAt` and `methodologyVersion`.
- The response currently returns `{ ciiScores, strategicRisks, degraded: false, stale: false }`; there is no aggregate timestamp/version field.
- Cache keys are versioned with `CII_FORMULA_VERSION`: `risk:scores:sebuf:<formula-version>` and `risk:scores:sebuf:stale:<formula-version>`.
- Fresh responses are cached for 600 seconds; stale fallback is retained for 3600 seconds.
- On upstream failure, the handler returns a stale cached response with `degraded=true, stale=true`, or a baseline-only cold fallback with `degraded=true, stale=false`.
- Cache-key versioning is useful evidence of formula versioning, but it is not a substitute for exposing the version in the response.

### Browser adapter

- Adapter: `src/services/cached-risk-scores.ts`.
- It derives `CachedRiskScores.computedAt` and `CachedStrategicRisk.lastUpdated` from the maximum CII `computedAt`.
- Existing comments and tests explicitly describe that as a derived timestamp, not a dedicated strategic-risk computation time.
- It preserves the `degraded` and `stale` flags.
- Do not relabel the max child timestamp as the actual aggregate calculation time.

## Server-side dependency inventory

The server exports `CII_HEALTH_INPUT_IDS` and computes `CiiInputState` values using `assessCiiInputAvailability()`. The current 20 IDs are:

1. `acled`
2. `ucdp`
3. `gdeltCountryEvents`
4. `iranEvents`
5. `strikePressure`
6. `oref`
7. `outages`
8. `climate`
9. `fires`
10. `gpsjam`
11. `advisories`
12. `displacement`
13. `crossBorder`
14. `newsInsights`
15. `threatSummary`
16. `aviation`
17. `earthquakes`
18. `sanctionsPressure`
19. `sanctionsCounts`
20. `militaryCii`

These are the server's explicit health-input IDs, not a list inferred from panel names. The server maps each auxiliary input to its corresponding `AuxiliarySources` field and classifies it as `live`, `quiet`, `missing`, `unusable`, or `not_configured`.

The input-state report is currently persisted under `seed-meta:intelligence:risk-scores`, alongside `fetchedAt` and a realtime-signal coverage count. The current RPC handler does not attach this report to `GetRiskScoresResponse`. Consequently, the frontend cannot distinguish a fresh computation with partial inputs from a fresh computation with broad input coverage using the RPC response alone.

## Important semantic distinctions

| Field/state | What it means | What it must not imply |
|---|---|---|
| Per-country CII `computedAt` | Timestamp attached to that country score | Aggregate Strategic Risk computation time |
| Aggregate `computedAt` (missing today) | Should identify the server-side score build time | Latest timestamp among child countries |
| `methodologyVersion` per CII | Formula version used for that CII record | Complete provenance of every upstream input |
| `degraded` | Server served a degraded response path | The score is necessarily old |
| `stale` | Server served the stale cached score payload | Merely that one input is quiet |
| Input state `quiet` | Input is present but currently contributes no score movement under the scorer | A failed or missing input |
| Input state `missing` / `unusable` | Input is absent or rejected by its parser/age gate | A healthy zero-contribution feed |

## Safe implementation plan

1. Extend `GetRiskScoresResponse` in the proto with server-issued aggregate computation time and the formula version used for the build.
2. Add a typed per-input coverage message to the response. Reuse the server's existing `CII_HEALTH_INPUT_IDS` and `assessCiiInputAvailability()`; do not create a second frontend-only dependency list.
3. Ensure fresh, stale-cache, and baseline-only fallback responses have explicit and internally consistent metadata. Missing metadata from legacy cache entries must fail closed rather than be filled with browser `Date.now()`.
4. Preserve the distinction between `degraded` and `stale`; add contract tests for all response paths.
5. Regenerate generated code with the repository sebuf toolchain. Never hand-edit `src/generated/`.
6. Update the browser adapter to consume server fields and validate them before caching.
7. Update Strategic Risk and CII UI only after the contract and tests are stable. Current Strategic Risk chips are global feed-health samples, not the RPC's complete dependency report.

## Verification status

- Source inspection: completed against the branch commit listed above.
- Proto contract: inspected.
- Server handler/cache/fallback paths: inspected.
- Browser adapter and its existing timestamp tests: inspected.
- New implementation: not yet applied.
- CI for commit `53c7a1f9008debd1f4315d924e47040f0e0b8c00`: no push workflow run returned by GitHub at audit time.
- Production build and browser validation: not run in this environment.

## Scope guard

This audit does not change scoring coefficients, CII formula version, risk cache keys, or any production data source. Any future scoring-methodology change must follow the upstream CII change protocol and update its methodology documentation in the same change.
