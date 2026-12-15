# Attack Assistant — isolated v0.8.0 candidate

Feature scope: #99, programme #102, architecture #156. This is an independently written preparation fixture inspired by the original Faction War Assistant 1.3.19 and Chain Assistant 1.5.3 by erebos_styx. No upstream implementation copied, no upstream credentials or namespace imported. Original code redistribution permission/license must be checked before any direct reuse. No real-name attribution in FS. Do not merge into production until the v0.7.x gate and approved v0.8 sequencing permit.

## Evidence and parity
| Original behaviour | FS reuse / implementation plan |
|---|---|
| War prepared opponents, up to five, continuous manual next target | Existing fsPersonalQueue, fsNativePlanSelection, fsSharedWarDecision; candidate consumes ordered, verified eligible rows; no separate war ranking or polls |
| Chain, respect, mugging and overseas discovery | New mode-specific provider adapters using permitted visible/native and shared evidence; not implemented here; preserve source ordering and validate defaults with owner |
| Own/allied exclusions and target availability | Shared authorization, relationship/status/location, reservation and exclusion adapters; fail closed in candidate |
| Previous combat results, avoid losses | fsPersonalAttackRows/fsPersonalFightSummary and account-scoped history; no inference from page navigation |
| Chain urgency | fsNativeChainAdvice and existing chain bar, not duplicate timer |
| Medical cooldown, travel / pre-med-out preparation | Existing medical readiness and shared stock; future advisory adapter, actual perks/capacity and uncertainty; no item use. Candidate currently only queues confirmed available targets; upcoming/preparation separate later |
| Retaliation and orders | Existing FS/CoreStaxx order and alert services; candidate checks war order and retaliation expiry; priority/order routing adapter still required |
| Shared power, persistent overlay, per-mode settings | FS module preference policy, context manager, resource scope, shared UI workspace; no legacy hub import; future compact collapsible mobile-safe panel |
| Source diagnostics, request limits, history | Shared scheduling/cache/error UI; candidate is synchronous and has no requests, timers, storage, navigation or DOM |
| Mug results | Distinguish confirmed wins, actual known mug amount and unknown; no cash prediction guarantee; results adapter future |

## Boundary
`plan.cjs` is a pure, disconnected data contract prototype. It does not query Torn, open attack pages, issue reservations or interpret raw API responses. No registration under src: current source catalog accepts only canonical registered generated sources. The candidate stays under development until v0.8 manifest and adapters are ready. Default disabled; permission proof mandatory. All timestamps are milliseconds, FF is player-relative, limits are injected from shared freshness policy (no live TTL chosen), IDs are positive safe integers, unknown fields fail closed. Row order is the already-authorized provider's order, including any leadership priority; this candidate does not invent assignments. Reservations require authoritative explicit unblocked evidence; integration may need a defined not-applicable policy where supported. Queue size 1–5. Personal history requires matching actor and target and confirmed result. A verified prior win softens hard-target warning but never overrides configured FF range. No live gameplay or feature flag changes.

## Integration sequence
1. Confirm policy/permissions, rules, and exact mode defaults and upstream parity (including source licensing if copying).
2. Map current shared services into a normalized adapter contract; use one scheduler, no independent API keys or polling. Account switch cancels old evidence; history remains private. Verify actual permissions, consent and source provenance.
3. Add contextual persistent compact UI and module preference lifecycle; manual attack links only, manual finishing actions; show unavailable/stale/error state; no competing war engine. No automatic gameplay.
4. Add mode-specific discovery/ranking, actual fight outcome reconciliation, medical reserves, retaliation/order routing, upcoming preparation and optional shared reservations via CoreStaxx. Recheck availability before recommendation; server enforces atomic claims where enabled.
5. Register canonical module at v0.8, deterministic bundle, exact-head regression, browser + physical PDA verification, author trial, rollback. Credit erebos_styx discreetly in UI/release notes; verify profile ID before linking.

Tests: `node --test tests/attack-assistant-preparation.test.cjs`. Fixture-only, not integration or device evidence. No production version bump or installer modification.

## Owner-approved quick action (15 December 2026)

- Register one contextual Next Opponent action in the existing FS top bar, visible across Torn including combat, not another floating widget. Single tap opens the native attack page only after an explicit user click; long press and desktop context menu open the assistant controls; provide an accessible alternative to long press.
- Auto-select War while an active ranked war is confirmed and restore the saved personal mode afterwards. Never overwrite the preferred mode with temporary War or Retaliation. Unknown/stale war state must not be interpreted as ended.
- Display active queue count and next target's personal FF. Provide explicit skip (no navigation); skip only the currently presented recommendation, scoped to account and mode, with bounded expiry. Duration is a caller-provided setting, not a chosen live default.
- Prioritise eligible retaliation with a red hospital icon and accessible 'Hospitalise manually' hint. Use a fresh eligible retaliation plan; do not override a leadership hold or missing war order. Returning to the previous queue happens when the confirmed opportunity is gone or skipped; no auto-finishing.
- While a fight is underway continue preparing the next target but do not allow accidental navigation away. Unknown/stale combat state cannot enable navigation. Finished/idle state must be current and account-bound. Re-evaluate from authoritative services on explicit tap, including permission, reservation and freshness; no automatic attacks, finishing actions, or page opens. Actual input adapters, click dispatch, focus/accessibility, layout, lifecycle cleanup and physical PDA validation remain to be implemented.

`top-bar.cjs` is a pure view model and skip-state prototype, using the existing candidate eligibility plan through an injected function. It is not registered, rendered, persisted or deployed. Its 22 fixture checks use a stub plan to verify presentation/priority behavior; integration with actual provider evidence is pending. War/retaliation status, skip duration and evidence windows are supplied by the future shared adapters. Tests: `node --test tests/attack-assistant-top-bar.test.cjs`.

## Owner-approved top bar refinements (15 December 2026)

- Show opponent name only when measured remaining space fits, after reserving existing FS controls, FF, count, separate dropdown and any relevant status icons. Do not shrink other controls to force name visibility; preserve accessible opponent name. Actual responsive measurement and DOM rendering pending.
- User-configurable skip duration, proposed integer minutes 1–1440 (no default selected); scoped to player and mode. Duration applies to new skips, not existing expiry records.
- Optional retaliation vibration where supported, foreground only, deduplicated by authoritative account-scoped opportunity ID until expiry, silent initial baseline/reload and no repeated vibration on polling. Pure policy returns an effect descriptor; no vibration API or device support asserted. Persist bounded per-account dedup state before effect, clear/switch on logout/account change. No effect when permissions, opportunity, priority or freshness fail. If unsupported keep visual hospital indicator. Exact short double-pulse pattern is a proposed default subject to physical PDA checks.
- Leadership assignment uses an additional orders icon only with verified current player, target, war, authority and expiry. Retaliation hospital icon remains primary when both apply; never infer assignment from ordinary recommendations.
- Separate dropdown action provides access to all six modes, settings and skip; selecting a mode changes saved preference, not forced current War/Retaliation. No click-through or automatic navigation. Actual menu, keyboard/touch/focus handling and context integration pending.

`top-bar-presentation.cjs` provides isolated responsive presentation, bounded skip-duration parsing and deduplicated haptic policy. 30 fixture checks; no browser/runtime integration. Tests: `node --test tests/attack-assistant-top-bar-presentation.test.cjs`.

## Owner-requested compact split attack action and outside-RW chain save

- One compact inline action group inside the existing FS top bar, with shared styling and three independently focusable/tappable controls: Next Opponent (including priority retaliation), chain-link Save (outside ranked war), and dropdown. No second floating bar or duplicate chain countdown. Name is first optional content removed; preserve existing FS controls and usable touch areas. At extreme widths use an explicit dropdown fallback rather than overlap, clip or shrink existing controls. Save remains accessible from the dropdown whenever enabled/visible.
- Outside-RW action is separate from normal mode and priority retaliation; it never changes preferred/current mode. Shown during confirmed active ranked war when enabled. Requires current attack order, current active chain, own energy >=25, confirmed idle/finished fight for navigation, and fresh evidence of non-war target faction membership (known factionless allowed). Reject enemy faction, self/allies/unknown, unavailable, stale, reserved and skipped targets using existing candidate chain eligibility; use standard difficulty only and do not opt into harder targets or verified recent losses. No claim of guaranteed victory. Reuse shared chain candidate data and existing scheduler, no extra collector. Show no-ready/hold/checking state without navigation.
- Advisory urgency uses existing confirmed chain expiry; proposed configurable threshold (1–300 seconds, no live default chosen). No auto attack, automatic switch or finishing action. Next click remains war mode. Recheck target, permissions, chain state and reservation at explicit click; stale data must not initiate navigation. The model uses actor-scoped chain context; future adapter must map shared faction chain to verified member context, and distinguish any war-specific rules/bonus behavior before release.
- Pure `chain-save.cjs` policy and width budget model. 27 isolated fixture checks with a stub eligibility plan; the actual FS layout, measurement, menu, settings and CoreStaxx adapters are not mounted. Tests: `node --test tests/attack-assistant-chain-save.test.cjs`. No production changes.
