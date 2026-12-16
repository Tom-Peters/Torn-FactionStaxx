# Faction resources

Legacy-inline source-only ownership for 175 existing lines in v0.7.158.

- `resource-model.js`: Faction resource valuation and comparisons.
- `resource-workspace.js`: Faction resource workspace.

The original closure bindings, execution order, permission and freshness checks, request paths, data ownership, UI behavior and timing remain unchanged. This is not independent runtime activation, a new capability, new data collection, or automated gameplay.

## Validation

Run `node development/sync-feature-sources.cjs`, `node development/sync-ui-design-system.cjs`, `node --test development/ui-feature-source-sync.test.cjs` and `node --test tests/*.test.cjs`. Require exact-head responsive Chromium and independent review before release. Physical PDA acceptance is separate.

## Roadmap

Later #156 work will isolate lifecycle and shared services without changing permission boundaries. No additional feature scope in this extraction.
