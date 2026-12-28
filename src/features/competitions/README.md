# Competitions source module

Source-only extraction; the installer remains a single legacy-inline userscript. Each region is assembled in its original lexical position; no new runtime loading, capabilities, API calls, permissions or scoring behaviour are introduced.

- `model.js`: competition formatting, creation data, readiness and practice prizes.
- `presentation.js`: prize, timing, standings and lane presentation.
- `home.js`: competition home and overview.
- `ranked-policy.js`: ranked-war eligibility and mutation policy.
- `workspace.js`: competition workspace and existing actions.

The seasonal competition preview remains owned by the events module. Canonical source parity and the deterministic compact installer are release gates. Edit these source files, then run `node development/sync-feature-sources.cjs --write` and `node development/compact-installer/release-compact.cjs --write`.

Gym competition evidence: adjusted modes require a usable locked baseline. Captured raw energy is shown separately from adjusted scoring and prizes. Readiness explains that a contest with no usable baselines waits in the schedule; standard gym-energy scoring requires no baseline. Personal manual sync continues through the consented session route and reloads the uncached competition view.

### 08C refresh behaviour

A routine identity read cannot confirm that gym scores were recalculated. A pending sync warning stays visible to a consenting member even with an existing rank. A later session sync replaces the warning. The competition position is invalidated before the next status paint.

A manual war refresh returns announcement places. The workspace reads the complete standings and member access once before replacing the current board. It checks the competition, account, permissions and snapshot times. If this read fails after a confirmed post request, the notice retains the queue outcome. Refreshing the view does not repeat the post.

Regression coverage lives in `tests/repair-08.test.cjs`, `tests/war-manual-leaderboard.test.cjs` and the offline compact installer fixture in `development/repair-verified-browser-check.cjs`.

### 08C recovery display

An unavailable board, a valid empty ranking and an unknown count have distinct labels. Missing evidence never supplies a zero count. An explicitly mismatched personal row cannot supply the viewer's position. The full workspace also rejects a mismatched board when refreshing after a war announcement. Run `node --test tests/competition-recovery-home.test.cjs tests/war-manual-leaderboard.test.cjs`. The four-member fixture is synthetic and does not verify or modify a live practice contest.
