# FactionStaxx source architecture — first extraction

The installable root userscript remains the distribution artifact. Do not ask members to install modules or download code at runtime. The canonical design-system source is `src/ui/design-system.js`, embedded at the generated markers inside the userscript's existing closure.

- Edit the source module, not the generated block.
- Run `node development/build-ui.cjs` to refresh the standalone artifact.
- Run `node development/build-ui.cjs --check` and `node --check FactionStaxx.user.js` before committing.
- The existing Chromium UI review checks the generated module against its source and exercises its actual DOM components at 320, 390 and 1280 CSS px. It does not substitute for authenticated or physical PDA acceptance.
- `fsCreateDesignSystem(document)` returns dependency-free UI factories. `mount(host)` explicitly opts a FactionStaxx container into the token scope and installs the shared stylesheet once. No network, persistence, permissions, timers or app routing belong in the UI library.
- App callers own access checks, actions, validation, feedback, and async request lifecycles. UI factories only render and dispatch caller-provided events. Do not change access logic while migrating presentation.

## Migration order

1. Shared UI tokens, primitives, and component fixtures.
2. Settings Combat & FFScouter pilot using these components, with real PDA comparison and connected permission tests. Remove superseded legacy styles only after checking their usage; no global CSS replacement.
3. Shared shell, dashboard, directory and workspace UI migration; avoid new screen-specific override layers.
4. Extract other source modules incrementally based on explicit dependency boundaries: navigation, settings, API transport/cache, permission/evidence, domain features. Add tests around behavior before moving any tightly coupled state.
5. Expand deterministic bundling as modules are extracted, retaining metadata and one self-contained userscript. Do not rewrite the full monolith at once or claim the installed file becomes smaller merely by splitting source.

The existing v0.7.102 runtime remains unchanged in this foundation candidate: the generated factory is not invoked by legacy screens. The first consuming pilot will be a separate tested migration. No new framework or build dependency.
