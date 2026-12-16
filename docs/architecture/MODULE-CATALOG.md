# Build-time module catalog

This is the first Stage B foundation under #156. The five source groups own every canonical region in the existing feature sync registry. Discovery scans `src` for `module.manifest.json` files; manifests own only registered source files in their own directory. The existing userscript build remains the sole executable assembly path. No runtime code, user settings, API permissions, backend contract or version markers are changed by this build-only pass.

Run `node development/module-registry.cjs` for the deterministic JSON index, dependency order and compatibility report. `node development/sync-feature-sources.cjs` checks the catalog before the existing source check/write. `node --test development/ui-feature-source-sync.test.cjs` covers the real catalog and negative fixtures.

Manifest contract: stable dotted ID, initial internal 0.1.0 version, app series 0.7, build contract 1.0.0 (not the remote CoreStaxx API), exact required/optional dependency versions, declared capabilities/extensions (currently empty), source ownership, and explicit `source-only`/`legacy-inline` status. Present optional dependencies must be compatible and acyclic; missing optional dependencies are allowed. Duplicate IDs, ownership collisions, uncovered sources, invalid versions, missing required dependencies and cycles fail closed. The report order is deterministic metadata, not runtime execution order.

Dashboard and notifications declare their known navigation/workspace dependencies; other legacy cross-calls are not yet formalised as contracts. This is not a complete runtime dependency graph, permission authority, activation system, independent module lifecycle or a generated remote plugin loader. Do not derive runtime loading order from this report until adapters and cycle-breaking are implemented. Future releases will introduce the runtime registry and lifecycle separately. App-series compatibility must be reviewed explicitly at the next series change.

## Embedded runtime inventory (v0.7.123)

The existing build generates validated metadata into the single installer at a dedicated marker pair. Source-sync checks canonical code and generated metadata together before writing. A sixth group, `core.registry`, owns the read-only runtime registry factory. Private to the userscript closure, it exposes immutable snapshot/list/lookup methods, does not register on window, start features, perform requests or allocate timers/listeners. All groups remain source-only and legacy-inline. This is not a complete dependency graph or authority for permissions, loading, activation or disposal. No new user-facing toggles, API permissions, backend changes or dependencies. Runtime lifecycle and adapters require separate validation before activation.

## War preparation source ownership (v0.7.155 candidate)

The `feature.war` manifest adds five canonical regions covering 655 existing
lines of template/equipment, preparation evidence, medical readiness and
workspace rendering. These remain inline at their original execution positions
in the generated installer. See [the module documentation](../../src/features/war/README.md).
The inventory now contains nine source groups and 68 canonical regions. The
installer line count is not a measure of the size of editable source modules:
it must still contain all runtime code for Torn PDA's single-install contract.

## War Room source ownership (v0.7.156 candidate)

Seventeen additional existing War Room slices (2,672 lines) are owned by
`feature.war`, bringing it to 22 canonical sources, and the application catalog
to nine groups / 85 regions. See [war source ownership](../../src/features/war/README.md).
The 153 historical release-summary comments following the userscript metadata
were removed; Git commit history remains intact. Preserve functional metadata,
bundle region markers and code comments used by source/test tooling. Future
release-size optimization must retain the single installer/update URL and
verify the actual optimized executable in browser and PDA, not merely the
readable development source.

## Seasonal and calendar source ownership (v0.7.157 candidate)

The new `feature.events` manifest owns 26 canonical sources (3,989 existing
lines), including the existing event/calendar model, Christmas Town manual
helpers, local journals, collections, backup, sharing, routing, and competition
previews. See [seasonal module documentation](../../src/features/events/README.md).
The catalog now has ten source groups and 111 canonical regions. Legacy
Christmas region comments are retained for source fixtures; executable behavior,
permission fences, official-event timing, gameplay and install path are unchanged.

## Competition source ownership (v0.7.161 candidate)

The `feature.competitions` manifest owns five canonical source regions (641
existing lines): model, presentation, home, ranked policy and workspace. See
[competition module documentation](../../src/features/competitions/README.md).
The inventory contains 14 source groups and 125 canonical regions. The existing
seasonal preview remains in place; no runtime loading or feature behavior changes.
The compact production installer is regenerated from the readable assembly.

## War history and intelligence source ownership (v0.7.162 candidate)

Six more `feature.war` source regions (589 existing lines) own strategic
war metrics and workspace, historical metrics/comparisons, completed-war archive
and war intelligence. The inventory contains 14 groups and 131 canonical regions.
All existing execution positions, evidence requirements and permissions remain unchanged.

## Player intelligence source ownership (v0.7.163 candidate)

The new `feature.combat` manifest owns ten canonical regions (535 existing
lines) for profile state, evidence, FFScouter access/activity, assessment,
overview, navigation, workspace and profile sync. Inventory: 15 groups and 141
canonical regions. Shared member stylesheet remains in place; execution order,
visibility, permissions and API request behavior are unchanged.

## Activity and leadership reporting source ownership (v0.7.164 candidate)

Eight additional `feature.analytics` regions (646 lines) own development evidence,
personal logs and reports, roster models and activity comparisons, and leadership
summaries. Inventory: 15 groups / 149 regions. Original scope, privacy, API calls,
and evidence coverage remain unchanged.

## Development and leadership dashboard source ownership (v0.7.165 candidate)

Nine more regions (512 existing lines) extend `feature.analytics` and
`feature.dashboard` with development summaries, weekly progress, faction reports,
collector health, leadership home and member coaching. Inventory: 15 groups / 158
canonical regions. Execution order, access, evidence and request behavior unchanged.

## Administration and core data source ownership (v0.7.166 candidate)

Seven existing regions (504 lines) are owned by `feature.administration`
(case and leadership management) and `core.data` (verified reads and cache
services). Inventory: 17 groups / 165 regions. Existing access envelopes,
cache scoping, permission checks, mutation confirmations and request lifecycle
remain untouched. This is source ownership only, not independent runtime loading.

## Core API and connection source ownership (v0.7.167 candidate)

Nine existing regions (454 lines) are owned by `core.api` (Torn and Worker
transport, metrics, request budget, cache/coalescing, priority) and
`core.connection` (recognition, session authority, and cleanup). Inventory:
19 groups / 174 regions. Existing authentication, credential handling, limits,
consent, priority and request lifecycle are unchanged. Source ownership only.

## Shell and personal resources source ownership (v0.7.168 candidate)

Fourteen existing source regions (459 lines) add `ui.shell` and
`feature.personal` and extend `feature.war`. The launcher, status bar,
conditional shortcuts, status polling, header, phase displays, native energy
observations and personal resource views retain exact execution positions.
Inventory: 21 groups / 188 regions. Shared styling and war-advice policy remain
in their existing positions; no behavior, layout, request or access changes.

## Remaining war, connection and dashboard source ownership (v0.7.169 candidate)

Fourteen regions (441 existing lines) extend six existing modules: war
advice and legacy order reading, public reference data, connection state and
resume, API cooldown, dashboard notices, and Christmas enrolment preview.
Inventory: 21 groups / 202 regions. Exact original order and behavior preserved;
no feature activation, new data collection, automated actions or authority changes.

## Legacy workspace and shared UI source ownership (v0.7.170 candidate)

Ten source regions (616 existing lines) extend navigation, workspace and
shell ownership. The verified legacy dispatcher remains intact; section state,
permissions, category grouping, charts, table wrapper, host and accessible focus
handling retain original order and behavior. Inventory: 21 groups / 212 regions.
No stylesheet edits, request changes or independent runtime activation.

## Legacy stylesheet source ownership (v0.7.171 candidate)

Thirteen complete existing stylesheet assignment regions (595 lines) add
`ui.legacy-styles` for compact workspace, role hierarchy, operations, member
and profile presentation. They preserve the original CSS values, insertion order
and cascade; no redesign or removal of rules. The existing separately generated
design-system source remains untouched. Inventory: 22 groups / 225 regions.

## Native combat and telemetry source ownership (v0.7.172 candidate)

26 canonical regions (1441 existing lines) extend combat, war, navigation and shell with FFScouter estimates and badge layout, native and shared telemetry, read-only observation models, display-only caches and resume, chain/hospital clocks, and finish forecasts. Existing original text, execution position, permissions, privacy, polling and visual behavior are unchanged. Inventory: 22 groups / 251 regions.

## Remaining native combat and presentation source ownership (v0.7.173 candidate)

39 canonical regions (1489 existing lines) extend combat, war and legacy presentation ownership with native roster, permission-scoped observation, personal history, display rendering, DOM observers, and existing styles. Existing original text, execution position, permissions, privacy, polling and visual behavior are unchanged. Inventory: 22 groups / 290 regions.

## Boot and compact workspace source ownership (v0.7.174 candidate)

32 canonical regions (740 existing lines) extend shell and legacy presentation ownership with base styles, compact workspace overrides and startup lifecycle. The generated design system stays under its separate source sync and is not duplicated. Existing original text, execution position, permissions, privacy, polling and visual behavior are unchanged. Inventory: 22 groups / 322 regions.

## Final residual source ownership (v0.7.175 candidate)

13 canonical regions (86 existing lines) close the remaining ordinary code gaps with shared state, presentation, permission-scoped archive and settings routes, and small UI helpers. The generated design system stays under its separate source sync and is not duplicated. Existing original text, execution position, permissions, privacy, polling and visual behavior are unchanged. Inventory: 22 groups / 335 regions.

### Source ownership completion

`node development/source-ownership-audit.cjs` checks all canonical region boundaries and both independent generated sections. It rejects repeated, overlapping or missing boundaries and executable lines outside the explicit installer envelope. Regression tests cover unexpected source and boundary failures.

The readable assembly has 335 canonical regions covering 22,677 lines, 465 independently generated design-system lines, one generated catalog line, 674 ownership boundary lines, 12 intentional bootstrap lines and 63 remaining metadata, blank or comment-only lines. No unowned implementation lines remain according to the line-level audit. This is source ownership, not a claim that the standalone install artifact dynamically loads modules: the validated compact installer continues to embed the full assembly for offline, Tampermonkey and PDA compatibility. Deliberate changes to bootstrap configuration or entry wiring must update the explicit ownership envelope in the same reviewed change.

### Guarded distribution compression (v0.7.176 candidate)

The compact builder now enables standard Terser compression with unsafe transforms, assumed-pure getters, console/debugger removal and top-level rewriting disabled; function/class names, function arity, property names, userscript metadata and ASCII compatibility remain preserved. This is a build-only change: the readable implementation is unchanged apart from release/catalog version values. It retains the full standalone executable and the previous rollback release. The guarded candidate is 1,948,102 bytes / 1,749 lines versus the previous 2,091,511 bytes / 1,880 lines (143,409 bytes saved, 6.86%). Default compression was slightly smaller but did not explicitly preserve the additional observable behaviour constraints.

Three executable differential tests compare the new compact output with the readable input, covering accessor side effects, exception and async order, function/class identity and arity, actual scope/expiry/read-only navigation-cache handling and actual opposing-faction combat evidence. Exact-head regression, deterministic parity, and the existing offline compact Chromium fixtures at 320, 390 and 1280 pixels remain required before publication. Production optimisation must not introduce runtime fetches, dependencies, compressed-code evaluators, or split-module loading.

### Distributed stylesheet revision-note cleanup (v0.7.177 candidate)

Use pinned build-only Acorn (already present in the lock through Terser) to identify direct, static `textContent` writes to known boot-created stylesheet elements. Remove only non-license comments between complete rule groups, retaining all other CSS bytes. Dynamic, nested, nonstyle, ambiguous/partial fragments, selector/declaration comments, escapes, URL-like content, license and mapping comments remain untouched. Readable source keeps all developer context. The existing guarded Terser profile and standalone runtime contract are unchanged.

Candidate: 68 comments removed from 67 static stylesheet fragments, compact 1,942,486 bytes versus 1,948,102 bytes (5,616 bytes / 0.29% saved), 1,749 lines. Two and three guarded compression passes saved only 1,722 and 1,880 bytes respectively on v0.7.176; keep one pass rather than doubling build cost for such a small reduction. Five new installer tests cover exact-byte cleanup, ambiguous input fail-closed behavior, scoped executable DOM-mock writes, and actual canonical-source normalization/idempotence. Release remains subject to complete exact-head regression, deterministic output, offline compact Chromium preview and independent review.

### Shared readiness and seasonal presentation (v0.7.178 candidate)

Two canonical helper regions raise the owned source inventory from 335 to 337. Seven identical war-readiness lifecycle predicates and 20 repeated war/seasonal display formatters or metric-tile implementations now refer to shared functions. All distinct permission gates and request/retry/disposal schedules remain in their original callers; no new backend or runtime dependencies. The readable assembly shrinks by 1,731 bytes and the deterministic standalone installer by 2,178 bytes to 1,940,308 bytes / 1,745 lines. Four new executable tests compare the guard, short-circuit order, formatting and caller binding against legacy behavior. Exact-head CI, compact browser preview and independent review remain required.

### Shared runtime utilities (v0.7.179 candidate)

Consolidates 24 call sites across 19 existing canonical source regions without changing the 337-region inventory. Shared seasonal checks preserve caller scope, current account, event year and specific editing/connection gates; JSON reads preserve local keys and fallbacks. The two module integration gym foreground predicates share one implementation. Both personal gym log paths now share gain evidence normalization while their respective row-ID checks, deduplication, range, and unknown handling remain separate. Permission-filtered navigation grouping, resource item valuation, and personal OC estimated currency display reuse equivalent helpers. No new data collection, network requests, permissions or loading. Explicit game-specific eligibility gates and generated runtimes remain separate.

Six new regressions cover caller wiring and exact short-circuit checks, JSON fallback errors/zero, gym foreground and log evidence, permission-filtered grouping, and resource/OC presentation. Readable source shrinks by 854 bytes; standalone installer shrinks by 626 bytes to 1,939,682 bytes / 1,744 lines. Exact-head regression, deterministic compact browser preview and independent review remain required before release.

### Lossless static stylesheet packing (v0.7.180 candidate)

The development-only compact builder now substitutes repeated literal CSS tokens with a short local dictionary code in direct static stylesheet assignments inside the known userscript boot block. The generated private decoder restores every normalized CSS string synchronously immediately before assignment. The builder verifies every fragment round-trips and only emits a smaller valid program. No CSS rule, selector, declaration, property, whitespace, cascade, write order or computed value is changed relative to the previous comment-normalized input. No external resource, dynamic loading, runtime dependency, eval, or new permission is introduced. Dynamic/template-interpolated or nested writes, unknown DOM helpers, marker-bearing strings and reserved-helper collisions opt out. Readable source is unchanged except the release/catalog version; ownership stays at 337 canonical regions.

197 stylesheet fragments (458,835 decoded characters) use 59 dictionary entries. Packed literals are 285,571 characters, a 173,264-character reduction before boilerplate and final minification. The deterministic production installer is 1,771,697 bytes / 1,734 lines versus 1,939,682 bytes / 1,744 lines in v0.7.179 (167,985 bytes saved, 8.66%). Four new compact tests verify exact reconstruction, scope/marker/dynamic fallback, runtime assignment and append order, and byte-identical decoded sequences in the actual emitted installer. Full local regressions: 714 source plus 17 installer tests. In a local Node-only decode microbenchmark the 197 fragments reconstructed in approximately 4–19 ms; this is not a browser or PDA startup timing measurement. Exact-head CI, offline compact Chromium preview, independent review and subsequent real-device testing remain required.

### Reusable workspace metric and evidence blocks (v0.7.181 candidate)

21 existing plain metric tile construction sites across 13 feature source regions now use the shared compact metric renderer, retaining their original tags, classes, literal values and mutable value nodes. Three further feature regions reuse the existing definition-list renderer with their original workspace class. The feature-specific interactive metric card, evidence interpretation and input/permission gates are unchanged. Ownership remains at 337 regions; no backend, request, storage or CSS changes. Compact distribution: 1,770,079 bytes (1,618 bytes smaller than v0.7.180). Validation includes exact-head source and compact regression, parity checks and offline browser fixtures; physical Torn PDA acceptance remains pending.

### Reusable heading and action rows (v0.7.182 candidate)

36 legacy heading rows and 15 compact action/filter containers across 31 feature source regions now reuse the shared workspace control source. Retained heading tags, exact class strings, caller-owned controls, accessibility attributes and handler ordering. Existing toolbar/subnavigation presentation and isolated baseline-renderer contracts are unchanged. No CSS, API, permissions, storage or lifecycle changes; inventory remains 337 regions. Deterministic compact installer: 1,769,264 bytes, 815 bytes smaller than v0.7.181. Physical Torn PDA acceptance remains pending.

### Reusable status notices and evidence indicators (v0.7.183 candidate)

51 live-region notice constructions, 14 text/class updates and 9 inline evidence/status indicators across 36 feature source regions now reuse the shared workspace status source. Retained DOM node identity, heading/tag/class distinctions, explicitly polite live attributes only where present previously, caller-selected tone, text and status decisions; no changes to CSS, permission gates, refresh, transport or gameplay. Existing isolated Casino/settings and legacy controls retain their contracts. Inventory remains 337 regions. Deterministic installer 1,767,430 bytes, 1,834 bytes smaller than v0.7.182. Physical Torn PDA validation remains pending.

### Reusable action buttons and pressed states (v0.7.184 candidate)

43 existing 44px minimum-height button creations, 50 existing pressed-state updates and five labelled/icon actions (including the shared status retry) use the central workspace control helpers. The existing button factory, exact style and attribute values, original handlers, event/trust checks, permissions, disabled state, icon ordering and caller-owned selection remain intact. No CSS, data, API, navigation or gameplay changes; native Torn controls and baseline-isolated toolbar/section-error controls left unchanged. Ownership remains 337 regions. Deterministic installer 1,765,760 bytes, 1,670 bytes smaller than v0.7.183. Physical Torn PDA acceptance pending.

### Reusable input and dropdown controls (v0.7.185 candidate)

56 typed inputs and 40 labelled dropdowns across 42 feature files use shared workspace factories. Existing native controls, values, options, validation constraints, access checks, event handlers and storage remain caller-owned. No CSS or lifecycle changes. Inventory remains 337 regions. Deterministic installer 1,763,993 bytes, 1,767 bytes smaller than v0.7.184. Physical Torn PDA acceptance pending.

### Reusable native expandable panels (v0.7.186 candidate)

64 existing native detail/summary pairs across 34 feature files reuse the expandable-row source. Preserves summary markup, classes and child order; no implicit open-state changes, toggle handlers, lazy rendering, access or transport changes. Dynamic and interactive summaries remain caller-owned. Inventory remains 337 regions. Deterministic installer 1,762,401 bytes, 1,592 bytes smaller than v0.7.185. Physical Torn PDA acceptance pending.

### Shared ordinary table layout (v0.7.187 candidate)

20 native table constructors, 20 header-row constructions and 10 scoped-column initialisations across 14 feature/navigation files use shared helpers. Two isolated evidence renderers retain their constructors but adopt the same common class, so all 22 ordinary native tables share the presentation. The opt-in design-system table shares the base class; the existing graphite table palette extends to ordinary workspace tables, with fixed/scrollable widths, sorting, row selection and evidence semantics preserved. Native Torn tables, print report layouts and the FFScouter heatmap remain isolated. Browser fixtures compare shared table header/row colours and verify report/native exclusions. Inventory remains 337 regions. Deterministic installer 1,763,246 bytes (+845 versus v0.7.186, for shared styling). Physical Torn PDA acceptance pending.

### Shared table controls and neutral workspace surfaces (v0.7.188 candidate)

Three existing sortable table render paths share arrow and ARIA state; eight search inputs and seven filter groups adopt common styling without altering local filtering, sorting, permissions or dispatch. Load-more controls show the actual increment, including 20/15-row specialised increments; session history pager shares the touch styling. 36 existing shared heading rows gain a neutral presentation marker; the feature canvas, neutral generic cards, nested surfaces and workspace toolbar headings use common graphite typography and spacing. Existing specialist card rules, semantic colours, reports and native Torn remain isolated. Responsive fixtures verify heading size, neutral/nested backgrounds, explicit background preservation, selected filter tone and minimum control height. Inventory 337 regions. Deterministic installer 1,765,412 bytes (+2,166 versus v0.7.187 for shared styling and controls). Physical Torn PDA acceptance pending.

### Shared card and action construction (v0.7.189 candidate)

92 ordinary neutral cards across 31 feature files use `fsSurfaceCard`, preserving exact div/section/article tags, class and parent. Four neutral sites in isolated analytics evidence renderers retain original constructors; existing specialist cards remain separate. Both decorative navigation/control SVG paths use shared stroke construction (original paths, weights and accessibility retained). Existing 15 action groups and 48 action/touch button sites gain common responsive action spacing, 44px minimum height, 16px inline control icons and right-aligned toolbar actions. Native Torn, status colours, explicit handlers, permissions and data unchanged. Responsive fixtures verify flex wrapping, icon dimensions, toolbar alignment and touch height. Inventory 337 regions. Deterministic installer 1,765,533 bytes (+121 versus v0.7.188). Physical Torn PDA acceptance pending.

### Shared data visuals (v0.7.190 candidate)

21 native progress constructions across 15 event and war files share `fsProgressBar`; one journal trend bar uses the same class directly; values, labels, explicit semantic accents and hidden states are caller-owned. Standard progress height, wrapping legends, chart axis spacing and metric numeral alignment apply only to workspace visual surfaces. Existing chart gaps/missing stripes remain unchanged; isolated analytics, stacking-command and manual overlay paths retain their native constructors. Responsive fixtures verify zero readings, hidden progress, explicit semantic accents and heights, wrapping legend and missing stripe. Inventory 337 regions. Deterministic installer 1,766,772 bytes (+1,239 versus v0.7.189 for visual CSS). Physical Torn PDA acceptance pending.

### Shared scan lists and feedback (v0.7.191 candidate)

25 scan containers, rows and headings across 10 feature files share `fsScanSurface`, preserving tag, class, caller-owned expansion, member links and evidence stripe. Neutral graphite background and alternate/open row tones, wrapping member identities and aligned status/loading surfaces; explicit backgrounds, status-tagged rows and attendance presentation retain priority. Isolated analytics and stacking renderers retain constructors. No new requests, avatar data or permission changes. Responsive browser fixture verifies ordinary, alternate and expanded row backgrounds, evidence stripe, wrapping, explicit background and live-region semantics. Inventory 337 regions. Deterministic installer 1,768,370 bytes (+1,598 versus v0.7.190). Physical Torn PDA acceptance pending.

### Shared overlay chrome and notification feedback (v0.7.192 candidate)

The five common overlay entry points share an accessible heading/Close component; search/related results share a reusable button layout with caller-owned route admission. Notification cards share explicit priority/read metadata and four loading, empty, saving and error announcements. Graphite overlay/summary backgrounds, wrapping and focus treatment preserve existing priority colours. Native synchronous confirmations, native title tooltips, native combat popup and event overlay lifecycle remain independent. Browser fixture verifies responsive overlay wrapping, background, close target and underlying workspace restoration. Inventory 337 regions. Deterministic installer 1,769,656 bytes (+1,286 versus v0.7.191). Physical Torn PDA acceptance pending.

### Workspace CSS token consolidation (v0.7.193 candidate)

One open-panel palette declaration owns all 11 existing legacy workspace tokens, replacing 22 historical declarations with the effective final values. Removed 27 proven superseded/identical unconditional same-selector declarations and migrated 32 scoped literal colour usages plus 183 redundant scoped token fallbacks. Retained media queries, detached profile/print fallback context, design-system pilot tokens, status/evidence colours and specialist native geometry. Runtime functionality unchanged; source and browser fixtures verify unique token definitions and exact computed values at responsive widths. Inventory 337 regions. Deterministic installer 1,767,997 bytes (-1,659 versus v0.7.192). Physical Torn PDA acceptance pending.

### Workspace layout tokens (v0.7.194 candidate)

Added 23 fixed-value spacing, radius, font, line-height and touch tokens to the canonical workspace palette. 633 existing declarations reference the scale across three typography passes (248 typography, 74 feature polish, 311 final polish). Literal dimensions and computed appearance retained; native/print/profile and special geometry remain independent, CSS media queries unchanged pending boundary audit. This improves maintainability at a small distribution cost. Browser fixtures assert all 23 computed tokens and existing responsive geometry/touch checks. Inventory 337 regions. Deterministic installer 1,773,678 bytes (+5,681 versus v0.7.193). Physical Torn PDA acceptance pending.

### Responsive, legacy and accessibility close-out (v0.7.195 candidate)

Combined final three planned UI passes: complementary 560/720/760 thresholds retain the existing integer branches and cover fractional widths; 14 superseded declarations removed from the shared typography sheets; shared layout width/wrapping, local table scrolling and low-specificity keyboard-focus safeguards apply only to the open workspace. Browser gate adds 28 viewport widths, navigation/quick tool/directory/desktop column transitions, long labels, minimum touch sizes, hidden controls and keyboard-visible table scrolling. Unit test verifies the actual overlay lifecycle restores focus across replacements. Existing semantic, reduced-motion and native-scope checks remain. Inventory 337 regions. Deterministic installer 1,774,410 bytes (+732 versus v0.7.194). Offline verification does not replace physical Torn PDA acceptance; next priority functional validation, not further speculative UI passes.
