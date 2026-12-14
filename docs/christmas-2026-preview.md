# Christmas Town 2026 — FactionStaxx 0.7.96 preview

Published 14 December 2026. This is an isolated manual acceptance preview, not the stable faction auto-update release.

- Exact tested userscript: [immutable preview](https://raw.githubusercontent.com/Tom-Peters/Torn-FactionStaxx/c342a39532c9b35128122263fa817741d198b9f4/FactionStaxx.user.js)
- Candidate: [PR #126](https://github.com/Tom-Peters/Torn-FactionStaxx/pull/126), [programme #124](https://github.com/Tom-Peters/Torn-FactionStaxx/issues/124)
- [Regression run 49348667953](https://github.com/Tom-Peters/Torn-FactionStaxx/actions/runs/49348667953): 687 passed, 0 failed; syntax passed. Browser job skipped, not passed.
- Production main remains 0.7.95 at 55a17ff28aaacf59bf96c290a141c24a0b87c721 at preparation time. No stable installer, backend, or automatic update changes. Preview version is also used by another open candidate; reconcile before stable publication.

## What's included

Native Christmas dashboard and compact overlay, daily rewards and personal journal, foreground-only visible-item radar with configurable categories and screen regions, seven individually opt-in manual game aids, manual same-map route/checkpoint planner, historical and locally reviewed coordinate catalogue, official activity import, manual reward annotation, estimated earnings with price/evidence coverage, local backup/restore, collection and personal goals. Competition earnings is a fictional demonstration only.

## Manual acceptance

Use one enabled FactionStaxx instance at a time. Existing script metadata still points to the stable main installer for updates; for a controlled pilot, temporarily disable automatic updates if supported and disable the stable instance before manually loading the pinned preview. Restore the stable installer after testing. Never distribute the preview as the stable release. Do not enter new credentials or enable any helper whose current rules have not been checked.

- [ ] On PDA and desktop, verify sign-in, permissions, home, war navigation and timers remain correct, including disabled seasonal access and war/preparation suppression.
- [ ] Check 320–390px mobile widths and desktop, scroll, focus, touch controls, overlay close/reopen, no clipping or overlap with native controls.
- [ ] Verify event calendar and actual 2026 visible map DOM; explicitly initiated radar only, no hidden items or automation, cleanup on interaction/blur/close/map change.
- [ ] Confirm current Torn rules and actual game structure before enabling each of the seven default-off helpers.
- [ ] Check daily rollover, account/season isolation, manual ledger correction, backup/restore and missing-price handling; no raw private payload sharing.
- [ ] Validate official 2026 activity/reward schemas and shared-price compatibility; no automatic reward extraction or live faction scoring until independently validated.
- [ ] Reconcile other version 0.7.96 candidates and production head, complete responsive browser checks and record actual device acceptance before stable merge.

No claims of live 2026 compatibility, actual map coordinates, verified automated earnings, live competition or physical device acceptance are made by this preview. Existing release gates remain in force.
