# Legacy stylesheet source ownership

These files preserve complete existing JavaScript style assignments, including CSS string contents and original DOM insertion and concatenation order. They are source-only in-place assembly, not a redesign, a new CSS loader, or an alternative design system. The canonical generated design-system files in `src/ui` remain independent and unchanged. Existing legacy overrides are preserved until a separate visual audit can reconcile them.

- `compact-base.js`: Compact workspace base and responsive layout.
- `circle-base.js`: Inner Circle base stylesheet.
- `circle-detail.js`: Inner Circle detail stylesheet.
- `circle-reporting.js`: Existing report and comparison styles.
- `shared-hierarchy.js`: Shared hierarchy, role navigation and dashboard density.
- `operations-visual.js`: Comparison, profile and operations visual layer.
- `shared-finishing.js`: Shared finishing, feedback, settings and reports.
- `compact-navigation.js`: Compact navigation and overview layout.
- `member-base.js`: Member stylesheet base.
- `member-workspace.js`: Member workspace and evidence styling.
- `member-detail.js`: Member detail and activity surfaces.
- `member-polish.js`: Existing density, reporting and war presentation overrides.
- `profile-intel.js`: Existing profile intelligence presentation.

Edit source files, run `node development/sync-feature-sources.cjs --write`, then `node development/compact-installer/release-compact.cjs --write`. Require source parity, the existing design-system sync gate and exact-head regression/browser checks before publication. The original stylesheet cascade is preserved exactly.

## Remaining native combat and presentation source ownership (v0.7.173)

- `native-combat.js`: Native roster, status bar and badge styles.
- `native-compact-overrides.js`: Final native compact overrides.
- `workspace-skin.js`: Existing workspace skin and adaptive navigation.
- `workspace-typography.js`: Existing typography, controls and layout.
- `workspace-feature-polish.js`: Existing feature presentation and polish.
- `workspace-final-polish.js`: Final workspace polish and legacy bubble cleanup.
- `christmas-command-centre.js`: Christmas command centre and companion styles.
- `christmas-manual-helper.js`: Manual Christmas helper styles.
- `christmas-manual-tools.js`: Chest, map and key tool styles.
- `christmas-radar.js`: Existing manual radar presentation.
- `christmas-journal.js`: Personal journal and ledger presentation.
- `christmas-collection.js`: Collection and target presentation.

All existing execution positions, private key handling, request cadence, read-only evidence, display cache limitations and permissions are preserved. Source-only ownership; no new loading, automation or data collection.
