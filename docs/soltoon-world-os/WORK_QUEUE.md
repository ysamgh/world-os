# SOLTOON WORLD OS — Work Queue

Issues are disabled in this fork, so this document is the project backlog until GitHub Issues are enabled by the repository owner.

## Current status

- [x] Verify fork identity, parent repository and write access.
- [x] Inspect repository tree, package manifest, entry point, and upstream HTML metadata.
- [x] Create isolated branch `soltoon/baseline-audit`.
- [x] Document product implementation plan.
- [x] Document technical baseline and risks.
- [ ] Run full production build in a local checkout with browser-capable resources.
- [x] Locate current panel-layout/wide-screen mechanisms and record precise extension points.
- [x] Implement SOLTOON identity layer with upstream attribution preserved.
- [x] Implement the 32:9 World Cockpit layout and pass remote Playwright viewport regression; screenshot review remains pending.
- [ ] Add watchlist UX.
- [ ] Audit and expose provenance/freshness states for every visible data surface.
- [ ] MVP browser smoke-test and demo.

## Next actions

1. Confirm practical runtime requirements, package-manager lockfile, and environment variables.
2. Use existing dashboard/panel system; do not create a second UI framework.
3. Prototype ultrawide layout with a limited set of high-value panels.
4. Test responsive behavior on normal desktop and mobile as fallback.
5. Only then evaluate extra data integrations and deployment.

## Runtime integration specification (2026-12-01)

- [x] Map the nine SOLTOON workspaces to concrete existing upstream panel IDs.
- [x] Define P0/P1/P2 delivery order, responsive viewport matrix, provenance rules, data-safety contract and deployment gate in `RUNTIME_INTEGRATION_SPEC.md`.
- [x] Confirm the existing split-layout threshold (1440 CSS px) and existing wide-layout E2E coverage (2537×1270, resize to 1920×1080).
- [x] Add a typed SOLTOON workspace catalog mapped to existing panel IDs (`src/config/soltoon-workspaces.ts`).
- [x] Add focused invariant tests for the nine-workspace catalog (`tests/soltoon-workspaces.test.mts`).
- [x] Wire all nine SOLTOON workspaces into the real saved-layout/tab mechanisms.
- [x] Apply the declared panel order for each workspace and preserve the dedicated map state.
- [x] Start untouched first-run layouts in World Cockpit while preserving customized legacy layouts.
- [x] Add regression tests for workspace ordering and resolution across all six product variants.
- [x] Add browser-level regression tests for the target ultrawide viewports.
- [x] Run remote CI typecheck and focused tests successfully; local browser build/smoke test remains pending.

## Decisions pending evidence

- Deployment target (Cloudflare, Vercel, VPS, or other).
- Persistence/auth strategy for user watchlists.
- Data-provider/API additions.
- Whether and how to implement social source integrations.
- Live media wall provider scope and allowed embed formats.


## CI bootstrap (2026-12-01)

- Added `.github/workflows/soltoon-world-os-ci.yml` on `soltoon/baseline-audit`.
- The workflow performs a focused TypeScript validation using Node.js 22 and `npm ci --ignore-scripts`, then `npm run typecheck`.
- The workflow is scoped to relevant source/config changes and supports manual dispatch.
- Execution is **not yet verified**: the Actions runs API returned zero runs for this branch after the workflow file commit. Do not treat this as a passing check.
- Vercel account context was inspected read-only. The connected Hobby team currently has no Git-linked projects; no deployment/project was created.


## SOLTOON runtime integration update (2026-12-01)

- [x] Workspace picker is integrated into the existing dashboard tab bar and creates tabs through the existing entitlement/cap checks.
- [x] Picker styling covers narrow/mobile bars and wide dashboards; visual browser verification is still pending.
- [x] Workspace preset resolver now places declared panels first in catalog order and retains other panel IDs after them.
- [x] Fresh, uncustomized first-run layouts start in World Cockpit; existing custom panel selections and saved panel order are preserved.
- [x] CI run [46689069806](https://github.com/ysamgh/world-os/actions/runs/46689069806) passed TypeScript validation and SOLTOON workspace tests after the runtime integration.
- [x] CI run [46688435335](https://github.com/ysamgh/world-os/actions/runs/46688435335) passed the ordering resolver changes.
- [ ] Browser-level visual validation and public deployment remain unverified.


## 32:9 cockpit layout work (2026-12-02)

- [x] Inspect the upstream split-map layout and its 1440px breakpoint.
- [x] Cap the visible panel rail at four columns from 3840px upward when the map is visible; preserve the existing auto-fill layout below 3840px and when the map is hidden.
- [x] Add Playwright regression coverage for 5120×1440 (32:9) and 3840×1080 viewports: horizontal overflow, map/panel visibility, viewport bounds, and four-column panel rail.
- [x] Execute the 32:9 Playwright regression in remote CI (run 46922215422 succeeded); local production-like build remains pending.
- [ ] Review screenshots at 5120×1440 and 3840×1080 before calling the cockpit visually validated.


## Data provenance and freshness audit (2026-12-02)

- [x] Inspect the existing data freshness tracker, health-seed evidence gate, publisher classification registry, and feed timestamp safeguards.
- [x] Compare all nine SOLTOON workspace panel catalogs against existing code-level freshness mappings.
- [x] Record verified coverage, non-coverage, false-freshness risks, and implementation order in `DATA_PROVENANCE_AUDIT.md`.
- [x] Trace the six World Cockpit panel paths and document verified data modes and semantic freshness gaps in `WORLD_COCKPIT_DATA_TRACE.md`.
- [x] Add a fail-closed typed panel coverage manifest; every workspace panel resolves to traced, partial, or not-traced without inferring unknown sources.
- [x] Add tests for full catalog coverage, World Cockpit classifications, and unknown-panel fail-closed behavior.
- [x] Remove the incorrect RSS freshness mapping from the Live News video panel and add a regression test.
- [ ] Trace the remaining workspace panels to their actual loaders/services and document provider dependencies.
- [x] Remove the RSS-to-Live-News freshness misclassification; keep the Strategic Risk global-feed-health vs. score-dependency distinction explicit.
- [x] Audit the canonical risk-score proto, server handler, cache/fallback paths, CII input-health inventory, and browser adapter; record findings in `STRATEGIC_RISK_CONTRACT_AUDIT.md`.
- [ ] Extend the risk-score proto with server-issued aggregate computation time, methodology version, and typed CII input coverage; regenerate generated artifacts with the sebuf toolchain.
- [ ] Update browser adapter/UI to consume validated server metadata; add fresh/stale/cold-fallback contract tests.
- [ ] Expose Insights snapshot provenance through a consistent panel evidence contract.
- [ ] Implement source URL, publication-time, and collection-time disclosure where the panel's underlying data contract supports it.
