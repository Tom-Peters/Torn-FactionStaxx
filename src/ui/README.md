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

`components/navigation.js` provides a document-injected component factory for page headers, Back, named local SVG icons, navigation rows and semantic status. `navigation.css` uses the existing theme variables and only applies inside an explicitly mounted FactionStaxx panel. `theme/status.css` extends the theme for success and warning, pending consolidation. These files are bundled into the candidate userscript but not mounted by the live application: validate the Settings pilot first, then replace legacy navigation incrementally. The responsive browser gate runs the isolated fixture at 320, 360, 390, 768 and 1280 CSS pixels, with callback, scope, accessibility, status, and overflow checks. No API, permission or routing state is owned by these components.

## Feedback and metrics candidate

`components/feedback.js` and `feedback.css` provide static loading skeletons, empty, error and unavailable messages, optional caller-owned retry actions, and adaptive numeric metric grids. Verified zero is distinct from missing evidence. Stale readings keep their exact finite value with an explicit stale label. Missing evidence must have a null value and is rendered as an em dash, never an invented zero. The component takes state from its caller and cannot fetch, retry autonomously, change permissions or infer freshness. Static skeletons respect the global motion preference without additional animation logic. Isolated browser fixtures exercise all five viewport widths, keyboard activation, missing/stale/zero evidence, scope and overflow. Bundled into the candidate, with live mounting deferred until migration.

## Chart candidate

`components/charts.js` and `charts.css` provide static SVG line graphs and sparklines, CSS bars and comparisons with a common signed zero baseline, and target progress. Input rows explicitly carry verified, stale or missing evidence. Missing rows are null and never treated as zero; stale points are visually distinct and disconnected from verified trend segments. The line chart is an ordered, equally spaced categorical series, not a time-scaled plot: callers must provide the complete ordered periods, including missing periods, and must not imply equal elapsed time for irregular samples. Exact readings and evidence labels are accessible in a keyboard-operable disclosure; bars and progress expose readings as text. Visual progress is capped at the target, but the exact over-target reading remains visible. Inputs are bounded to 250 readings and finite values within safe numeric magnitude; callers must handle larger series explicitly rather than silently truncate. No network calls, runtime dependencies, interpolation across gaps, or animation. Browser fixtures cover signed bars, zero/missing/stale values, gaps, single readings, empty series, over-target progress, native scope, keyboard access and overflow at five widths. Bundled into the candidate, with live mounting deferred pending Settings acceptance.

## Table candidate

`components/tables.js` and `tables.css` provide semantic tables, local search over declared visible columns, an optional exact filter on a declared text column, stable ascending/descending sorting (missing always last), pagination, row evidence labels and keyboard-accessible contained horizontal scrolling. Inputs are bounded to 20 columns, 5000 rows and 100 rows per page; each visible cell must have explicit typed evidence. No network, background filtering, or independent permission logic. Callers must prefilter authorized rows and clear them immediately on access revocation. Replacing rows copies only declared cells, preserves search and sort, resets pagination and restores the selected filter by value; malformed replacement data clears prior rows before throwing. This is a generic candidate, not a replacement for native live war-row rendering, availability-first logic, or native timers. Tests exercise stable ties, signed/zero/missing/stale evidence, pagination, sorting, search/filter interaction, text-only rendering, hidden fields, replacement and responsive containment. Bundled into the candidate; live integration pending Settings acceptance.

## Adaptive layout candidate

`layouts/adaptive.js` and `layouts/adaptive.css` provide a shared shell with header, navigation and workspace slots, plus dashboard grids and full-width sections. Breakpoints are based on the actual FactionStaxx container, not the browser viewport: compact navigation by default, two dashboard columns at 640 CSS px, sidebar at 900 px and optional third dashboard column at 1120 px. Engines without container queries retain the compact layout. One DOM tree preserves input values and existing component instances across resizing; the shell does not own routes, history, visibility decisions or permissions. Existing navigation primitives are composed rather than duplicated. Browser fixtures exercise six viewport widths, a narrowed overlay inside each, keyboard activation, hidden rows, state retention, native isolation and overflow. Candidate only: integrating with the existing overlay sizing, real navigation and Settings pilot is a separate validated step.

## Unified candidate build

The explicit ordered manifest in `development/ui-workspace-bundle.cjs` now compiles navigation, feedback, charts, tables and layouts into the existing generated UI region of the candidate userscript, with a separate idempotent `fsDsInstallWorkspaceStyles(doc)` helper. Factories and styles are bundled; Settings navigation is the first scoped runtime consumer. This is deliberate until connected Settings and physical PDA acceptance. No new runtime requests, dependencies, permission checks or routing. All component browser fixtures execute the exact bundled region rather than independent source copies. Source parity and fail-closed module drift tests remain mandatory. The production branch and metadata are unchanged; generated artifact size may grow temporarily until migrated legacy code is removed.

### Torn PDA source compatibility

All bundled JavaScript must use ASCII source with explicit Unicode escapes inside strings. CSS is serialized into an ASCII JavaScript literal, preserving its evaluated text. The build rejects literal non-ASCII JavaScript rather than guessing its syntactic context; existing PDA normalization and full baseline regressions remain mandatory. Workspace activation is blocked until those checks pass.

## First workspace activation: Settings category navigation

The six Settings category rows now use the generated navigation factory and named local SVG icons. The Settings navigation index and category header are scoped runtime consumers; other workspace components remain unchanged. The existing route callbacks, category state, account recovery, section visibility and access guards remain owned by the original Settings code. Five obsolete Settings-only child-markup selectors were removed. The existing outer Settings layout CSS is retained pending computed-style/device acceptance. Browser fixtures check the exact live candidate rows, icon counts, scope, responsive overflow and existing navigation behavior. Production release still requires full regression and connected/physical PDA acceptance.

## Settings category header migration

The category heading and back control now share the same generated navigation header factory, with an explicit h3 heading level and accessible Back to all settings label. The existing route and focus callbacks, hidden states, account recovery and request invalidation stay unchanged. Four obsolete legacy category-header/back selectors are removed. The top Settings title/version/Done row is deliberately retained for the next pass. The browser gate checks the actual generated header, hidden state, touch size and containment, with existing category navigation checks retained.

## Rolling production delivery (owner instruction, 14 December 2026)

Each cohesive, independently testable extraction or migration is a patch release on main after the full PR regression, source parity and relevant browser gates pass. Bump both userscript version markers for each installed-script release. Physical Torn PDA testing follows publication and remains explicitly unverified until the owner confirms it. Preserve rollback to the last known-good main commit; never publish a failing candidate, silently change consent or access behavior, or advance broad migrations on unresolved regressions. Start each next pass from current main; do not accumulate parallel overlapping candidates. Connected permission/consent validation remains required before changing those behaviors.

## Feature extraction

Settings navigation is now canonical in `src/features/settings/navigation.js`. Use `development/sync-feature-sources.cjs` to verify and regenerate feature regions in place, separately from the UI component generator. Both checks run in ordinary CI.

## Canonical legacy workspace palette (v0.7.193)

The existing installed workspace typography stylesheet, `legacy-styles/workspace-typography.js`, owns the 11 effective `--fs-polish-*` and `--fs-type-*` tokens in the open workspace panel scope. Earlier palette definitions in the feature and final polish passes were superseded at runtime and have been removed. New workspace CSS should use these tokens rather than introduce another definition of the same neutral colour. The opt-in design-system tokens in `theme/tokens.css` remain an independent contract for the Settings/training pilot; native Torn, detached profile/print surfaces, and specialist semantic palettes are not migrated implicitly.

27 superseded or identical unconditional declarations were removed from the three workspace typography passes. Only exact same-selector/property/priority duplicates or supported literal overrides were removed; media queries, selector specificity, semantic colours and detached fallbacks were retained. 32 scoped literal colours now use canonical tokens, and 183 scoped token fallback references omit redundant literals where the owning panel guarantees the declaration. Browser checks assert all 11 effective values plus the existing responsive and semantic-colour fixtures.

## Canonical workspace layout scale (v0.7.194)

The open-panel token owner now defines 23 additional layout tokens: spacing 4/6/8/10/12/16px; corner radii 6/8/10/12px; text 11/12/13/14/15/16/18/20px; line heights 1.35/1.4/1.45/1.5; and 44px minimum touch height. 633 existing values across the three workspace typography sheets reference this scale, preserving existing computed dimensions, selector scope, cascade order and priority. Unusual specialist dimensions remain literal rather than snapping to the scale. This pass deliberately trades a small generated size increase for one editable scale.

Responsive cutoffs in the workspace typography sheets remain 320, 360, 380, 559/560, 719/720 and 760 CSS pixels; CSS custom properties cannot replace media query thresholds. Reconcile these at the subsequent responsive audit, never shift geometry merely to reduce the number of tokens. Native Torn, detached profile/print contexts, embedded status host and opt-in design-system tokens remain independent. Browser fixtures assert the computed layout scale alongside existing responsive geometry, touch targets and typography.

## Responsive and accessibility close-out (v0.7.195)

The final foundation pass reconciles the three paired transition points: the existing 559/560, 719/720 and 759/760 integer cutoffs remain as query branches, with an exact complementary condition added so fractional viewport sizes cannot fall through a gap. The 320/340/360/380/480 and 1000px specialized/desktop breakpoints remain distinct. Removed 14 earlier unconditional or matching-media declarations whose exact selector, property and priority are superseded by identical or supported literal/token values. Kept unusual layouts and native/print/profile geometry independent.

Shared action/navigation/directory containers now have explicit min-width and wrapping safeguards, and ordinary horizontal table regions keep local scrolling. Missing keyboard-focus treatment is filled by a low-specificity focus-visible baseline; higher-priority specialist focus and evidence styling stay intact. The offline browser gate sweeps 28 viewport widths (320–1280), boundary column counts, long labels, touch targets, contained scroll, mutually exclusive queries, hidden actions and keyboard focus. The unit fixture checks overlay replacement, dismissal and focus restoration. Existing tests cover reduced motion, semantic evidence and privacy admission. These are offline fixture checks, not physical Torn PDA acceptance or a full authenticated/live-data review. The planned reusable UI passes are complete once the release gates pass; prioritize functional testing, owner PDA acceptance, and fix actual issues rather than open-ended UI churn.

## Owner-requested main workspace usability pass (v0.7.196)

The main directory separates organised crime from training and development, makes account Settings explicit, and groups resource/management tools together and places personal activity with overview tools. Directory groups use simple dividers instead of nested outlined cards. The permitted destination set, route guards, search aliases and access checks are unchanged. The home dashboard prioritises actionable briefing and quick tools before the personal calendar; shortcut names now use the same route vocabulary as the directory, with a single abbreviated training label. Compact horizontal quick tools retain at least 56px touch height, menu rows gain readable 15px labels, and Settings descriptions and search secondary text use a 13px scale. All presentation rules are scoped to the open FactionStaxx panel. Native Torn, data refresh, consent and dormant pilot gates are unchanged.

## Physical PDA screenshot follow-up (v0.7.197)

Owner confirmed seasonal animations belong on the header and background, not over reading surfaces. The opted-in animated backdrop remains visible in the panel and header, with calmer flakes; opaque graphite workspace, navigation and Settings surfaces keep text clear. The seasonal hero and Torn status-bar treatment retain the original intensity and opt-out behavior. Compact mobile navigation uses one row of three or four icon/text actions with accessible full names, retaining the existing desktop sidebar. Settings no longer shows an unrelated faction-management shortcut or redundant category label. Settings labels and descriptions are higher contrast and category rows are more compact. Personal activity has two columns of larger metrics below 560px, muted unknown values and graphite/purple hour cells; no change to evidence calculation, captured counts, unknown semantics or filtering. No permissions, requests, gameplay, or backend changes. Owner PDA verification is required; the offline fixtures cannot certify actual handset appearance.

### Personal activity and filter readability (v0.7.198)
Personal activity uses flat grouped native disclosures with consistent right-side indicators, visible timeline filter labels, and a compact empty competitions state. Shared workspace table text and filter control sizing are increased without changing data authority, permission checks, sorting, or the native war layout. Seasonal animation remains behind opaque content and in the header. Physical PDA acceptance remains pending.

### Unified visual roles (v0.7.199)
Static group headings use larger lavender text; expandable rows use graphite controls with right-side disclosure indicators and contextual icons on personal and Today screens. Information panels use the shared graphite palette with semantic colour retained in values and progress states. Shared period controls and reusable disclosures use the same neutral/selected contrast. Native details, hidden preferences, permissions and evidence collection are unchanged. Seasonal header and background remain intact.

### Faction workspace visual roles (v0.7.200)
Route-scoped graphite cards, heading hierarchy, selected controls and readable filter fields extend the personal/Today design to faction overview, member comparisons, development, resources, OC, management and case workspaces. Actionable metric tiles receive clear focus and affordance while passive metric tiles remain information only. Static native disclosures receive contextual icons where safe; dynamic OC summary updates retain their label and icon. Native war layout and report exports are excluded from this stylesheet. No changes to collection, permission, role or action logic.

### Global palette consolidation (v0.7.201)

Legacy style sources and inline feature surfaces use the graphite surface hierarchy and lavender selection palette instead of independent dark-blue cards and controls. Specialist tabs use shared active/idle appearance, focus rings and touch targets. Semantic evidence, combat bands, warnings, chart data, and seasonal animations retain their distinct meanings; native status and export layouts are not restructured.
