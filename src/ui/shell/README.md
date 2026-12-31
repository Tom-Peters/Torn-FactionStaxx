# Application shell

Source-only legacy-inline ownership. Original lexical positions, UI, resource reads, permission guards and polling retained. Shared legacy styling left untouched.

- `status-structure.js`: Launcher, panel and status bar mounting elements.
- `status-shortcuts.js`: Contextual status bar shortcuts.
- `status-lifecycle.js`: Status bar visibility, mounting, and permission guards.
- `status-summaries.js`: Objective and competition display summaries.
- `war-status-cells.js`: War status cells and normal mode restore.
- `war-status-paint.js`: War status bar rendering.
- `status-paint-poll.js`: Status rendering and guarded polling.
- `panel-visibility.js`: Panel opening, focus and body scrolling.
- `phase-display.js`: Phase labels, colors and countdowns.
- `header-structure.js`: Application header, controls and expansion.

Run `node development/sync-feature-sources.cjs --write` and `node development/compact-installer/release-compact.cjs --write` after editing sources. Exact-head regression and browser gates required before release. No new permissions, requests, or automation.

## Legacy workspace and shared UI source ownership (v0.7.170)

- `workspace-host.js`: Workspace host and existing navigation controls.
- `bridge-focus.js`: Existing open-only DOM bridge and keyboard focus lifecycle.

Existing source-only inline code in original lexical positions. Access, refresh, rendering, focus, navigation and request behavior unchanged. No new lifecycle or runtime loading. Shared styles retained separately.

## Native combat and telemetry source ownership (v0.7.172)

- `status-resume.js`: Display-only status layout, resume and snapshot writes.
- `live-war-status.js`: Existing live war status rendering.

All existing execution positions, private key handling, request cadence, read-only evidence, display cache limitations and permissions are preserved. Source-only ownership; no new loading, automation or data collection.

## Boot and compact workspace source ownership (v0.7.174)

- `dom-primitives.js`: Existing basic DOM and button constructors.
- `native-link-primitive.js`: Same-site native link constructor.
- `startup-restore.js`: Existing design initialization, cache restore and pagehide flush.
- `startup-event-hooks.js`: Clear authenticated settings on suspension. Check expiry on the existing one-second timer and on resume. Preserve an in-progress renewal while removing the expired view.
- `startup-dom-navigation.js`: Existing status bar observer and navigation lifecycle.

All existing execution positions, private key handling, request cadence, read-only evidence, display cache limitations and permissions are preserved. Source-only ownership; no new loading, automation or data collection.

## Final residual source ownership (v0.7.175)

- `legacy-version-attribute.js`: Existing root compatibility attribute, unchanged.

All existing execution positions, private key handling, request cadence, read-only evidence, display cache limitations and permissions are preserved. Source-only ownership; no new loading, automation or data collection.

## 08A–08D candidate

Sticky header observation and resize schedule a single measurement per frame. Cleanup cancels queued work, removes CSS offsets and disconnects the observer. Browser fixtures check placement and tap targets. Verify slow scrolling, rotation, foreground resume and Android Back separately on the reference phone.

For a disconnected launcher and local Settings comparison, run `node development/repair-performance-browser-check.cjs /path/to/baseline.user.js` with Playwright and Chromium installed. This fixture alternates two installers for 20 trials each. It rejects missing or slow readings. It does not measure a verified Home view, physical input, warm device resume or real network latency.

The local Gym bar reads native geometry before installing styles and changing the host. The local lookup indexes published names once and checks layout only for candidate gym labels. Live catalogue overrides, ambiguity checks and visibility requirements still apply. The offline Gym fixture retains the 500 ms limit at 4× CPU slowdown. Its measurements describe Chromium fixtures, not physical Torn PDA sessions.

For the 08A–08D development branch, the UI review job also runs the following offline checks from the repository root.

- `node development/repair-permission-matrix.cjs` exercises six target modes and five access profiles in each of four phases.
- `node development/repair-client-compatibility.cjs /path/to/base "$PWD"` checks that both clients reject malformed or unavailable service replies before a claim.
- `node development/repair-back-browser-check.cjs` exercises touch, history, Escape and URL restoration in eight Chromium configurations.
- The timing comparison uses the pull request's exact base installer. It excludes network calls and uses 20 paired samples. A failed candidate p95 limit fails the job.

On a cold Gym page the local status bar and planner share one reading of the visible page. The first planner paint consumes it once. A changed Gym root, a completed shell, a hidden page, or a disabled preference invalidates that handoff. The verified path always rechecks its authority. No API request, persistent cache or identity is added. The card is filled before insertion and the workspace styles load with the shell.

The desktop browser check runs with `node development/repair-back-browser-check.cjs --firefox`. It covers keyboard access, same-document Back, Escape, history state and URL restoration at 768 and 1280 CSS px in both themes. Playwright injects the compact installer with simulated userscript storage. Real Tampermonkey installation and physical Torn PDA testing remain separate checks.

To compare cold starts, pass the previous installer to `node development/gym-performance-browser-check.cjs /path/to/previous.user.js`. The normal single-run checks still apply. Chromium then alternates 20 pairs per width with blocked identity and 4× CPU slowdown. Each trial starts in a fresh browser context with synthetic native data. Bar and planner times are measured from script entry, separately for 320 and 390 CSS px. The 19th sorted reading must be at most 500 ms for each candidate series. Invalid readings and broken controls fail the run. The log retains individual observations, the median, p95, number over budget and change in p95. Inspect positive deltas even if the limit passes.

Run `node development/repair-verified-browser-check.cjs /path/to/previous.user.js` for 20 alternating pairs with one isolated warm Chromium context per build. The offline fixture signs in a synthetic ordinary member, checks the Account screen and times simulated foreground resume, Home to Settings and Back to Home separately. It checks control visibility, hit testing and restored navigation after suspension. The setup time is diagnostic only. Each journey records mock userscript calls and browser API request counts. The 19th ordered sample must be at most 500 ms for resume and 200 ms for each direction. Physical Torn PDA, real authentication latency and genuine app backgrounding still require device evidence.

The local Settings comparison reports the synchronous click duration and remaining time to the animation frame and layout check. Cold Gym samples record the first visible DOM reading alongside the frame time. These measurements help explain variance without changing the limits.

The verified browser check also compares ordered stylesheet content against the normalised readable build, then simulates an upgrade and rollback using the same browser storage. It checks for a single workspace and status bar, preserved local header and training settings, unchanged consent, permission-filtered pins and no new writes to the server. Install the compact builder dependencies first. Each timing scenario still uses its own clean context.

### v0.8.95 stacking display

Compact and Static show the remaining energy immediately before Travel while stacking. The shortcut opens the existing energy tile's destination. It disappears when the reading is unavailable or Travel is hidden. Full keeps the breakdown and Minimal keeps its existing controls. Equipment alerts remain visible. The command strip and stack use one permission-checked sample, preferring the visible Torn reading over a recent account-scoped reading. No new polling or storage.

Run `node --test tests/header-combat-toolbar.test.cjs` and `node development/war-queue-browser-check.cjs` with Playwright. For rollback use the v0.8.94 tree at 0f0617aeb8cf9821f63c2c7d94522cf34920a8cc through the normal release process. Refs #107 and #156.
