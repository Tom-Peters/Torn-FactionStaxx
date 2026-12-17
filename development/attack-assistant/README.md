# Attack Assistant — v0.8 integration checkpoint

Independent implementation inspired by erebos_styx (Torn Faction War Assistant and Torn Chain Assistant); thank you to erebos_styx. No upstream source copied. Reconciled feature-specific development sources and standalone tests from PR #192 onto the v0.7.202 baseline. The original divergent PR remains available. This is not a live feature or installer upgrade.

- 783 focused assertions passed using exact current-main shared activation, context, and resource-scope dependencies.
- Existing CoreStaxx companion policy contracts agree on all 41 settings defaults, 215 boundary/invalid-value validation cases and the revisioned write shape in a local cross-repo check.
- Candidate uses explicit manual attack-page links, eligibility/freshness and owner-specific FF, account/session/consent fences, hidden/disabled cleanup, no independent polling and no automated gameplay. The default preference is disabled.
- Retain existing FactionStaxx War Mode as sole authoritative scheduling/data path. No old installer, shared registry changes, generated canonical region or old transport overwritten by this reconciliation.
- Next: reconcile canonical factory/owner/transport into current shell with exact source sync, safe no-op dispatch hooks and manifest; prove current code paths and compact parity. Dedicated server authority, migration readiness, permissions, verified provider evidence, live PDA/desktop and Torn policy verification remain required before activation.

Tracked by #99 and #342. Do not treat passing isolated fixtures as runtime acceptance.

## Dormant installer checkpoint (v0.7.203 candidate)

- PR #356 registers the generated source-only module and reuses existing shell, tactical refresh, connection, Worker dispatch and visible native energy boundaries. Both owner gates remain null; no added polling or provider requests.
- Review correction: transport now delegates to the single existing shared resource-scope factory, and both release markers advance to v0.7.203. Generated catalog version is synchronized; permanent update URL is unchanged. The known-good rollback is main at 102b0758a0d66634eecfdc9fdf040a00772518b3 (v0.7.202).
- Remaining chain, personal history, roster, FF and reservation evidence, real permission/admission and controlled UI binding are subsequent increments. Full exact-head CI and independent review are mandatory before release; physical PDA acceptance remains unverified.

## Native evidence checkpoint (v0.7.204 candidate)

Existing official telemetry poll, Torn request transport, personal attack history and member-safe reservation read now offer scoped evidence to the dormant owner only. Capture roster/chain tickets before the existing combined request; record after the original context check and valid parsing. History uses only an original successful dispatch timestamp, never a cache or coalesced hit. FF ownership proof is restricted to the existing exact Torn basic URL and original dispatch. No new reads, timers or automation. Both owner gates remain null; permissions, live pilot authority, settings and UI binding remain later gates. Known-good rollback: v0.7.203 main 5a2568bd62a35ea02f41657778cc365997f37e80.

Review correction: chain and roster accept original provider observation timestamps within the existing strict 15-second freshness window, even when slightly earlier than capture. Generation/authority checks, monotonic evidence and original timestamps are retained; energy, history and reservation timestamps remain capture-bounded. Real poll-to-buffer fixtures and shared request contract tests verify the correction. Header design is expressly deferred to the final v0.8 pass.


## Account consent candidate (source-only)

`createAttackAccountConsent` supplies the Attack Assistant admission boundary with separate, explicitly changed feature consent and developer opt-in choices, scoped to the current verified member, session, permissions, and connection epoch. Choices are memory-only, start false, and cannot be inferred from existing feature preferences. The settings view holds an opaque one-use edit ticket; reopen it after each changed choice and close it on teardown. Account/session/permission changes clear both choices. The shell must call `transition()` on disconnect, account changes, cross-tab consent events, offline and page retirement, including changes restored before a subsequent read. Bind `onInvalidate` to the existing transport lifecycle transition to revoke scopes synchronously. A fresh authenticated server grant remains independently mandatory; the adapter never sends a request or activates gameplay.

Focused consent/admission/transport fixtures: 32/32 locally, including stale settings, withheld permission, account replacement, delayed grant, and live scope retirement. No generated installer, catalog, version markers, header, settings UI, or owner gate changes in this source-only increment. Current production remains v0.7.204 (#357, 232859e926d7d9ff532d98c3c7ebd451f0f405af). Remaining: exact shell binding, controlled Settings entry, deployed server grant verification, browser/device acceptance and protected header redesign last.

## Account shell checkpoint (v0.7.205 candidate)

The generated transport exposes the existing verified account, session, permission and connection consent boundary to a lazy, memory-only Settings owner. The shared shell access-transition path now revokes Attack Assistant choices alongside the existing module pilot transition (conservatively also retiring them when that boundary is invoked for Training). The owner installs only page-lifetime listeners after explicit Settings opening for storage consent, offline, pagehide and backgrounding; failed listener registration closes the candidate. No owner creation or listener registration at startup, no new requests, no top-bar changes. Both runtime and authenticated transport owner gates remain null. Local consent/admission/transport/generated account fixtures: 37/37. Rollback main v0.7.204 at 44e4974074fdf4648ee459db518efbc28830743f; remaining controlled Settings mounting, actual grant verification and runtime activation, with header redesign last.
 The strengthened fixture executes the exact `fsModulePilotTransportTransition` shell function; verified isolated build 50120802970, artifact 17148305015 (archive and all file hashes verified). Temporary workflow removed before PR. Physical PDA acceptance remains unverified.

## Controlled Combat Settings checkpoint (v0.7.206 candidate)

Existing Combat & FFScouter Settings mounts a compact consent section only for a current verified account carrying the exact dedicated server pilot advertisement. It is only a visibility hint, never authorization. Both local choices require trusted changes, and the existing remote preference form only mounts under independent fresh authenticated transport scope, with account, consent and admission generations. Explicit trusted load/save actions, revisioned records, scoped diagnostics, and final dispatch fencing after the existing background scheduler queue; no automatic reads or writes, no ordinary member view, no top-bar changes. The two owner gates remain null pending authorized runtime integration. 70/70 focused local tests (including direct/generated Settings, exact scheduler queued withdrawal and previous account integration). Rollback v0.7.205 main c37228b864c865ce64d2e0befacd070d746e3549. Physical PDA and live server grant still require verification before activation.

Strengthened exact Combat Settings shell fixture: 71/71 local assertions. Isolated build 50123456591 and artifact 17149211003 verified by archive and file checksums, both Git blob hashes match. Temporary workflow removed. Compact installer size increased from 1,811,040 to 1,930,201 bytes; deterministic build remains valid, review installer size before final v0.8. No physical PDA acceptance claimed.
