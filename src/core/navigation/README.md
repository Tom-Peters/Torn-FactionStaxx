# Core navigation sources

`route-policy.js` contains the existing workspace groups, labels, route state, access policy, route pruning, landing choice, overlay cleanup and identity-scope reset. `history.js` contains the same-document history marker, push/enter/exit handling, internal Back and popstate handling. These are canonical in-place source regions, not independent runtime imports. The bundler preserves the original boot closure, order, and lexical dependencies; no native Torn routing or access policy changes are introduced.

Edit these canonical files, then run `node development/sync-feature-sources.cjs --write`, `node development/sync-feature-sources.cjs` and `node --test development/ui-feature-source-sync.test.cjs`. The installed artifact remains the standalone `FactionStaxx.user.js`. Route snapshots, recording, rendering and other navigation responsibilities remain inline for separate extraction.
