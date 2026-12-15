# Dashboard sources

`phase-state.js` contains the existing phase timing and guarded phase transitions. `home-renderer.js` contains the Command Centre renderer, existing calendar invocation, quick tools and faction briefing display. `briefing.js` contains permission-filtered priority definitions and existing cached evidence lookup. All are canonical in-place regions within the original userscript closure. No additional requests, altered access policy or runtime imports are introduced.

After editing these sources, run `node development/sync-feature-sources.cjs --write`, `node development/sync-feature-sources.cjs` and `node --test development/ui-feature-source-sync.test.cjs`. The installed artifact remains `FactionStaxx.user.js`. Action Centre models, request coordination and rendering remain inline for a separate release.
