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

## Authenticated transport admission checkpoint (v0.7.207 candidate)

Installed transport owner is constructed lazily only at the real uncached authenticated me GET dispatch, after both explicit account choices and an exact server-advertised developer grant. The response must independently confirm the matching dedicated grant and identical permission set. Existing expiry and cleanup lifecycle owns one expiry callback only after admission. No ordinary member startup request, polling, or header change. Existing Combat Settings provides a trusted explicit Verify pilot access action through the same request scheduler (with pre-dispatch consent/account fence); no automatic verification request. Runtime service requests additionally recheck authority after any queue wait. Focused installed admission/settings/transport/runtime tests 61/61 locally. The runtime presentation owner remains null; actual shell data context, scoped preference handoff, runtime owner and final protected header mount are subsequent gates. Live server grant and physical PDA acceptance remain unverified. Rollback v0.7.206 main f86e3c682fc7a17eea8dd11620b66fba77ad7a3a.

Strengthened runtime dispatch withdrawal fixture: 62/62 local tests. Isolated build 50125041647 and artifact 17147194775 verified by archive and file checksums and matching Git blob hashes. Temporary workflow removed. Compact installer 1,933,017 bytes; final size review remains open. Exact-head release checks and independent review still required.

## Headless runtime owner checkpoint (v0.7.208 candidate)

The installed runtime owner now constructs only after independent authenticated admission, uses the existing shell tick and shared activation coordinator, and accepts existing capture-ticket native energy, chain, friendly/roster, personal attack history, member-safe reservation and independently owned FF cache observations. The actual grant dispatch timestamp supplies authority; opaque monotonic page epochs retire stale evidence even after navigation returns. Explicit verified preference GET/PUT responses are transferred to the same admitted runtime without duplicate reads, preserving capture time and rejecting older or conflicting revisions. Diagnostics are rebound only within matching admission scope. Unknown opponent policy/combat/advice evidence remains unavailable, not inferred. Host availability and readStatusHost deliberately remain closed, no status bar mounts, gameplay, extra polling, or header change. 73/73 focused local cases including real generated owner/transport/runtime integration. Rollback main 51268b2791195845c2943fb5b33e75a6294e3897 v0.7.207. Remaining verified target policy/decision and native host contribution wiring, Core live grant, release checks and final header redesign. No physical PDA acceptance claimed.

Strengthened exact preference record transfer and revision-fence fixtures: 74/74 local tests. Isolated build 50126609974, artifact 17149776862 archive/file SHA256 and exact Git blob SHA verified. Compact size 1,942,269 bytes; size review remains open. Temporary build workflow removed; exact-head CI and independent review still required.

Exact-head regression on 249898a failed four obsolete fixture substitutions: the previous hardcoded-null owner string no longer exists. Fixtures now explicitly inject the admitted fixture instance via the real owner getter and retain the original assertions. 18/18 affected native-feed/shared-factory/generated-runtime tests pass locally; no runtime or installer changes. Full exact-head regression and independent re-review required before merge.

## Authenticated advice and tactical decision evidence (v0.7.209 candidate)

Capture the existing original Worker war-advice dispatch only (no cache or coalesced callback); retain conservative request time and bounded response fields, check war/opponent scope, and require exact current advice identity. Native tactical observations use the existing render's capture ticket and decision reference; only explicit ready/recommended/unblocked rows are retained. Snapshot clones are detached, with the advice/decision reference joined only after both original references match; account, page, authority, stale evidence and newer advice invalidate old decisions. Raw advice/decision injection cannot bypass the buffer. No target policy inferred from classification, no combat state inferred from location, no action, new request, timer, UI or header change. Remaining independently sourced policy/combat proof, live pilot acceptance and final header pass remain gates. 52/52 focused local tests. Rollback main f9a18ff5f004a5c97736df05b000309dfc7359d2 (v0.7.208).

## Explicit server target-policy checkpoint (v0.7.210 candidate)

Consumes CoreStaxx #247 optional v1 verified-war-target-policy envelope exclusively from the captured original authenticated war-advice response. Requires actor, war, opponent, active phase, original enemy observation time, provider/source freshness, unique recommended target IDs, explicit exclusion=false, and exact standard/hard basis. Missing/legacy/malformed proof cannot be replaced by classifications, estimated priority or raw input. A newer advice response replaces old policy; original reference and admission/page scope fences remain. Installed owner fixture confirms independent current enemy/friendly roster, current local decision and explicit reservation are all needed before any observation projects. Explicit native combat state remains unavailable; header stays unmounted. No new API call, poll, automatic action or live pilot activation. 55 focused tests. Rollback main 97caf09eab5c86eaf034a7848a6230f661d68059 v0.7.209. Core production deployment and physical PDA acceptance remain separate gates.

## Explicit native combat proof checkpoint (v0.7.211 candidate)

Only a capture ticket bound to the current foreground account, session, page and war can submit explicit native combat evidence. Recognized proof markers, valid target identity and the original observation timestamp are mandatory; ambiguity or conflicting equal-time proof withdraws eligibility. Expired, out-of-order, raw or cross-scope evidence cannot authorize the combat projection. Existing Combat Settings shows passive combat, war-advice and target-evidence diagnostics from the current admitted runtime; no new requests, observer, polling or header mount.

No live producer is enabled yet. Before wiring one, inspect native controls on an already manually opened focused attack page, before a normal fight and after it ends (and during ordinary play if available). Screenshots help identify the controls but alone cannot establish stable DOM selectors, exact target identity or global idle state. Never infer combat state from URLs, start buttons, historical attacks or elapsed timers. Until independently verified, report Unknown. Core production pilot deployment and physical PDA acceptance remain separate. Rollback main a94b1b93e304935cc3d04550804b7313fee3d283 (v0.7.210).

## Receipt consent generation checkpoint (v0.7.212 candidate)

Matches CoreStaxx source contracts #250 and #251: the original consent revision is captured when an intent is journaled, retained through settlement and retry, and checked before send and acknowledgement. New sharing generations cannot relabel old receipts. Explicit privacy withdrawal has its own injected authenticated member scope and transport, clears local sharing before dispatch, and invalidates pending opt-ins. Shared transport combines the caller's dispatch fence with its existing authority fence. Generated factories are available but not mounted or scheduled. No new requests, UI/top-bar changes, or live receipt collection. Native producer verification, actual Settings and privacy transport wiring, server deployment and live acceptance remain mandatory. 97 focused local assertions passed.

Review repair: independent privacy withdrawals now own their captured account, device, epoch and session, and retire when that independent scope changes. Late completions cannot clear a newer operation or local pending withdrawal. Losing pilot access alone does not retire a still-authorized privacy request. Focused checks: 99/99.

## Combat Settings receipt privacy (v0.7.213 candidate)

Explicit Load receipt consent, Enable receipt sharing and Withdraw and erase receipts controls use the existing request scheduler and trusted-click handlers. Normal consent reads/writes require verified developer admission and activity sharing for enable; privacy withdrawal uses current authenticated member identity independently of feature/pilot/combat permissions. Controls mount only in visible Combat Settings, with an account/connection-scoped view; a session-storage choice and journal stay tab-local, and the server remains authoritative account-wide. No implicit initialization, receipt collection, upload, polling, game automation or top-bar changes. User-facing consent status distinguishes enabled consent from actual collection. 111 focused checks passed (including generated factory, storage failure, pending-enable withdrawal and scope retirement). CoreStaxx production deployment and native receipt producer remain unverified.


## Chain Save policy session — isolated hardening candidate

Prepare the existing unregistered policy session for eventual v0.8 wiring: verified faction identity alongside actor/war/account epoch, explicit queued-operation retirement on shell transitions, a caller fence for the eventual shared request scheduler (must recheck at actual dispatch), stale/contradictory/regressing revision rejection, detached snapshots and trusted user events. Exact successful CAS response must be the next revision and confirm edit authority. Local focused suite: 30/30. No generated runtime includes this module yet; no installer, version, header, live route, deployment, new request or gameplay change. Server route/storage/permission contract, real dispatch fence integration and verified native combat evidence remain gates. Full CI/review required before merge. Calendar remains v0.9 (#368).


## Chain Save client bridge — source-only integration checkpoint

CoreStaxx #253 merged at fb650bd after registered D1, unit, packaging and exact-head re-review. Production route/optional schema and separate flag remain unactivated. The new client bridge composes the existing policy panel/session with the existing runtime `request` scheduler; current verified actor, faction, session, pilot consent, foreground, permissions, role, war generation/opponent and fresh phase are required. The pending operation and visible Settings view own the final dispatch fence. Closing Settings invalidates in-flight requests; a settled known policy can project for at most 90 seconds while the same verified scope remains, without background requests. Errors, stale, war/account changes or revoked scope remove projection. Eight focused integration tests passed using the actual runtime services. No installer registration, UI mount, change to existing tactical policy sources, header or live requests yet. Next: bind one bridge to the admitted runtime owner (inject faction identity from the verified shell), use its projection as the sole policy source for the installed runtime and mount it in existing Combat Settings on explicit admission; verify actual scheduler, native combat proof, deterministic installer and controlled deployment gates. No duplicate policy loaders or passive network requests.

## Combat Settings policy integration (v0.7.214 candidate)

The admitted runtime owner now owns exactly one Chain Save policy bridge per generation, mounts the shared policy panel only in visible authorised Combat Settings, drops pending view operations on close, and projects only the bridge's current verified policy into the existing runtime. The old isolated policy loader cannot feed the installed owner. Settings navigation, account/permission transitions and expired active-war evidence fail closed, with no new background polling, no direct provider calls, and no automatic gameplay. CoreStaxx #253 is source-merged but its optional schema, feature flag and production route remain unactivated. The protected top-bar host remains closed. Regenerated readable/compact installers use the permanent update URL; exact-head CI, independent review and subsequent controlled rollout/native combat validation remain required.

## v0.7.218 Combat Settings layout

Presentation-only pilot polish: personal preferences grouped by General, Chain Save and existing attack modes; responsive labeled fields, touch-sized controls and aligned diagnostic rows reuse the shared graphite design system. Explicit save semantics, current admission and all preference keys/defaults remain unchanged. Receipt actions retain independent withdrawal availability with a distinct destructive tone; the active-war policy form retains its explicit confirmation and permissions. Generated-source and compact parity required; offline browser fixture exercises the generated factories without production credentials. Physical PDA/desktop and live ranked-war acceptance remain separate gates (#342, #372). No new polling, backend changes or Calendar scope.

## v0.8.1 outside-target eligibility (preview)

Chain and Save Chain require independently confirmed factionless status and a last action at least 21 days ago. Mug requires confirmed factionless status and a last action within seven days. These are FactionStaxx defaults, not verified upstream thresholds. The Erebos chain assistant is credited as the feature inspiration (erebos_styx; source reference recorded in issue #99). No upstream code is copied. Fresh, explicit faction and activity evidence is required before FF demand, and rechecked by the planner; historic FF1 wins cannot bypass either condition. Ranked war, retaliation, overseas and manual modes retain their separate policies. No auto-attack or new polling is introduced. Live outside candidate acquisition and activity evidence projection remain pending; until available, the queues fail closed.

### Configurable outside-target policy (preview)
Private per-account settings: chain inactivity 14–365 days (default 21), mug activity 1–13 days (default 7), minimum level 1–100 (default 1, no extra evidence required at level 1), up to 50 comma-separated excluded player IDs, and prioritise verified personal wins (default on). Existing independently configurable Mug FF limits are retained. Exclusions and thresholds apply to Chain, Chain Save and Mug, not ranked-war or retaliation queues. A level above 1 requires fresh, explicit verified level evidence. The shared CoreStaxx schema must be deployed before these settings can be saved to production. Live provider discovery remains pending.

### Outside target acquisition preview
The official v2 user search is an unstable, 25-row seed source; it does not supply an exact last-action timestamp or attack status. Search uses `notInFaction` and documented last-action sorting (oldest for Chain, newest for Mug); exact configurable thresholds are applied only to independently acquired public profiles. The foreground shell pulse can offer at most six combined read offers per minute, one per five seconds, with a one-minute search cooldown and bounded five-page cursor rotation. Missing/ambiguous profiles, non-Torn locations, stale results, errors and account/page changes fail closed. No execution of attacks, no independent timer or automatic cache writes. The browser candidate accepts a guarded read transport and independently verified outside-target policy source; the installed guarded Torn transport is wired but remains dormant because the independent outside-target policy source is not yet available and the preview host is not activated. Shared FFScouter verification remains the existing governor's responsibility. Tests exercise the actual composition with synthetic provider replies.

### CoreStaxx outside-target client (source-only preview)
The isolated client consumes the shared, authenticated cache response, preserving original profile timestamps and requiring separately approved policy, matching modes, and explicit unblocked reservation evidence. Existing discovery and actor-bound FFScouter demand/verification remain authoritative locally; no FF values are supplied by this client. Read/refresh are explicit bounded calls, and claim/release use the current account/page/preference scope. The controller boundary verifies the exact native selection first, then claims, and refuses outside navigation if the lease or scope is no longer current. No automatic gameplay, direct Torn profile request, timer or automatic refresh is added. Six focused tests pass with the real existing discovery projection and synthetic CoreStaxx responses: `node --test development/attack-assistant/outside-core-client.test.cjs`.

This is a development-only adapter, not yet part of generated runtime or installer. Next wire it to the admitted browser owner and shared request transport, replace the duplicate direct profile lane with CoreStaxx cache/explicit refresh, validate native FF owner evidence and client/registered D1 integration, regenerate and verify the installer, then perform controlled pilot acceptance. Manual server policy approval and the verified countdown producer for below-threshold Chain Save remain dependencies. Existing production and host activation gates are unchanged.

### CoreStaxx command-strip runtime (gated preview)
The generated preview runtime now composes the CoreStaxx client into the admitted browser candidate, using the shared v3 request guard and original FFScouter verification. On an empty Chain/Mug queue or eligible Chain Save queue, an explicit Find gesture performs bounded seed search/cache lookup; later Find gestures may offer one shared profile refresh at a time. Search is IDs only. The installed candidate selects CoreStaxx mode and its Torn transport only permits user search, not profile reads. No background outside profile collection or automatic attack/navigation is introduced. A prepared selection still requires native verification and an owner reservation immediately before navigation. Historical targets cannot supply an alternative outside profile lane in CoreStaxx mode. Existing war hold remains authoritative; below-threshold Chain Save is not enabled until server countdown evidence exists.

Ten focused tests passed locally, including actual runtime request guard, explicit controller Find, stale scope, personal FF and reservation flow. Generated runtime and owner are refreshed in the readable preview assembly. The installed owner still has its explicit false host gate and the complete native host action service contract is not enabled; no production installer, version, backend activation, physical browser or live D1 acceptance is claimed. Next: complete the native host action service wiring, registered D1 contract tests, automatic protection/difficulty producer and pilot activation review.

### Native action services (gated preview)
The preview candidate now owns a native action adapter and uses the shell's existing war-order helper, scoped shared stylesheet and Combat Settings route. A trusted control event is required for native actions. The native adapter verifies original actor/page/authorization, preferences, fresh own energy/location and explicit idle/finished combat evidence, current war/chain policy, exact target status, reservation, difficulty and personal FF before granting a short-lived one-shot navigation proof. The controller and CoreStaxx boundary still recheck the selection and outside-target claim. The only navigation destination is the ordinary numeric Torn attack-page URL; no attack, hospitalise, mug or finish action is executed. Mode changes use revision-checked authenticated preference writes with no silent overwrite; skip cooldowns remain in admitted generation memory only and expire automatically; settings opens the existing Combat Settings view. 

Six new local native-action tests and ten existing focused outside-target tests pass, including synthetic click rejection, scope retirement, stale/missing combat or FF evidence, preference conflicts and one-shot navigation. The preview host gate remains explicitly false. The installed shell does not yet provide independent positive fight-idle/finished evidence; peacetime location, native readiness, protection/difficulty policy, registered D1 and physical desktop/PDA acceptance must be validated before activation. No production installer or deployment changed.

### Focused attack-page combat observation (gated preview)
The admitted browser candidate now samples the currently focused Torn attack page through the existing read boundaries. A unique, visible and enabled native Start Fight control in the attack root provides page-local preflight evidence; visible escape or pending finish controls conservatively block navigation. Ambiguous, hidden, unfocused or non-attack pages explicitly withdraw evidence. A vanished control, historical attack, URL, or elapsed time never establishes a completed fight or account-wide idle state. The Combat Settings diagnostic includes the redacted observation status. The existing native evidence buffer retains original capture time; projection evaluates after the read without refreshing unrelated evidence. Navigation uses the current /page.php attack route and reads also recognize the legacy loader route. No new network calls, background scraping, observers, timers, or gameplay inputs.

Official Torn scripting rules: https://www.torn.com/forums.php?p=threads&t=16037108 and official API listing: https://www.torn.com/swagger.php. Attack mechanics and start/join distinction: https://wiki.torn.com/wiki/Attack/Patch_History. Community evidence for current attack root and preflight control: https://greasyfork.org/en/scripts/500134-torn-spy-integration/code (selector observations only; independent implementation). Current page.php route reference: https://www.torn.com/forums.php?t=16290324&start=600&p=threads. These references do not establish physical browser acceptance or account-wide combat state.

23 focused local tests pass. Gated generated preview only: physical desktop/PDA DOM validation, reliable terminal-state proof, ordinary-page navigation policy, peacetime location evidence, registered D1 and automatic target protection/difficulty are outstanding. Host activation remains explicitly false; no release or production deploy.


## v0.8.1 release — command strip

Owner requested release without a one-person pilot acceptance step. The existing permission/consent and server admission fences remain enforced; the host can mount only while its verified visible status host is available. Fly, compact command row, chain/timer, explicit manual navigation, native evidence and FF reader are packaged together. Outside-target routes remain fail-closed until CoreStaxx live schema, deployment and independent flags are ready. The live result DOM and physical PDA remain unverified. Credit: erebos_styx, independent implementation. Build #50466001965: 1764/1764 regression tests and 346/346 source-sync tests, deterministic compact parity. Previous main rollback: 04ef1e6b1f3a3da1db18aa0f45dfa684fad0e7d3 (v0.8.0).


## v0.8.2 — faction member availability

Owner approved availability to every verified member with the required effective permissions. Dedicated `member` audience accepted alongside existing developer-pilot grant; fresh authenticated owner/session verification and both explicit choices remain mandatory. Settings now describe feature access rather than developer testing. Personal preference starts disabled; member admission does not enable receipt sharing, report pilots, or developer diagnostics. Physical device testing remains unverified. Release build #50467767373 passed 1767/1767 full regression tests and 346/346 source-sync checks; compact installer deterministic. Rollback: v0.8.1 main ccf3a2ccbd66bbc7df9eb803391fa8b538e7aebe.


## v0.8.3 — Training command-strip visibility

Show a compact disabled Attack Next / Save Chain and Settings fallback when a verified member has an Attack Assistant grant or discovery hint but no rendered live assistant. The fallback disappears when the live renderer is visible, or authorization/status access is lost or cached state resumes. No permission, preference, provider, targeting, deployment or gameplay execution change. Cold-start Training browser fixtures passed at 320, 390 and 1280 px, along with 1767/1767 regression and 346/346 source-sync checks in build #50469132247. Individual live Torn device confirmation remains outstanding.

## 08A–08D candidate

A saved countdown threshold is displayed as unavailable on the connected path. The local timer cannot grant permission. Edits to the leadership form invalidate its confirmation. The authorised Always path retains its separate freshness, policy, actor, target, claim and manual navigation checks.

The outside-target client now forgets local state without dispatching an early release. Existing leases expire at their server deadline. There is no early-release button or background release request. Account erasure remains independent. Recheck both the readable assembly and compact installer after changes to this directory.

## v0.8.47 draft · verified member controls

The disabled Settings-only fallback can be legitimate. A member with saved consent and opt-in in the same verified tab also saw it in the offline reproduction. A successful admission check did not load preferences. The 200 px fallback rule then prevented the mounted command slot from passing its 280 px layout check. An optional combat-page diagnostic could also remove the preferences form during rendering.

- Read the current owner's preferences after successful guarded revalidation. An open Attack Settings view owns its own read. Keep consent, expiry, admission and account checks in place.
- Give a mounted command slot the existing full basis. Keep the compact fallback when no slot exists. Reconcile the optional diagnostic row as observations change.
- Translate verified normal training or peace with explicit empty war and opponent IDs and no scheduled start or stack into the existing peace input. Preserve observation time. Only the user's selected Chain or Mug mode may request personal location through the existing sampler.

The offline compact browser check covers enabled, opted-out, disabled, revoked, wrong-owner, unavailable, stale and scheduled fixtures. It inspects the manual Find targets control and Settings without searching, saving or navigating to a fight. Physical PDA verification and live acceptance remain open.

## v0.8.48 draft · Chain checking and mode changes

When the initial peace observation had expired, a later confirmed member read with a fresh observation still left Chain on Checking. Use the timestamp from that read only for its current admitted scope, matching account and permissions, and compatible peace evidence. A stale, missing or conflicting observation cannot enable a search. The PDA bridge gets first attempt for the guarded timestamped own-location read, with the same budget, cooldown and freshness checks.

A pending mode save keeps the previous selection visible, names the mode being saved and blocks further taps until the response settles. The offline browser cases exercise a delayed mock save, fresh recheck, contradictory phase, and unavailable or expired evidence. No live search, attack or settings change is part of these checks.

## v0.8.49 draft · Verified member defaults and app return

Use Attack Assistant defaults to on when an eligible member grants data access. Data access still needs explicit consent. The enabled preference defaults to on only when a valid owner record omits it. A saved off wins. A missing or invalid response grants nothing. Rollout requires a compatible service that stores an explicit first off. Do not release the client independently of that check.

Suspension retires the current advice and settings tickets. Returning can restore the two choices from the same tab's verified session, with a fresh admission check before reading preferences. Successful renewal can carry these choices only from a still-valid matching member and permission set. A hint can request confirmation but cannot grant access. No new persistent storage or automatic game action is involved.

The guarded check can replace an initially unknown phase with verified training or peace in the current Attack scope only. Existing freshness limits apply. No new timestamp is generated. Unknown, stale, conflicting and scheduled samples remain blocked. The mobile browser checks use synthetic credentials, intercept all requests and never initiate a target search or attack.

## v0.8.50 draft · Device choices and background sync

With v0.8.49 on physical Torn PDA the owner reported about 36 seconds with Retrying, both access switches off and Settings in place of the mode menu. Action Centre returned correctly. Android Back still visited the previous Torn page. Keep #89 and device acceptance open. The browser checks only establish what happens when the page receives the Back event.

Two isolated cases reproduced the control failures. Clearing tab storage lost both explicit choices. A pending collection sync removed Chain two seconds after a successful access read, and a timeout or temporary failure could leave Settings alone. These are independent reproductions. There is no device trace attributing the full delay to either one.

The owner approved remembering the two explicit switches for the same account on this device. Local storage holds the account ID and two boolean choices. No session, permission, target, request or receipt data is added to device preferences. An exact current session may migrate its choices after the member grant is confirmed. New users must still consent. A saved off, withdrawal, denied grant or missing permission cannot enable the assistant. Disconnect clears the device record. Another tab changing this account's choices retires the current admission.

Only a just-verified, non-urgent collection sync can run without interrupting the current session. The existing access expiry and admission lifetime still apply. Recheck the existing session after a temporary failure without repeating the write. Do not infer scoring or sync success. Test a late offline completion, two online events, lost access, revoked permissions, a cold tab with an exact grant and a withdrawn choice. No live activity is needed for those checks.

## v0.8.51 draft · Verification retry and stale phase

On v0.8.50 the owner reported roughly 40 seconds to verify. The PDA bar showed a 30-second retry. A later screen showed Peacetime with Chain selected and Phase unknown. These observations do not identify the original HTTP response or the age of the phase sample.

In isolated Chromium, a successful HTTP status with unreadable identity data stopped v0.8.50 before a working alternate transport was tried. The draft allows one separately budgeted fallback per PDA identity selection. HTTP failures and structured API errors still stop the read. The countdown distinguishes request budget, rate limit, HTTP status and invalid replies without showing raw response text.

With a two-minute-old training observation, reselecting Chain in v0.8.50 did not check for newer evidence. A stale, unambiguous peace observation now shows Phase stale. Reselecting the current mode once retires that admission and repeats the guarded member and preference checks. A newer valid observation can restore the ordinary controls. Still stale means the returned sample remains too old. Missing or conflicting evidence stays unavailable. No freshness limits change. No automatic poll, mode write, target search or navigation is added.

The isolated PDA fixtures exercise both transports, capacity exhaustion, denials, throttling, stale and fresh responses, a new match, lost permission and synthetic clicks. Physical verification timing and phase recovery remain open. Browser history tests do not certify the Android system Back button. Retain v0.8.50 as the rollback reference and keep the normal release gates.

## v0.8.52 · Scheduled war on PDA

The v0.8.51 Gym report showed a 40-second retry and an attack strip without a phase four days before kickoff. The verified header hard-coded Stacking for both pre-war states. Show Preparing until the existing 48-hour threshold, then Stacking. Compact mode keeps one countdown. Both member reads must agree on the schedule before Attack Assistant uses it for display. The schedule grants no target, order or navigation authority. A conflicting match still fails closed.

The PDA client bounds both identity transport legs, retries a transient failure once after two seconds, leaves more of the shared allowance for verification and can finish a split read after a budget wait. No new persistent identity, credentials or grants. Provider limits and denials still apply. The Gym retry line keeps its reason. Upcoming matches need not wait for display-cache hydration. Festive backgrounds use static or animated fireworks with existing motion and device preferences. The New Year decoration through 1 January UTC does not open seasonal tools or appear in active war.

Run the isolated PDA checks in development/repair-pda-browser-check.cjs via the verified browser suite. Cover the split allowance, matched preparation and stacking, stale and conflicting schedules, and mobile layout. Physical timing and the reason for the original retry remain unconfirmed. Rollback reference is v0.8.51 at e934a283.

## v0.8.54 · Scheduled matches with an empty Chain queue

When the verified observations agree on an upcoming match, carry Preparing or Stacking into the empty non-war queue. Keep the selected mode, action checks and separate retaliation controls. An actionable search, target, fight or hold keeps its existing label. The scheduled phase alone never authorises an action. The offline PDA prep-chain scenario covers a fresh schedule in Chain mode through a second render.

The shared browser allowance can include reservations from other tools. Settings > Advanced & storage > Cache manager shows the local category counts and the latest identity wait from the past hour. Unattributed timestamps do not identify an application. Fast PDA verification defaults on after a successful login for a consenting account. The device stores the player ID and a key-bound value. A new tab still requires fresh CoreStaxx verification before showing protected controls. A valid v0.8.53 check can migrate after that exchange. An expired check needs one regular login first. Disconnect removes the binding. Turning off Settings > Account & connection > Fast PDA verification removes both checks and keeps the feature off for that account on this device.

## v0.8.55 · PDA follow-up to v0.8.54

- Cold verification is **maybe fixed**. The player reports an improvement and will monitor it. No change to verification, account storage or the shared allowance in this patch.
- The player confirmed Preparing stays visible with an empty Chain queue. Keep the phase and action checks unchanged.
- Drug cooldown sometimes showed Unknown or a dash until a reload. A successful bars response could mask a missing cooldown during the resource cache window. Accept a valid drug value without waiting for bars. Allow one foreground cooldown-only recovery after five seconds or the longer requested delay, within the current refresh window. Respect account changes, permission checks and shared throttling. A tilde indicates a previous reading. Check means the cached timer has elapsed without a fresh confirmation.
- New Year adds header confetti, gold accents and an in-panel countdown to midnight TCT. The greeting ends at 00:00 TCT on 2 January. The war countdown stays in place. The display preference and reduced-motion setting still apply.

The PDA replay covers an omitted drug field followed by a 44-minute reading without reload, a second bars call or a change of phase. Physical device confirmation of the recovery is still open.

## v0.8.57 · Gym and target discovery during preparation

The verified preparation and stacking header retains the local calculator on the Gym page until kickoff. It uses visible native stats and energy. It does not resume training advice, logging or additional Gym API calls.

For an agreed future match, select Chain or Mug and tap **Find targets**. Only the tap can request an owner availability check and start an outside search during preparation or stacking. An active war, conflicting or stale schedule, unverified location or lost access cannot grant this search. The selected mode, inactivity rules, FFScouter consent and owner proof, reservations, energy and final manual navigation checks still apply. The scheduled opposing faction stays separate from outside targets. No attack is performed by the assistant.

The PDA bridge sends the existing CoreStaxx outside lookup through the native POST method. A live basic response for the same key can prove FF ownership. A cached energy estimate is never accepted for attack navigation. The offline Gym fixtures cover a factionless candidate and a rejected faction member, both search directions, an original FF reading and loss of sufficient energy.

### v0.8 roadmap follow-up

- Continue the diagnostics and phone acceptance work in #156 and #107. The header now distinguishes a search in progress, missing FF evidence, no match and a temporarily unavailable lookup. Physical PDA and live provider acceptance remain open.
- Use confirmed ranked wins and live chain crossings for brief header effects. Follow the existing fireworks preference, reduced motion and urgent chain warnings. The 10, 25 and 50 hit thresholds are included. No extra API polling is used.
- General seasonal themes and faction anniversaries are deferred. New Year continues to use the device clock introduced in v0.8.56.

### v0.8.58 manual lookup and preview

A **Find targets** tap reads shared profiles first. When CoreStaxx confirms an empty list in Chain or Mug, that same tap can refresh one eligible search result. A populated list, a failed request, a changed account or mode, and Chain Save do not trigger this extra check. The finder keeps the one-minute search interval and ten-second refresh interval. It never walks the remaining candidates unattended.

The compact line shows level, Fair Fight and time since last activity for the selected opponent. Open the mode menu to read the full description. Opening an attack page remains a separate manual action subject to the existing checks.

**Collapse** keeps the Gym planner updated on the current page. **Expand** reveals the latest estimates. A fresh page starts expanded.

### v0.8.59 PDA field repair

During a manual Chain or Mug lookup, the guarded Torn search uses the PDA GET bridge first. This avoids waiting on a page request while the 15-second location evidence expires. A blocked page search reproduced the reported generic retry in both modes on v0.8.58. The replay is synthetic and the device failure still needs confirmation.

A manual check can use the existing non-war PDA personal-read allowance. Background availability reads, identity reserves, provider limits, cooldowns, search frequency and single-candidate refresh limits remain in force. Failed checks show a short stage or status, without showing provider messages or player data. A search is never retried unattended.

At 10 energy the selected eligible opponent can still be previewed. Opening the attack page stays disabled until the required 25 energy and other checks pass. The Gym panel restores a missing toggle on the next normal paint and remembers the local collapsed choice as one device-wide bit. With storage blocked it keeps the choice only for the current page.

### v0.8.60 separate FFScouter key

On v0.8.59 a separate registered key could pass the Settings check but lack a current owner match in Attack Assistant. The location request verifies the PDA key. It cannot confirm a different key. This left the command showing Check FFS until the outside profile expired.

On an explicit Chain or Mug Find tap, reuse current owner evidence if available. Otherwise confirm the selected key against the current player with a guarded Torn basic read before searching. No proof is persisted. A mismatch, missing permission or consent withdrawal stops discovery. The setup action takes the member to FFScouter settings. This adds no polling, automatic target opening or extra read to the ordinary single-key path.

### Saved enemies

In the Chain or Mug menu, open Saved enemies to view up to 25 previous public observations, oldest first. This uses the CoreStaxx faction cache and the current member’s filters. IDs, levels, activity and check ages are hints. The device does not persist them. If list support is unavailable, Find targets continues to work.

Opening the list reads the cache. While visible in a verified eligible foreground tab, the ordinary render cycle can offer a maintenance recheck after five seconds for overdue entries, then at most once a minute. CoreStaxx chooses at most one eligible profile older than 15 minutes and applies the shared lease and Torn budget. There is no new timer or automatic discovery.

Tapping an entry skips the search request, checks the selected account and location, requests current evidence for that ID, and uses the member’s private Fair Fight information. Opening an attack still takes a separate gesture, fresh checks, energy and a successful claim. War and Chain Save do not use the list.

### Personal ordering and shared maintenance

The shared list can now grow and refresh while members are offline, subject to spare service capacity. Eligible records survive inactivity. Observations older than 24 hours stay off the list until renewed. A current check is still required before a preview and a manual claim before opening an attack.

Choose **Rank for me** to compare the current list using your own verified FFScouter account and recent Torn activity. This is an explicit personal read, separate from opening the list. Results belong to this tab and selected key. No FF estimate or personal fight or mug log is added to a shared candidate. Changing account, key, session, permissions or mode invalidates personal ordering.

The first group is within the member’s FF filters. Unconfirmed estimates are shown separately and out-of-filter estimates are disabled. Within each group the score favours lower FF and, when enabled, previous wins. Mug mode also favours recent activity and higher average proceeds, with a diminishing benefit for large amounts. The calculation considers up to 100 recent fights and, in Mug mode, up to 100 outgoing mug log entries from the past 90 days. Zero amounts count. Log access is optional. Missing data adds no bonus. Past proceeds do not estimate a player’s current cash. No ranking step can open an attack or override the normal checks.

### v0.8.62 · Enemy intelligence

In Chain or Mug, open Saved enemies to browse the current member's filtered pool. The dashboard shows the total eligible within 24 hours, the number observed within 15 minutes, the newest check age and the number matching your FF settings on this page after ranking. Availability still requires a live check. Paging is manual, 25 at a time, up to 40 pages. Page membership can change between reads. No increase in background request rate.

Attack Next uses the current page (initially the first page). One tap ranks up to 25 saved hints using the verified personal FF account and private recent results, excludes skips and selects one for live checks. A verified empty list or no fitting candidate permits the normal manual search. A failed list, changed identity or withdrawn access cannot authorise a selection. A separate manual gesture is always required to open an attack. Rank for me still shows the personal breakdown without selecting anyone.

Win estimates use the latest 100 available fight records within 90 days, only direct completed results against that opponent. Display after three distinct results. Estimate (wins + 1) / (results + 2) avoids absolute predictions on small samples. No FF-to-probability conversion. For Mug the latest 100 available mug records in the same period count zero proceeds and ignore duplicate IDs. Repeat payout requires at least three observations with at least two thirds paying out. The lower median limits the effect of one large mug. Gross proceeds are historical, with no inference about a current wallet or future profit. No new private storage or history upload.

When the runtime is unavailable, the compact fallback indicates permission checks, disabled use or incomplete setup. It only links to existing Settings. It never turns consent on. See tests/attack-saved-opponents.test.cjs and development/repair-pda-browser-check.cjs for ownership, paging, skips, estimates, disabled access, low energy and simulated mobile selection.

### v0.8.63 · Chain and Mug during war preparation

A scheduled match can be several minutes old between ordinary five-minute updates. The former 90-second check left Attack Next disabled with Preparing or Stacking. Chain and Mug now accept an agreed upcoming fixture for less than six minutes from its original observation, ending immediately at kickoff. The existing verified member check must agree on match, opponent and start. Live orders and peacetime still use the 90-second limit. Location, profile, permission, FF, reservation, energy and manual opening checks are unchanged.

The header still shows the war phase. Use **Find targets** on Attack Next for a preview. If it shows **Phase stale**, open the mode menu and reselect your current mode once to request updated evidence. **Still stale** means the service has no newer usable observation. No extra polling or automatic target opening.

Regression coverage includes both modes with a 295-second-old schedule, separate FF credentials, expired schedules, a trusted recheck, conflicting schedules and the kickoff boundary. Physical PDA confirmation remains open. Rollback to v0.8.62 at 3c46fae0.

### v0.8.64 · Finding targets on a busy Faction page

When Find needs both current availability and proof of a separate FFScouter key, one fresh Torn basic response can supply both. The player, key, account session and consent must still match. Missing or conflicting status data blocks the lookup. Background samples still use the PDA key. Only a local reservation refused before dispatch can skip the 12-second spacing between calls. After **API budget** counts down, tap **Find targets** again. The optional drug timer recovery on that page gives you ten seconds after the countdown to retry. Other tabs can still consume API capacity. No automatic search retry or change to the shared API limits.

When selecting a saved enemy, Find waits up to 1.5 seconds in total for optional personal history. Late results cannot change that selection or trigger another log request. **Rank for me** retains its full history lookup. Personal FF, current target checks and the separate tap to open the attack page remain required.

The offline Faction-page tests cover the last available request, an exhausted budget and a stalled history lookup. Physical PDA acceptance remains open. Rollback to v0.8.63 at 38be2897.

### v0.8.65 · Saved enemies and confirmed navigation

Choose **Chain** or **Mug** beside **Save Chain**, then **Saved enemies**. The list remains available during a preview. The pool total counts eligible observations in the last 24 hours, filtered for the signed-in member and mode. **Last 15 min** includes rechecks. **Newest check** is the age of the most recent eligible observation. These numbers do not measure how many new opponents were added. **Rank for me** uses the viewer's own FF estimates. Choosing a row requests a new check and never opens the attack page by itself.

The separate opening confirmation names the selected player ID. A long confirmation can pause the sidebar pulse. Read visible energy again and recheck expired location and opponent evidence for that same ID only. A claim requires fresh checks and must still belong to this member. If a profile expires while a valid reservation is in flight, at most one same-target verification can recover it. No duplicate claim, substitution, automatic attack or extension of the original timestamps. The one-use navigation proof starts after reservation and native verification. A failed open reports a short reason.

Offline Jobs fixtures intercept the exact destination and make no game requests. They cover delays before and during reservation, the visible list in both modes, cancellation, low energy and conflict. Physical PDA acceptance remains open. Rollback to v0.8.64 at 5223bed2.

### v0.8.66 · Targets on the command bar

Choose **Chain** or **Mug** and tap **Targets** beside **Attack Next**. Tap it again to close. The mode menu still has **Saved enemies**. Both routes use the same list, even with a preview selected.

The number is the full saved pool checked in the last 24 hours for this member and mode, before personal Fair Fight ranking and live availability checks. **0** means an empty pool. **—** means a total is pending or unavailable. **Last 15 min** shows recent checks including repeats. **Rank for me** checks your personal FF on the displayed page.

The visible, authorised bar requests the existing Core list at most once a minute per stable context. Find shares that read. The count never requests provider checks, claims a target or opens a game page. The first view of an older cached list starts the ordinary five-second maintenance delay. Closing the list prevents further maintenance offers.

Offline mobile fixtures exercise both list routes, mode changes, the preview and the confirmed destination. Physical Torn PDA acceptance remains open. Rollback to v0.8.65 at 11cd8f75.

### v0.8.67 · Recovering the command bar after an API wait

The Jobs page can remain open past the 60-second access check. In v0.8.66 the verified controls expired, leaving a disabled **Not ready** row. After a trusted Chain or Mug interaction, the visible bar can request one fresh member and preferences check at expiry. The previous scope is retired first. The check uses the existing foreground pulse and the same account, page, session, permission and consent rules. It cannot repeat without another tap. Idle users can tap **Refresh access**. A denial keeps the protected controls closed.

Routine PDA energy and cooldown reads leave one personal request available for a manual lookup for a consenting, opted-in member outside live war. Other requests and tabs can still use the shared budget. The eight sign-in slots and provider cooldowns remain protected. When the local allowance is full, **API budget** shows **Retry in** with a countdown. Tap **Find targets** again when available. No automatic search, reservation or navigation follows a wait.

The target list uses the full command strip width when open. The mobile checks include 82 saved targets, 12 recent checks, a blocked lookup, access expiry, denial, manual recovery after idle and a fresh preview. Physical PDA verification is still open. Rollback to v0.8.66 at 8284e6d7.

### v0.8.68 · Fast saved previews and the attack page

Tap **Attack Next** to find a target. A ready preview now says **Open attack**. Tap it and confirm the player ID when prompted. The destination uses the same loader.php attack link as the War List. Fight actions remain manual. The previous Jobs test accepted a request to page.php and kept the source document open. The new browser cases require a replacement document on the exact loader route in both Chain and Mug.

Find uses your verified FF without downloading optional fight or payout logs. **Targets → Rank for me** still uses those logs and can follow a quick preview. A saved target uses one cache-first Core refresh, which checks the shared cache before offering a provider request. The client still enforces refresh spacing and the server checks availability, permissions and reservations. Ordinary search results keep their batch read. There is no automatic navigation after Find or after a failed claim.

Tests use offline pages and synthetic responses. Physical PDA verification remains open. Rollback to v0.8.67 at 1c206315.

### v0.8.69 · Automatic preview and one-tap opening

With Attack Assistant and FFScouter access enabled, the focused Chain or Mug bar offers one preview after the saved total arrives. It uses the member's own FF, skips the current fight target and respects the existing provider limits. An empty pool can use normal search. A missing count, unavailable data or no suitable saved match leaves manual lookup available. Opening the list pauses new automatic offers. Skipping or changing mode allows another preview.

No independent timer runs. Automatic reads use the ordinary allowance and leave sign-in and manual capacity intact. A local budget wait permits one further foreground offer at the deadline. A manual lookup cancels that retry. Personal history still requires **Rank for me**.

Tap **Open attack** once to open the selected Chain or Mug page, including at 0 energy. There is no extra confirmation for those two modes. When a saved preview expires, **Recheck** beside the player ID means a tap will recheck that same saved player before opening. Only the tap can request a reservation or navigate. Access, fresh location, personal FF, combat state and target availability still apply. The game controls starting and finishing the fight. War, retaliation and Chain Save requirements are unchanged.

Offline mobile checks cover both modes, zero energy, direct navigation, expired observations, denied access, an unavailable reservation, scripted clicks and local budget recovery. Physical Torn PDA verification remains open. Rollback to v0.8.68 at 5db03d54.

### v0.8.70 · Keep Open Next ready

The visible, focused Chain or Mug bar keeps the selected saved player on screen while it updates availability. The existing pulse can renew location after 12 seconds and request the same profile when the 15-second observation expires. The short-lived preview is scoped to the current member, page, mode, saved row and FF owner. No new timer or background page reads. Opening the menu pauses new maintenance. At access expiry the opted-in bar can request fresh authorisation and rebuild the preview. Neither the old target nor a tap crosses that boundary.

Tap **Open Next** once, including at zero energy. A tap during renewal waits for the same request. Fresh eligibility, current combat state and a successful reservation are still required. An unavailable suggestion can be replaced after the normal refresh interval. A conflict discards the selection and the new player requires a new tap. The game still controls starting and finishing fights. No change to War or Chain Save.

Offline mobile tests cover 117 saved players, three successive expiries, a delayed refresh, a reservation conflict, idle renewal, access denial, local budget limits and page replacement. Physical PDA verification remains open. Rollback to v0.8.69 at 4b4fc4f7. With appreciation to erebos_styx.

### v0.8.71 · Manual Open Next queue

For a verified Chain or Mug bar outside active war, **Prepared targets** sets the queue length from one to five. The assistant ranks the current saved page of up to 25 players using the viewer’s own Fair Fight estimates, activity window, minimum level, exclusions and skips. It leaves out the current player and recently opened pages. The menu shows how many are queued. The Targets total still describes the entire saved pool.

The tab reuses a signed first page for up to its original minute and can reuse a verified FF owner check for queue ranking only. The latter expires within five minutes of the original check. Personal scores stay in the existing FF cache. A tab remembers the order of remaining IDs and up to 25 recent opens for five minutes. Every candidate must still match the current account, mode, settings and valid data. A cold or expired queue may need access, list and FF reads. API limits still apply.

A trusted **Open Next** tap opens the displayed player’s Torn attack page directly, even at zero energy. There is no location request, profile refresh or team reservation on this path. Torn may show an unavailable player or someone another member has taken. Start and finish each fight manually. Active combat and pending finish choices block opening. War, retaliation, Chain Save and live discovery retain their separate checks.

Offline mobile fixtures exercise three consecutive page replacements in each mode, a full local preview allowance, altered cache data, skipping, zero energy and permission loss. Physical Torn PDA acceptance remains open. Rollback to v0.8.70 at 64600098. With appreciation to erebos_styx.

## War queue in v0.8.73

Once the current member and active match are verified, the top bar defaults to War. The mode menu offers War, Chain and Mug. Its temporary choice belongs to this member and war. Ordinary preferred mode is unchanged. Strategy, activity priority and the early opening window are device preferences. The default is Balanced, online first, 10 seconds early. Personal FF defaults to 1–2, with a previous win exception up to 3. Explicit caps, previous losses and the personal exclusion list take precedence.

Only a member tap opens the displayed opponent. The queue does not start or finish fights. Leadership warnings are advisory. Shared assignments, exclusions and reservations still apply. Private FF stays on the device. Suggested finishes use pressure, activity and orders. A voluntary early link depends on a known release time in the same country. The time reaching zero never proves availability.

The foreground status pulse reads the authenticated board at most every 15 seconds per mounted view. The reservation request follows navigation dispatch and is best effort. Other members may still see an older list. A detected finish releases the matching ticket. Otherwise it expires after 30 seconds. No claim success is implied by an open page.

Run node --test tests/attack-assistant-war-queue.test.cjs and node development/war-queue-browser-check.cjs with Playwright and Chromium. The phone fixture isolates navigation and stalls reservation responses. Physical Torn PDA verification remains separate. Roll back both version markers and generated distribution together to v0.8.72 if needed. With thanks to erebos_styx.

## 0.8.74 candidate

The War menu shows the member's logged wins, losses and respect against the current opponent since kickoff. Efficiency estimates respect per 100 energy assuming 25 energy per recorded outgoing ranked attack. Missing respect entries produce a partial total and suppress the estimate. Results follow archive refreshes. Two or more successful hits on the faction in five minutes raise an opponent within the same assignment and activity priority group. Hide removes the displayed suggestion for this member and war on this device. Restore clears this selection. Both respect eligibility and active-war checks.

Chain and Mug default to 20 prepared targets (up to 50). Existing explicit sizes carry over. Above 25, the initial queue can use a single wider read. Counts depend on eligible candidates and personal FF. The first 50 correspond to pages 1 and 2 in a large dashboard. The mode menu cycles each queue's priority on this device. Easy wins prefers lower FF. Balanced and Higher FF are Chain choices. Payout and Recent activity are Mug choices. Use Rank for me for private payout and fight history. A priority change never starts a provider request or opens an attack.

Release the compatible service before the installer. Retain the expanded setting validator during client rollback. Restore any explicit queue sizes above five to a supported value before reverting to 0.8.73. Rollback installer baseline d4370223. Manual PDA verification remains open.

## 0.8.75 candidate

War mode shows a separate possible retaliation for a ready opponent with an unexpired five-minute window, fresh status, personal FF within both sets of limits and no conflicting exclusions. A recorded successful reply ends the recommendation. The earliest eligible deadline appears first. The tap rechecks the displayed target, dispatches a manual page link before the advisory reservation and suggests Hospitalise. No automatic gameplay. This depends on the service update. Collection lag can affect availability.

Chain uses the lowest eligible FF while an observed active timer is below 60 seconds. It leaves the previous ordering intact and does not relax exclusions. Outside war, this relies on a visible native timer on the member's own faction page. There is no extra polling.

Use the Chain or Mug dropdown to save or remove the current player and manage up to 100 personal favourites on this device. Favourites priority promotes eligible players already in the current candidate batch. Use Rank for me in Mug for an estimate per 25E. It requires three personal fights and three payout records against the player within 90 days. It multiplies average proceeds including zeroes by the smoothed personal win estimate. Raw history stays private.

Mobile coverage includes retal expiry and manual navigation, saved favourites across reload, removal and a 60 to 59 second chain transition with reset. The installer rollback is 0.8.74 at 92f98285. Physical Torn PDA verification remains open.

## 0.8.76 candidate

The compact strip distinguishes the primary page link, chain save, possible retaliation and mode picker. The dropdown previews up to three eligible War, Chain or Mug opponents from the existing queue. The highlighted first row is the current suggestion. The rows are a read-only list. A manual tap on the main button still rechecks the displayed ID. The list cannot start a fight or cause a reservation.

The existing Vibrate for new retaliation setting defaults off. A new eligible War opportunity can request a short double pulse while this verified member has a visible focused page. The first snapshot after opening or returning after a gap is quiet. A bounded local record suppresses repeated alerts. Vibration depends on browser and device support. A denied storage write or missing vibration capability never blocks navigation.

Local mobile checks covered the three-player preview, changes after hiding a player, member controls and manual navigation with a stalled reservation. A simulated vibration interface received one pattern across a new opportunity and the next identical refresh. No physical device acceptance is claimed. Roll back to 0.8.75 at d2fd9188.

### 0.8.77 · War reservations

Balanced with Online first or Offline first uses one soft preference per activity group from CoreStaxx. Assignments, activity, repeated attacks, allocation and personal safety filters keep their priority. The service sees no member FF. Easy, Respect, Any activity and old boards retain their previous ordering.

An idle attack page can show a teammate reservation from the latest authenticated board. The ordinary Attack Next button then offers Switch target for a ready, eligible alternative. No early substitute, automatic redirect, popup or fight action. A missing row or rejected request alone cannot identify a teammate. A claim that arrives after the snapshot may only appear on the next refresh. The warning clears on expiry, release observed on refresh or combat. A tap still opens the attack page before submitting any reservation.

Synthetic comparison against 0.8.76 used 100 online members and 100 opponents for 12 rounds, changing activity and hospital availability, personal FF, losses and possible retaliations. Simultaneous requests contested 638 of 1,200 picks (previously 840). Groups of ten refreshing between groups contested 252 (previously 299). This is a stress fixture, not a live rate estimate. No duplicate active leases. Browser checks simulate manual switches with a stalled reservation. Physical Torn PDA acceptance is outstanding.

Deploy CoreStaxx #275 first. Revert the installer to a1aaa57d if necessary.

### 0.8.78 · Crowded War queues and personal results

In Balanced with Online first, Auto fallback is on by default and can be switched off in the mode menu. When the board estimates more available teammates than free online targets it can suggest an offline opponent. It never changes a hard assignment or displaces an allocated target or repeat online threat. Every pick still passes the viewer's personal FF, history, skip and eligibility checks. Pressure is an estimate from the shared roster and assignments. No extra lookups run on tap.

The menu lists eligible opponents due out of hospital within 30 seconds. A countdown reaching zero removes the estimate. The opponent needs fresh evidence before appearing as ready. Early opening is still a separate manual choice.

My war displays personal ranked results only. Retaliations require a win with an explicit bonus in the combat record. Missing historical evidence is shown as incomplete. Respect per energy assumes 25E per recorded attempt and is omitted with incomplete respect. No actual energy spend is inferred.

Synthetic tests used 100 online members, 100 rotating opponents, hospital releases, possible retaliations and 12 rounds. First-choice conflicts fell from 638 to 439 with all members choosing simultaneously and from 252 to 220 in groups of ten. The group simulation also had fewer available alternatives after a clash. A simulated switch can itself be contested. No duplicate reservations occurred. Mobile checks at 320, 360 and 390 CSS pixels cannot establish physical Torn PDA acceptance.

Release after CoreStaxx #276. Roll back the installer to 70633350 if needed.

### 0.8.79 · War, Chain and Mug

War lists each confirmed teammate reservation by opponent ID and seconds left. The expiry clock is local and removes the estimate without inferring the opponent is ready. Reservation conflicts on idle attack pages keep the manual switch action. The next eligible opponent is prepared from the verified board during a fight. No advance claim, navigation or attack is issued. Current combat and finish controls always take priority.

Hospital vibration defaults off and is saved per member on this device. One short pulse requires a previously observed hospital stay, a newer observation of an eligible ready opponent, a focused verified page and working storage. Simultaneous releases share one pulse. No alert on initial load, a timer alone, background viewing or active fights. Actual vibration depends on device support.

Chain shows the remaining time, inactivity requirement, queue coverage and why the next opponent was suggested. The member can set a 30, 60 or 90 second easy-win override, or switch it off. Default 60. A verified urgent timer temporarily overrides the saved order. Chain and Mug use the normal foreground refresh to move beyond an exhausted batch if more candidates exist. A queue stores no proof of eligibility across refreshes.

Mug displays activity in minutes, hours or days. Members can narrow their own activity window to 72, 24 or 6 hours within their configured maximum. Easy wins remains the default. Rank by my history is a manual, private action. Payout prioritises repeat results over one-off windfalls, then supported estimates per 25E and typical proceeds. Unknown estimates are never shown as guaranteed income. Active fights, stale evidence, account changes and filters still prevent unsafe navigation.

Release after 0.8.78. Roll back to 50932adc. Browser checks simulate PDA navigation. Physical acceptance and hardware vibration are unverified.

## 0.8.80 · Personal FF ranges and recent results

In War, Chain and Mug, setting Minimum FF to 2.00 or higher includes harder opponents through the saved Maximum FF. An explicit 2.00 maximum still matches only 2.00. Without a saved War maximum, War uses 3.00 at those minimums. Below 2.00, the previous difficulty preference applies again and the usual War default stays in place. Chain Save and retaliation retain separate filters. A range cannot supply missing FF or override availability, activity, assignments, exclusions or player identity.

Use Last 10 fights in the mode menu to check completed outgoing results. Rank for me and Rank by my history also supply results, as do existing verified War history observations. The manual check reads up to 100 recent records, shows up to 10 within 90 days in Torn time and reuses fresh results for one minute. Outside War, refresh after fighting to pick up new outcomes. Opening a page never counts as a fight, waits for history or requests it.

Mug cooldown defaults to 24 hours after a confirmed Mugged result. Options are off, 6, 12, 24 and 48 hours. With Allow previous losses enabled, a confirmed defeat moves a target down for seven days or until a subsequent win. Choose off, 1, 7 or 30 days. Explicit War assignments stay ahead of general suggestions. Turning demotion off does not enable previously excluded opponents.

Only the member's tab holds the ten displayed summaries. Device storage holds per-member options and up to 100 recent opponent IDs with loss or mug timestamps, ignored after the relevant window. No raw logs, credentials, payouts or personal FF are added to these records. No new background history request or server change. Without fresh history, recent outcomes may be missing.

Verify with the generated installer, simulated PDA War and outside flows, and the FF boundary and time-window tests. Release after 0.8.79. Roll back to 105fff8426e55401689c921e61c5816049d221c3. Physical PDA acceptance remains open.

## 0.8.81 · War backups and personal queue refresh

War keeps Balanced, Online first and Auto fallback. A member whose overflow opponent is filtered tries their online reserve first, then the member-specific distribution. Assignments, allocations, repeat threats, skips and personal eligibility still apply. No extra reservation or pre-navigation request. Warnings and switching stay manual. In a synthetic run of twelve simultaneous rounds with 100 members, first-pick conflicts fell from 431 to 422. Accepted picks including one manual switch rose from 958 to 965. No duplicate leases were created. Contention remains possible.

A verified active fight followed by a confirmed native result for the same opponent schedules a personal history check on the focused shell pulse. A terminal page by itself does not trigger it. One pending check may resume on the next page in the same verified tab for up to 75 seconds. Results come only from the existing personal data sources. A local budget refusal before dispatch may defer the read once. No repeated polling for results. Use Last 10 fights if the result is late or unavailable. The saved Mug list shows time remaining rounded up to a minute and updates in place.

Chain and Mug automatic ranking checks up to two additional 25-player pages when a narrowed range has no known fit, or every current FF is confirmed outside the range. One personal FF offer covers at most 100 distinct players across the combined list. The selected queue length and the FFScouter cooldown stay unchanged. Reuse the first viable cached batch without requesting more pages. Stop on permission changes, invalid pages, errors or expiry. Normal renewal advances past the pages already checked.

Client only. Roll back to v0.8.80 at 99b9e569fbc576f01b24fa7f6e340ca60557ad41. Browser and War traffic checks are isolated simulations. Physical PDA acceptance remains open.

## 0.8.82 · War target spread, estimates and warnings

Spread targets is on by default for Balanced with Online first and Auto fallback. When the board provides both primary and reserve choices, the member's own repeat threats take priority over other repeat threats. Other eligible threats stay in the queue. Explicit assignments, allocations and suppression orders take precedence. Switch Spread targets off to restore the previous repeat threat ordering. A queued tap still opens immediately. A conflict or suitability warning leaves the choice of switching with the member.

Win is an estimate for the individual opponent. Use three or more decided personal results in this war, falling back to the member's recent 90-day history when available. The two sets are never added together. Use (wins + 1) / (wins + losses + 2), rounded to a percentage and limited to 1–99%. R/attack uses the current war's average earned respect, including measured zeros, when all attempts are measured and at least three outcomes are decided. Missing evidence leaves the estimate blank. Neither estimate changes eligibility.

War checks the latest board for changes to the suggestion or the manually opened opponent on an idle attack page. Chain and Mug recheck the local evidence on tap. No additional requests on the opening path. Changes can still occur between updates.

Client only. Roll back to v0.8.81 at 4954ba29f727967b5ecab6dba7c39669b98d4e63. Rehearsals and mobile browser tests are offline. Live War and physical PDA acceptance remain open.

## v0.8.83 — Matched War preview

Select War during preparation or stacking. The top bar shows a suggested opponent and the viewer's FF. Next preview cycles locally when more than one opponent qualifies. Expand War for the first three, faction ID, roster size, FF range and temporary strategy and activity controls. The countdown shows when another FF batch can run if Chain or Mug just used the allowance.

The existing admission and independently confirmed schedule must agree on the war, opponent and future start. On the existing foreground tick, reuse a recent pre-war roster or request the matched faction's public members via the shared Torn reader. Ignore unavailable and unknown states. Apply personal FF ownership, exclusions, history and difficulty filters. Names fall back to IDs when the shared projection omits them. Pre-war results reflect current status and personal evidence. Live assignments, leases, recent faction hits and orders are unavailable in this preview.

The preview cannot open a page, acquire or finish a lease, vibrate or change live queue preferences. Confirmed active War discards the preview and requires its own board. No new backend action, timer or install URL. Regression coverage includes attack-assistant-war-queue.test.cjs, war-queue-browser-check.cjs and repair-pda-browser-check.cjs. Physical PDA and live match acceptance remain open. Rollback is v0.8.82 at 2a028b8ad88f4787b6d6806e655ebd07cb3672b8. Refs #99 and #156. Thanks to erebos_styx.

## v0.8.84 — War queue request budget

The separate FFScouter key check for the focused War queue used the background request limit. On the Gym page this could leave an otherwise valid preview stuck at “API budget”. The queue now passes the verified viewer check through the existing PDA routine allowance, capped at 21 shared reads before kickoff and 26 during live War. The 30-read ceiling, manual and sign-in reserves before kickoff, active-war critical capacity, provider cooldowns and key ownership checks still apply. Background warm-up and outside modes keep their current priorities.

War keeps the retry deadline for an unavailable owner check independently of board refreshes. The scheduled preview also handles a blocked roster read. Both show a countdown and retry on the existing admitted foreground pulse. No new timer, combat action, shared data or backend changes. Tests cover the Gym reproduction, full local budgets, provider cooldowns, wrong keys and a live board refresh during a pending check. Physical PDA acceptance remains open. Revert to v0.8.83 at c4847e01c47eb1bb29068e1f25f57a95767f903c if necessary. Refs #99, #156.

## v0.8.85 — War preparation and API waits

- During a verified match, the status poll leaves Gym on local estimates and preserves shared energy and drug refreshes. The command bar shows reservations in the local shared Torn ledger over the last 60 seconds against its 30-slot ceiling. Routine requests can pause earlier to keep capacity for priority reads. This measure excludes other clients and FFScouter.
- With consent, a focused Chain or Mug queue may prepare the matched roster throughout preparation and stacking using background capacity. Where available, its eligible IDs join the current viewer's existing FF batch. The foreground queue never waits for a preload. The in-memory preview keeps its original observation time and cannot supply live War authority.
- During a roster or owner budget wait, up to three recently verified War suggestions can remain visible for up to 180 seconds from the roster observation. They carry no opening, cycling, reservation, early-release or retaliation action. Scope changes invalidate the display and a new board removes unavailable entries.
- Regression coverage includes both roster/FF arrival orders, live and pre-war wait handling, owner isolation, local budget expiry and Gym polling. Use the compact War browser check with mocked services. Device and live-match acceptance remain separate.
- Refs #99 and #156. Roll back by restoring the tested v0.8.84 tree at eab8ae9767c01cd3d9f55448349577d8991c22e0 through the existing installer path. No server or schema change.

## v0.8.86 — Manual pre-war navigation

This revision supersedes the pre-kickoff navigation restriction from v0.8.83. With a confirmed match during preparation or stacking, **Open Next** and **Open** on a visible lineup row navigate directly to that player's Torn attack page. The user chooses whether to fight. **Show next** rotates the lineup locally. Energy does not gate navigation.

- A trusted tap rechecks admission, current match, kickoff, FF scope, current eligibility, displayed position and page state. The matched path cannot claim targets, write a reservation trail or submit combat actions. Last verified rows remain read-only. Once the match starts the live board must provide its own targets.
- Show player names where supplied alongside IDs, current eligible count, and minute/second hospital timers. Keep names on the in-memory opponent roster. No additional lookups. A missing name falls back to the ID.
- The existing personal estimate appears beside FF when at least three results are available. No percentage is inferred from FF alone.
- The compact browser test intercepts all navigation offline. It covers both pre-war controls, synthetic clicks, cooldowns, mode changes, live War, Chain and Mug. Queue tests cover single-target navigation, wrong rows, expiry and kickoff. Physical PDA acceptance remains separate.

Refs #99 and #156. No backend, schema or URL change. Rollback uses the v0.8.85 tree from 1447ffb36540faf84c3442b12446dc400e5a3e9f via the existing release path.

## v0.8.87 — Queue controls and fight continuity

- **Skip** beside the primary action uses the existing per-mode exclusion and configured skip duration (15 minutes by default). It is available for eligible matched and live War targets and ready Chain and Mug queues. It never navigates or creates a reservation.
- In War, **Previous** and **More** page through all eligible opponents in groups of three. Browsing leaves the current pick unchanged. The matched roster's manual Open buttons check the exact position again before navigating. Live War retains its existing claim path.
- Personal win estimates strictly above 80% get a green highlight. The number and sample requirements remain visible. All pages use the existing in-memory results.
- During a fight, retain the next eligible ID through completion and check it against the current ranking on every refresh. Replace unavailable or skipped backups. Preparation never triggers navigation, a claim or another fight.
- Checks include filtered multi-page browsing, later-page navigation and slot changes, the 80% boundary, skips, hospital changes, fight completion, Chain and Mug. Fixtures use simulated services. No physical PDA acceptance is implied.

Refs #99 and #156. Same update URL and backend. Rollback uses v0.8.86 at c9a2a9b8b72da9e2b17d021c3e24e239182f4c7d via the standard release path.

## v0.8.88 — Compact and Minimal controls

- Stack Drug and E in one column. The Attack Assistant menu holds API usage, opponent, eligibility and release details. An amber menu border signals warnings. Travel, Meds and War remain in Compact. The enhanced War List switch stays above the native faction list even when off. War opens that page without changing the preference.
- Open Next can navigate on a verified attack page displaying Torn's visible low-energy refusal with no fight controls or log. This state never proves a completed fight. Navigation and starting a fight are separate manual actions.
- Skip becomes Undo for five seconds. The menu can restore the last skipped recommendation on that page until expiry, subject to the same account, mode, war and exact skip record.
- Balanced favours higher personal win estimates within eligible groups after assignments and recent losses. Win priority can be switched off. Show measured respect per attack with three or more complete results. A confirmed finish refreshes personal history and can retry once for delayed data within the existing API budget.
- Release vibration is opt-in for matched and live opponents. Two fresh foreground observations must confirm an eligible discharge. Timer expiry alone never triggers a vibration.
- Offline browser coverage includes Compact and Minimal at 320–480 px, list controls, low energy, Undo, paging, cooldowns, reservation warnings, post-fight updates and mode changes. Actual handset vibration and live combat remain untested.

Refs #99 and #156. Same update URL and backend. Rollback uses the v0.8.87 tree at 9a8cab2b679c1e1761f373dc9044cb30ca6114bf through the existing release process.

## v0.8.89 — Less text during preparation and combat

- Compact and Static hide the routine preparation hint. Full still shows it. Existing alerts and live war orders retain their own display rules.
- Show Save Chain only with a current active chain for this player, under the existing war and preference gates. A loading placeholder cannot offer it. The remaining actions share the space.
- Open Next on a matched War target shows the roster name with FF. The menu and accessibility label retain the ID. A missing name falls back to the ID. Opening a page is still manual.
- Both Torn attack routes start in Minimal. The selector can override the view for this player and destination without writing to Appearance. Leaving the attack page restores the saved mode and sticky choice, including Static.
- Coverage includes automatic entry, change of target or account, manual display overrides, return to Gym, active and missing chain data, names, warning visibility and layout at phone widths. The command row fixture now checks the existing 42 px control height.

Refs #99 and #156. No backend, update URL or storage format change. Rollback uses the v0.8.88 tree at ada4248c9ff0763abf705a85d12322e0950f3664 through the existing release process.

## v0.8.90 — Win estimates and War count

- Matched War keeps name and FF together and shows the personal estimate beside Open Next. Chain and Mug can use existing ranked results or personal matchup history without another API call. Three results against the same player are required. Estimates do not change eligibility, queue order, reservations or navigation.
- Buttons and queue rows use green above 80%, amber from 50% through 80%, and red below 50%. Unknown stays neutral. Percentages remain readable without colour.
- The War selector shows the current eligible count and keeps its advisory in the accessible label. It hides the count while the roster is unavailable or stale and in other modes. Skip uses an arrow with a labelled tap target and retains five-second Undo.
- Offline tests cover colour boundaries, personal estimates, narrow screens, counts across Skip and Undo, incorrect FF credentials and mode changes. Physical PDA acceptance remains unverified.

Refs #99 and #156. Same backend and installer path. Rollback uses the v0.8.89 tree at 8f7c72649a8851f111f6502f25e91df11d27a7ce via the standard release process.

## v0.8.91 — Faster Open Next and combat controls

- Start the queue when verified access and preferences finish loading. On an attack page before kickoff, the same tab can reuse the scheduled opponent's public roster for up to 45 seconds. Its signature binds it to the viewer, faction, credentials, session, preference revision, match, opponent and start time. No authorization or reservation is restored from the roster. Live War still uses its current board.
- If direct results are insufficient, use the viewer's results against other players within 0.25 FF with fresh FFScouter data. Require five decided fights across at least three other players within 90 days. Show estimated battle stats in queue details when available.
- Balanced War ranking defaults to Respect / E using measured average respect per attempt divided by 25. Assignments and recent losses retain priority. Easy remains available. The War selector includes the upcoming hospital countdown. During a fight the bar hides secondary actions and keeps the backup visible. All navigation and fights remain manual.
- Offline browser coverage includes repeated navigation, roster validation, mode changes, estimates, ranking controls, countdowns and combat transitions. Physical PDA acceptance is unverified.

Refs #99 and #156. Same backend and installer URL. Rollback uses the v0.8.90 tree at 07759e505e5b388961c37751fde132eb01b9a156 via the standard release process.

## v0.8.92 — Attack button details and Fastest Chain priority

- During normal navigation the fallback reads Loading targets while restoring access. It remains disabled. A failed check, unavailable settings or an opt-out retains its own recovery path.
- Open Next and Attack Next display estimated total battle stats (BS) where FFScouter provides them. A tick marks a previous personal win in available history, including when there are too few fights for a percentage. Wins against similar opponents alone never earn a tick. Expanded rows spell out the marker.
- Choose Chain and cycle Priority to Fastest. This optional strategy sorts eligible players by increasing FF in quarter-point bands, then lowest known estimated stats in each band. Missing estimates follow known totals within a band. This is a speed estimate. Recent-loss handling and the urgent timer override still apply. The default remains Easy wins.
- Crossed swords beside energy show the number of attacks affordable at 25 energy each, rounded down. Unknown energy has no count. No extra reads, gameplay actions or changes to eligibility.
- Offline checks cover loading, previous wins, estimates, stacked and missing energy, queue ordering and small screens. Physical PDA acceptance remains unverified.

Refs #99 and #156. Same backend and installer URL. Rollback uses v0.8.91 at c69b474f807e49195c4d2cf8089cad7410a3ecbf through the standard release process.

## v0.8.93 — Faster matched War navigation and combat estimates

- During preparation, a verified War selection from the same tab can populate the next attack page while the usual preferences GET runs. A new account, permission and match check still precedes it. The signed selection expires after 30 seconds and is scoped to the session, owner, key, access signature, faction, match and kickoff. Excluded-player lists are never stored here. An invalid record, changed schedule, settings write or failed refresh invalidates the shortcut. Live War still requires the current board and normal preferences. On attack pages the GET can run alongside slower reports.
- Show the personal energy reading as soon as the bars response arrives. Below 25 energy, display the estimated wait for 25 using Torn's tick time, interval and increment. Missing, expired or conflicting data gives no prediction. This does not change eligibility or request extra data.
- Chain switches to Fastest below the existing threshold (60 seconds by default) and reverts afterwards. The chosen timer or Off is respected. Within a quarter-point FF band, Fastest favours repeat wins and then lower known estimated stats. Prior loss handling and personal limits still apply.
- Two ticks indicate three consecutive direct wins within 30 days and a current FF of 1.50 or less. The device keeps a per-player expiry timestamp in existing bounded personal hints. A setback clears the streak. No new fight logs, income or personal stats are persisted.
- The War button shows estimated respect per attempt when the existing complete-history calculation supports it. A warning triangle marks estimated opponent totals at least twice the viewer's recent verified total. When totals cannot be compared, the triangle indicates high FF (2.50 or above). The expanded queue explains which reason applies.
- Offline PDA coverage includes blocked preferences and cooldown responses, altered data and kickoff, expired preferences, estimated respect, warning states, streaks and urgent Chain ordering. Physical PDA performance remains unverified.

Refs #99 and #156. Same backend and installer path. Rollback uses the v0.8.92 tree at 88bb2b3f208fad8719b1ff6f76adc91e04be2a1c through the standard release process.

## v0.8.94 — Faster repeat War visits and opponent details

- For up to 30 seconds, the same tab can show a disabled name hint on the selected War destination. It is bound to the PDA key, actor, session, access, schedule and destination. A fresh uncached member request starts a private ticket at dispatch. Only the matching response with a current grant, both restored choices, an unchanged connection and matching fixture can complete it. A changed or missing hint takes the usual verification path. No previous admission, claim or decision is restored.
- Keep the compact status row during verification. Show the ranked opponent's name and roster activity with FF, estimated stats, win chance and respect when known. Keep IDs in the expanded list. Chain and Mug use the available name or a mode label when the pool only supplies level and last activity. No extra lookup runs on a tap.
- On a confirmed finish, request a fresh board or matched roster on the existing foreground pulse, subject to normal retry and budget limits. Keep the prepared alternative while refreshing. The visible combat row also keeps the Chain or Mug backup queue ready when the Targets control collapses. Opening an attack page, switching targets and starting a fight remain manual.
- Offline mobile checks cover the disabled hint, one live member read, revoked grant, tampered records, changed kickoff, active fight, confirmed finish, long names and narrow screens. Cold login, expired data, mandatory live board reads, network latency and Torn page loading can still take longer than one second. No in-app timing display. Physical PDA performance remains unverified.

Refs #99 and #156. Unchanged backend and installer URL. Rollback uses the v0.8.93 tree at 17c18733de289f2438faa8788f0ea9cf96c07685 through the standard release process.
