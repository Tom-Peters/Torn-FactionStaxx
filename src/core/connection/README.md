# Core connection services

Source-only legacy-inline ownership of existing browser runtime, at the original lexical positions. No changes to API limits, caching, session authority, credentials, consent, request priority, or storage. This is not a new independent lifecycle or transport.

- `identity.js`: Account recognition, identity view and invalidation.
- `session.js`: Key proof, resume state, session sync and disconnection.

Run `node development/sync-feature-sources.cjs --write` and `node development/compact-installer/release-compact.cjs --write` after editing sources. Exact-head regression, browser and source-parity validation required before release. No private backend implementation, credentials, or new API calls added.

## Shared and remaining source ownership (v0.7.169)

- `state.js`: Existing connection state, reliability status and session storage.
- `cooldown-view.js`: Existing identity cooldown display and recovery.
- `resume.js`: Existing authorised session resume and recognition.

Source-only extraction in original lexical positions; existing behavior, authority, privacy, and requests retained. No new automation or permissions. Deterministic compact release regenerated after source sync.

During the 08C repair, same-account reads retain an unconfirmed gym standings warning only while access and consent match. A session write uses its own response. No previous grants or evidence are copied. Session refreshes now include the competition cards in My activity and Today.
