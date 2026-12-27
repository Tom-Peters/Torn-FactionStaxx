# 08A proposal review

Reviewed on 27 December 2026 against main `93ca3db` and the repair runtime `24022c5`. The documentation changes below are on the repair branch. Each proposal remains open. Recheck its head before any closure decision.

## [#353](https://github.com/Tom-Peters/Torn-FactionStaxx/pull/353) — connection instructions

At `c6901233` the proposal only changed the README. The repair branch now documents the CoreStaxx hostname, userscript permission prompt, retained installation and update URL, and the current war command room name. The existing endpoint tests check both the readable assembly and the compact installer for the expected hostname and a single matching grant. Legacy detection and compatibility warnings are unchanged. A successful local test cannot establish ongoing availability for legacy installations. Keep that operational claim out of the installation instructions until the service maintainer confirms it.

## [#332](https://github.com/Tom-Peters/Torn-FactionStaxx/pull/332) — Christmas local time

At `85299845` the proposal adds local time alongside TCT and a live preview in the personal window editor. The current clock in `src/features/events/personal-calendar.js` formats TCT only. The editor in `src/features/events/workspace-overview.js` lacks the proposed local preview. Existing tests cover personal windows and calendar authority. They do not establish daylight-saving conversion, date rollover, preview-only changes or loss of access during local editing. Retain for the client maintainer's events review after the repair freeze. The minimap is unrelated evidence.

## [#271](https://github.com/Tom-Peters/Torn-FactionStaxx/pull/271) — dashboard lifecycle

At `bba091b2` the proposal registers a lifecycle factory in the installed shared runtime. The current `development/module-dashboard-lifecycle.cjs` passes isolated cleanup, stale navigation, refresh coalescing and retry tests. The installed factory in `src/core/registry/integration-runtime.js` exposes a dormant dashboard boundary, with no matching lifecycle registration. Tests deny synthetic widget authority. They cannot demonstrate the proposed installed redraw path. Retain for the client maintainer's dashboard lifecycle review and require explicit revocation and cleanup evidence before integration.

## Reproduction

Run from the repository root with the compact installer present.

```sh
node --test tests/corestaxx-endpoint.test.cjs tests/christmas-personal-window.test.cjs tests/personal-torn-calendar.test.cjs development/module-extension-shared-runtime.test.cjs
```

The 30 regression cases passed against the reviewed runtime. The first pass covers three proposals.

## Second pass against the repair branch at `fed66ad`

### [#93](https://github.com/Tom-Peters/Torn-FactionStaxx/pull/93) — overlapping registration checks

The tests proposed at `594c7e1c` isolate concurrent requests by account, credential and combat epoch. The existing FFScouter transport already shares simultaneous calls but used the same cache and pending key after an epoch change. Two new tests reproduced a stale cached registration and an older pending call being reused. The repair adds the epoch to the in-memory key and rejects an account or epoch change before accepting a response. Failures still clear pending calls. Shared device cooldowns remain in force. The new fixture covers the current transport rather than installing the earlier helper. Keep open for final client review of cache and registration behaviour.

### [#103](https://github.com/Tom-Peters/Torn-FactionStaxx/pull/103) — shared market valuations

The proposal at `c697d52b` distinguishes an unsupported price endpoint from an explicit denial. The existing estimator shared requests correctly but caught all errors and could contact Torn after a denial. A new failing case demonstrated the fallback. The repair blocks 401 and 403, rejects absent session scope and retains the supported 404 fallback. Tests check concurrent calls, expiry, stale data and the original observation time. Keep open for client and service contract review.

### [#134](https://github.com/Tom-Peters/Torn-FactionStaxx/pull/134) — central training and energy summaries

At `4a50140c` this proposal adds aggregate validation, missing-observation handling and per-section freshness. Current `src/features/war/xanax-tracker.js` distinguishes unknown from zero locally. The background reader in `src/features/war/medical-readiness.js` checks envelope age and access revision. Neither proves the proposed central denominators and optional per-section freshness. Retain for joint client and service review after the repair freeze. No new collection or provider access was added.

The second pass adds 12 focused checks including existing coverage. Run them with the command below.

```sh
node --test tests/ffscouter-registration-concurrency.test.cjs tests/christmas-shared-market.test.cjs tests/unified-background-feed.test.cjs
```

These six reviews do not settle the remaining proposals. No proposal was closed.

## Third pass against the repair branch at `e710d58`

### [#84](https://github.com/Tom-Peters/Torn-FactionStaxx/pull/84) — alert controls

At `ebee6d8d`, the proposal tested five additional switches. The current Command Centre groups them differently and already omits unsupported fields. It had lost the separate channel approval status and the explanation of member consent. The repair restores both in `src/features/settings/leadership-discord.js`. Inactivity, membership and defence depend on channel approval. The two private reminders depend on the individual member's preferences. An enabled switch provides no evidence of delivery. Tests exercise the full renderer and inspect the save payload, including partially supported responses.

### [#77](https://github.com/Tom-Peters/Torn-FactionStaxx/pull/77) — notification diagnostics

The tests at `2d607783` distinguish a development queue from live delivery. The existing preview checks for an unsent example or cached embed, and test delivery needs confirmation. These checks do not cover the proposed routing drafts, queue recovery actions or competition migration controls. Keep those proposals separate until their owner permissions and service contracts have been reconciled. No new queue action is exposed here.

### [#76](https://github.com/Tom-Peters/Torn-FactionStaxx/pull/76) — identity management

The proposal at `8d5550a0` includes owner-only role mapping, paginated identity preview, revision checks, per-member approvals and execution diagnostics. Current Discord channel and role selectors configure notification destinations. They do not establish authority to change members' identities. Leave identity management open for separate review. No role mutation was introduced.

### [#55](https://github.com/Tom-Peters/Torn-FactionStaxx/pull/55) — foreground CPR

At `c91f4f83` the proposal adds automatic capture on trusted interaction and separate coverage, planning and recommendation views. The current `src/features/settings/oc-cpr.js` checks visibility, focus and an explicit text selection in the active crimes page. It requires a separate submission. Preserve that behaviour. The proposed automatic sharing and additional views need their own scope and consent review.

Reproduce the current behaviour with the following tests.

```sh
node --test tests/discord-*.test.cjs tests/native-oc-cpr.test.cjs tests/repair-08.test.cjs
```

Ten historical client proposals have now been compared. The reviews record differences and leave the original branches open.

## Fourth pass against main 93ca3db and the repair branch at 2c30940

These are comparisons of the eleven remaining client heads on 27 December 2026. The findings distinguish retained behaviour from unresolved differences. No pull request was merged or closed.

### Account and dashboard

- **#1 at 06a2b6c9bf** introduced verified personal views, history, ranks and disconnect or erasure. The current connection code in `src/core/connection` handles acknowledgement, expiry and renewal. The navigation policy and personal renderer use current grants. The offline member test covers a permitted session and account navigation. It cannot verify historical server erasure or all roster scopes. Keep those checks for the access review.
- **#19 at 39b2696a5a** included a saved leadership widget order. Current `circle-home.js` distinguishes fresh, stale and missing evidence and `leadership-home.js` renders management summaries. The local dashboard pins do not implement server-synchronised leadership widget order. Retain the layout requirement for dashboard review. Do not introduce the old role editor.
- **#23 at 6d29cd2e1d** showed every row with a fixed update cadence. Current `competitions/home.js` reads one protected board for all displayed lanes. The presentation uses the snapshot time, the top five and the member's own place. The complete list belongs in Competitions. A ranked test member with 125 E lost the pending refresh warning after an access read on the old build. The new installer test exercises that case. The war refresh fixture separately reproduced a 12-row table shrinking to ten when the announcement response replaced it. Retain the proposal for comparison of both dashboard cards on devices.
- **#105 at 02ccd9e080** stores six authorised keys by faction and member and removes the external Hub launcher. Current `workspace-picker.js` and `workspace-directory.js` retain the scoped store and check the connection generation. The dashboard pin tests cover revocation, switching, reordering, invalid storage and war or seasonal priority. Review migration of actual saved preferences before closure.

### War and attack

- **#25 at 179ab026f8** used Command, Enemies, Assignments and My war as the four primary actions. The current war workspace offers eight shortcuts to eligible leadership, including Targets, Attendance, Matchups and War comps. The navigation tests check the role gate and four-column layout. The two layouts differ. Preserve the current permission model and review the smaller layout separately.
- **#192 at 7f9926c008** includes generated attack regions in addition to the isolated preparation described in its opening notes. The current controller, discovery, combat evidence and Save Chain modules have all changed. The present tests cover the eligibility cut-offs and the saved countdown policy. Keep receipt compatibility, final-click checks and live permissions separate. Importing the older generated regions would replace newer decisions.

### Settings, navigation and presentation

- **#146 at 5fb1faa1c1** grouped recovery and destructive settings. Current `connection-actions.js` and `key-actions.js` give Disconnect and Remove saved key the danger style. The shared switches use native inputs. The Settings lifecycle test checks one selection per destination and clearing private controls on exit. Actual key recovery through a userscript upgrade remains open.
- **#147 at 293b296036** proposed a Back tooltip naming the previous authorised route. The current navigation renderer filters related links and uses a stable accessible Back label. It lacks that contextual tooltip. The history tests establish navigation behaviour only. Retain the wording question for accessibility review.
- **#148 at 2a69ad5c81** embedded a standalone design factory with its own tokens. Today's `src/ui/design-system.js` supplies switch, button, field and disclosure helpers alongside separate theme tokens. Source parity tests cover assembly. They cannot establish equivalent appearance across every old control.
- **#150 at 297af2cd03** supplied another isolated component factory and CSS. Current shared navigation, feedback, table and chart modules have separate owners. The component tests exercise semantics and manual handlers. Keep the old visual fixture for review and avoid installing a second factory.
- **#118 at 2e7dfb5afc** combines data and styling passes. The installed source has separate worker read, cache and valuation paths. The proposed form, seasonal and responsive CSS blocks are not byte-identical to the current assembly. Request coalescing, denied price reads and responsive layout have separate checks. These do not prove every historical styling or data change equivalent. Retain for a split review.

Reproduce the focused checks from the repository root. Run the verified browser check with the v0.8.45 compact installer as its first argument.

```sh
node --test tests/{dashboard-pins,competitions,war-manual-leaderboard,war-navigation-eight-buttons,war-competition-navigation,repair-08,shared-workspace-components,attack-assistant-discovery,attack-assistant-chain-save,attack-assistant-controller,attack-assistant-combat-evidence,workspace-performance,christmas-shared-market}.test.cjs
```

All 21 client proposals now have an initial comparison. Recheck the head, remaining differences, device evidence and owner decision before closing any of them.

## Head reconciliation and recovery review, 27 December 2026

The 21 open historical client proposals were checked against the recorded head prefixes and the draft at `0a6026f`. All matched. Twenty target main. **#146 targets `ui/polish-corestaxx-consolidated-07101`**, so its patch is relative to an intermediate branch. Keep it open for the client maintainer's device acceptance review. Its browser check assumes a connection directory and Back path from v0.7.102. The present disconnected route goes to account recovery and hides unrelated shortcuts. The current browser test checks both danger buttons, the recovery path and combat gating. The old path and the new path are not interchangeable.

- **#23** remains open for the competition display review. The four-member offline fixture checks a zero score, an unranked member, a partial row and later evidence. Missing counts are now labelled unavailable and a mismatched personal position cannot replace the viewer's own. The proposal's fixed polling cadence and complete home table remain outside this repair.
- **#84** remains open for the notification review. Simulated sample and cached previews use GET only. A lost grant or a denied preview clears the controls, and a stale channel discovery button cannot start a request. These checks cannot demonstrate a real delivery.
- **#353** remains a documentation decision. The patch still touches the README only. The client maintainer needs verified legacy service availability before retaining the operational claim.

No original branch or proposal was removed. Recheck each target and head immediately before any future decision.

## Rechecking historical read behaviour against 715902c

All 21 recorded proposal heads still matched on 27 December. The following checks compare behaviour where the proposed helper names no longer match the installed source.

- **#93** shares identical pending registration reads. The current combat transport also separates credentials, rejects both waiting readers after an account change and retains a provider cooldown across a combat context change. The historical source extraction test cannot run unchanged against the compact installer.
- **#103** reuses observations within one access context. The current tests also verify a fresh shared read after a completed cache entry loses its grant revision, reject future or stale observations, and distinguish an absent endpoint from explicit denial. The fallback label is now “Torn API”.
- **#353** still only changes documentation. Both installer forms use a single matching hostname grant. The offline upgrade and recovery checks preserved installation identity, header preference, training goal and consent values. This leaves the old endpoint's availability unverified.

Run `node --test tests/{ffscouter-registration-concurrency,christmas-shared-market,corestaxx-endpoint}.test.cjs` in Bash. Keep the proposals open for the separate review decisions above.
