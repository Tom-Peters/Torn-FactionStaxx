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
