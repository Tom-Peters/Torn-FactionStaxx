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

The 30 regression cases passed against the reviewed runtime. The comparison covers three proposals. It makes no finding about the other proposals.
