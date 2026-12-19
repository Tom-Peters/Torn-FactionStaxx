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
