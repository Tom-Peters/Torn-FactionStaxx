# Core data services

Source-only legacy-inline ownership for existing functionality. Original execution positions, closure bindings, access and consent checks, request and storage behavior remain unchanged. New module metadata is not runtime authority or an independent lifecycle.

- `feature-reads.js`: Feature route and verified access-envelope reads.
- `cache-storage.js`: Bounded native-first cache storage adapter.
- `leaderboard-cache.js`: Scope-verified leaderboard snapshot cache.
- `feature-cache.js`: Access-scoped request caching and prefetch.

Edit canonical source files, run `node development/sync-feature-sources.cjs --write` and `node development/compact-installer/release-compact.cjs --write`. Exact-head regression, source parity and browser validation required before release. No new permissions, requests, gameplay automation or private backend implementation.

## Shared and remaining source ownership (v0.7.169)

- `public-reference.js`: Validated public reference data and fallback.

Source-only extraction in original lexical positions; existing behavior, authority, privacy, and requests retained. No new automation or permissions. Deterministic compact release regenerated after source sync.

## Final residual source ownership (v0.7.175)

- `valid-id.js`: Shared positive safe-integer ID validator.

All existing execution positions, private key handling, request cadence, read-only evidence, display cache limitations and permissions are preserved. Source-only ownership; no new loading, automation or data collection.
