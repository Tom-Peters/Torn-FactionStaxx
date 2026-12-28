# Core API services

Source-only legacy-inline ownership of existing browser runtime, at the original lexical positions. No changes to API limits, caching, session authority, credentials, consent, request priority, or storage. This is not a new independent lifecycle or transport.

- `torn-errors.js`: Torn response errors and read entry.
- `metrics.js`: Aggregate API usage, minute bucket history and diagnostics.
- `torn-governor.js`: Shared request budget, cooldown and browser locks.
- `torn-transport.js`: Torn response TTL, coalescing and transport.
- `worker-http.js`: Existing Worker HTTP transport.
- `worker-reads.js`: Scoped Worker reads, cache invalidation and coalescing.
- `worker-scheduler.js`: Tactical priority and background request scheduling.

Run `node development/sync-feature-sources.cjs --write` and `node development/compact-installer/release-compact.cjs --write` after editing sources. Exact-head regression, browser and source-parity validation required before release. No private backend implementation, credentials, or new API calls added.

## Shared and remaining source ownership (v0.7.169)

- `torn-cooldown.js`: Existing cooldown state and guard.

Source-only extraction in original lexical positions; existing behavior, authority, privacy, and requests retained. No new automation or permissions. Deterministic compact release regenerated after source sync.

## v0.8.47 draft · PDA identity reads

For identity verification with an injected PDA key and a PDA GET bridge, try the bridge first. With 28 of 30 local slots already spent, a failed page fetch followed by a successful native retry used both remaining slots for basic identity and delayed faction verification. The two successful native reads now fit. A fallback still requires its own reservation. A full budget and provider cooldown still block requests.

The offline cases run from `development/repair-verified-browser-check.cjs`. A retry on a physical device can have other causes and still needs device evidence.
