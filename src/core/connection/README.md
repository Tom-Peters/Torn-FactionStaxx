# Core connection services

Source-only legacy-inline ownership of existing browser runtime, at the original lexical positions. No changes to API limits, caching, session authority, credentials, consent, request priority, or storage. This is not a new independent lifecycle or transport.

- `identity.js`: Account recognition, identity view and invalidation.
- `session.js`: Key proof, resume state, session sync and disconnection.

Run `node development/sync-feature-sources.cjs --write` and `node development/compact-installer/release-compact.cjs --write` after editing sources. Exact-head regression, browser and source-parity validation required before release. No private backend implementation, credentials, or new API calls added.
