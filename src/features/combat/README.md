# Combat and player intelligence

Source-only module ownership for existing player profile and FFScouter intelligence. Each region is assembled in its original lexical position; no new runtime loader, permissions, visibility, requests, caching, error handling, or game actions. Shared legacy member stylesheet remains in place.

- `profile-state.js`: Profile state, detection and cleanup.
- `profile-stats.js`: Profile statistics and evidence display.
- `external-evidence.js`: External evidence and activity calendar.
- `ffscouter-access.js`: FFScouter access, retry and error handling.
- `ffscouter-activity.js`: FFScouter activity model and views.
- `assessment.js`: Intelligence activity and assessment.
- `overview.js`: Intelligence estimate, contribution and overview.
- `timeline-navigation.js`: Intelligence timeline, navigation and views.
- `profile-workspace.js`: Authorised profile workspace sections.
- `profile-sync.js`: Profile mount and synchronisation.

535 existing lines extracted. Manifest ownership does not declare independent runtime lifecycle or a full dependency graph. Edit owning source files, use `node development/sync-feature-sources.cjs --write`, and regenerate the compact installer with `node development/compact-installer/release-compact.cjs --write`. Exact-head regression and browser gates precede the release; physical PDA acceptance is separate.

## Native combat and telemetry source ownership (v0.7.172)

- `integration-state.js`: Native combat integration state.
- `player-identity.js`: Player identifier and estimate display helpers.
- `ffscouter-device-cache.js`: Device-scoped estimate cache and expiry.
- `ffscouter-estimate-display.js`: Estimate presentation, errors, and response validation.
- `ffscouter-transport.js`: FFScouter scoped requests, registration/cooldown and lock.
- `ffscouter-batches.js`: Coalesced estimate batches and reads.
- `badge-geometry.js`: Read-only page badge geometry.
- `badge-mount.js`: Badge hosts, attach and popup lifecycle.
- `badge-layout.js`: Existing responsive badge layout and synchronization.

All existing execution positions, private key handling, request cadence, read-only evidence, display cache limitations and permissions are preserved. Source-only ownership; no new loading, automation or data collection.

## Remaining native combat and presentation source ownership (v0.7.173)

- `native-presence.js`: Native roster presence, status and ordering.
- `native-sort-state.js`: Stable sort evidence and original order restoration.
- `personal-fight-archive.js`: Owner-scoped local fight history and archive.
- `personal-fight-reads.js`: Existing personal attack evidence and polling.
- `native-personal-display.js`: Personal allocation, advice and history presentation.
- `native-row-details.js`: Native chips, cleanup and expanded combat details.
- `native-render.js`: Existing native rendering and badge synchronization.
- `native-refresh-queue.js`: DOM mutation filtering and animation-frame refresh.
- `native-clocks.js`: Display clock refresh without new requests.
- `native-observer.js`: Existing tactical observer and chain clock hooks.
- `badge-observers.js`: Existing badge observers and sync timers.

All existing execution positions, private key handling, request cadence, read-only evidence, display cache limitations and permissions are preserved. Source-only ownership; no new loading, automation or data collection.

## 08B request isolation

Concurrent FFScouter reads may share work only for the same device slot, combat epoch and normalised route. A response arriving after an owner or combat epoch change is discarded before caching. Device rate limits still apply across epochs. The registration tests use an in-memory transport with synthetic credentials.
