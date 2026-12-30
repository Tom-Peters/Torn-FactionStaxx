# FactionStaxx

Standalone Torn PDA userscript for faction members. FactionStaxx recognises the current Torn account, then exposes only server-verified features granted to that member. No automated gameplay.

## Install or update

Install in Torn PDA > Scripts > Add Script > Remote URL, with document-end injection:

https://raw.githubusercontent.com/Tom-Peters/Torn-FactionStaxx/main/FactionStaxx.user.js

The existing remote URL remains unchanged for automatic updates. Open the FS launcher or the FactionStaxx entry in TornStaxx Hub.

## Connecting

FactionStaxx uses `https://corestaxx.tom-peters.workers.dev` for CoreStaxx. Your userscript manager may ask for permission to contact this host when updating an older installation. Keep the existing installation, settings and automatic update URL. The hostname change does not grant additional faction permissions or require a new account.

Account recognition uses the configured Torn PDA API key directly with Torn. On first connection, review and accept the faction connection consent. The Worker verifies identity and membership using the key over HTTPS; the key is not stored by the Worker. Subsequent visits can reuse an expiring member session and reconnect automatically. Disconnect to revoke that consent and clear the local session.

Owner administration is separate in TornStaxx Hub. Never enter an owner token in FactionStaxx. Legacy personal war grants remain supported for existing deployments.

## Features

- Personal ranked-war orders, assignments and claim visibility with manual profile and attack links.
- Permission-gated personal battle-stat history, daily objectives and rankings.
- Permission-gated faction roster with name/ID search, sorting by individual stats or observation time, and verified/unknown evidence filters.
- Permission-gated shared leadership cases.
- Optional faction status bar and local Hub launcher bridge. Choose **Static** in the top bar’s **Header style** menu for a compact bar that scrolls away with the page. Choose **Compact** to pin it again where space allows. The selection is saved for this account on this device. In Appearance, Static corresponds to Compact with **Pin header while scrolling** switched off.
- v0.7.0 candidate: official ranked-war template detection, one-minute personal equipment rechecks, a per-war mandatory checklist, frying-pan ownership/equipment/conflict warnings, leadership-local template and energy overrides, faction armoury stock/loan checks when a Limited faction key permits them, and evidence-gated recent attack compliance review.
- v0.7.0 candidate: official completed-war scouting plus opt-in FFScouter faction/player activity and Premium estimates using each member's own registered key; missing entitlement or readings remain unavailable rather than inferred.

Verified battle-stat snapshots depend on member consent, granted collection permissions, the Worker configuration and available observations. Missing or stale readings must not be treated as zero gains. Private feature data is removed from the panel when closed or hidden. The Worker must be deployed and its roster collector current.

## 0.3.8

Added native HTTP fallback for direct account recognition, searchable/sortable roster and stronger UI permission-revocation handling. The root exposes only a local version marker for Hub diagnostics, not account identity or private statistics.

## 0.3.13

Added freshness coverage and filters for the permission-gated faction roster, compact STR/DEF/SPD/DEX comparisons, per-stat growth across observed endpoints, and daily stat history. Fresh means within 45 minutes; delayed means 45 minutes to 24 hours; older readings are stale. These are display thresholds, not collection guarantees. A single observation does not establish growth. Added standalone regression checks for Torn PDA syntax and evidence classification.


## 0.5.7

Inner Circle and leadership pre-war faction comparison in Preparing and Stacking. Displays separately verified known totals, FFScouter BSE, public BSS, best available strength, coverage, observed activity, distributions, strongest observed players and provisional regular matchup coverage. Requires the updated shared worker. Stale or missing data is not zero strength; potential heavy targets are not assignments. Stacking readiness remains available in an expandable section.


## 0.5.8

Expandable enemy intelligence roster in the leadership preparation/stacking workspace. Search, filters, sorting, paginated results, dated BSE/BSS, observed status, hospital and flight windows, bounded combat history, candidate hitters and existing Black Skull assignments. Lazy-loaded while open. Requires updated shared worker. All combat history and recommendations are partial and advisory.


## 0.5.9

Full observed friendly/enemy matchup matrix for authorised pre-war leadership. Select friendly or enemy perspective, filter coverage and inspect colour-coded cells, strength ratios, dated evidence, historical outcomes and reservations. Compact matrix payload and detailed selected-player read; loads only while expanded. Missing archive or roster evidence remains explicit. Requires updated shared worker.


## 0.5.10

Comparative activity heatmaps for leadership preparation/stacking. 3/7/14/30 day ranges, daily/weekday/hourly views, separate Torn online and recent action percentages, FFScouter faction scanner observations and captured attacks, current player and heavy-group filters, and verified war/peace hour filtering. Missing observations remain blank. Requires updated shared worker. Individual scanner history and enemy independent war calendars are not included yet.


## 0.5.11

Black Skull pre-war planning: relative BSE/BSS, strongest known regular, manual targets, candidate evidence, current shared assignments/locks/claims, coverage gaps and audit history. Leadership or delegated Skull Capo may publish revisioned assignments and shared policy via the existing CoreStaxx war command room; ordinary Skull membership is not management authority. Optional Worker variable FACTIONSTAXX_SKULL_MANAGER_IDS (comma-separated player IDs) delegates eligible Inner Circle members; existing valid member-bound capo grants also work. Requires updated shared worker and fresh complete opponent roster for editing. Proposals never auto-publish.


## 0.5.12

Advisory opening strategy for authorised leadership: readiness, roster/strength coverage, matchup and specialist gaps, existing roll-call records, historical paired TCT activity around the planned start, suggested posture and opening checklist. Lazy-loaded, read-only, no published orders. Thresholds are conservative heuristics, not win probability or live attack predictions. Requires updated shared worker.


## 0.5.13

30/60/120-minute conditional tactical windows for authorised leadership in preparation, stacking and active war. Separates observed immediate favourable pairings from conditional hospital/flight and activity opportunities, includes shared energy, specialist coverage, matched historical activity and observed official score deltas. Stale or incomplete data is explicit. No auto-actions or future activity/energy guarantees. Requires updated shared worker; no new credentials.


## 0.5.14

Live strategic command overview: official score, score difference, observed 30/60/120-minute momentum, dated chain status and milestone, immediate/conditional opportunities, exposed members, specialist coverage and effective leadership order. Advisory suggested order can prefill the existing confirmation form, never auto-publishes. Active war retains expandable enemy, matchup, Black Skull and activity views. Chain estimates expire after two minutes; five-minute worker polling is not a real-time chain monitor. Requires updated shared worker.


## 0.5.15

Member-bound war roll call uses the existing revisioned CoreStaxx war command room. Members declare at-start, later TCT window or unavailable; only authorised leadership can view the full attendance report, opening Skull coverage, known strength and energy cohorts and declared reinforcements. Opening strategy and tactical windows consume shared attendance. Declarations do not establish future online presence. Requires updated shared worker; no new configuration.


## 0.5.16

Defence requires repeated successful hits by the same enemy within five minutes, no favourable immediate target and no active specialist assignment/duty before self-hospitalisation is suggested. Leadership turtle orders do not bypass that gate. Dated revive-setting evidence, recorded medical cooldown, repeated attackers and estimated same-country incoming flights are shown. Defensive travel routes retain >30 minute one-way requirement with selected modifiers, and may be ranked by desired round-trip duration. Medical inventory and eligibility remain manual checks. Requires updated worker.


## 0.5.17

Active-war personal and leadership contribution: switch Points & attacks / Energy & flights, distinct ranked/outside/same-faction/unclassified attack buckets, observed respect and FF coverage, wins/losses/stalemates, consented flight departures and official faction score reconciliation. Captured totals are partial; same-faction attacks are a turtle proxy. New explicit respect gain is captured in the archive and enriched on replay, not reconstructed historically. Requires updated shared worker.


## 0.5.18

Completed wars / post-war review in leadership War Intelligence. Collector tracks active match observations and archives explicit ends or verified replacement/absence; unknown phase never closes a match. Durable evidence-based report refreshes for 48 hours, preserves last observed versus final official score, historical member contribution, retained specialist plan, opening attendance and issued-order summaries. Private resource and flight logs are not copied to the durable archive. No historical backfill for matches not observed by this collector version. Requires updated worker.

## 0.5.95 — Christmas preparation
Verified faction members can open Christmas under Operations (or direct navigation on small menus). The preparation checklist is local to the device, member and event year; no extra API request or Worker deployment. The provisional calendar never automatically confirms the event. Preparing, stacking and active war hide seasonal access. The checklist is separate from the Hub checklist for now; live loot, guides and competition scoring are not connected.

## 0.5.96 — Snow globe collection
Manual per-member persistent collection across event years, search, filters, reported spawn bonus and suggested review target. 17 historically documented map rewards; two reported inaccessible in 2025. Source: https://www.torn.com/forums.php?p=threads&t=16525417 and https://www.torn.com/forums.php?p=threads&t=16439440. Updated 2025 Christmas Town maze reference: https://www.torn.com/forums.php?p=threads&t=16526275. All links are user-opened; historical coordinates are not verified in 2026. Complete original route data and API ownership import are still pending.

## 0.5.97 — Ornament optimiser
Manual local per-member ornament ownership and Bucks budget, optional savings reserve, separate spawn and speed subtotals, cheapest equal-benefit speed upgrades first, and plan affordability. Source: https://wiki.torn.com/wiki/Christmas_Town (named quantified ornaments and five speed prices). Unidentified ornaments excluded; no claim of complete collection or live ownership. Prices must be checked when the event opens. No automated purchase or new API requests.

## 0.5.98 — Manual Christmas Town assistant
Manual combination calculator (historical distinct digits 1–9, three colour clues, four attempts), key matching and official-map historical minigame coordinates. Available inside seasonal workspace and via a collapsible CT tools overlay on manually opened, focused Christmas Town pages for verified members outside war mode. No DOM loot inspection, network requests, sound alerts, game input or shared records are added. Overlay clears on blur or hidden page. 2026 map access and rules still require live validation. References: https://wiki.torn.com/wiki/Christmas_Town ; https://www.torn.com/forums.php?p=threads&t=16525279 ; https://www.torn.com/forums.php?p=threads&t=16072907 ; https://www.torn.com/forums.php?p=threads&t=16534470 .

## 0.5.99 — Christmas loot journal
Manual daily reward completion (five coupons, Santa, wheel and present based on historical mechanics), TCT rollover, per-member/per-event-year journal, estimated gross/net value with independent coverage, valued-hour rate, case-insensitive map grouping, sample-size warnings and deletable session history. No API log collection, live timer, sharing or competition scores. Historical references: https://wiki.torn.com/wiki/Christmas_Town and https://www.torn.com/forums.php?p=threads&t=16525562 .

## 0.5.100 — Christmas competition planning
Authorised competition managers can save a local proposed challenge in Competitions > Create during the seasonal period. Candidate metrics: presents, chests, earned coupons, earned Bucks. Cash prize preview, provisional dates, raw scoring and mandatory war pause. Drafts are never scheduled or shared. Official log schema, consent, coverage, server activation, item prizes, standings and Discord integration remain pending. ProfitStaxx is not installed or required by members and its data is not used.

## 0.5.101 — Christmas workspace polish
Overview, Collection, Daily & loot and Tools subnavigation. Personal summary metrics, expandable preparation checklist, lazy section mounts, local data retained, view/session guards and season rollover. Unmarked globes no longer presented as confirmed missing. Updated two stale war navigation expectations to cover the existing leadership-only preparation dashboard, faction assignments and target-aware Skull routing. No live API or Worker flags changed.

## 0.5.102 — Historical snow globe guides and resume bookmarks
All 17 documented map globes now link to specific historical forum walkthroughs or relevant multi-map guide sections (Holiday Terror uses a video). Sources dated 2020–2025; see https://www.torn.com/forums.php?p=threads&t=16439440 and https://wiki.torn.com/wiki/Christmas_Town. Local per-member/event-year manual route bookmarks and in-progress filter, prioritising unfinished bookmarks. No copied full walkthroughs, automated movement, external requests or claims of 2026 validation. Discontinued map globes may be rare Santa rewards according to the wiki; availability must be checked in-game.

## 0.5.102 — Seasonal lifecycle fixes
Refresh overview at TCT midnight and rebuild on seasonal phase changes. Unconfirmed opening and review no longer present active daily reward prompts. No new API access or sharing.

## 0.5.103 — Christmas journal corrections
Correct existing local session records without duplication; original session timestamp and ID are preserved, invalid or stale corrections are rejected, and journal totals are recalculated. No additional API access, automatic gameplay or sharing.

## 0.5.104 — Christmas manual tool scratchpad
Manual chest clues, unfinished guesses and key counts survive overlay/workspace changes within the current page, scoped by member and event year. Undo restores the last entered clues for correction; starting a new chest requires confirmation if entries exist. A page reload clears the scratchpad to avoid carrying clues to a different chest. No Torn requests or automatic gameplay.

## 0.5.105 — Visual Christmas analytics
Daily loot, hourly value, playtime and presents charts for the most recent 7, 14 or 30 recorded TCT dates. Map performance bars and estimated net value per costed hour. Missing valuations remain unknown, missing days are omitted, and sample coverage is displayed. Uses only local manual journal data; no extra API or scoring access.

## 0.5.106 — Christmas dashboard hint
Compact countdown and preparation shortcut on member and leadership dashboards. Estimated dates are explicitly labelled; active and unconfirmed phases update automatically. Suppressed during ranked war preparation, stacking and war, as well as review and off-season. No extra API requests.

## 0.5.107 — Torn PDA compatibility
Encode festive icon and punctuation as Unicode escapes in the published userscript, preserving the banner's appearance and ASCII source compatibility.


## 0.5.108 — Christmas quick priorities
The seasonal overview now shows phase-aware next actions, preparation progress, separate snow globe/spawn ornament/speed upgrade bars and direct navigation. The preparation checklist is collapsed initially and its completion summary and priorities update after local edits. Daily reward editing is disabled unless the event is in its confirmed active or ending phase; the manual session journal remains available during preparation/review. All historical reward limits and collection availability require in-game verification. No new API requests, shared records, automation or changes to existing war suppression and member access.


## 0.5.109 — Christmas manual tools polish
Combination assistant uses labelled, colour-coded touch buttons with selected states, numbered digits, attempt progress, colour-coded clue history and explicit final-attempt uncertainty. Contradictory entries are rejected before recording; solved clues stop suggestions. All clues and guesses remain manually entered, local to the page/account/year scratchpad. Daily reward controls use a two-column touch layout and completion styling. The compact CT overlay remains foreground-only, verified-member-only and suppressed by war mode; historical mechanics still need confirmation against the 2026 event. No automated game input, DOM loot inspection, new API requests or shared data.


## 0.5.110 — Collection and Bucks planner polish
Snow globe collection includes resume shortcuts for up to three saved accessible historical routes, checkpoint text search, saved-checkpoint filtering, counts and immediate refresh after saving. Missing spawn ornaments are sorted by reported bonus, and owned ornaments have completion styling. Bucks planner shows spendable balance, planned spend, balance after the plan, projected speed and remaining cost to afford all missing upgrades while preserving the reserve. Ownership and balance remain manual and independent; historical availability and prices require 2026 verification. No additional API requests, game actions or shared data.


## 0.5.111 — Personal Christmas activity review
The manual loot journal includes all/today/7-day/14-day TCT calendar filters and map filtering applied to totals, trends, comparisons and history. Trends include estimated net value, costed net hourly rates and chest counts; negative estimates use red magnitude bars and unknown values remain unknown. Map comparisons can sort by gross or net hourly value, presents/chests per recorded hour or minutes, with coverage and limited-sample warnings. No missing costs are assumed zero. Data remains local, manually recorded, and excluded from faction scoring or automatic gameplay.


## 0.5.112 — Christmas challenge draft prizes
Authorised managers can preview cash, item or no-prize seasonal challenges locally. The optional 60/30/10 split preserves the exact whole-dollar total, with rounding remainder assigned to first place. Item positions may be skipped and cash/item prizes cannot be combined. A local Discord-style announcement preview states that the draft is not scheduled, describes the proposed UTC window, scoring metric, prize positions and war-pause policy. No post, live scheduling, settlement or scoring is enabled. The dates and official reward evidence remain unconfirmed.


## 0.5.113 — Personal Christmas countdown
Members may enter their own opening and closing TCT dates from Torn in the Christmas overview. The countdown is stored per member and season on the current device, can be cleared, and does not change official event status, reward availability, competition eligibility or war suppression. No assumed event length, live API requests, shared calendar or scoring evidence.


## 0.5.114 — Christmas competition preview screens
The seasonal Competitions > Christmas tab contains a member consent demonstration and, for authorised managers, a readiness dashboard and local challenge prize preview. Demo choices start private, are held only in memory and never save or transmit consent. Missing live counts show Unavailable; manual personal times and local drafts cannot establish eligibility. The existing create tab still supports private challenge drafts. War priority suppresses the seasonal tab and controls. No live enrolment, roster lock, scoring, publication, or erasure is available through these screens. The authenticated Worker adapter remains unmounted.


## 0.5.115 — Christmas mobile polish
Scoped Christmas styles constrain controls and cards on narrow screens, use 44px minimum touch targets and 16px input text, wrap long names and show map ownership states on separate lines. Personal countdown remains visible in the collapsed date editor. Preparation overview avoids a repeated preparation card, and historical map availability guidance is collapsible. Calendar shortcut points to Torn calendar help. Source-level mobile layout checks are included; real device/PDA rendering and official 2026 mechanics remain unverified. No new requests, gameplay automation, live enrolment or scoring.


## 0.5.116 — Faster Christmas manual recording
The overview and journal provide Quick log session shortcuts, up to five recent map names and explicit 15–120 minute duration presets. History is paged at 12 sessions per page while analytics still use all matching records. Collection overview buttons jump to globes or ornaments and Bucks. No automatic timer, map detection, reward collection, network requests or shared scoring. All session fields remain manually entered and saved by the member.


## 0.5.117 — Personal Christmas goals and season review
Goals & review adds optional local seasonal targets for tracked snow globes, ornaments, speed upgrades, presents, chests and playtime. Collection totals carry across years; journal goals use manually recorded entries within the December-to-mid-January review window, not official event entitlement. Daily edits now retain previous saved TCT days alongside the current daily record; the old single saved record is preserved on the next edit. Missing historical days cannot be recovered and are not counted as failures. Summary includes recorded playtime, reward days, presents, chests, estimated gross/net with coverage and goal progress. No network requests, sharing, verified scoring or automatic collection. Real device checks remain outstanding.


## 0.5.118 — Private Christmas backup and previous-season review
Goals & review includes a copyable JSON backup for the currently verified account and selected event season, containing tracked collection, manual budgets, bookmarks, personal dates, targets, sessions and daily history. No credentials, API keys, faction records or competition drafts are exported. Restore checks identity, season and bounded data, previews missing and conflicting categories, and only fills absent storage keys after confirmation. Existing records are never intentionally overwritten; rollback is best effort because localStorage is not transactional. The previous-season comparison reads separate historical journal keys, without assuming missing days were failures or treating collection ownership as historical. No new network requests or sharing. Live PDA clipboard and storage checks remain outstanding.


## 0.5.119 — Goal-aware Christmas collection roadmap
Ornaments & Christmas Bucks now includes an optional goal-aware roadmap based on the saved personal collection targets. It computes the cheapest documented missing speed upgrades needed for the target, affordable subset after reserve, remaining Bucks and projected tracked speed. Missing spawn ornaments are prioritised by documented bonus, not drop probability; historical snow globe guide suggestions exclude reported inaccessible maps and report target shortfalls. Manual historical catalog only; prices, rewards and access must be verified in game. No purchases, reward collection, map scanning, extra API requests or competition changes.


## 0.5.120 — Christmas floating toolbar
The manual CT overlay now participates in the existing seasonal tick, main-panel open/close, focus, visibility and URL-change lifecycle. The main-panel visibility check is corrected: the overlay requires a closed FactionStaxx panel, foreground focus, Christmas Town URL, verified seasonal access and no war priority. Opening the overlay rebuilds the view from the same in-memory manual scratchpad; Chest, Keys and Locations shortcuts expand the selected tool. A close button is available inside the panel. Historical coordinates are reference-only; no map reading, movement, reward collection or live highlighting is introduced. Source-level lifecycle regressions are covered, but the actual PDA experience remains unverified. Also restored the exact manual Bucks warning wording expected by the prior regression test.
