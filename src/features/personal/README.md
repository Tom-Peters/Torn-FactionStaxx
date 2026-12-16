# Personal resources

Source-only legacy-inline ownership. Original lexical positions, UI, resource reads, permission guards and polling retained. Shared legacy styling left untouched.

- `live-resources.js`: Personal resource reading, caching and view.
- `recommendation.js`: Existing phase recommendation and refresh.

Run `node development/sync-feature-sources.cjs --write` and `node development/compact-installer/release-compact.cjs --write` after editing sources. Exact-head regression and browser gates required before release. No new permissions, requests, or automation.
