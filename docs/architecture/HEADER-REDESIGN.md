# Header redesign — approved implementation batches

Baseline: main `6e8d41aa402e080430387e8f1e35c2ed0f3902da`, v0.8.3. The recorded v0.8.3 release is the rollback point. Older open PRs (including #271, #332, #353, #148 and #192) relate to earlier runtime or docs work; none is an approved current-header replacement. Do not merge them as part of this change. Related programme #102, design #107 and architecture #156.

## Audit

- `src/ui/shell/status-structure.js` constructs the single bar and metrics; `status-shortcuts.js` owns war navigation and the command host/fallback. The daily-reset DOM slot is reused by the preparation and active war painter, so hide it only outside war.
- `status-paint-poll.js` paints training/peace/recovery/event states and owns existing bounded resources/objective/competition polls. `war-status-paint.js`, `live-war-status.js` and `war-status-cells.js` retain tactical decisions, score, chain, finish, war energy and preparation. Display modes must not replace the scheduling phases or war decision logic.
- `status-resume.js` restores a display-only cache; it must not become a source of action authority. `status-lifecycle.js` anchors the bar in native content; existing tests prohibit overlaying the native header.
- Attack Assistant owns its admitted renderer and dispatch path. Retain the existing fallback, target selection and manual-click guards; do not duplicate a renderer, start API polling, or automate gameplay.
- The global FFS toggle uses `fsSetCombatToggle('ff')`, including explicit consent and registered-key rules. Move access to Home and Settings; no default enable for an account without consent. Existing disabled preferences must be preserved.
- Native gym summary has owner-scoped freshness and permission guards and existing polling. Existing contextual mount/registry and preference contracts are foundations, not evidence of a live arbitrary module activation or a general CoreStaxx preference endpoint.

## Batches

1. Candidate v0.8.4: two visible operating modes (unknown remains a verification status), preserve preparation/stacking/advice and event timing as activities; hide ordinary reset; remove FFS from command navigation and provide a guarded Home control, retaining existing consent. Adjust normal metric grid. No backend, API, permission or action behavior changes.
2. Compact global header and sticky combat strip: preserve war-specific score and chain controls; position within actual Torn scroll container without covering native UI; keep drug and personal energy compact; explicit missing/stale data, urgent chain and eligible retaliation affordances. Protect 320/360/390 px, tablet and desktop; verify actual device separately.
3. Contextual module host: reuse central page detection, permission admission and cleanup. Pilot native Training module on gym with existing shared summary/cache; no automatic training. Extend existing recommendation model only where sufficient verified evidence is available; other pages follow approved scopes. No revival of standalone tools.
4. Home and customisation: use existing permission-filtered route/dashboard pin store, per-module preferences, Full/Compact/Minimal with Compact default, mandatory war/combat status and recovery controls.
5. CoreStaxx preferences: confirm actual private backend authenticated contract and revisions before enabling transport. Preserve opt-out/local fallback, account boundaries, existing FFScouter choices and conflict handling; never ship private implementation in this repository. No deployment during a critical chain.
6. Exact-head parity, regression, connected/browser and physical PDA acceptance; reconcile main, preserve rollback, publish each validated runtime batch using the canonical installer and unchanged update path.

This is an incremental redesign, not completion of all planned surfaces. Do not treat an isolated browser fixture or draft as a live release.

## v0.8.5 batch 2 candidate

Base v0.8.4 merge `4f0969313b132171d74d509aa0ab5f676bb6abe9`. Relocates the existing drug cooldown control next to personal energy and the existing chain/attack strip; uses owner-scoped recent resources or the visible native energy bar only. Energy below 25 is red, no fabricated zeroes, and the cooldown opens the native faction drugs page only with a verified personal permission. The chain clock uses existing war telemetry and, in peacetime, only a visible own-faction native chain reading; no new API reads. Unknown chain readings remain explicit outside supported contexts, including travel. The existing Attack Assistant owns its actions and eligibility.

Full/Compact/Minimal and a 1–300 second display warning (default 90) are device-local, account-scoped settings; they do not override attack admission or change the existing Chain Save policy. Minimal preserves combat controls and expands ordinary rows when a verified urgent chain or visible retaliation is present. Compact suppresses the ordinary tomorrow line; event and war details remain. Sticky positioning keeps the compact shell together under a recognized native header, falls back to in-flow when offset/space cannot be verified, and does not move or independently pin the protected attack renderer. Native scrolling/PDA acceptance is still required. CoreStaxx sync, shortcut ordering and the contextual gym toolbar remain separate later batches.

### Owner clarification: four visible statuses and Attack Assistant recovery

Show Peacetime, Stacking, War and Seasonal. Legacy training/recovery schedule values are presented as Peacetime; preparation is presented as Stacking. Keep unknown/checking/cached states honest. Active ranked-war telemetry takes precedence over seasonal presentation. New leadership schedule choices use the existing peace/preparation/war API keys, while existing weekly legacy choices and distinct objective policies remain editable; no server-side schedule or objective migration is implied.

Correct the invalid unquoted CSS attribute value for normal seasonal layout, which also invalidated the minimal-mode selector. Combat settings can now recover a missing local Attack Assistant advertisement through an explicit, throttled, verified account check directly in Combat & FFScouter; only the original exact hint can trigger automatic discovery. Independent consent, transport admission, current-owner checks and existing API budgets are unchanged. The actual reported account's preference endpoint has not been verified by this offline fixture; no CoreStaxx deployment is included.

## v0.8.7 PDA corrective release (rebased on v0.8.6 Discord settings)

Physical PDA feedback showed Compact still used the Full layout's large cards, empty tracks and duplicated navigation. In ordinary Compact presentation, the phase and non-competition summary share the first row, with smaller inline metrics and tactile manual navigation. The cooldown control already opens faction drugs, so its duplicate shortcut is suppressed only when that control is visible; Gym is suppressed only on the Gym page. Routine objective prose is omitted, event preview remains concise, and member alerts retain their text. Unknown/inactive peacetime chain chips are omitted in Compact; active/cooldown/urgent and war information remain. Full and Minimal behavior is unchanged. The PDA-width responsive fixture explicitly tests constrained content width, festive preview, action visibility and a compact height bound.

The Attack Assistant Settings shortcut previously checked a route policy which requires an open panel before opening the panel. The correction verifies the existing member permissions and session, opens the shell, rechecks the owner and route, then navigates to Combat & FFScouter. This repairs both fallback and admitted command controls without granting assistant admission, consent or preferences. No CoreStaxx change, new API poll, or automated gameplay is included; actual physical PDA and connected settings acceptance still require the owner's confirmation.

## v0.8.9 PDA fit and continuously visible Attack Assistant preferences

The page-resume height reservation is display-only and now ends at verified repaint even when the phase stays unchanged. All three verified layouts size to visible content rather than retaining the previous page's height; Compact uses a full-width title row, inline summary and short seasonal preview. Minimal retains essential combat actions and urgent information. A native top-right Full/Compact/Minimal selector uses the same account-local preference as Appearance; it is locked while the account is unverified or resuming.

Combat & FFScouter shows the complete preference schema as clearly labelled, read-only defaults before admission. Once the original verified owner, explicit session choices and transport scope are admitted, the actual saved preferences load automatically once per visible generation. Failed reads allow explicit retry; no additional Torn API polling, consent bypass, new write or CoreStaxx deployment is introduced. Revocation discards the actual account's values and restores the safe defaults. Browser fixtures cover the cached-height regression and settings lifecycle; physical PDA acceptance remains separate.

## v0.8.10 navigation stability and contextual gym

The proof-checked, display-only navigation resume reads the same account-local density as live Appearance and the header selector. Normal resume no longer reserves a previous page's height, repeats checking text or restores actionable commands; cached command placeholders remain inert. War resume retains its existing safety and telemetry path. Same-status tomorrow plans are omitted; permitted objectives stay visible while data is unavailable, not as invented counts. Cooldown unavailable remains a dash with explanation (no live device/API evidence of the missing value).

Attack Assistant has its own Settings category, header shortcut and search result. Explicit choices are retained only inside the existing tab-scoped verified session envelope, not in cross-device storage. Exact session credentials, expiry, actor, permissions and server advertisement must match before replay; the stored choices cannot restore a live admission. Each new document with both choices enabled can perform at most one guarded, independent CoreStaxx admission read after normal verification. Revocation, disconnect, new session, account mismatch and changed permission signature retire access. Existing preferences remain server-owned and load automatically when admitted; privacy withdrawal and leadership policy keep separate gates.

The gym-only native read-only toolbar uses the central contextual activation boundary and existing shared gym cache. It mounts below the status header, retires on context/account/permission loss, and has no independent API polling or gameplay actions. The separate remote module-preference pilot remains disabled. No CoreStaxx deployment; physical PDA acceptance remains outstanding for this release.

## v0.8.11 header continuity and gym planning

Normal navigation resumes recent owner/proof/session-bound cooldown and objective readings, and combines a recent active-gym cost with visible Torn energy. Cached values are marked with a tilde and cannot admit actions; objective samples expire after five minutes and across TCT days, gym samples after ten minutes. A future observed drug deadline remains visible through partial resource failures without changing the tactical resource cache or declaring an expired historical countdown ready. Account invalidation clears these header records. Full peacetime uses the compact command arrangement where space permits.

Native gym planning adds trainable energy and remainder, known gym dots/stat availability, and optional explicitly historical estimates from the member's own existing recent captured logs. Missing catalog fields or evidence remain unknown; estimates do not assert training gains for the current gym, happiness or perks. No additional Torn calls, standalone script integration or automation. Existing admission and gym-context lifecycle remain mandatory.

After first affirmative Attack Assistant feature consent, the usage switch defaults on and the current settings view requests independent verified access automatically; existing saved choices and explicit opt-outs are respected. Manual retry remains available following failure. Receipt sharing, leadership authorization and current-session consent requirements remain unchanged. No CoreStaxx deployment, no physical PDA acceptance claim. Exact release gates remain required.

## v0.8.13 native training predictions

Use Torn v2 active gym and unlocked availability with nested public gym modifiers. The existing central scheduler reads personal battle stats only in admitted peacetime gym/home contexts, at most once per 15 minutes per verified session (including reloads). A reduced shared gym catalogue may be supplemented by one centrally budgeted public Torn catalogue request per cache lifetime. Public API schemas: https://www.torn.com/swagger.php. No new CoreStaxx endpoint or deployment.

The gym planner estimates base gains for whole available trains using the published https://wiki.torn.com/wiki/Gym model, with estimated happiness loss between trains. Unverified perks and stats above the former 50m cap are not extrapolated; recent observed rates remain explicitly historical. Goal selection, alternative unlocked gyms, drug cooldown, refill objective evidence and possible boosted happiness reset are advisory, never gameplay automation. Personal goals are owner-keyed on the device; cross-device sync requires a separate server contract. Gym availability is not hidden gym-experience progress. Existing permission, consent and phase restrictions remain in force. Actual PDA acceptance remains outstanding.

## v0.8.14 TrainingStaxx model parity and cache-first planner

Investigated owner-authored TrainingStaxx v0.42.5, main installer blob `06185d488771ccb183be67e2a774ef7c37dfa5a6` and its [calculation audit](https://github.com/Tom-Peters/Torn-TrainingStaxx/blob/main/docs/TRAINING-MODEL.md). Ported the pure Vladar/JTS V2 gain model, distinct stat constants, multiplicative recognised gym perks, mean happiness loss and post-50m community approximation. The synthetic reference cases are generated from the old source, not personal account data. Per-energy display is the old tool's single-train rate, not batch average. Manual extra gym bonus, future perk changes and actual random gains remain unverified. [Training formula](https://www.torn.com/forums.php?p=threads&t=16182535); [specialist requirements and API dot scaling](https://wiki.torn.com/wiki/Gym).

The existing verified foreground scheduler warms stats (15 min) and normalised perk multipliers (30 min) across ordinary peacetime pages, reads the gym and catalogue concurrently, uses complete cached ratings to repair incomplete active-gym display immediately, and uses visible native happy/energy when available. Unknown values remain unknown; incomplete catalogue retries are bounded to five minutes. An observed gym-page energy decrease requests a bounded battle-stat check (minimum 30 s), never proves a train. Owner/proof/session fencing, phase, permissions, preference and central transport remain in force. Cold loads still depend on Torn/CoreStaxx and the shared budget; actual PDA timing must be measured.

Natural-only 24h and 7d scenario uses verified regen increment, interval and tick, sequential V2 model and quarter-hour happiness regeneration, assuming ideal on-time manual training, no drugs/refills/sleep, constant gym/perks. Specialist stat ratio gaps are advisory, not proof of membership, prerequisite unlock or fee. The next parity batch should cover full budget-aware natural/Xanax/refill scenarios, sleep, jump/stack/booster simulations, inventory and prices through existing providers, history/verification and richer balance/goal reporting. Do not restore standalone script runtime, separate scheduler, extra API key or automatic gameplay. No backend deployment.

### Attribution for adapted calculation logic

TrainingStaxx v0.42.5, Copyright (c) 2026 IamEEKY, MIT License.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

### v0.8.15 — gym feedback and mobile sticky density
- Retain selected full/compact/minimal density in normal flow, automatically use minimal while pinned during normal peacetime; retain war, stacking, chain warnings and active seasonal telemetry.
- Mobile header and contextual gym panel use near-viewport width, leaving a 4px edge inset without resizing Torn content. Gym timings, alternatives, forecasts and ratios are available in a collapsed disclosure.
- Compare newly visible native gym gain text with a frozen pre-train model and corroborated native energy cost. Old results and energy drops alone cannot train the model. Same-stat/gym/perk/context corrections use a bounded median and gradually ramp over three comparable results. Session-only, owner/proof-bound samples; no extra requests, gameplay action, or CoreStaxx changes. Unverified perks remain labelled base; failed perk reads retry on a bounded existing transport interval.
- Actual device evidence remains required for native result matching and perk availability. Rollback: known-good v0.8.14.

### v0.8.16 — stable sticky scrolling
Preserve the measured normal-flow header height as a bottom flow reservation while the peacetime header is temporarily minimal. Small hysteresis avoids repeated toggles around the native header edge. The reservation clears when restored/hidden, during resume, and outside automatic collapse; war, stacking, seasonal and chain-warning behavior stays unchanged. Browser regression checks one-pixel scrolling in both directions, scroll position, document height and native-section coordinates on mobile and desktop. No new requests or backend changes. Physical Torn PDA retest pending; rollback: v0.8.15.

### v0.8.17 — scroll-independent sticky presentation
Physical PDA still jumped on v0.8.16. Replace scroll-frame density changes and height compensation with a boundary IntersectionObserver, native CSS sticky, and a visual-only transform of the command row. Preferred density and all layout dimensions remain fixed across the sticky boundary; ordinary detail rows become invisible without leaving layout and the transparent unused region passes taps to Torn. Urgent chain/retaliation and war/stacking/seasonal presentation remain visible. The account-local Display setting **Pin header while scrolling** defaults enabled and permits a non-sticky diagnostic fallback without disabling the header or its controls. No new requests or CoreStaxx changes. Retest on actual PDA; rollback v0.8.16.

### v0.8.41 — sticky status layering

PDA Items screenshot shows the equipment preview overlapping the pinned command strip. Raise only the sticky status host from z-index 2 to 500, a bounded content-overlay layer below higher-level dialogs. Keep its native header offset, pointer handling, normal-flow and modal stacking unchanged. Offline browser fixture reproduces an overlapping equipment layer and verifies the header and higher-priority dialog remain accessible. Actual Torn PDA stacking contexts still need device acceptance. No API, layout or scoring changes. Rollback: v0.8.40 / 3f26e06.
