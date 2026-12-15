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
