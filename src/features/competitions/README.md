# Competitions source module

Source-only extraction; the installer remains a single legacy-inline userscript. Each region is assembled in its original lexical position; no new runtime loading, capabilities, API calls, permissions or scoring behaviour are introduced.

- `model.js`: competition formatting, creation data, readiness and practice prizes.
- `presentation.js`: prize, timing, standings and lane presentation.
- `home.js`: competition home and overview.
- `ranked-policy.js`: ranked-war eligibility and mutation policy.
- `workspace.js`: competition workspace and existing actions.

The seasonal competition preview remains owned by the events module. Canonical source parity and the deterministic compact installer are release gates. Edit these source files, then run `node development/sync-feature-sources.cjs --write` and `node development/compact-installer/release-compact.cjs --write`.

Gym competition evidence: adjusted modes require a usable locked baseline. Captured raw energy is shown separately from adjusted scoring and prizes. Readiness explains that a contest with no usable baselines waits in the schedule; standard gym-energy scoring requires no baseline. Personal manual sync continues through the consented session route and reloads the uncached competition view.
