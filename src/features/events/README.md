# Seasonal events

Source-only legacy-inline boundary for the already shipped seasonal engine,
personal event calendar and Christmas Town workspaces. The 26 canonical files
own 3,989 existing lines:

- Event engine, calendar, context, festive countdown and dashboard hints.
- Achievements, loot valuation, challenges, globe/ornament reference and collection.
- Existing manual scratchpad, radar, word/garland, visual/typing, preferences,
  coordinate and saved-route tools.
- Readiness, manual assistant and overlay lifecycle.
- Session analytics, reward classifications/evidence, journal, overview,
  local backup/goals, participation and workspace routing.
- Existing competition draft/earnings/enrolment previews.

The original execution order and closure state are preserved. Historical
internal Christmas region markers remain intact for existing source tests;
new outer source boundaries do not supply independent runtime activation.
The shared verified session, event timing, visibility, war and permission gates
remain authoritative. Manual tools retain their existing restrictions; no
requests, consent, gameplay, timers, storage keys or scoring behavior change.
No new event dates, game features, live sharing or automation are introduced.

## Build and tests

Run the standard feature source synchronizer and application regressions:

```sh
node development/sync-feature-sources.cjs --write
node development/sync-feature-sources.cjs
node development/sync-ui-design-system.cjs
node --test development/ui-feature-source-sync.test.cjs
node --test tests/*.test.cjs
```

The Christmas readiness, event timing, manual-helper, privacy, backup and
workspace tests remain mandatory. Verify the exact candidate browser checks
before publishing, and retain physical PDA acceptance as a separate gate.

## Changelog and roadmap

- v0.7.157 candidate: source-only extraction of 3,989 existing lines into 26
  canonical files, with legacy test markers and event behavior preserved.
- Future work under #156: isolate shared event services, central lifecycle,
  permission-safe context mounts and event UI/style ownership. No additional
  Christmas behavior is in scope for this extraction.

## Shared and remaining source ownership (v0.7.169)

- `enrolment-preview.js`: Existing Christmas enrolment preview (read-only/demo).

Source-only extraction in original lexical positions; existing behavior, authority, privacy, and requests retained. No new automation or permissions. Deterministic compact release regenerated after source sync.

## Final residual source ownership (v0.7.175)

- `archive-view.js`: Permission-scoped personal seasonal archive projection.

All existing execution positions, private key handling, request cadence, read-only evidence, display cache limitations and permissions are preserved. Source-only ownership; no new loading, automation or data collection.

## Shared manual loot presentation (v0.7.178)

- `loot-presentation.js`: Shared signed currency estimate formatter for manual overlay, journal and workspace; preserves unknown, zero and negative values without changing collection, storage or sharing.

## Live Christmas Town companion polish (v0.8.18 candidate)

- One compact, movable left/right dock retains the existing local, foreground
  permission gates. The collector and manual tools are unchanged.
- Loot radar, game tools and daily progress have fixed, accessible navigation
  above an independently scrollable detail area. Only the selected section is
  constructed on first use; close, move, resize and tab changes clear snapshots.
- Daily recording stays behind the confirmed event and trusted-gesture gates;
  hidden sections cannot act. The device-side dock preference is page-session
  UI state only. No new API requests, game automation, selector assumptions,
  permission changes or historical claims.
- Local/browser test: `node development/christmas-overlay-browser-check.cjs`
  (requires Playwright/Chromium). Browser fixtures are isolated and are not live
  Torn or physical PDA acceptance. Rollback baseline: v0.8.17 at `e6d314e`.

## Live snapshot readability (v0.8.19)

- Loot matches and screen directions lead the radar results; the complete
  nine-region summary and enabled category counts are in a collapsed disclosure.
- The radar, visual game aids and typing snapshot survive scrolling the exact
  fixed overlay content only while the panel bounds remain unchanged. Native
  scrolling, map/board changes, focus loss, docking, resizing, tab changes and
  the existing expiry deadlines still invalidate snapshots. No rescanning.
- Recognising an already-enabled helper reveals it inside the overlay; the
  app does not enable helpers or take any game actions.
- Browser validation additionally exercises the actual radar renderer with
  synthetic visible and occluded map markers. This is not live-event
  selector or physical PDA validation. Rollback baseline: v0.8.18.

## Live map and personal pickup feed (v0.8.20)

- A rendered native Christmas map can enable the existing foreground manual
  tools before the shared event calendar confirms dates. This does not change
  faction plans, event scoring, sharing or the confirmed daily-reward gate.
- The presentation shell opens on a visible PDA page even when WebView focus
  briefly drops; automatic log reads, native map reads and reward writes keep the focus gate.
  Explicit personal API refresh remains available on a visible PDA page.
  A second accessible CT button in the status header opens the same panel
  above the map, away from the native PDA bottom controls. Blur clears snapshots.
- The compact dock shows a live activity shortcut and today's item/key find
  counts. Opt in once to use the authorised personal Torn Christmas Town log
  category; refresh on the focused page at most once per minute (manual refresh
  no more often than 15 seconds). The existing shared API budget applies.
- Records are local, account/day scoped and deduplicated by official log ID.
  Item names display when explicit item IDs are provided in recognised find
  records and the official item catalogue resolves them. Unknown quantities
  remain unknown. Logs may lag; the latest 100-record page is not complete
  historical coverage. No competition or manual journal totals are modified.
- Browser tests use local simulated log responses and a native-map fixture.
  Live Torn log field compatibility and physical PDA acceptance remain pending.
  Rollback baseline: v0.8.19.

## PDA live map and compact quick scan (v0.8.21)

- PDA screenshot verified the overlay opens and personal pickup counts can be
  imported (10 item finds and one key find in the observed example). The radar
  was rejecting the active map. An item layer can be zero-sized while its
  positioned children render; check the visible native surface and layer
  hierarchy instead, then individually hit-test every candidate.
- Only a trusted, explicit click on the active visible companion may invoke a
  scan when Android WebView reports no document focus. Passive log refresh,
  native game helpers and daily reward writes retain their existing gates.
  No automatic scan, fog reveal, gameplay action or shared scoring change.
- Add a compact one-tap Scan control. Default panel height is capped at 220 CSS
  pixels (42% viewport on short screens), expandable for details.
- Show pickup records before unrelated activity, explicitly identify missing
  item IDs, and preserve saved entries with stage-specific refresh errors.
  Exact live item field format and PDA radar compatibility still require
  acceptance; no invented quantities or values. Rollback: v0.8.20.

### Live 2026 PDA marker hotfix (v0.8.22)
Owner screenshots from v0.8.21 show the correct live Christmas heading, a successful NPC scan, a visible gift missed, and a quickly invalidated result. The native item-image probe is synchronous during a trusted scan, restores pointer behaviour immediately, and never alters visibility, map masks or gameplay inputs. Only loaded item images in native item nodes are considered; non-same-origin image paths are never interpreted as specific chest/key types. The actual image receives the outline. Known other-player motion is ignored only when the authenticated local marker is present; all unknown changes, own movement, NPC/item changes, view changes and expiry invalidate map outlines. The previous count may be labelled expired, without stale directions. Browser fixtures cover decorative, cross-origin, clipped, transparent and obscured sprites and the local/remote motion boundary. The live gift cause remains a hypothesis until physical PDA retest.

### Live 2026 PDA marker hotfix (v0.8.23)
Owner desktop diagnostic confirmed active native item layer, loaded gift sprite at `/images/items/christmas_town/gifts/animated/6.gif`, and hit stack `I, UL.map-controls, IMG, DIV.ct-item`. Computed Firefox styling confirmed native controls are transparent with no background image, generated content, border, shadow or filter. The radar now walks the browser hit stack only during the existing trusted scan and skips only visually unpainted native `ul.map-controls` and its `i` hit areas inside the active town. It stops at the first other element; actual opaque/painted controls, unknown overlays, invisible and clipped items are still rejected. No native control style, movement behaviour, visibility, or fog is changed. Test fixtures reproduce the reported stack and include covered/painted/unknown counterexamples. Physical PDA acceptance remains pending.

### Foreground automatic visible radar (v0.8.24)
Owner confirmed v0.8.23 recognises the native gift. Add account/year-local, opt-in Auto mode using the same visibility and hit-stack gate; markings follow currently visible native items without a fixed expiry and survive closing the tools panel. The existing shell tick and throttled native mutations refresh only the active permitted map; an unfocused PDA requires a trusted native click with a bounded 1.2-second render window. Blur, hidden page, lost access and navigation suspend or dispose immediately. No gameplay requests, background scanning, unmasking, hidden-player discovery or off-map loot tracking. The dock displays a count and an arrow to the nearest currently visible loot only if the authenticated local marker is visibly proven; screen direction is not pathfinding. Manual snapshots remain available with Auto off. Rollback: v0.8.23.

### Loaded nearby guidance (v0.8.25)
Owner live screenshots confirm the automatic marker and direction with the panel closed but show a visible gift being dropped near the native map edge. Auto scans sample multiple hit points for partially visible sprites. In addition to the existing strict visible gate, Auto mode offers guidance for already-loaded, direct native 30px item/sprite nodes on the current active map within nine inferred screen tiles of the proven local avatar. The recognized same-origin Christmas asset family, positive rendered geometry, loaded image and visible CSS ancestry are required; no intentionally CSS-hidden sprites, unknown covers/assets outside this native proof, map-wide position harvesting, state interception, new requests, visibility/clipping changes or gameplay inputs. Auto summary distinguishes strict visible from nearby loaded items; arrow is screen guidance, not a route or verified tile coordinates. Manual scan retains the strict visible gate. This interpretation is based on Torn's 2026 scripting announcement and the public CT Map View Extender precedent, not specific staff approval of FactionStaxx. Physical acceptance of extended guidance pending. Rollback: v0.8.24.

### Live acceptance and directional map pointer (v0.8.26)
Owner PDA screenshots and answers confirm v0.8.25 gift retention at the map edge, off-screen direction guidance and removal on pickup; live walking-speed performance remains unmeasured. Owner explicitly approved a matching directional pointer on the map. Auto mode now presents one noninteractive, category-coloured bearing arrow from the same nearest eligible item as the bottom control. The pointer sits near the visible avatar or within the native movement-surface edge for an off-screen target, based solely on existing radar screen geometry. It is suppressed for close loot, unproven map geometry, covering UI or loss of active visual scope, never modifies native map controls or clipping, and is removed on collection, blur and permission/navigation loss. No additional requests, background observation or simulated player actions. No route or tile-distance claim. Physical PDA acceptance of the new pointer remains pending; rollback v0.8.25.

### Live Word Fixer suggestions (v0.8.27)
The existing per-account/year Word Fixer opt-in enables a compact, noninteractive suggestion display below a uniquely recognised visible native Word Fixer game when space permits (dock fallback). Only a single visible letter-tile row or explicitly labelled jumbled-letter text is accepted; uncertain layouts produce no live result. The local limited seasonal/common-word dictionary ranks seasonal matches first, preserving exact letter multiplicity. Manual calculator now updates on typing. The existing overlay tick and scoped game observer remove stale suggestions on round changes, blur, permission loss or departure. No hidden state, requests, game input or submission. Synthetic browser coverage is not physical PDA or live native-layout acceptance. Rollback v0.8.26.

### PDA Word Fixer screenshot follow-up (v0.8.29)
Owner screenshots show the native title, drag/drop instruction, RIF and RAUWNP, and absent suggestions even with Word Fixer enabled. Add FIR and seasonal vocabulary, accept a uniquely visible plain title plus exact visible instruction and rendered letter rows (including explicit single-letter image labels/SVG/CSS text), position a noninteractive answer in the safe gap below the tiles. A short trusted native interaction lease handles transient PDA WebView focus loss, while hidden pages and permission loss suspend immediately. No hidden state, requests, or automatic game action. DOM shape in the screenshot is not proven; live PDA retest remains required. Rollback v0.8.28.

### Firefox-evidenced native Word Fixer fix (v0.8.30)
Owner provided a live hit stack confirming the game lives in #ct-wrap > .status-area-container > ctMiniGameWrapper > contentWrapper > gameBoardWrapper > game-board, with separate matching background and draggable lists. A second direct tile diagnostic confirmed innerText C, no background image or pseudo-content. The native reader now uses stable CSS-module prefixes, validates the matching lists, reads only visible direct draggable LI text, and clears on a changed visible game message or unknown tile. The manual recogniser uses the same verified board evidence; existing permission and foreground boundaries remain. No asset fetch, hidden state, OCR, automated gameplay, or API changes. Browser fixture reproduces the observed DOM (including no title inside the board), verifies IVY/ICE, positioning, timer-expiry/restart, hidden tile and permission cleanup. Physical PDA acceptance still pending. Rollback v0.8.29.

### Word Fixer vocabulary follow-up (v0.8.31)
Owner screenshot confirms rendered native letters GEPAACK and the local overlay; matching failed because PACKAGE was missing. Add an independently curated 960-word seasonal and holiday-related vocabulary extension to Word Fixer only, retain exact letter counts and existing Hangman vocabulary, and cover the seven-tile round in the browser fixture. No game answer extraction, additional requests, or gameplay automation. The vocabulary remains non-exhaustive. Rollback v0.8.30.

### Word Fixer space tiles and multi-word combinations (v0.8.32)
Owner level-8 screenshot shows SKOFCRTA_J (nine letters and one visible blank tile), previously rejected by the native reader. Recognise empty visible draggable leaf tiles only in the verified native board with the active guide; never read hidden/obscured tiles or background placeholders. Rank known Christmas phrases first, then search ordered dictionary-word combinations using exact letter multiplicity and exact blank count across all positive word lengths, with a bounded work/result budget and visible truncation notice. Manual underscores explicitly designate blank tiles; legacy whitespace remains input formatting. No hidden game answers, native input, or new requests. Browser fixture uses the screenshot's JACK FROST layout, multi-blank rounds and hidden-tile rejection. Rollback v0.8.31; physical PDA retest still required.

### Bundled English lexicon (v0.8.33)
Owner live screenshots show ICNE (NICE) and IISPTR (SPIRIT) missing from the curated seasonal vocabulary. Retain seasonal ranking and add a 96,191-entry lowercase English spelling lexicon (one to twelve letters; selected common Hunspell inflections), derived from the locally available SCOWL en_US dictionary with full notices in docs/licenses/SCOWL.txt and the distributed script. The deterministic development/build-christmas-dictionary.py generator minimises a trie into a shared-suffix graph; 298,071 packed bytes / 397,428 base64 characters, lazily decoded into bytes and node offsets only on first Word Fixer use. Traverse only letters actually available in the puzzle; bounded results/work, reuse last sorted inventory, exact blank counts and existing seasonal phrase precedence. No online dictionary calls, new permissions, backend, gameplay automation, or Hangman changes. US-based word list is not exhaustive, curated British/seasonal terms remain. Rollback v0.8.32.

### Hangman shared offline solver and cautious live preview (v0.8.34)
Reuse the existing 96,191-entry graph without duplicating dictionary data. Pattern-constrained traversal respects all revealed occurrences, wrong guesses, and exact word lengths; seasonal words and real curated phrases first, general dictionary matches second. For unmatched phrases, show independently matching words by position and explicitly label coverage as independent, not verified phrases. Manual pattern and incorrect-letter edits refresh immediately. The optional live controller shares Word Fixer's lifecycle and accepts only a unique visible Hangman heading and overt textual mask; visible explicit wrong-guess labels are optional, with an incomplete-clue warning when absent. No guessing from disabled keys or hidden DOM; avoid covering native controls. Synthetic labelled fixture only: actual native PDA Hangman layout not yet supplied/verified; manual helper remains available, live recognition fails closed if layout differs. No automatic guesses, additional game requests or backend changes. Rollback v0.8.33.

### Firefox-evidenced native Hangman (v0.8.35)
Owner pre-update Firefox screenshots establish the native board under CT mini-game wrapper, with direct word cells and alphabet list. Read visible empty/revealed cells and explicit correct/wrong keyboard classes; untouched cross graphics are not misses. Correct keys may become invisible and are validated against the already revealed letters without reading hidden glyphs. Use the shared local dictionary and show suggestions above the word row, clear on invalid/hidden clues or departure, never cover the alphabet or automate guesses. Native evidence shows a single eight-cell word; native phrase separators are not yet evidenced (manual phrase helper remains available). Browser fixtures reproduce the initial round and subsequent A/E/U misses and I reveal. Physical PDA retest pending. Rollback v0.8.34.

### Christmas-first Hangman recommendation (v0.8.36)
Owner PDA screenshot confirms v0.8.35 reads the four-cell pattern ?I?E and exclusions A/N/O/R correctly, but following the highest suggested letters failed. Torn's public Christmas Town wiki identifies Hangman as Christmas-themed. Equal weighting across the generic spelling lexicon biased coverage towards unrelated words. Use a focused independently curated Christmas shortlist (existing seasonal terms plus traditional carol, Nativity, gift and winter terms), then broader seasonal vocabulary, then English fallback when no higher-priority matches remain. Keep all matching candidates in the solver; show the active tier explicitly and report coverage only within that tier, with information gain as a tie-breaker. No game-answer key, hidden state, new gameplay requests, auto-guesses or backend changes. Screenshot-derived regression checks GIVE/WISE versus BIKE and fallback transitions; actual answer is unknown and success rate requires further live testing. Rollback v0.8.35.

### 2026 Christmas Town older-map trial (v0.8.42 candidate)
Owner approved the older reference map for manual comparison against live
Christmas Town, and confirmed increasing Y moves north. The owner screenshot
confirms signed visible coordinate format. The [official wiki](https://wiki.torn.com/wiki/Christmas_Town)
lists the new Candy Cane globe; a [2026 walkthrough](https://www.reddit.com/r/torncity/comments/1yoma7s/penguin_quest_2026_christmas_town/)
reuses an earlier map. Link to the original four 2023 images from
[Calligraphy's forum post](https://www.torn.com/forums.php?a=0&b=0&f=61&p=threads&t=16373930)
on explicit user tap only (no Torn game requests). Do not copy image bytes into
the public repo or imply 2026 validity. If the host blocks the image, the user
can choose a downloaded local image without uploading it anywhere.
Three personally matched landmarks fit an axis-aligned transform, require
a non-collinear third checkpoint within two tiles of the prediction, and
invalidate on map transition or large coordinate jumps. The marker is an
estimate, not proof of contemporary terrain. Map identity cannot be inferred
from the join URL or generic page title; route arrows remain disabled until
native map identity and the match are both available. No obstacle routing,
fog of war, terrain collection, automated movement or CoreStaxx sharing.
The existing live loot and NPC radar stays independent because a pixel-to-tile
transform for live sprites is not verified. Local size/collapse/layer settings
persist; trial alignment remains session-only. Source images are subject
to the external host/browser cache and no offline persistence is promised.
Physical PDA trial still required; safeguard the known-good main rollback.

### Region-blocked map host (v0.8.43 candidate)
The owner PDA screenshot showed an image served by the host that was actually
a regional restriction, rather than a map. Expansion no longer loads any
external image. Import a valid local image or explicitly try the original
host; even a successfully decoded image remains an unconfirmed preview.
Only a deliberate confirmation enables alignment. Rejecting a preview removes
it and clears alignment; changing region does likewise. No new map source or
2026 validity is established, and native map identity remains required for
waypoints. Coordinates and local settings remain independent of imagery.

### Local reference-image persistence (v0.8.44 candidate)
Per verified member, event year and selected region, a deliberately confirmed
imported PNG/JPEG/WebP (maximum 24 MB) is retained in same-device IndexedDB.
The minimap paints coordinates without waiting for storage; valid cached images
restore asynchronously without network access. Separate region selections retain
separate images; each can be forgotten. Cache errors degrade to session-only
use. No image redistribution, remote downloads into storage, map observations,
coordinate anchors or alignment persistence. Main town and ice cave images
provided by the owner look similar to current play but are not calibrated or
verified as 2026 maps. Goblin cave imagery is still unavailable.

### Mobile image import hardening (v0.8.44 candidate)
Detect JPEG, PNG and WebP from raster magic bytes, not file extensions or the
Android provider MIME label. Read into an independent Blob before closing the
selection, then decode and require explicit confirmation. A trusted Preview
selected image tap also handles document providers whose change event is not
trusted. If a PDA webview refuses blob URLs, fall back to a local data URL
from the same bytes; never request a remote image as a side effect. Invalid
images, unreadable files and display failures have separate status messages.
Private owner-provided images are not committed to the repository.
The native Android file chooser can background the page. For at most two
minutes after a trusted file-input click, preserve the suspended presentation
shell instead of destroying its input. All native observation remains suspended,
and the selected file is read only after returning to the visible, still
permitted Christmas Town page. Other hidden, navigation, scope and permission
changes continue to dispose normally.

### Map-only floating presentation (v0.8.45 candidate)
The owner's PDA screenshots confirm imported images restore. The confirmed
map surface now occupies the lower right beside actual visible CT dock
buttons (not the width of their invisible wrapper); fit to available space
or move above real overlapping controls on narrow viewports. Default
compact width increases from 144 to 176 CSS pixels, with 144/176/208 sizing
and migration of existing relative size preferences. Only the image and
floating top-right minimise control are present in normal view; tap the
image to expand, minimise to shrink/hide, and restore from the small icon.
Map settings move to the existing CT tools panel header. Setup/preview,
region/cache, coordinate readout, map source credit, layer toggles, zoom and
waypoints all remain accessible there. Calibration uses an enlarged map,
short live coordinate/point instruction and zoom controls only. Existing
local images are preserved. No imagery redistribution, game requests,
automated movement, extra observation or unverified alignment changes.

## 08B loot price permissions

The manual session estimator requires a current account and session. A 401 or 403 from the shared price route ends the read. Missing routes on older servers and incomplete price catalogues retain the existing manual fallback while the original access context is current. Read-only estimates do not save journal entries.
