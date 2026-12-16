# Development analytics

Legacy-inline source-only ownership for 230 existing lines in v0.7.158.

- `growth-model.js`: Development review model and filtering.
- `leadership-development.js`: Leadership development review.
- `personal-development.js`: Personal development workspace.
- `member-development.js`: Member development workspace.

The original closure bindings, execution order, permission and freshness checks, request paths, data ownership, UI behavior and timing remain unchanged. This is not independent runtime activation, a new capability, new data collection, or automated gameplay.

## Validation

Run `node development/sync-feature-sources.cjs`, `node development/sync-ui-design-system.cjs`, `node --test development/ui-feature-source-sync.test.cjs` and `node --test tests/*.test.cjs`. Require exact-head responsive Chromium and independent review before release. Physical PDA acceptance is separate.

## Roadmap

Later #156 work will isolate lifecycle and shared services without changing permission boundaries. No additional feature scope in this extraction.
