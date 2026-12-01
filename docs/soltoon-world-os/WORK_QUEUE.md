# SOLTOON WORLD OS — Work Queue

Issues are disabled in this fork, so this document is the project backlog until GitHub Issues are enabled by the repository owner.

## Current status

- [x] Verify fork identity, parent repository and write access.
- [x] Inspect repository tree, package manifest, entry point, and upstream HTML metadata.
- [x] Create isolated branch `soltoon/baseline-audit`.
- [x] Document product implementation plan.
- [x] Document technical baseline and risks.
- [ ] Run installation/build in an environment with local checkout and sufficient resources.
- [ ] Locate current panel-layout/wide-screen mechanisms and record precise extension points.
- [ ] Implement Soltoon identity layer with attribution preserved.
- [ ] Implement 32:9 layout preset.
- [ ] Add watchlist UX.
- [ ] Add provenance/freshness visibility audit.
- [ ] MVP smoke-test and demo.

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
- [ ] Wire World Cockpit into the real saved-layout/tab mechanisms.
- [ ] Add regression tests for the SOLTOON preset and target ultrawide viewports.
- [ ] Run checks in a real checkout; no build/test result is claimed yet.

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
