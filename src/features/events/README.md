# Seasonal events

Source-only legacy-inline boundary for the already shipped seasonal engine,
personal event calendar and Christmas Town workspaces. The 26 canonical files
own 3,989 existing lines:

- Event engine, calendar, context, festive countdown and dashboard hints.
- Achievements, loot valuation, challenges, globe/ornament reference and collection.
- Existing manual scratchpad, radar, word/garland, visual/typing, preferences,
  coordinate and saved-route tools.
- Readiness, manual assistant and overlay lifecycle.
- Session analytics, reward classifications/evidence, journal, overview,
  local backup/goals, participation and workspace routing.
- Existing competition draft/earnings/enrolment previews.

The original execution order and closure state are preserved. Historical
internal Christmas region markers remain intact for existing source tests;
new outer source boundaries do not supply independent runtime activation.
The shared verified session, event timing, visibility, war and permission gates
remain authoritative. Manual tools retain their existing restrictions; no
requests, consent, gameplay, timers, storage keys or scoring behavior change.
No new event dates, game features, live sharing or automation are introduced.

## Build and tests

Run the standard feature source synchronizer and application regressions:

```sh
node development/sync-feature-sources.cjs --write
node development/sync-feature-sources.cjs
node development/sync-ui-design-system.cjs
node --test development/ui-feature-source-sync.test.cjs
node --test tests/*.test.cjs
```

The Christmas readiness, event timing, manual-helper, privacy, backup and
workspace tests remain mandatory. Verify the exact candidate browser checks
before publishing, and retain physical PDA acceptance as a separate gate.

## Changelog and roadmap

- v0.7.157 candidate: source-only extraction of 3,989 existing lines into 26
  canonical files, with legacy test markers and event behavior preserved.
- Future work under #156: isolate shared event services, central lifecycle,
  permission-safe context mounts and event UI/style ownership. No additional
  Christmas behavior is in scope for this extraction.

## Shared and remaining source ownership (v0.7.169)

- `enrolment-preview.js`: Existing Christmas enrolment preview (read-only/demo).

Source-only extraction in original lexical positions; existing behavior, authority, privacy, and requests retained. No new automation or permissions. Deterministic compact release regenerated after source sync.

## Final residual source ownership (v0.7.175)

- `archive-view.js`: Permission-scoped personal seasonal archive projection.

All existing execution positions, private key handling, request cadence, read-only evidence, display cache limitations and permissions are preserved. Source-only ownership; no new loading, automation or data collection.

## Shared manual loot presentation (v0.7.178)

- `loot-presentation.js`: Shared signed currency estimate formatter for manual overlay, journal and workspace; preserves unknown, zero and negative values without changing collection, storage or sharing.

## Live Christmas Town companion polish (v0.8.18 candidate)

- One compact, movable left/right dock retains the existing local, foreground
  permission gates. The collector and manual tools are unchanged.
- Loot radar, game tools and daily progress have fixed, accessible navigation
  above an independently scrollable detail area. Only the selected section is
  constructed on first use; close, move, resize and tab changes clear snapshots.
- Daily recording stays behind the confirmed event and trusted-gesture gates;
  hidden sections cannot act. The device-side dock preference is page-session
  UI state only. No new API requests, game automation, selector assumptions,
  permission changes or historical claims.
- Local/browser test: `node development/christmas-overlay-browser-check.cjs`
  (requires Playwright/Chromium). Browser fixtures are isolated and are not live
  Torn or physical PDA acceptance. Rollback baseline: v0.8.17 at `e6d314e`.

## Live snapshot readability (v0.8.19)

- Loot matches and screen directions lead the radar results; the complete
  nine-region summary and enabled category counts are in a collapsed disclosure.
- The radar, visual game aids and typing snapshot survive scrolling the exact
  fixed overlay content only while the panel bounds remain unchanged. Native
  scrolling, map/board changes, focus loss, docking, resizing, tab changes and
  the existing expiry deadlines still invalidate snapshots. No rescanning.
- Recognising an already-enabled helper reveals it inside the overlay; the
  app does not enable helpers or take any game actions.
- Browser validation additionally exercises the actual radar renderer with
  synthetic visible and occluded map markers. This is not live-event
  selector or physical PDA validation. Rollback baseline: v0.8.18.
