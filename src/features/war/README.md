# War preparation

Source-only, legacy-inline ownership for existing ranked-war preparation. These files are assembled at their original lexical positions into the single FactionStaxx userscript; no separate installer, runtime activation or new permission is introduced.

| Source | Ownership |
| --- | --- |
| template-model.js | Official template, rules, equipment classification and pan-compliance evidence |
| preparation-service.js | Shared preparation reads/writes, local per-war checklist and equipment monitoring |
| medical-readiness.js | Medical evidence, stock and allocation models, personal medical view |
| medical-workspace.js | Existing permission-gated leadership medical workspace and stock diagnostics |
| preparation-workspace.js | Existing ranked-war preparation UI and readiness access check |

The existing closure supplies verified session/war identity, permissions, Torn/CoreStaxx request adapters, shared UI and cache state. Existing personal and leadership boundaries remain unchanged. The manifest records source ownership, not a complete runtime dependency graph or an independent lifecycle. No requests, polling, cache rules, navigation, consent or game actions have been altered.

## Validation and development

Edit the owning file, then run:

```sh
node development/sync-feature-sources.cjs --write
node development/sync-feature-sources.cjs
node development/sync-ui-design-system.cjs
node --test development/ui-feature-source-sync.test.cjs
node --test tests/*.test.cjs
```

The existing regression suite includes war preparation, equipment/strategy, shared pan stock, shared medical stock, and war medical readiness. Exact-head CI and the responsive Chromium gate remain required before publication. Physical Torn PDA and connected permission acceptance must be recorded separately.

## Changelog and roadmap

- v0.7.155 candidate: 655 existing lines extracted into five canonical files without changing execution order, code or access behaviour.
- Future slices: war roster/targets, contribution views and history, then independent lifecycle/service boundaries under #156 and #102. Do not introduce new war features or change permissions during source extraction.

## War Room source expansion (v0.7.156)

The existing War Room is now also owned by 17 additional focused sources:

| Source | Ownership |
| --- | --- |
| xanax-tracker.js | Faction Xanax distribution and tracker |
| stacking-command.js | Stacking readiness and protection |
| personal-advice.js | Personal queue/advice and command access |
| live-command.js | Live command and evidence diagnostics |
| comparison.js | Opponent comparison |
| enemy-roster.js | Roster availability, timing and presentation |
| matchups.js | Matchup model and workspace |
| activity.js | War activity and hourly evidence |
| opponent-history.js | Completed opponent war results |
| opponent-scouting.js | Scouting coverage and workspace |
| skull-planning.js | Skull workload and planning |
| opening-tactics.js | Opening strategy and tactical windows |
| roll-call.js | Attendance and roll call |
| contribution.js | Contribution and efficiency views |
| target-board.js | Faction target board and personal assignments |
| preparation-dashboard.js | Preparation dashboard and war competition view |
| workspace.js | War Room navigation, resource refresh and lifecycle |

All 2,672 lines retain their original execution positions and closure bindings.
This is source ownership only, not permission, behavior or polling changes.
The production installer remains self-contained.

## Strategic history source expansion (v0.7.162)

Six additional source regions (589 existing lines), preserving original execution positions and existing evidence, access and request behavior:

- `strategic-model.js`: Strategic war metrics and filtering.
- `strategic-workspace.js`: Strategic war workspace.
- `historical-model.js`: Historical war metrics, trend and focus models.
- `historical-comparison.js`: Historical war comparison report.
- `completed-archive.js`: Completed war archive.
- `intelligence.js`: War intelligence workspace.

The installer remains one deterministic compact distribution. No new gameplay, polling, or permissions are introduced.

## War status and native energy (v0.7.168)

Source-only legacy-inline ownership. Original lexical positions, UI, resource reads, permission guards and polling retained. Shared legacy styling left untouched.

- `status-mode.js`: War phase status and stack resource interpretation.
- `native-energy.js`: Native energy parsing and mutation evidence.

Run `node development/sync-feature-sources.cjs --write` and `node development/compact-installer/release-compact.cjs --write` after editing sources. Exact-head regression and browser gates required before release. No new permissions, requests, or automation.

## Shared and remaining source ownership (v0.7.169)

- `advice-context.js`: Existing advice state and context.
- `availability-policy.js`: Existing availability and hold evidence.
- `travel-evidence.js`: Existing verified travel evidence and preferences.
- `shared-decision.js`: Existing shared decision and labels.
- `advice-refresh.js`: Existing evidence-triggered advice refresh.
- `legacy-orders.js`: Existing read-only legacy order view.

Source-only extraction in original lexical positions; existing behavior, authority, privacy, and requests retained. No new automation or permissions. Deterministic compact release regenerated after source sync.

## Native combat and telemetry source ownership (v0.7.172)

- `live-observation-state.js`: Existing live read lanes.
- `official-telemetry-model.js`: Official score, chain and roster parsing.
- `public-roster-reads.js`: Public roster projections and read coordination.
- `shared-live-feed.js`: Verified shared readings and lane freshness.
- `official-telemetry-poll.js`: Existing official and shared telemetry polling.
- `prewar-roster.js`: Preparation and stacking roster reads.
- `shared-public-roster.js`: Shared public roster observation model.
- `display-cache.js`: Display-only war observations and flight cache.
- `display-observations.js`: Existing last-seen and arrival display evidence.
- `effective-roster.js`: Fresh/effective roster merge and clock formatting.
- `native-chain.js`: Read-only native chain clock and API fallback.
- `hospital-radar.js`: Read-only hospital countdown and availability evidence.
- `finish-forecast-model.js`: Existing finish and pace forecast model.
- `finish-forecast-native.js`: Existing native score/finish observations and forecasts.

All existing execution positions, private key handling, request cadence, read-only evidence, display cache limitations and permissions are preserved. Source-only ownership; no new loading, automation or data collection.

## Remaining native combat and presentation source ownership (v0.7.173)

- `country-model.js`: Country and travel-place classification.
- `native-impact-state.js`: Scoped member contribution projection.
- `operational-feed.js`: Shared operational envelope and contribution reads.
- `native-contribution.js`: Native member combat metrics.
- `native-template.js`: War template and manual audit mode.
- `pan-audit-evidence.js`: Existing attack evidence and scoped audit cache.
- `pan-audit-summary.js`: Shared audit summaries and evidence partition.
- `pan-audit-poll.js`: Existing bounded audit read cadence.
- `native-friendly-header.js`: Friendly contribution sorting and roster summary.
- `native-combat-model.js`: Scoped combat state, score, archive and energy presentation.
- `native-combat-poll.js`: Existing native combat feed reads.
- `native-member-feed.js`: Member-safe roster feed and observation.
- `native-enemy-intel.js`: Permission-scoped enemy observations and arrival windows.
- `native-reservations.js`: Already projected claim and protected target display.
- `native-pulse.js`: Observed pulse counts and enemy summary.
- `native-country-groups.js`: Flight countdowns, country grouping and heading updates.

All existing execution positions, private key handling, request cadence, read-only evidence, display cache limitations and permissions are preserved. Source-only ownership; no new loading, automation or data collection.

## Final residual source ownership (v0.7.175)

- `shared-preparation-state.js`: Existing shared-war preparation read state.

All existing execution positions, private key handling, request cadence, read-only evidence, display cache limitations and permissions are preserved. Source-only ownership; no new loading, automation or data collection.

## Shared readiness presentation (v0.7.178)

- `shared-readiness-presentation.js`: Identical visibility/session/war/epoch/readiness checks for seven readiness views and shared number, ratio, TCT timestamp and metric tile formatting. Opponent-specific, command, contribution and preparation-only guards remain separate. Existing callers retain their own refresh, request, serial and disposal logic.
