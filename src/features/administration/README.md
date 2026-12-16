# Administration

Source-only legacy-inline ownership for existing functionality. Original execution positions, closure bindings, access and consent checks, request and storage behavior remain unchanged. New module metadata is not runtime authority or an independent lifecycle.

- `case-model.js`: Case types, states and shared case form.
- `case-workspace.js`: Existing leadership case management.
- `leadership-workspace.js`: Existing leadership administration workspace.

Edit canonical source files, run `node development/sync-feature-sources.cjs --write` and `node development/compact-installer/release-compact.cjs --write`. Exact-head regression, source parity and browser validation required before release. No new permissions, requests, gameplay automation or private backend implementation.
