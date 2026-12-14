# Settings source modules

`navigation.js` is the canonical source for the existing Settings category navigation region. The standalone userscript retains that code at exactly its original execution position to preserve closure dependencies, initialisation order, access checks, request invalidation and route history. Other Settings sections remain in the userscript until individually extracted.

After editing run `node development/sync-feature-sources.cjs --write`, then `node development/sync-feature-sources.cjs` and `node --test development/ui-feature-source-sync.test.cjs`. The ordinary CI gate validates both UI and feature source parity on every PR and main push. The installed artifact is still `FactionStaxx.user.js`; no runtime imports or requests are introduced.
