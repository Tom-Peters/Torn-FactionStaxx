# Administration

Source-only legacy-inline ownership for existing functionality. Original execution positions, closure bindings, access and consent checks, request and storage behavior remain unchanged. New module metadata is not runtime authority or an independent lifecycle.

- `case-model.js`: Case types, states and shared case form.
- `case-workspace.js`: Existing leadership case management.
- `leadership-workspace.js`: Existing leadership administration workspace.

Edit canonical source files, run `node development/sync-feature-sources.cjs --write` and `node development/compact-installer/release-compact.cjs --write`. Exact-head regression, source parity and browser validation required before release. No new permissions, requests, gameplay automation or private backend implementation.

## Watchlist recovery (08B, draft #433)

CoreStaxx owns the revision, access checks, audit and shared war evidence. Within an open watchlist, reject a different faction or an older revision, including reads behind an acknowledged save. Discard detached controls. Recheck access on every interaction and response, clearing private content on denial.

A conflict or missing acknowledgement triggers one normal refresh with no repeat write. Compare the refreshed manual list with the previous view in memory. Show changed field names, never the note or tag values in the notice. A matching result cannot prove who saved it. If the read fails, keep only a generic outcome for the next manual refresh. The previous draft is discarded. Removal affects manual entries only.

Run `node --test tests/faction-watchlist-client.test.cjs` for simulated concurrent edits, offline recovery, revocation, stale reads and shared war coverage. These checks do not verify production collection or live permissions.
