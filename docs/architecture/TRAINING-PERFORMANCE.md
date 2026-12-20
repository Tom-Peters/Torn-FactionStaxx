# Training performance — v0.8 blocker

Base: main v0.8.36, aae8e5c29b176711fe3947409026dd2b22b847f5.
Candidate: v0.8.37. Client only; no CoreStaxx backend, competition scoring, data model, permissions or API budget changes.

## Startup and dependency audit

- The existing shell and contextual adapter require verified status-bar/personal permission, consent, foreground gym and an eligible faction phase. That admission boundary is intentionally retained; cold identity/permission renewal can still require network.
- Previously the status poll returned before gym refresh when any status-bar request was pending. Gym refresh now runs independently, using its existing per-request coalescing, cache TTL and backoff.
- Previously personal gym selection was awaited only after the shared public catalogue and optional direct catalogue enrichment completed. Both reads are now independent: a valid cached or reduced catalogue publishes the personal gym/cost immediately; subsequent complete ratings enrich that same observation. Changed gym IDs invalidate conflicting old readings immediately.
- Native sidebar energy/happiness are already read from visible local Torn DOM. Explicit visible active/current gym labels can now match a unique gym in a fresh catalogue, without waiting for a request. This is presentation-only, never persisted as API or competition evidence. Unknown/ambiguous labels do not invent a gym. Actual Torn PDA DOM selector coverage still requires physical acceptance.
- Repeated synchronous header/planner paints share a gym/energy sample within a paint; the public catalogue JSON is only reparsed when its stored bytes change. Existing native mutation observation coalesces relevant gym/energy changes into a frame, without extra polling or a second observer.
- The planner keeps its normal stat tile and energy-plan geometry while hydrating, with explicit unknown labels rather than fabricated zeroes. It does not make gameplay actions.
- Prediction equation, verified perk/stat cache boundaries, actual-vs-predicted calibration and scoring authority stay intact. Competition-home request cadence, shared collector and leaderboard code are unchanged.

## Acceptance gates

- Existing full regression and deterministic compact installer parity.
- Targeted gym tests: slow CoreStaxx catalogue and slow direct enrichment, no extra request on visible label, unknown/ambiguous evidence, changed gym invalidation, account/permission isolation, bounded stats/perks reads and unchanged numerical reference predictions.
- CI mobile fixture runs real generated adapter, gym module, native bars and canonical CSS at 320/360/390/768px under 4x CPU throttling. Measures from admitted activation to rendered cached/native count, refresh and energy-change display; each must be under 500ms, no provider requests, no overflow, bounded hydration geometry change. Synthetic fixture timing is **not** live PDA performance.
- Hold merge/release until exact-head checks pass and owner confirms no active/critical chain. Known-good rollback: v0.8.36. Keep update URL unchanged. Physical PDA validation remains outstanding until owner tests.

## v0.8.38 follow-up: physical PDA cold-load report

Owner's screenshot after v0.8.37 showed Frontline Fitness and 30/150 energy on the native page, while the planner stayed unverified until API data arrived. It also showed a separate enabled training script requesting its own data. The owner was asked to disable the redundant script; no assumption that it caused the entire delay.

The previous native fixture only recognised an explicit "Active gym:" heading and required a warm catalogue. Extend presentation-only detection to exact known gym names adjacent to the native "You have ... energy" summary, confined to visible gym content; reject ambiguous and list-only names. Include a small read-only public reference table for standard/specialist gyms from https://wiki.torn.com/wiki/Gym, labelled reference in the planner, and prefer fresh API catalogue/verified observations where available. No reference-derived observation is persisted or used as training/competition evidence. Predictions still require valid personal stats and happiness; no fabricated stats.

Add cold-cache Frontline Fitness fixture (30 energy, 25 per train, one available train, 7.5 strength/speed dots) and API-cost precedence regression. Physical DOM is still uninspected: the fixture models the screenshot, so PDA acceptance must be repeated after release. Rollback: v0.8.37 / 10ec50f.

## v0.8.39: unverified cold-start local calculator

PDA reported a roughly one-minute startup on v0.8.37 with the API governor reserving the budget and no verified identity. The native toolbar was admitted only after the protected status bar. Start its existing contextual lifecycle independently at shell startup. While account verification is pending, only own visible native gym name, energy, happiness and unambiguous stat labels/values plus the bundled public gym reference are used. No ID, protected cache, API, sharing, calibration or competition evidence is read or written by that local calculation. Explicit known nonmembership, verified permission/phase restrictions, hidden pages and disabled presentation still suppress admission. Keep one adapter, recheck current permissions on every paint, and promote to the shared summary when admitted. Verified planner predictions prefer current visible stats over a potentially stale API sample; calibration and scoring remain API-authoritative.

The browser gate now runs the actual compact installer with exhausted API budget, no cached identity and screenshot-shaped native markup, in addition to the existing authorised mobile fixtures. This is synthetic DOM, not physical PDA acceptance. Rollback: v0.8.38 / 8e615cb.

Initial full-installer test exposed 1.57 seconds at 4× CPU despite removing the account gate. Move the two pure native gym/energy declaration regions earlier in the same executable; on gym pages with an available native anchor, mount the existing local-only adapter and yield two animation frames before initializing the rest of the shell. No second renderer or remote executable. The test records the first browser animation frame containing populated predictions rather than the later test-driver polling time, and still requires <500 ms; it separately waits for the whole shell and validates no duplicate planner, restricted status bar, or provider request.

## v0.8.40: local-first status bar and verification priority

Render the same status host before the account and dashboard shell initializes. Until verified, show only native energy, reference-derived train count, ordinary Torn navigation and a clear connection state. Protected status, competition and war controls remain hidden pending the existing permission gates; known nonmembership and the disabled-bar preference still suppress presentation. Honor provider cooldown and the existing rolling 30-request ceiling. Ordinary priority reads use up to 26 slots; the remaining four are reserved for the current PDA key's exact basic/faction verification reads (including bridge fallback). Active-war chain, members and ranked-war reads retain their existing critical allowance. No change to training predictions or competition evidence. The offline cold-start browser gate now measures both the planner and top bar at 4x mobile CPU with no outbound request under a completely exhausted budget; physical PDA acceptance remains outstanding.
