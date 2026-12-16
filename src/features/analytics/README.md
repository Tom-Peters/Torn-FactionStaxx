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

## Evidence, activity, and leadership reporting (v0.7.164)

Eight additional canonical source regions (646 existing lines), with the original execution order and existing access, cached evidence, privacy and requests preserved:

- `development-evidence.js`: Development, training coverage and briefing evidence.
- `activity-model.js`: Personal log normalization, activity events and contribution progress.
- `personal-log-service.js`: Personal item and gym log summaries and cache reads.
- `personal-reports.js`: Personal item usage, gains, growth and statistics display.
- `roster-model.js`: Roster metrics, comparators and live values.
- `daily-comparison.js`: Completed-day activity comparison and presentation.
- `roster-activity.js`: Roster activity reporting.
- `leadership-reports.js`: Leadership report summaries and export text.

These are existing reporting functions, not changes to native gym page integration. Regenerate the compact release with `node development/compact-installer/release-compact.cjs --write` after source sync.

## Development and leadership dashboard expansion (v0.7.165)

5 added canonical regions, preserving original execution position and existing access and evidence handling:

- `development-priorities.js`: Development priorities, weekly summary and goals.
- `weekly-progress.js`: Completed-week progress and trend charts.
- `faction-development.js`: Faction gains, efficiency, attention, goals, monthly reporting and plan.
- `member-activity.js`: Member activity dashboard.
- `member-coach.js`: Member coaching, alerts and tomorrow briefing.

No new requests, ranking rules, automated actions, or permissions.

## Final residual source ownership (v0.7.175)

- `captured-hours.js`: Matched activity hours and deduplicated capture counts.

All existing execution positions, private key handling, request cadence, read-only evidence, display cache limitations and permissions are preserved. Source-only ownership; no new loading, automation or data collection.
