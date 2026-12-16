# Shared workspace UI sources

`overlay.js` owns the existing overlay creation, accessible heading/region, close control and initial focus. Closing, focus restoration and owner reset remain in `src/core/navigation/route-policy.js`; the existing shared overlay state and navigation contract are unchanged. `status.js` owns existing accessible loading, empty, error and retry feedback. `member-preview.js` owns authorised member links and the existing profile preview flow, including identity checks, permission filtering, session/owner/overlay response guards and retry/full-profile navigation. The preview is not a generic unauthorised player lookup.

These are canonical in-place sources in the existing userscript closure, not independent runtime modules. No new requests, permissions, dependencies, styling or backend changes. After editing, run `node development/sync-feature-sources.cjs --write`, `node development/sync-feature-sources.cjs` and `node --test development/ui-feature-source-sync.test.cjs`. The installed artifact remains `FactionStaxx.user.js`. Future shared UI lifecycle and design-system work follows #156 and #107.

## Presentation primitives (v0.7.121)

- `icons.js`: existing navigation and control SVG paths and renderers; no icon redesign.
- `search-control.js`: existing accessible search wrapper, clear action and input listener.
- `loading-feedback.js`: existing loading skeletons and empty states; distinct from the previously extracted workspace status feedback.
- `metric-cards.js`: shared metric card markup and existing featureCard wrapper.
- `readable-content.js`: explanatory disclosures, notes, metrics and focus rows.
- `workspace-controls.js`: toolbars, refresh controls, tab selection, subnavigation and busy-state presentation.

The six regions remain in their original lexical positions, with existing callers, event behavior, accessibility and styles unchanged. No new runtime APIs or lifecycle guarantees are introduced. The existing design-system roadmap governs future consolidation.

## View state and interaction helpers (v0.7.122)

- `view-state.js`: existing in-memory view preferences, scoped by verified access signature, connection epoch and war ID, with the same 24-entry bound and reset behavior. No response payloads, credentials or DOM nodes.
- `filter-controls.js`: existing select restoration, filter listeners and debounced search with connected/fresh checks.
- `expandable-rows.js`: existing expanded-row state, incremental row display and lazy detail construction.
- `workspace-error.js`: existing accessible section error and retry control.

These regions retain their original lexical positions, callers, storage scope and event timing. This extraction does not add persistent storage, alter timer cleanup or establish independent module lifecycle guarantees.

## Legacy workspace and shared UI source ownership (v0.7.170)

- `formatters.js`: Existing number and timestamp display formats.
- `legacy-visual-components.js`: Shared evidence charts, bars and player details.
- `mobile-table-wrapper.js`: Existing accessible scrolling table wrapper.

Existing source-only inline code in original lexical positions. Access, refresh, rendering, focus, navigation and request behavior unchanged. No new lifecycle or runtime loading. Shared styles retained separately.

## Final residual source ownership (v0.7.175)

- `operation-chart-helpers.js`: Existing operation metric and evidence-chart helpers.
- `period-buttons.js`: Existing accessible reporting period controls.

All existing execution positions, private key handling, request cadence, read-only evidence, display cache limitations and permissions are preserved. Source-only ownership; no new loading, automation or data collection.

## Reusable metric and evidence blocks (v0.7.181)

- `metric-cards.js`: `fsPlainMetricValue` centralises the existing plain compact tile markup used by 21 War, Medical and Christmas rendering sites. It returns the actual value node for live painting and preserves the optional number class. The existing richer interactive metric card remains unchanged.
- `readable-content.js`: `fsReadableMetrics` accepts the existing workspace grid class, unifying member profile facts, competition challenge/scoring and comparative evidence while keeping their semantic definition-list markup and display tones.

No new styling, UI controls, request paths, permission changes or data inference. Both zero and explicit unknown values retain their existing presentation. Regression fixtures exercise legacy markup equality and live-value updates, evidence ordering, class variants and production wiring.

## Reusable heading and action blocks (v0.7.182)

`workspace-controls.js` now owns `fsHeadingRow` (36 existing heading/label rows) and `fsActionGroup` (15 existing compact action/filter containers). These preserve the existing tag hierarchy, class names, child order and caller-defined controls and accessibility attributes. The richer `fsToolbar` and `fsSubnav` retain their existing independent contracts. Existing isolated renderers whose baseline fixtures do not load these primitives deliberately remain unchanged for now. No CSS, permissions, event handlers, API activity, navigation or runtime-loading changes.

## Reusable status, warning and evidence indicators (v0.7.183)

`status.js` now provides `fsStatusNotice` for 51 existing live-region notices, `fsPaintStatusNotice` for 14 existing text/class updates, and `fsStatusIndicator` for 9 inline status/evidence labels. The helpers return the original DOM node shape, retain the existing role and explicit live-region attributes, and leave status classification, unknown labels, tone decisions, refresh and authorization with the caller. The existing status cards, loading skeletons, error actions, Casino candidate and settings boot notices retain their independent contracts. No CSS, transport, accessibility semantics or gameplay changes.

## Reusable buttons and selected-state controls (v0.7.184)

`workspace-controls.js` now owns `fsTouchButton` (43 existing explicit 44px minimum-height actions), `fsSetPressed` (50 existing pressed-state updates), and `fsActionButton` (five existing labelled, icon refresh and retry actions, including the shared status card). Their callers own activation, eligibility, click handling, disabled and selected state. Existing toolbar and section-error baseline contracts, native Torn controls and selected isolated state fixtures remain unchanged. The helper only recreates prior DOM attributes/styles, without changing appearance, navigation, access, API requests or gameplay.

## Reusable input and dropdown controls (v0.7.185)

`filter-controls.js` provides `fsInputControl` for existing typed input initialisation and `fsLabeledSelect` for existing explicitly labelled dropdowns. Callers continue to own labels beyond the initial dropdown ARIA label, values, limits, options, switch roles, disabled state, validation, persistence, and handlers. Native Torn, settings, Casino and isolated feature fixtures retain their existing contracts. No styling, permission, transport or gameplay changes.

## Reusable native expandable panels (v0.7.186)

`expandable-rows.js` owns `fsDetailPanel` for 64 existing literal-labelled details/summary pairs. It returns the native details element, preserving the first-child summary, exact classes and default collapsed state. The caller owns open/hidden states, dynamic summary content, nested controls, lazy rendering and toggle events. Existing interactive or dynamically labelled summaries, native Torn UI and baseline-isolated fixtures retain their previous construction.

## Shared ordinary table layout (v0.7.187)

`mobile-table-wrapper.js` owns `fsWorkspaceTable`, `fsTableHead` and `fsColumnHeader`. Two isolated evidence renderers retain their constructors. All ordinary native tables use the common `fs-workspace-table` class while preserving their old classes, table semantics, caller-owned columns, sorting, data, evidence and scroll regions. The common graphite header and alternating rows build on the existing table palette. Specialist fixed-width columns, selected-row indicators, sticky columns and inline evidence retain their existing rules. The opt-in design-system table also uses the common class; print-oriented report tables and the FFScouter heatmap retain their specialist appearance. No native Torn tables are styled by the shared class.

## Shared table interactions and neutral surfaces (v0.7.188)

`fsPaintTableSort` gives the roster, activity and strategic tables the same ascending/descending arrows and ARIA sort state, retaining their distinct caller-owned comparator and selection logic. `fsMarkTableControls` and the shared search class unify existing filter/search toolbars without attaching handlers or changing values. `fsMoreRows` accepts the caller's actual increment; contribution, completed wars and opponent history now use the correct 20/15-row step. Existing event journal pagination uses the shared touch layout.

Shared heading rows are marked without changing their HTML tag, existing classes, order or event handlers. Neutral feature canvas and plain cards use the graphite palette and consistent spacing; nested neutral cards share the raised shade. Specialist layout rules retain priority, explicitly coloured or status-tagged cards are excluded, and native Torn is not styled.

## Shared card and action construction (v0.7.189)

`fsSurfaceCard` in `metric-cards.js` now constructs 92 ordinary neutral cards (div/section/article) with their original class and parent ownership. Specialist cards, interactive metric cards, native Torn UI, settings/Casino and isolated evidence renderers maintain their independent contracts. Neutral cards retain the graphite padding/borders from v0.7.188.

`fsStrokeIcon` in `icons.js` is the shared decorative SVG creation path for navigation and controls, preserving existing path data, stroke weight, accessible label placement and icons' unknown-key no-op behavior. The action group and button helpers mark their existing native elements for the common responsive action spacing, 44px button minimum, 16px inline control icon, and right-aligned toolbar actions. Explicit tones, caller classes, handlers, state and specialist geometry remain unchanged.

## Shared data visuals (v0.7.190)

`fsProgressBar` constructs native progress elements for 21 event and war workspace sites across 15 files; one journal trend bar retains its constructor and uses the same class. Callers still own maximum, value, label, visibility, and semantic accent colour; a zero reading is not missing evidence. Common legends wrap with consistent spacing and text, progress defaults to a 10px track, and chart axes and metrics use tabular numerals. Explicit specialist sizing and colours remain intact. Isolated analytics, stacking-command and manual event renderers retain their constructors. Existing chart gap and missing-evidence stripe calculations are unchanged.

## Shared scan lists and feedback (v0.7.191)

`fsScanSurface` constructs 25 existing scan containers, rows and headings across 10 war, dashboard and OC files. Its contract preserves the original tags, classes and child/order ownership; the caller controls expandable state, identity links and evidence colours. Ordinary scan rows now use the neutral graphite surface with alternate/open row tones while retaining the leading evidence stripe. Long identities wrap without truncation. Explicit backgrounds, status-tagged surfaces and attendance rows retain their specialist presentation. Loading and empty/status feedback shares the neutral spacing baseline without altering roles, text, refresh schedules or permission state. Isolated analytics and stacking command renderers keep their constructors and share the CSS where eligible. No avatar requests or new member data are introduced.

## Shared overlay chrome and notification feedback (v0.7.192)

`fsOverlayHeading` owns the accessible heading and Close button for the common workspace overlay (All tools, Related workspaces, Member preview, Action Centre and Notification Centre). The existing overlay open/close lifecycle owns focus and restoration. `fsOverlayResult` supplies the existing search and related-workspace result rows without changing route admission, activation or selected state. `fsNotificationCard` supplies the notification card and its caller-provided read/priority state, copy and metadata. `fsOverlayFeedback` supplies four inbox feedback paths with polite status or urgent error announcements; no focus moves, polling changes or new network calls. The overlay and notification summary adopt the graphite palette with wrapping and focus treatment, while priority stripes and active search result semantics stay intact. Existing browser-native confirmations and tooltips remain native; page-mounted combat popups and event overlays retain separate geometry and lifecycle.
