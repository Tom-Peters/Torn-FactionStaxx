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

## v0.8.49 draft · Verified PDA bar

With an injected PDA key and the native GET bridge, the two exact user resource routes (bars and cooldowns) use the same native-first path as identity. A transport failure still needs another budget reservation before page fallback. A provider error stays subject to the existing cooldown. Desktop routing and the number of requested selections are unchanged.

On the first verified bar with the panel closed, confirmed training or peace and no war ID, optional display snapshots may finish loading afterwards. Pending hydration exposes no legacy snapshot and respects later clears and writes. Renewal and war startup retain the existing wait.

In isolated mobile Chromium on v0.8.48, holding the native display store delayed the verified bar by about 1.2 s after the mocked access response. Separately, stalling page reads delayed energy by about 10.2 s. The regression now requires fresh energy while those dependencies are held, plus a working page fallback after bridge failure. These checks do not measure physical PDA startup, account verification time or Android Back.

### Paired identity fallback

If the PDA bridge fails on basic identity and the page succeeds, start the matching faction check on the page too. This saves a second bridge timeout and a request slot when the bridge remains unavailable. The hint lasts for one recognition attempt only. Neither identity response is cached. Native remains first on the next attempt. Every fallback still reserves its own slot, and provider errors stop the sequence.

The offline mobile regression covers a broken bridge with three slots left, a provider limit on the page and a return to native when the second page read fails. A synthetic timeout is a regression fixture only. The cause and duration of any physical device delay still need verification.

### Session retry timing

A session 429 that explicitly asks for a five-minute wait applies to new session requests. Keep only the bounded deadline in the tab, with an in-memory fallback if tab storage is unavailable. A successful account check can still verify a valid session. The wait grants no access and cannot extend a session. Do not use this deadline as a Torn API cooldown. Other rate limits keep the existing shared backoff.

The isolated mobile test advances a synthetic clock through 95 and 301 seconds. It checks the countdown, one retry after expiry and no early renewal of a verified session while the service is throttled.
