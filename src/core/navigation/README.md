# Core navigation sources

`route-policy.js` contains the existing workspace groups, labels, route state, access policy, route pruning, landing choice, overlay cleanup and identity-scope reset. `history.js` contains the same-document history marker, push/enter/exit handling, internal Back and popstate handling. These are canonical in-place source regions, not independent runtime imports. The bundler preserves the original boot closure, order, and lexical dependencies; no native Torn routing or access policy changes are introduced.

Edit these canonical files, then run `node development/sync-feature-sources.cjs --write`, `node development/sync-feature-sources.cjs` and `node --test development/ui-feature-source-sync.test.cjs`. The installed artifact remains the standalone `FactionStaxx.user.js`. `view-preferences.js` owns the existing session-local workspace presentation state and member disclosures. `route-snapshots.js` preserves scroll position, exact member context and workspace snapshots; `route-recording.js` preserves history and recent route recording. `route-dispatch.js` owns existing route entry, restoration, dispatch and access refresh, including serial guards and scroll restoration. These regions stay at their original execution positions; route permission and native history behavior is unchanged. `related-workspaces.js` owns the existing contextual related links and overlay. `workspace-directory.js` owns the All Tools directory and category rows; `workspace-picker.js` owns workspace tabs, selection and quick routes. `navigation-renderer.js` owns the main navigation controls, related strip refresh and focus restoration. Rendering, permissions, focus and event handling retain their exact execution positions. `search-index.js` owns permission-scoped record indexing and competition visibility; `search-records.js` owns existing cache freshness checks, authorised record loading and labels; `search-matching.js` owns aliases, tool discovery and ranking; `search-overlay.js` owns the search interface, keyboard controls and focus restoration. All four retain their original execution positions and session guards. No additional requests or changed visibility. Seasonal archive, notifications, member preview and dashboard responsibilities remain inline for separate extraction.

## Legacy workspace and shared UI source ownership (v0.7.170)

- `legacy-feature-state.js`: Legacy section definitions and session-local navigation state.
- `legacy-feature-access.js`: Existing permission checks and member navigation.
- `legacy-nav-groups.js`: Permission-filtered navigation categories.
- `task-launcher.js`: Existing conditional task launcher and page-local destination.
- `legacy-workspace-dispatch.js`: Existing verified legacy workspace dispatcher.

Existing source-only inline code in original lexical positions. Access, refresh, rendering, focus, navigation and request behavior unchanged. No new lifecycle or runtime loading. Shared styles retained separately.

## Native combat and telemetry source ownership (v0.7.172)

- `live-nav-snapshot.js`: Display-only navigation snapshot.

All existing execution positions, private key handling, request cadence, read-only evidence, display cache limitations and permissions are preserved. Source-only ownership; no new loading, automation or data collection.

## Final residual source ownership (v0.7.175)

- `context-routes.js`: Existing permitted action and member-related route context.

All existing execution positions, private key handling, request cadence, read-only evidence, display cache limitations and permissions are preserved. Source-only ownership; no new loading, automation or data collection.

## 08A–08D candidate

Android browsers with CloseWatcher use the active marked URL to scope native close requests. The listener is retired on page hide, an unrelated URL or panel exit. Browser Back, Escape and same-document traversal share the overlay, permitted history and panel exit order. Never consume an unrelated Torn route.

The shell takes an in-memory snapshot on suspension before clearing the visible workspace. Restore requires the same session, owner, epoch and a still-permitted route. A successful foreground renewal may carry navigation across a token change only after identity, access and war context checks. Protected data is fetched again. The offline regression cases are in tests/repair-08.test.cjs. Physical PDA acceptance remains separate.

Home and Settings use the related links already computed during the navigation redraw. Other destinations retain the second permission check after their view resolves, because member context can change while a view loads.
