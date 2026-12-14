# FactionStaxx UI source architecture

The installed artifact remains `FactionStaxx.user.js` (Torn PDA and Tampermonkey). This directory is canonical for the extracted UI region, not a second client. The rest of the existing userscript is still authoritative until explicitly extracted.

## Current component pilot

`design-system.js` contains switch rows, buttons, fields and disclosures used by Display and Combat / FFScouter Settings. `theme/tokens.css` contains the shared semantic colour, radius and touch-size variables. `components.css` contains the scoped component rules. The synchronizer inserts both stylesheets at the single `/* @fs-ui-css */` marker and checks exact generated parity. The stylesheet extraction preserves every byte of the existing candidate userscript, including rule order. CSS is currently scoped to Settings; it is not yet a site-wide style reset. Raw inline CSS must not contain backticks, backslashes or JavaScript interpolation until the generator supports safe escaping. The factories depend on the existing userscript DOM helpers. They must not own account state, keys, API calls, consent or permissions.

Edit the canonical source, regenerate, then verify:

```sh
node development/sync-ui-design-system.cjs --write
node development/sync-ui-design-system.cjs
node --test development/ui-source-sync.test.cjs
node --check FactionStaxx.user.js
node --test tests/*.test.cjs
```

The existing responsive browser gate runs the source-sync tests as well. Never edit a generated block directly. Regeneration must not alter metadata or unrelated code. No remote runtime imports, external UI assets or new dependencies.

## Proposed extraction order (issue #107)

1. Complete Settings pilot and connected consent/permission tests; actual PDA acceptance.
2. Extract shared header/back, SVG icons, navigation, status and feedback components.
3. Move shared shell and dashboard to these primitives; remove obsolete selectors only after verified migration.
4. Add charts, tables and reusable workspace patterns, then migrate War, Members, OC, Competitions, Reports, Christmas and administration.
5. Independently extract API/cache and feature logic along tested boundaries. Preserve storage keys, startup ordering, native Torn geometry and CoreStaxx contracts.

Use one canonical source per component. New features must reuse these primitives rather than add another skin. Distinguish source modularity from download size: the single distributable may not shrink until redundant styles and code are safely removed. Avoid a big-bang rewrite and do not change release metadata in a foundation-only pass.

## Navigation candidate

`components/navigation.js` provides a document-injected component factory for page headers, Back, named local SVG icons, navigation rows and semantic status. `navigation.css` uses the existing theme variables and only applies inside an explicitly mounted FactionStaxx panel. `theme/status.css` extends the theme for success and warning, pending consolidation. These files are intentionally not bundled or mounted in the installed userscript yet: validate the Settings pilot first, then include them through the deterministic generator and replace legacy navigation incrementally. The responsive browser gate runs the isolated fixture at 320, 360, 390, 768 and 1280 CSS pixels, with callback, scope, accessibility, status, and overflow checks. No API, permission or routing state is owned by these components.

## Feedback and metrics candidate

`components/feedback.js` and `feedback.css` provide static loading skeletons, empty, error and unavailable messages, optional caller-owned retry actions, and adaptive numeric metric grids. Verified zero is distinct from missing evidence. Stale readings keep their exact finite value with an explicit stale label. Missing evidence must have a null value and is rendered as an em dash, never an invented zero. The component takes state from its caller and cannot fetch, retry autonomously, change permissions or infer freshness. Static skeletons respect the global motion preference without additional animation logic. Isolated browser fixtures exercise all five viewport widths, keyboard activation, missing/stale/zero evidence, scope and overflow. Not bundled or mounted in the installed userscript until migration.
