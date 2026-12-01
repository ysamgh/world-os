# Ultralwide Layout — Extension Point Notes

Date: 2026-12-01
Branch: `soltoon/baseline-audit`

## Existing layout mechanisms confirmed

- `src/app/panel-layout.ts`: dashboard panel orchestration; imports responsive split layout and dynamic panel footprint config.
- `src/app/split-layout.ts`: split map/dashboard layout constants and viewport behavior.
- `src/app/responsive-zone-listener.ts`: responsive layout listener.
- `src/config/panel-footprints.ts` (path to confirm in current tree): natural panel footprints.
- `src/utils/panel-grid.ts`: panel grid track/span calculations; grid minimum track is 270px; row spans max 4; column spans max 3.
- `src/services/panel-layout-actions.ts`: stable panel IDs, region snapshot, layout actions and validation; existing agent-facing panel layout contract.
- `e2e/dashboard-wide-layout.spec.ts`: existing wide-screen layout regression suite, includes a viewport around 2537×1270 and checks horizontal overflow and map occupancy.
- `index.html`: upstream metadata and brand title are currently World Monitor.
- `src/main.ts`: main startup entry.

## 32:9 implementation direction

Do not create a new grid implementation or bypass panel-layout manager. Add a named Soltoon layout preset using existing panel config and responsive split/grid mechanisms, with a curated panel set and sizing rules.

Proposed layout targets:
- 5120×1440 (49-inch Samsung 32:9)
- 3840×1080 (common 32:9)
- 2560×1080 (lower-res ultrawide)
- 1920×1080 fallback
- mobile/tablet fallback

Validation:
- no horizontal overflow;
- map/globe remains a stable primary zone;
- critical panels do not become unreadably small;
- live video tiles are responsive and no forced playback occurs;
- panel reordering/collapse works;
- persistent layout preference remains recoverable;
- source provenance and timestamps remain visible;
- keyboard controls remain functional.

## Caution

These are extension-point findings from remote source inspection, not a local runtime test. No code change to layout has been made yet. The actual preset implementation should be done after dependency/build access is available, or with a sufficiently narrow code edit followed by CI verification.
