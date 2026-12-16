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
