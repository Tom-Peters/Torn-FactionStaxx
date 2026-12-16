# Dashboard sources

`phase-state.js` contains the existing phase timing and guarded phase transitions. `home-renderer.js` contains the Command Centre renderer, existing calendar invocation, quick tools and faction briefing display. `briefing.js` contains permission-filtered priority definitions and existing cached evidence lookup. All are canonical in-place regions within the original userscript closure. No additional requests, altered access policy or runtime imports are introduced.

After editing these sources, run `node development/sync-feature-sources.cjs --write`, `node development/sync-feature-sources.cjs` and `node --test development/ui-feature-source-sync.test.cjs`. The installed artifact remains `FactionStaxx.user.js`. `action-model.js` owns existing evidence counts and competition management guards. `action-source.js` owns the existing permission-scoped action cache, freshness and in-flight request coordination. `action-centre.js` owns grouping, display, refresh and navigation callbacks. The common permission bridge `fsUiActionSourceAllowed` remains in the shared closure; no changes to its authority or request cadence. The Notification Centre is owned by [the notifications module](../notifications/README.md).

## Development and leadership dashboard expansion (v0.7.165)

4 added canonical regions, preserving original execution position and existing access and evidence handling:

- `evidence-coverage.js`: Leadership evidence and collector coverage.
- `api-health.js`: Existing API health and diagnostics panel.
- `circle-home.js`: Inner Circle home workspace.
- `leadership-home.js`: Leadership home workspace.

No new requests, ranking rules, automated actions, or permissions.

## Shared and remaining source ownership (v0.7.169)

- `development-alerts.js`: Existing permission-gated development alerts.
- `briefing-notices.js`: Existing seen-state and generic action notices.

Source-only extraction in original lexical positions; existing behavior, authority, privacy, and requests retained. No new automation or permissions. Deterministic compact release regenerated after source sync.

## Final residual source ownership (v0.7.175)

- `action-cache-state.js`: Existing dashboard action read cache and pending state.

All existing execution positions, private key handling, request cadence, read-only evidence, display cache limitations and permissions are preserved. Source-only ownership; no new loading, automation or data collection.
