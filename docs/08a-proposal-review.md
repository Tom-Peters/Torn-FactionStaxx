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
