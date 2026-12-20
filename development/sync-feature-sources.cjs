'use strict';
const {canonicalReadableBundlePath}=require('./readable-bundle.cjs');
// In-place feature extraction: preserve execution order and lexical bindings.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const regions=Object.freeze([
 Object.freeze({"name":"Developer diagnostics Settings lifecycle","file":"src/features/settings/developer-diagnostics.js","begin":"// BEGIN SETTINGS DEVELOPER DIAGNOSTICS\n","end":"\n// END SETTINGS DEVELOPER DIAGNOSTICS"}),
 Object.freeze({"name":"Signed seasonal manual loot estimate formatter","file":"src/features/events/loot-presentation.js","begin":"// BEGIN MODULAR SEASONAL LOOT PRESENTATION\n","end":"\n// END MODULAR SEASONAL LOOT PRESENTATION"}),
 Object.freeze({"name":"Shared war readiness lifecycle and presentation helpers","file":"src/features/war/shared-readiness-presentation.js","begin":"// BEGIN MODULAR WAR SHARED READINESS PRESENTATION\n","end":"\n// END MODULAR WAR SHARED READINESS PRESENTATION"}),
 Object.freeze({"name":"Existing shared-war preparation read state","file":"src/features/war/shared-preparation-state.js","begin":"// BEGIN MODULAR WAR SHARED PREPARATION STATE\n","end":"\n// END MODULAR WAR SHARED PREPARATION STATE"}),
 Object.freeze({"name":"Existing global motion-disable rule within original skin boundaries","file":"src/ui/legacy-styles/global-motion-rule.js","begin":"// BEGIN MODULAR STYLES GLOBAL MOTION RULE\n","end":"\n// END MODULAR STYLES GLOBAL MOTION RULE"}),
 Object.freeze({"name":"Panel fit and native status bar skin","file":"src/ui/legacy-styles/panel-status-skin.js","begin":"// BEGIN MODULAR STYLES PANEL STATUS SKIN\n","end":"\n// END MODULAR STYLES PANEL STATUS SKIN"}),
 Object.freeze({"name":"Existing settings navigation mount and accessible label","file":"src/features/settings/navigation-mount.js","begin":"// BEGIN MODULAR SETTINGS NAVIGATION MOUNT\n","end":"\n// END MODULAR SETTINGS NAVIGATION MOUNT"}),
 Object.freeze({"name":"Shared positive safe-integer ID validator","file":"src/core/data/valid-id.js","begin":"// BEGIN MODULAR DATA VALID ID\n","end":"\n// END MODULAR DATA VALID ID"}),
 Object.freeze({"name":"Existing operation metric and evidence-chart helpers","file":"src/ui/workspace/operation-chart-helpers.js","begin":"// BEGIN MODULAR WORKSPACE OPERATION CHART HELPERS\n","end":"\n// END MODULAR WORKSPACE OPERATION CHART HELPERS"}),
 Object.freeze({"name":"Matched activity hours and deduplicated capture counts","file":"src/features/analytics/captured-hours.js","begin":"// BEGIN MODULAR ANALYTICS CAPTURED HOURS\n","end":"\n// END MODULAR ANALYTICS CAPTURED HOURS"}),
 Object.freeze({"name":"Existing dashboard action read cache and pending state","file":"src/features/dashboard/action-cache-state.js","begin":"// BEGIN MODULAR DASHBOARD ACTION CACHE STATE\n","end":"\n// END MODULAR DASHBOARD ACTION CACHE STATE"}),
 Object.freeze({"name":"Permission-scoped personal seasonal archive projection","file":"src/features/events/archive-view.js","begin":"// BEGIN MODULAR EVENTS ARCHIVE VIEW\n","end":"\n// END MODULAR EVENTS ARCHIVE VIEW"}),
 Object.freeze({"name":"Existing permitted action and member-related route context","file":"src/core/navigation/context-routes.js","begin":"// BEGIN MODULAR NAVIGATION CONTEXT ROUTES\n","end":"\n// END MODULAR NAVIGATION CONTEXT ROUTES"}),
 Object.freeze({"name":"Existing settings tab restore, scoped reads and panel handling","file":"src/features/settings/open-tab.js","begin":"// BEGIN MODULAR SETTINGS OPEN TAB\n","end":"\n// END MODULAR SETTINGS OPEN TAB"}),
 Object.freeze({"name":"Existing accessible reporting period controls","file":"src/ui/workspace/period-buttons.js","begin":"// BEGIN MODULAR WORKSPACE PERIOD BUTTONS\n","end":"\n// END MODULAR WORKSPACE PERIOD BUTTONS"}),
 Object.freeze({"name":"Existing root compatibility attribute, unchanged","file":"src/ui/shell/legacy-version-attribute.js","begin":"// BEGIN MODULAR SHELL LEGACY VERSION ATTRIBUTE\n","end":"\n// END MODULAR SHELL LEGACY VERSION ATTRIBUTE"}),
 Object.freeze({"name":"Existing base design tokens and initial style installation","file":"src/ui/legacy-styles/boot-design-tokens.js","begin":"// BEGIN MODULAR STYLES BOOT DESIGN TOKENS\n","end":"\n// END MODULAR STYLES BOOT DESIGN TOKENS"}),
 Object.freeze({"name":"Historical report styles","file":"src/ui/legacy-styles/boot-historical-reports.js","begin":"// BEGIN MODULAR STYLES BOOT HISTORICAL REPORTS\n","end":"\n// END MODULAR STYLES BOOT HISTORICAL REPORTS"}),
 Object.freeze({"name":"Legacy Christmas mobile skin with original boundary","file":"src/ui/legacy-styles/boot-christmas-mobile.js","begin":"// BEGIN MODULAR STYLES BOOT CHRISTMAS MOBILE\n","end":"\n// END MODULAR STYLES BOOT CHRISTMAS MOBILE"}),
 Object.freeze({"name":"Existing festive skin with original boundary","file":"src/ui/legacy-styles/boot-christmas-festive.js","begin":"// BEGIN MODULAR STYLES BOOT CHRISTMAS FESTIVE\n","end":"\n// END MODULAR STYLES BOOT CHRISTMAS FESTIVE"}),
 Object.freeze({"name":"Existing event snow skin with original boundary","file":"src/ui/legacy-styles/boot-christmas-snow.js","begin":"// BEGIN MODULAR STYLES BOOT CHRISTMAS SNOW\n","end":"\n// END MODULAR STYLES BOOT CHRISTMAS SNOW"}),
 Object.freeze({"name":"Workspace snowfall with original boundary","file":"src/ui/legacy-styles/boot-workspace-snow.js","begin":"// BEGIN MODULAR STYLES BOOT WORKSPACE SNOW\n","end":"\n// END MODULAR STYLES BOOT WORKSPACE SNOW"}),
 Object.freeze({"name":"Existing reliability notice styles","file":"src/ui/legacy-styles/boot-reliability-notice.js","begin":"// BEGIN MODULAR STYLES BOOT RELIABILITY NOTICE\n","end":"\n// END MODULAR STYLES BOOT RELIABILITY NOTICE"}),
 Object.freeze({"name":"Existing basic DOM and button constructors","file":"src/ui/shell/dom-primitives.js","begin":"// BEGIN MODULAR SHELL DOM PRIMITIVES\n","end":"\n// END MODULAR SHELL DOM PRIMITIVES"}),
 Object.freeze({"name":"Same-site native link constructor","file":"src/ui/shell/native-link-primitive.js","begin":"// BEGIN MODULAR SHELL NATIVE LINK PRIMITIVE\n","end":"\n// END MODULAR SHELL NATIVE LINK PRIMITIVE"}),
 Object.freeze({"name":"Compact workspace context and shortcut layout","file":"src/ui/legacy-styles/compact-workspace-context.js","begin":"// BEGIN MODULAR STYLES COMPACT WORKSPACE CONTEXT\n","end":"\n// END MODULAR STYLES COMPACT WORKSPACE CONTEXT"}),
 Object.freeze({"name":"Grouped circle navigation presentation","file":"src/ui/legacy-styles/compact-grouped-navigation.js","begin":"// BEGIN MODULAR STYLES COMPACT GROUPED NAVIGATION\n","end":"\n// END MODULAR STYLES COMPACT GROUPED NAVIGATION"}),
 Object.freeze({"name":"Search controls and icons","file":"src/ui/legacy-styles/compact-search-controls.js","begin":"// BEGIN MODULAR STYLES COMPACT SEARCH CONTROLS\n","end":"\n// END MODULAR STYLES COMPACT SEARCH CONTROLS"}),
 Object.freeze({"name":"Shared dashboard shell and roster disclosures","file":"src/ui/legacy-styles/compact-dashboard-shell.js","begin":"// BEGIN MODULAR STYLES COMPACT DASHBOARD SHELL\n","end":"\n// END MODULAR STYLES COMPACT DASHBOARD SHELL"}),
 Object.freeze({"name":"Activity peaks and related dashboard presentation","file":"src/ui/legacy-styles/compact-activity-cards.js","begin":"// BEGIN MODULAR STYLES COMPACT ACTIVITY CARDS\n","end":"\n// END MODULAR STYLES COMPACT ACTIVITY CARDS"}),
 Object.freeze({"name":"Shared visual hierarchy","file":"src/ui/legacy-styles/compact-hierarchy.js","begin":"// BEGIN MODULAR STYLES COMPACT HIERARCHY\n","end":"\n// END MODULAR STYLES COMPACT HIERARCHY"}),
 Object.freeze({"name":"Chart, crime and resource presentation","file":"src/ui/legacy-styles/compact-charts-resources.js","begin":"// BEGIN MODULAR STYLES COMPACT CHARTS RESOURCES\n","end":"\n// END MODULAR STYLES COMPACT CHARTS RESOURCES"}),
 Object.freeze({"name":"Compact scan rows and headings","file":"src/ui/legacy-styles/compact-scan-lists.js","begin":"// BEGIN MODULAR STYLES COMPACT SCAN LISTS\n","end":"\n// END MODULAR STYLES COMPACT SCAN LISTS"}),
 Object.freeze({"name":"Shared scan hierarchy","file":"src/ui/legacy-styles/compact-shared-scan.js","begin":"// BEGIN MODULAR STYLES COMPACT SHARED SCAN\n","end":"\n// END MODULAR STYLES COMPACT SHARED SCAN"}),
 Object.freeze({"name":"Member detail and metrics presentation","file":"src/ui/legacy-styles/compact-member-detail.js","begin":"// BEGIN MODULAR STYLES COMPACT MEMBER DETAIL\n","end":"\n// END MODULAR STYLES COMPACT MEMBER DETAIL"}),
 Object.freeze({"name":"Historical series and development goal presentation","file":"src/ui/legacy-styles/compact-history-goals.js","begin":"// BEGIN MODULAR STYLES COMPACT HISTORY GOALS\n","end":"\n// END MODULAR STYLES COMPACT HISTORY GOALS"}),
 Object.freeze({"name":"Competition prizes and timing","file":"src/ui/legacy-styles/compact-competition.js","begin":"// BEGIN MODULAR STYLES COMPACT COMPETITION\n","end":"\n// END MODULAR STYLES COMPACT COMPETITION"}),
 Object.freeze({"name":"Resource evidence presentation","file":"src/ui/legacy-styles/compact-resource-mix.js","begin":"// BEGIN MODULAR STYLES COMPACT RESOURCE MIX\n","end":"\n// END MODULAR STYLES COMPACT RESOURCE MIX"}),
 Object.freeze({"name":"Common control and content layout","file":"src/ui/legacy-styles/compact-finishing.js","begin":"// BEGIN MODULAR STYLES COMPACT FINISHING\n","end":"\n// END MODULAR STYLES COMPACT FINISHING"}),
 Object.freeze({"name":"Responsive chart pairs and workspace presentation","file":"src/ui/legacy-styles/compact-responsive-charts.js","begin":"// BEGIN MODULAR STYLES COMPACT RESPONSIVE CHARTS\n","end":"\n// END MODULAR STYLES COMPACT RESPONSIVE CHARTS"}),
 Object.freeze({"name":"Existing command dashboard visual hierarchy","file":"src/ui/legacy-styles/compact-command.js","begin":"// BEGIN MODULAR STYLES COMPACT COMMAND\n","end":"\n// END MODULAR STYLES COMPACT COMMAND"}),
 Object.freeze({"name":"Enemy filter, war scanner and reporting presentation","file":"src/ui/legacy-styles/compact-enemy-filters.js","begin":"// BEGIN MODULAR STYLES COMPACT ENEMY FILTERS\n","end":"\n// END MODULAR STYLES COMPACT ENEMY FILTERS"}),
 Object.freeze({"name":"Skull load and assignment presentation","file":"src/ui/legacy-styles/compact-skull-load.js","begin":"// BEGIN MODULAR STYLES COMPACT SKULL LOAD\n","end":"\n// END MODULAR STYLES COMPACT SKULL LOAD"}),
 Object.freeze({"name":"Contribution and defence metric presentation","file":"src/ui/legacy-styles/compact-contribution-defence.js","begin":"// BEGIN MODULAR STYLES COMPACT CONTRIBUTION DEFENCE\n","end":"\n// END MODULAR STYLES COMPACT CONTRIBUTION DEFENCE"}),
 Object.freeze({"name":"Final existing feature and task navigation overrides","file":"src/ui/legacy-styles/compact-feature-overrides.js","begin":"// BEGIN MODULAR STYLES COMPACT FEATURE OVERRIDES\n","end":"\n// END MODULAR STYLES COMPACT FEATURE OVERRIDES"}),
 Object.freeze({"name":"Local gym first paint before account and shell startup","file":"src/ui/shell/gym-first-paint.js","begin":"// BEGIN MODULAR SHELL GYM FIRST PAINT\n","end":"\n// END MODULAR SHELL GYM FIRST PAINT"}),
 Object.freeze({"name":"Existing design initialization, cache restore and pagehide flush","file":"src/ui/shell/startup-restore.js","begin":"// BEGIN MODULAR SHELL STARTUP RESTORE\n","end":"\n// END MODULAR SHELL STARTUP RESTORE"}),
 Object.freeze({"name":"Existing timed UI refresh and visibility hooks","file":"src/ui/shell/startup-event-hooks.js","begin":"// BEGIN MODULAR SHELL STARTUP EVENT HOOKS\n","end":"\n// END MODULAR SHELL STARTUP EVENT HOOKS"}),
 Object.freeze({"name":"Existing status bar observer and navigation lifecycle","file":"src/ui/shell/startup-dom-navigation.js","begin":"// BEGIN MODULAR SHELL STARTUP DOM NAVIGATION\n","end":"\n// END MODULAR SHELL STARTUP DOM NAVIGATION"}),
 Object.freeze({"name":"Native roster presence, status and ordering","file":"src/features/combat/native-presence.js","begin":"// BEGIN MODULAR COMBAT NATIVE PRESENCE\n","end":"\n// END MODULAR COMBAT NATIVE PRESENCE"}),
 Object.freeze({"name":"Stable sort evidence and original order restoration","file":"src/features/combat/native-sort-state.js","begin":"// BEGIN MODULAR COMBAT NATIVE SORT STATE\n","end":"\n// END MODULAR COMBAT NATIVE SORT STATE"}),
 Object.freeze({"name":"Country and travel-place classification","file":"src/features/war/country-model.js","begin":"// BEGIN MODULAR WAR COUNTRY MODEL\n","end":"\n// END MODULAR WAR COUNTRY MODEL"}),
 Object.freeze({"name":"Scoped member contribution projection","file":"src/features/war/native-impact-state.js","begin":"// BEGIN MODULAR WAR NATIVE IMPACT STATE\n","end":"\n// END MODULAR WAR NATIVE IMPACT STATE"}),
 Object.freeze({"name":"Shared operational envelope and contribution reads","file":"src/features/war/operational-feed.js","begin":"// BEGIN MODULAR WAR OPERATIONAL FEED\n","end":"\n// END MODULAR WAR OPERATIONAL FEED"}),
 Object.freeze({"name":"Native member combat metrics","file":"src/features/war/native-contribution.js","begin":"// BEGIN MODULAR WAR NATIVE CONTRIBUTION\n","end":"\n// END MODULAR WAR NATIVE CONTRIBUTION"}),
 Object.freeze({"name":"War template and manual audit mode","file":"src/features/war/native-template.js","begin":"// BEGIN MODULAR WAR NATIVE TEMPLATE\n","end":"\n// END MODULAR WAR NATIVE TEMPLATE"}),
 Object.freeze({"name":"Existing attack evidence and scoped audit cache","file":"src/features/war/pan-audit-evidence.js","begin":"// BEGIN MODULAR WAR PAN AUDIT EVIDENCE\n","end":"\n// END MODULAR WAR PAN AUDIT EVIDENCE"}),
 Object.freeze({"name":"Shared audit summaries and evidence partition","file":"src/features/war/pan-audit-summary.js","begin":"// BEGIN MODULAR WAR PAN AUDIT SUMMARY\n","end":"\n// END MODULAR WAR PAN AUDIT SUMMARY"}),
 Object.freeze({"name":"Existing bounded audit read cadence","file":"src/features/war/pan-audit-poll.js","begin":"// BEGIN MODULAR WAR PAN AUDIT POLL\n","end":"\n// END MODULAR WAR PAN AUDIT POLL"}),
 Object.freeze({"name":"Friendly contribution sorting and roster summary","file":"src/features/war/native-friendly-header.js","begin":"// BEGIN MODULAR WAR NATIVE FRIENDLY HEADER\n","end":"\n// END MODULAR WAR NATIVE FRIENDLY HEADER"}),
 Object.freeze({"name":"Scoped combat state, score, archive and energy presentation","file":"src/features/war/native-combat-model.js","begin":"// BEGIN MODULAR WAR NATIVE COMBAT MODEL\n","end":"\n// END MODULAR WAR NATIVE COMBAT MODEL"}),
 Object.freeze({"name":"Existing native combat feed reads","file":"src/features/war/native-combat-poll.js","begin":"// BEGIN MODULAR WAR NATIVE COMBAT POLL\n","end":"\n// END MODULAR WAR NATIVE COMBAT POLL"}),
 Object.freeze({"name":"Member-safe roster feed and observation","file":"src/features/war/native-member-feed.js","begin":"// BEGIN MODULAR WAR NATIVE MEMBER FEED\n","end":"\n// END MODULAR WAR NATIVE MEMBER FEED"}),
 Object.freeze({"name":"Permission-scoped enemy observations and arrival windows","file":"src/features/war/native-enemy-intel.js","begin":"// BEGIN MODULAR WAR NATIVE ENEMY INTEL\n","end":"\n// END MODULAR WAR NATIVE ENEMY INTEL"}),
 Object.freeze({"name":"Owner-scoped local fight history and archive","file":"src/features/combat/personal-fight-archive.js","begin":"// BEGIN MODULAR COMBAT PERSONAL FIGHT ARCHIVE\n","end":"\n// END MODULAR COMBAT PERSONAL FIGHT ARCHIVE"}),
 Object.freeze({"name":"Existing personal attack evidence and polling","file":"src/features/combat/personal-fight-reads.js","begin":"// BEGIN MODULAR COMBAT PERSONAL FIGHT READS\n","end":"\n// END MODULAR COMBAT PERSONAL FIGHT READS"}),
 Object.freeze({"name":"Personal allocation, advice and history presentation","file":"src/features/combat/native-personal-display.js","begin":"// BEGIN MODULAR COMBAT NATIVE PERSONAL DISPLAY\n","end":"\n// END MODULAR COMBAT NATIVE PERSONAL DISPLAY"}),
 Object.freeze({"name":"Already projected claim and protected target display","file":"src/features/war/native-reservations.js","begin":"// BEGIN MODULAR WAR NATIVE RESERVATIONS\n","end":"\n// END MODULAR WAR NATIVE RESERVATIONS"}),
 Object.freeze({"name":"Observed pulse counts and enemy summary","file":"src/features/war/native-pulse.js","begin":"// BEGIN MODULAR WAR NATIVE PULSE\n","end":"\n// END MODULAR WAR NATIVE PULSE"}),
 Object.freeze({"name":"Flight countdowns, country grouping and heading updates","file":"src/features/war/native-country-groups.js","begin":"// BEGIN MODULAR WAR NATIVE COUNTRY GROUPS\n","end":"\n// END MODULAR WAR NATIVE COUNTRY GROUPS"}),
 Object.freeze({"name":"Native chips, cleanup and expanded combat details","file":"src/features/combat/native-row-details.js","begin":"// BEGIN MODULAR COMBAT NATIVE ROW DETAILS\n","end":"\n// END MODULAR COMBAT NATIVE ROW DETAILS"}),
 Object.freeze({"name":"Existing native rendering and badge synchronization","file":"src/features/combat/native-render.js","begin":"// BEGIN MODULAR COMBAT NATIVE RENDER\n","end":"\n// END MODULAR COMBAT NATIVE RENDER"}),
 Object.freeze({"name":"Native roster, status bar and badge styles","file":"src/ui/legacy-styles/native-combat.js","begin":"// BEGIN MODULAR STYLES NATIVE COMBAT\n","end":"\n// END MODULAR STYLES NATIVE COMBAT"}),
 Object.freeze({"name":"DOM mutation filtering and animation-frame refresh","file":"src/features/combat/native-refresh-queue.js","begin":"// BEGIN MODULAR COMBAT NATIVE REFRESH QUEUE\n","end":"\n// END MODULAR COMBAT NATIVE REFRESH QUEUE"}),
 Object.freeze({"name":"Display clock refresh without new requests","file":"src/features/combat/native-clocks.js","begin":"// BEGIN MODULAR COMBAT NATIVE CLOCKS\n","end":"\n// END MODULAR COMBAT NATIVE CLOCKS"}),
 Object.freeze({"name":"Existing tactical observer and chain clock hooks","file":"src/features/combat/native-observer.js","begin":"// BEGIN MODULAR COMBAT NATIVE OBSERVER\n","end":"\n// END MODULAR COMBAT NATIVE OBSERVER"}),
 Object.freeze({"name":"Existing badge observers and sync timers","file":"src/features/combat/badge-observers.js","begin":"// BEGIN MODULAR COMBAT BADGE OBSERVERS\n","end":"\n// END MODULAR COMBAT BADGE OBSERVERS"}),
 Object.freeze({"name":"Final native compact overrides","file":"src/ui/legacy-styles/native-compact-overrides.js","begin":"// BEGIN MODULAR STYLES NATIVE COMPACT OVERRIDES\n","end":"\n// END MODULAR STYLES NATIVE COMPACT OVERRIDES"}),
 Object.freeze({"name":"Existing workspace skin and adaptive navigation","file":"src/ui/legacy-styles/workspace-skin.js","begin":"// BEGIN MODULAR STYLES WORKSPACE SKIN\n","end":"\n// END MODULAR STYLES WORKSPACE SKIN"}),
 Object.freeze({"name":"Existing typography, controls and layout","file":"src/ui/legacy-styles/workspace-typography.js","begin":"// BEGIN MODULAR STYLES WORKSPACE TYPOGRAPHY\n","end":"\n// END MODULAR STYLES WORKSPACE TYPOGRAPHY"}),
 Object.freeze({"name":"Existing feature presentation and polish","file":"src/ui/legacy-styles/workspace-feature-polish.js","begin":"// BEGIN MODULAR STYLES WORKSPACE FEATURE POLISH\n","end":"\n// END MODULAR STYLES WORKSPACE FEATURE POLISH"}),
 Object.freeze({"name":"Final workspace polish and legacy bubble cleanup","file":"src/ui/legacy-styles/workspace-final-polish.js","begin":"// BEGIN MODULAR STYLES WORKSPACE FINAL POLISH\n","end":"\n// END MODULAR STYLES WORKSPACE FINAL POLISH"}),
 Object.freeze({"name":"Christmas command centre and companion styles","file":"src/ui/legacy-styles/christmas-command-centre.js","begin":"// BEGIN MODULAR STYLES CHRISTMAS COMMAND CENTRE\n","end":"\n// END MODULAR STYLES CHRISTMAS COMMAND CENTRE"}),
 Object.freeze({"name":"Manual Christmas helper styles","file":"src/ui/legacy-styles/christmas-manual-helper.js","begin":"// BEGIN MODULAR STYLES CHRISTMAS MANUAL HELPER\n","end":"\n// END MODULAR STYLES CHRISTMAS MANUAL HELPER"}),
 Object.freeze({"name":"Chest, map and key tool styles","file":"src/ui/legacy-styles/christmas-manual-tools.js","begin":"// BEGIN MODULAR STYLES CHRISTMAS MANUAL TOOLS\n","end":"\n// END MODULAR STYLES CHRISTMAS MANUAL TOOLS"}),
 Object.freeze({"name":"Existing manual radar presentation","file":"src/ui/legacy-styles/christmas-radar.js","begin":"// BEGIN MODULAR STYLES CHRISTMAS RADAR\n","end":"\n// END MODULAR STYLES CHRISTMAS RADAR"}),
 Object.freeze({"name":"Personal journal and ledger presentation","file":"src/ui/legacy-styles/christmas-journal.js","begin":"// BEGIN MODULAR STYLES CHRISTMAS JOURNAL\n","end":"\n// END MODULAR STYLES CHRISTMAS JOURNAL"}),
 Object.freeze({"name":"Collection and target presentation","file":"src/ui/legacy-styles/christmas-collection.js","begin":"// BEGIN MODULAR STYLES CHRISTMAS COLLECTION\n","end":"\n// END MODULAR STYLES CHRISTMAS COLLECTION"}),
 Object.freeze({"name":"Native combat integration state","file":"src/features/combat/integration-state.js","begin":"// BEGIN MODULAR COMBAT INTEGRATION STATE\n","end":"\n// END MODULAR COMBAT INTEGRATION STATE"}),
 Object.freeze({"name":"Player identifier and estimate display helpers","file":"src/features/combat/player-identity.js","begin":"// BEGIN MODULAR COMBAT PLAYER IDENTITY\n","end":"\n// END MODULAR COMBAT PLAYER IDENTITY"}),
 Object.freeze({"name":"Device-scoped estimate cache and expiry","file":"src/features/combat/ffscouter-device-cache.js","begin":"// BEGIN MODULAR COMBAT FFSCOUTER DEVICE CACHE\n","end":"\n// END MODULAR COMBAT FFSCOUTER DEVICE CACHE"}),
 Object.freeze({"name":"Estimate presentation, errors, and response validation","file":"src/features/combat/ffscouter-estimate-display.js","begin":"// BEGIN MODULAR COMBAT FFSCOUTER ESTIMATE DISPLAY\n","end":"\n// END MODULAR COMBAT FFSCOUTER ESTIMATE DISPLAY"}),
 Object.freeze({"name":"FFScouter scoped requests, registration/cooldown and lock","file":"src/features/combat/ffscouter-transport.js","begin":"// BEGIN MODULAR COMBAT FFSCOUTER TRANSPORT\n","end":"\n// END MODULAR COMBAT FFSCOUTER TRANSPORT"}),
 Object.freeze({"name":"Coalesced estimate batches and reads","file":"src/features/combat/ffscouter-batches.js","begin":"// BEGIN MODULAR COMBAT FFSCOUTER BATCHES\n","end":"\n// END MODULAR COMBAT FFSCOUTER BATCHES"}),
 Object.freeze({"name":"Read-only page badge geometry","file":"src/features/combat/badge-geometry.js","begin":"// BEGIN MODULAR COMBAT BADGE GEOMETRY\n","end":"\n// END MODULAR COMBAT BADGE GEOMETRY"}),
 Object.freeze({"name":"Badge hosts, attach and popup lifecycle","file":"src/features/combat/badge-mount.js","begin":"// BEGIN MODULAR COMBAT BADGE MOUNT\n","end":"\n// END MODULAR COMBAT BADGE MOUNT"}),
 Object.freeze({"name":"Existing responsive badge layout and synchronization","file":"src/features/combat/badge-layout.js","begin":"// BEGIN MODULAR COMBAT BADGE LAYOUT\n","end":"\n// END MODULAR COMBAT BADGE LAYOUT"}),
 Object.freeze({"name":"Existing live read lanes","file":"src/features/war/live-observation-state.js","begin":"// BEGIN MODULAR WAR LIVE OBSERVATION STATE\n","end":"\n// END MODULAR WAR LIVE OBSERVATION STATE"}),
 Object.freeze({"name":"Display-only navigation snapshot","file":"src/core/navigation/live-nav-snapshot.js","begin":"// BEGIN MODULAR CORE LIVE NAV SNAPSHOT\n","end":"\n// END MODULAR CORE LIVE NAV SNAPSHOT"}),
 Object.freeze({"name":"Display-only status layout, resume and snapshot writes","file":"src/ui/shell/status-resume.js","begin":"// BEGIN MODULAR SHELL STATUS RESUME\n","end":"\n// END MODULAR SHELL STATUS RESUME"}),
 Object.freeze({"name":"Official score, chain and roster parsing","file":"src/features/war/official-telemetry-model.js","begin":"// BEGIN MODULAR WAR OFFICIAL TELEMETRY MODEL\n","end":"\n// END MODULAR WAR OFFICIAL TELEMETRY MODEL"}),
 Object.freeze({"name":"Public roster projections and read coordination","file":"src/features/war/public-roster-reads.js","begin":"// BEGIN MODULAR WAR PUBLIC ROSTER READS\n","end":"\n// END MODULAR WAR PUBLIC ROSTER READS"}),
 Object.freeze({"name":"Verified shared readings and lane freshness","file":"src/features/war/shared-live-feed.js","begin":"// BEGIN MODULAR WAR SHARED LIVE FEED\n","end":"\n// END MODULAR WAR SHARED LIVE FEED"}),
 Object.freeze({"name":"Existing official and shared telemetry polling","file":"src/features/war/official-telemetry-poll.js","begin":"// BEGIN MODULAR WAR OFFICIAL TELEMETRY POLL\n","end":"\n// END MODULAR WAR OFFICIAL TELEMETRY POLL"}),
 Object.freeze({"name":"Preparation and stacking roster reads","file":"src/features/war/prewar-roster.js","begin":"// BEGIN MODULAR WAR PREWAR ROSTER\n","end":"\n// END MODULAR WAR PREWAR ROSTER"}),
 Object.freeze({"name":"Shared public roster observation model","file":"src/features/war/shared-public-roster.js","begin":"// BEGIN MODULAR WAR SHARED PUBLIC ROSTER\n","end":"\n// END MODULAR WAR SHARED PUBLIC ROSTER"}),
 Object.freeze({"name":"Display-only war observations and flight cache","file":"src/features/war/display-cache.js","begin":"// BEGIN MODULAR WAR DISPLAY CACHE\n","end":"\n// END MODULAR WAR DISPLAY CACHE"}),
 Object.freeze({"name":"Existing last-seen and arrival display evidence","file":"src/features/war/display-observations.js","begin":"// BEGIN MODULAR WAR DISPLAY OBSERVATIONS\n","end":"\n// END MODULAR WAR DISPLAY OBSERVATIONS"}),
 Object.freeze({"name":"Fresh/effective roster merge and clock formatting","file":"src/features/war/effective-roster.js","begin":"// BEGIN MODULAR WAR EFFECTIVE ROSTER\n","end":"\n// END MODULAR WAR EFFECTIVE ROSTER"}),
 Object.freeze({"name":"Read-only native chain clock and API fallback","file":"src/features/war/native-chain.js","begin":"// BEGIN MODULAR WAR NATIVE CHAIN\n","end":"\n// END MODULAR WAR NATIVE CHAIN"}),
 Object.freeze({"name":"Read-only hospital countdown and availability evidence","file":"src/features/war/hospital-radar.js","begin":"// BEGIN MODULAR WAR HOSPITAL RADAR\n","end":"\n// END MODULAR WAR HOSPITAL RADAR"}),
 Object.freeze({"name":"Existing finish and pace forecast model","file":"src/features/war/finish-forecast-model.js","begin":"// BEGIN MODULAR WAR FINISH FORECAST MODEL\n","end":"\n// END MODULAR WAR FINISH FORECAST MODEL"}),
 Object.freeze({"name":"Existing native score/finish observations and forecasts","file":"src/features/war/finish-forecast-native.js","begin":"// BEGIN MODULAR WAR FINISH FORECAST NATIVE\n","end":"\n// END MODULAR WAR FINISH FORECAST NATIVE"}),
 Object.freeze({"name":"Existing live war status rendering","file":"src/ui/shell/live-war-status.js","begin":"// BEGIN MODULAR SHELL LIVE WAR STATUS\n","end":"\n// END MODULAR SHELL LIVE WAR STATUS"}),
 Object.freeze({"name":"Compact workspace base and responsive layout","file":"src/ui/legacy-styles/compact-base.js","begin":"// BEGIN MODULAR LEGACY COMPACT BASE\n","end":"\n// END MODULAR LEGACY COMPACT BASE"}),
 Object.freeze({"name":"Inner Circle base stylesheet","file":"src/ui/legacy-styles/circle-base.js","begin":"// BEGIN MODULAR LEGACY CIRCLE BASE\n","end":"\n// END MODULAR LEGACY CIRCLE BASE"}),
 Object.freeze({"name":"Inner Circle detail stylesheet","file":"src/ui/legacy-styles/circle-detail.js","begin":"// BEGIN MODULAR LEGACY CIRCLE DETAIL\n","end":"\n// END MODULAR LEGACY CIRCLE DETAIL"}),
 Object.freeze({"name":"Existing report and comparison styles","file":"src/ui/legacy-styles/circle-reporting.js","begin":"// BEGIN MODULAR LEGACY CIRCLE REPORTING\n","end":"\n// END MODULAR LEGACY CIRCLE REPORTING"}),
 Object.freeze({"name":"Shared hierarchy, role navigation and dashboard density","file":"src/ui/legacy-styles/shared-hierarchy.js","begin":"// BEGIN MODULAR LEGACY SHARED HIERARCHY\n","end":"\n// END MODULAR LEGACY SHARED HIERARCHY"}),
 Object.freeze({"name":"Comparison, profile and operations visual layer","file":"src/ui/legacy-styles/operations-visual.js","begin":"// BEGIN MODULAR LEGACY OPERATIONS VISUAL\n","end":"\n// END MODULAR LEGACY OPERATIONS VISUAL"}),
 Object.freeze({"name":"Shared finishing, feedback, settings and reports","file":"src/ui/legacy-styles/shared-finishing.js","begin":"// BEGIN MODULAR LEGACY SHARED FINISHING\n","end":"\n// END MODULAR LEGACY SHARED FINISHING"}),
 Object.freeze({"name":"Compact navigation and overview layout","file":"src/ui/legacy-styles/compact-navigation.js","begin":"// BEGIN MODULAR LEGACY COMPACT NAVIGATION\n","end":"\n// END MODULAR LEGACY COMPACT NAVIGATION"}),
 Object.freeze({"name":"Member stylesheet base","file":"src/ui/legacy-styles/member-base.js","begin":"// BEGIN MODULAR LEGACY MEMBER BASE\n","end":"\n// END MODULAR LEGACY MEMBER BASE"}),
 Object.freeze({"name":"Member workspace and evidence styling","file":"src/ui/legacy-styles/member-workspace.js","begin":"// BEGIN MODULAR LEGACY MEMBER WORKSPACE\n","end":"\n// END MODULAR LEGACY MEMBER WORKSPACE"}),
 Object.freeze({"name":"Member detail and activity surfaces","file":"src/ui/legacy-styles/member-detail.js","begin":"// BEGIN MODULAR LEGACY MEMBER DETAIL\n","end":"\n// END MODULAR LEGACY MEMBER DETAIL"}),
 Object.freeze({"name":"Existing density, reporting and war presentation overrides","file":"src/ui/legacy-styles/member-polish.js","begin":"// BEGIN MODULAR LEGACY MEMBER POLISH\n","end":"\n// END MODULAR LEGACY MEMBER POLISH"}),
 Object.freeze({"name":"Existing profile intelligence presentation","file":"src/ui/legacy-styles/profile-intel.js","begin":"// BEGIN MODULAR LEGACY PROFILE INTEL\n","end":"\n// END MODULAR LEGACY PROFILE INTEL"}),
 Object.freeze({"name":"Workspace host and existing navigation controls","file":"src/ui/shell/workspace-host.js","begin":"// BEGIN MODULAR SHELL WORKSPACE HOST\n","end":"\n// END MODULAR SHELL WORKSPACE HOST"}),
 Object.freeze({"name":"Legacy section definitions and session-local navigation state","file":"src/core/navigation/legacy-feature-state.js","begin":"// BEGIN MODULAR CORE LEGACY FEATURE STATE\n","end":"\n// END MODULAR CORE LEGACY FEATURE STATE"}),
 Object.freeze({"name":"Existing number and timestamp display formats","file":"src/ui/workspace/formatters.js","begin":"// BEGIN MODULAR UI SHARED FORMATTERS\n","end":"\n// END MODULAR UI SHARED FORMATTERS"}),
 Object.freeze({"name":"Existing permission checks and member navigation","file":"src/core/navigation/legacy-feature-access.js","begin":"// BEGIN MODULAR CORE LEGACY FEATURE ACCESS\n","end":"\n// END MODULAR CORE LEGACY FEATURE ACCESS"}),
 Object.freeze({"name":"Shared evidence charts, bars and player details","file":"src/ui/workspace/legacy-visual-components.js","begin":"// BEGIN MODULAR UI LEGACY VISUAL COMPONENTS\n","end":"\n// END MODULAR UI LEGACY VISUAL COMPONENTS"}),
 Object.freeze({"name":"Permission-filtered navigation categories","file":"src/core/navigation/legacy-nav-groups.js","begin":"// BEGIN MODULAR CORE LEGACY NAV GROUPS\n","end":"\n// END MODULAR CORE LEGACY NAV GROUPS"}),
 Object.freeze({"name":"Existing accessible scrolling table wrapper","file":"src/ui/workspace/mobile-table-wrapper.js","begin":"// BEGIN MODULAR UI MOBILE TABLE WRAPPER\n","end":"\n// END MODULAR UI MOBILE TABLE WRAPPER"}),
 Object.freeze({"name":"Existing conditional task launcher and page-local destination","file":"src/core/navigation/task-launcher.js","begin":"// BEGIN MODULAR CORE TASK LAUNCHER\n","end":"\n// END MODULAR CORE TASK LAUNCHER"}),
 Object.freeze({"name":"Existing verified legacy workspace dispatcher","file":"src/core/navigation/legacy-workspace-dispatch.js","begin":"// BEGIN MODULAR CORE LEGACY WORKSPACE DISPATCH\n","end":"\n// END MODULAR CORE LEGACY WORKSPACE DISPATCH"}),
 Object.freeze({"name":"Existing open-only DOM bridge and keyboard focus lifecycle","file":"src/ui/shell/bridge-focus.js","begin":"// BEGIN MODULAR SHELL DOM BRIDGE FOCUS\n","end":"\n// END MODULAR SHELL DOM BRIDGE FOCUS"}),
 Object.freeze({"name":"Existing advice state and context","file":"src/features/war/advice-context.js","begin":"// BEGIN MODULAR WAR ADVICE CONTEXT\n","end":"\n// END MODULAR WAR ADVICE CONTEXT"}),
 Object.freeze({"name":"Existing availability and hold evidence","file":"src/features/war/availability-policy.js","begin":"// BEGIN MODULAR WAR AVAILABILITY POLICY\n","end":"\n// END MODULAR WAR AVAILABILITY POLICY"}),
 Object.freeze({"name":"Existing verified travel evidence and preferences","file":"src/features/war/travel-evidence.js","begin":"// BEGIN MODULAR WAR TRAVEL EVIDENCE\n","end":"\n// END MODULAR WAR TRAVEL EVIDENCE"}),
 Object.freeze({"name":"Existing shared decision and labels","file":"src/features/war/shared-decision.js","begin":"// BEGIN MODULAR WAR SHARED DECISION\n","end":"\n// END MODULAR WAR SHARED DECISION"}),
 Object.freeze({"name":"Existing evidence-triggered advice refresh","file":"src/features/war/advice-refresh.js","begin":"// BEGIN MODULAR WAR ADVICE REFRESH\n","end":"\n// END MODULAR WAR ADVICE REFRESH"}),
 Object.freeze({"name":"Validated public reference data and fallback","file":"src/core/data/public-reference.js","begin":"// BEGIN MODULAR CORE PUBLIC REFERENCE DATA\n","end":"\n// END MODULAR CORE PUBLIC REFERENCE DATA"}),
 Object.freeze({"name":"Existing connection state, reliability status and session storage","file":"src/core/connection/state.js","begin":"// BEGIN MODULAR CORE CONNECTION STATE\n","end":"\n// END MODULAR CORE CONNECTION STATE"}),
 Object.freeze({"name":"Existing cooldown state and guard","file":"src/core/api/torn-cooldown.js","begin":"// BEGIN MODULAR CORE TORN COOLDOWN\n","end":"\n// END MODULAR CORE TORN COOLDOWN"}),
 Object.freeze({"name":"Existing identity cooldown display and recovery","file":"src/core/connection/cooldown-view.js","begin":"// BEGIN MODULAR CORE CONNECTION COOLDOWN VIEW\n","end":"\n// END MODULAR CORE CONNECTION COOLDOWN VIEW"}),
 Object.freeze({"name":"Existing read-only legacy order view","file":"src/features/war/legacy-orders.js","begin":"// BEGIN MODULAR WAR LEGACY ORDERS\n","end":"\n// END MODULAR WAR LEGACY ORDERS"}),
 Object.freeze({"name":"Existing permission-gated development alerts","file":"src/features/dashboard/development-alerts.js","begin":"// BEGIN MODULAR DASHBOARD DEVELOPMENT ALERTS\n","end":"\n// END MODULAR DASHBOARD DEVELOPMENT ALERTS"}),
 Object.freeze({"name":"Existing seen-state and generic action notices","file":"src/features/dashboard/briefing-notices.js","begin":"// BEGIN MODULAR DASHBOARD BRIEFING NOTICES\n","end":"\n// END MODULAR DASHBOARD BRIEFING NOTICES"}),
 Object.freeze({"name":"Existing Christmas enrolment preview (read-only/demo)","file":"src/features/events/enrolment-preview.js","begin":"// BEGIN MODULAR EVENT ENROLMENT PREVIEW UI\n","end":"\n// END MODULAR EVENT ENROLMENT PREVIEW UI"}),
 Object.freeze({"name":"Existing authorised session resume and recognition","file":"src/core/connection/resume.js","begin":"// BEGIN MODULAR CORE CONNECTION RESUME\n","end":"\n// END MODULAR CORE CONNECTION RESUME"}),
 Object.freeze({"name":"Launcher, panel and status bar mounting elements","file":"src/ui/shell/status-structure.js","begin":"// BEGIN MODULAR SHELL STATUS STRUCTURE\n","end":"\n// END MODULAR SHELL STATUS STRUCTURE"}),
 Object.freeze({"name":"Contextual status bar shortcuts","file":"src/ui/shell/status-shortcuts.js","begin":"// BEGIN MODULAR SHELL STATUS SHORTCUTS\n","end":"\n// END MODULAR SHELL STATUS SHORTCUTS"}),
 Object.freeze({"name":"Status bar visibility, mounting, and permission guards","file":"src/ui/shell/status-lifecycle.js","begin":"// BEGIN MODULAR SHELL STATUS LIFECYCLE\n","end":"\n// END MODULAR SHELL STATUS LIFECYCLE"}),
 Object.freeze({"name":"Objective and competition display summaries","file":"src/ui/shell/status-summaries.js","begin":"// BEGIN MODULAR SHELL STATUS SUMMARIES\n","end":"\n// END MODULAR SHELL STATUS SUMMARIES"}),
 Object.freeze({"name":"War phase status and stack resource interpretation","file":"src/features/war/status-mode.js","begin":"// BEGIN MODULAR WAR STATUS MODE\n","end":"\n// END MODULAR WAR STATUS MODE"}),
 Object.freeze({"name":"Native energy parsing and mutation evidence","file":"src/features/war/native-energy.js","begin":"// BEGIN MODULAR WAR NATIVE ENERGY\n","end":"\n// END MODULAR WAR NATIVE ENERGY"}),
 Object.freeze({"name":"War status cells and normal mode restore","file":"src/ui/shell/war-status-cells.js","begin":"// BEGIN MODULAR SHELL WAR STATUS CELLS\n","end":"\n// END MODULAR SHELL WAR STATUS CELLS"}),
 Object.freeze({"name":"War status bar rendering","file":"src/ui/shell/war-status-paint.js","begin":"// BEGIN MODULAR SHELL WAR STATUS PAINT\n","end":"\n// END MODULAR SHELL WAR STATUS PAINT"}),
 Object.freeze({"name":"Status rendering and guarded polling","file":"src/ui/shell/status-paint-poll.js","begin":"// BEGIN MODULAR SHELL STATUS PAINT POLL\n","end":"\n// END MODULAR SHELL STATUS PAINT POLL"}),
 Object.freeze({"name":"Panel opening, focus and body scrolling","file":"src/ui/shell/panel-visibility.js","begin":"// BEGIN MODULAR SHELL PANEL VISIBILITY\n","end":"\n// END MODULAR SHELL PANEL VISIBILITY"}),
 Object.freeze({"name":"Phase labels, colors and countdowns","file":"src/ui/shell/phase-display.js","begin":"// BEGIN MODULAR SHELL PHASE DISPLAY\n","end":"\n// END MODULAR SHELL PHASE DISPLAY"}),
 Object.freeze({"name":"Personal resource reading, caching and view","file":"src/features/personal/live-resources.js","begin":"// BEGIN MODULAR PERSONAL LIVE RESOURCES\n","end":"\n// END MODULAR PERSONAL LIVE RESOURCES"}),
 Object.freeze({"name":"Existing phase recommendation and refresh","file":"src/features/personal/recommendation.js","begin":"// BEGIN MODULAR PERSONAL RECOMMENDATION\n","end":"\n// END MODULAR PERSONAL RECOMMENDATION"}),
 Object.freeze({"name":"Application header, controls and expansion","file":"src/ui/shell/header-structure.js","begin":"// BEGIN MODULAR SHELL HEADER STRUCTURE\n","end":"\n// END MODULAR SHELL HEADER STRUCTURE"}),
 Object.freeze({"name":"Torn response errors and read entry","file":"src/core/api/torn-errors.js","begin":"// BEGIN MODULAR CORE TORN API ERRORS\n","end":"\n// END MODULAR CORE TORN API ERRORS"}),
 Object.freeze({"name":"Aggregate API usage, minute bucket history and diagnostics","file":"src/core/api/metrics.js","begin":"// BEGIN MODULAR CORE API METRICS\n","end":"\n// END MODULAR CORE API METRICS"}),
 Object.freeze({"name":"Shared request budget, cooldown and browser locks","file":"src/core/api/torn-governor.js","begin":"// BEGIN MODULAR CORE TORN REQUEST GOVERNOR\n","end":"\n// END MODULAR CORE TORN REQUEST GOVERNOR"}),
 Object.freeze({"name":"Torn response TTL, coalescing and transport","file":"src/core/api/torn-transport.js","begin":"// BEGIN MODULAR CORE TORN REQUEST TRANSPORT\n","end":"\n// END MODULAR CORE TORN REQUEST TRANSPORT"}),
 Object.freeze({"name":"Account recognition, identity view and invalidation","file":"src/core/connection/identity.js","begin":"// BEGIN MODULAR CORE CONNECTION IDENTITY\n","end":"\n// END MODULAR CORE CONNECTION IDENTITY"}),
 Object.freeze({"name":"Existing Worker HTTP transport","file":"src/core/api/worker-http.js","begin":"// BEGIN MODULAR CORE WORKER HTTP\n","end":"\n// END MODULAR CORE WORKER HTTP"}),
 Object.freeze({"name":"Scoped Worker reads, cache invalidation and coalescing","file":"src/core/api/worker-reads.js","begin":"// BEGIN MODULAR CORE WORKER READ COORDINATION\n","end":"\n// END MODULAR CORE WORKER READ COORDINATION"}),
 Object.freeze({"name":"Tactical priority and background request scheduling","file":"src/core/api/worker-scheduler.js","begin":"// BEGIN MODULAR CORE WORKER REQUEST SCHEDULER\n","end":"\n// END MODULAR CORE WORKER REQUEST SCHEDULER"}),
 Object.freeze({"name":"Key proof, resume state, session sync and disconnection","file":"src/core/connection/session.js","begin":"// BEGIN MODULAR CORE CONNECTION SESSION\n","end":"\n// END MODULAR CORE CONNECTION SESSION"}),
 Object.freeze({"name":"Case types, states and shared case form","file":"src/features/administration/case-model.js","begin":"// BEGIN MODULAR ADMIN CASE MODEL\n","end":"\n// END MODULAR ADMIN CASE MODEL"}),
 Object.freeze({"name":"Existing leadership case management","file":"src/features/administration/case-workspace.js","begin":"// BEGIN MODULAR ADMIN CASE WORKSPACE\n","end":"\n// END MODULAR ADMIN CASE WORKSPACE"}),
 Object.freeze({"name":"Existing leadership administration workspace","file":"src/features/administration/leadership-workspace.js","begin":"// BEGIN MODULAR ADMIN LEADERSHIP WORKSPACE\n","end":"\n// END MODULAR ADMIN LEADERSHIP WORKSPACE"}),
 Object.freeze({"name":"Feature route and verified access-envelope reads","file":"src/core/data/feature-reads.js","begin":"// BEGIN MODULAR CORE VERIFIED FEATURE READS\n","end":"\n// END MODULAR CORE VERIFIED FEATURE READS"}),
 Object.freeze({"name":"Bounded native-first cache storage adapter","file":"src/core/data/cache-storage.js","begin":"// BEGIN MODULAR CORE CACHE STORAGE ADAPTER\n","end":"\n// END MODULAR CORE CACHE STORAGE ADAPTER"}),
 Object.freeze({"name":"Scope-verified leaderboard snapshot cache","file":"src/core/data/leaderboard-cache.js","begin":"// BEGIN MODULAR CORE LEADERBOARD SNAPSHOT CACHE\n","end":"\n// END MODULAR CORE LEADERBOARD SNAPSHOT CACHE"}),
 Object.freeze({"name":"Access-scoped request caching and prefetch","file":"src/core/data/feature-cache.js","begin":"// BEGIN MODULAR CORE FEATURE REQUEST CACHE\n","end":"\n// END MODULAR CORE FEATURE REQUEST CACHE"}),
 Object.freeze({"name":"Development priorities, weekly summary and goals","file":"src/features/analytics/development-priorities.js","begin":"// BEGIN MODULAR ANALYTICS DEVELOPMENT PRIORITIES\n","end":"\n// END MODULAR ANALYTICS DEVELOPMENT PRIORITIES"}),
 Object.freeze({"name":"Completed-week progress and trend charts","file":"src/features/analytics/weekly-progress.js","begin":"// BEGIN MODULAR ANALYTICS WEEKLY PROGRESS\n","end":"\n// END MODULAR ANALYTICS WEEKLY PROGRESS"}),
 Object.freeze({"name":"Faction gains, efficiency, attention, goals, monthly reporting and plan","file":"src/features/analytics/faction-development.js","begin":"// BEGIN MODULAR ANALYTICS FACTION DEVELOPMENT\n","end":"\n// END MODULAR ANALYTICS FACTION DEVELOPMENT"}),
 Object.freeze({"name":"Leadership evidence and collector coverage","file":"src/features/dashboard/evidence-coverage.js","begin":"// BEGIN MODULAR DASHBOARD EVIDENCE COVERAGE\n","end":"\n// END MODULAR DASHBOARD EVIDENCE COVERAGE"}),
 Object.freeze({"name":"Existing API health and diagnostics panel","file":"src/features/dashboard/api-health.js","begin":"// BEGIN MODULAR DASHBOARD API HEALTH\n","end":"\n// END MODULAR DASHBOARD API HEALTH"}),
 Object.freeze({"name":"Inner Circle home workspace","file":"src/features/dashboard/circle-home.js","begin":"// BEGIN MODULAR DASHBOARD CIRCLE HOME\n","end":"\n// END MODULAR DASHBOARD CIRCLE HOME"}),
 Object.freeze({"name":"Leadership home workspace","file":"src/features/dashboard/leadership-home.js","begin":"// BEGIN MODULAR DASHBOARD LEADERSHIP HOME\n","end":"\n// END MODULAR DASHBOARD LEADERSHIP HOME"}),
 Object.freeze({"name":"Member activity dashboard","file":"src/features/analytics/member-activity.js","begin":"// BEGIN MODULAR ANALYTICS MEMBER ACTIVITY\n","end":"\n// END MODULAR ANALYTICS MEMBER ACTIVITY"}),
 Object.freeze({"name":"Member coaching, alerts and tomorrow briefing","file":"src/features/analytics/member-coach.js","begin":"// BEGIN MODULAR ANALYTICS MEMBER COACH\n","end":"\n// END MODULAR ANALYTICS MEMBER COACH"}),
 Object.freeze({"name":"Development, training coverage and briefing evidence","file":"src/features/analytics/development-evidence.js","begin":"// BEGIN MODULAR ANALYTICS DEVELOPMENT EVIDENCE\n","end":"\n// END MODULAR ANALYTICS DEVELOPMENT EVIDENCE"}),
 Object.freeze({"name":"Personal log normalization, activity events and contribution progress","file":"src/features/analytics/activity-model.js","begin":"// BEGIN MODULAR ANALYTICS ACTIVITY MODEL\n","end":"\n// END MODULAR ANALYTICS ACTIVITY MODEL"}),
 Object.freeze({"name":"Personal item and gym log summaries and cache reads","file":"src/features/analytics/personal-log-service.js","begin":"// BEGIN MODULAR ANALYTICS PERSONAL LOG SERVICE\n","end":"\n// END MODULAR ANALYTICS PERSONAL LOG SERVICE"}),
 Object.freeze({"name":"Personal item usage, gains, growth and statistics display","file":"src/features/analytics/personal-reports.js","begin":"// BEGIN MODULAR ANALYTICS PERSONAL REPORTS\n","end":"\n// END MODULAR ANALYTICS PERSONAL REPORTS"}),
 Object.freeze({"name":"Roster metrics, comparators and live values","file":"src/features/analytics/roster-model.js","begin":"// BEGIN MODULAR ANALYTICS ROSTER MODEL\n","end":"\n// END MODULAR ANALYTICS ROSTER MODEL"}),
 Object.freeze({"name":"Completed-day activity comparison and presentation","file":"src/features/analytics/daily-comparison.js","begin":"// BEGIN MODULAR ANALYTICS DAILY COMPARISON\n","end":"\n// END MODULAR ANALYTICS DAILY COMPARISON"}),
 Object.freeze({"name":"Roster activity reporting","file":"src/features/analytics/roster-activity.js","begin":"// BEGIN MODULAR ANALYTICS ROSTER ACTIVITY\n","end":"\n// END MODULAR ANALYTICS ROSTER ACTIVITY"}),
 Object.freeze({"name":"Leadership report summaries and export text","file":"src/features/analytics/leadership-reports.js","begin":"// BEGIN MODULAR ANALYTICS LEADERSHIP REPORTS\n","end":"\n// END MODULAR ANALYTICS LEADERSHIP REPORTS"}),
 Object.freeze({"name":"Profile state, detection and cleanup","file":"src/features/combat/profile-state.js","begin":"// BEGIN MODULAR PROFILE STATE\n","end":"\n// END MODULAR PROFILE STATE"}),
 Object.freeze({"name":"Profile statistics and evidence display","file":"src/features/combat/profile-stats.js","begin":"// BEGIN MODULAR PROFILE STATS\n","end":"\n// END MODULAR PROFILE STATS"}),
 Object.freeze({"name":"External evidence and activity calendar","file":"src/features/combat/external-evidence.js","begin":"// BEGIN MODULAR INTEL EXTERNAL\n","end":"\n// END MODULAR INTEL EXTERNAL"}),
 Object.freeze({"name":"FFScouter access, retry and error handling","file":"src/features/combat/ffscouter-access.js","begin":"// BEGIN MODULAR FFSCOUTER PROFILE ACCESS\n","end":"\n// END MODULAR FFSCOUTER PROFILE ACCESS"}),
 Object.freeze({"name":"FFScouter activity model and views","file":"src/features/combat/ffscouter-activity.js","begin":"// BEGIN MODULAR FFSCOUTER PROFILE ACTIVITY\n","end":"\n// END MODULAR FFSCOUTER PROFILE ACTIVITY"}),
 Object.freeze({"name":"Intelligence activity and assessment","file":"src/features/combat/assessment.js","begin":"// BEGIN MODULAR INTEL ASSESSMENT\n","end":"\n// END MODULAR INTEL ASSESSMENT"}),
 Object.freeze({"name":"Intelligence estimate, contribution and overview","file":"src/features/combat/overview.js","begin":"// BEGIN MODULAR INTEL OVERVIEW\n","end":"\n// END MODULAR INTEL OVERVIEW"}),
 Object.freeze({"name":"Intelligence timeline, navigation and views","file":"src/features/combat/timeline-navigation.js","begin":"// BEGIN MODULAR INTEL TIMELINE\n","end":"\n// END MODULAR INTEL TIMELINE"}),
 Object.freeze({"name":"Authorised profile workspace sections","file":"src/features/combat/profile-workspace.js","begin":"// BEGIN MODULAR PROFILE SECTIONS\n","end":"\n// END MODULAR PROFILE SECTIONS"}),
 Object.freeze({"name":"Profile mount and synchronisation","file":"src/features/combat/profile-sync.js","begin":"// BEGIN MODULAR PROFILE SYNC\n","end":"\n// END MODULAR PROFILE SYNC"}),
 Object.freeze({"name":"Strategic war metrics and filtering","file":"src/features/war/strategic-model.js","begin":"// BEGIN MODULAR STRATEGIC WAR MODEL\n","end":"\n// END MODULAR STRATEGIC WAR MODEL"}),
 Object.freeze({"name":"Strategic war workspace","file":"src/features/war/strategic-workspace.js","begin":"// BEGIN MODULAR STRATEGIC WAR WORKSPACE\n","end":"\n// END MODULAR STRATEGIC WAR WORKSPACE"}),
 Object.freeze({"name":"Historical war metrics, trend and focus models","file":"src/features/war/historical-model.js","begin":"// BEGIN MODULAR HISTORICAL WAR MODEL\n","end":"\n// END MODULAR HISTORICAL WAR MODEL"}),
 Object.freeze({"name":"Historical war comparison report","file":"src/features/war/historical-comparison.js","begin":"// BEGIN MODULAR HISTORICAL WAR COMPARISON\n","end":"\n// END MODULAR HISTORICAL WAR COMPARISON"}),
 Object.freeze({"name":"Completed war archive","file":"src/features/war/completed-archive.js","begin":"// BEGIN MODULAR COMPLETED WAR ARCHIVE\n","end":"\n// END MODULAR COMPLETED WAR ARCHIVE"}),
 Object.freeze({"name":"War intelligence workspace","file":"src/features/war/intelligence.js","begin":"// BEGIN MODULAR WAR INTELLIGENCE\n","end":"\n// END MODULAR WAR INTELLIGENCE"}),
 Object.freeze({"name":"Competition formatting and data model","file":"src/features/competitions/model.js","begin":"// BEGIN MODULAR COMPETITION MODEL\n","end":"\n// END MODULAR COMPETITION MODEL"}),
 Object.freeze({"name":"Competition prize, standings and timing presentation","file":"src/features/competitions/presentation.js","begin":"// BEGIN MODULAR COMPETITION PRESENTATION\n","end":"\n// END MODULAR COMPETITION PRESENTATION"}),
 Object.freeze({"name":"Competition home and overview","file":"src/features/competitions/home.js","begin":"// BEGIN MODULAR COMPETITION HOME\n","end":"\n// END MODULAR COMPETITION HOME"}),
 Object.freeze({"name":"Ranked competition mutation policy","file":"src/features/competitions/ranked-policy.js","begin":"// BEGIN MODULAR COMPETITION RANKED POLICY\n","end":"\n// END MODULAR COMPETITION RANKED POLICY"}),
 Object.freeze({"name":"Competition workspace","file":"src/features/competitions/workspace.js","begin":"// BEGIN MODULAR COMPETITION WORKSPACE\n","end":"\n// END MODULAR COMPETITION WORKSPACE"}),
 Object.freeze({"name":"OC readiness, history model and distribution","file":"src/features/crimes/oc-readiness.js","begin":"// BEGIN MODULAR OC READINESS\n","end":"\n// END MODULAR OC READINESS"}),
 Object.freeze({"name":"Personal organised crime workspace","file":"src/features/crimes/personal-oc.js","begin":"// BEGIN MODULAR PERSONAL OC\n","end":"\n// END MODULAR PERSONAL OC"}),
 Object.freeze({"name":"Faction organised crime intelligence","file":"src/features/crimes/faction-oc.js","begin":"// BEGIN MODULAR FACTION OC\n","end":"\n// END MODULAR FACTION OC"}),
 Object.freeze({"name":"Faction resource valuation and comparisons","file":"src/features/faction/resource-model.js","begin":"// BEGIN MODULAR FACTION RESOURCE MODEL\n","end":"\n// END MODULAR FACTION RESOURCE MODEL"}),
 Object.freeze({"name":"Faction resource workspace","file":"src/features/faction/resource-workspace.js","begin":"// BEGIN MODULAR FACTION RESOURCE WORKSPACE\n","end":"\n// END MODULAR FACTION RESOURCE WORKSPACE"}),
 Object.freeze({"name":"Development review model and filtering","file":"src/features/analytics/growth-model.js","begin":"// BEGIN MODULAR GROWTH REVIEW MODEL\n","end":"\n// END MODULAR GROWTH REVIEW MODEL"}),
 Object.freeze({"name":"Leadership development review","file":"src/features/analytics/leadership-development.js","begin":"// BEGIN MODULAR LEADERSHIP DEVELOPMENT\n","end":"\n// END MODULAR LEADERSHIP DEVELOPMENT"}),
 Object.freeze({"name":"Personal development workspace","file":"src/features/analytics/personal-development.js","begin":"// BEGIN MODULAR PERSONAL DEVELOPMENT\n","end":"\n// END MODULAR PERSONAL DEVELOPMENT"}),
 Object.freeze({"name":"Member development workspace","file":"src/features/analytics/member-development.js","begin":"// BEGIN MODULAR MEMBER DEVELOPMENT\n","end":"\n// END MODULAR MEMBER DEVELOPMENT"}),
 Object.freeze({"name":"Seasonal event engine","file":"src/features/events/event-engine.js","begin":"// BEGIN SEASONAL SOURCE EVENT ENGINE\n","end":"\n// END SEASONAL SOURCE EVENT ENGINE"}),
 Object.freeze({"name":"Personal Torn calendar","file":"src/features/events/personal-calendar.js","begin":"// BEGIN SEASONAL SOURCE PERSONAL CALENDAR\n","end":"\n// END SEASONAL SOURCE PERSONAL CALENDAR"}),
 Object.freeze({"name":"Seasonal context and event display","file":"src/features/events/event-context.js","begin":"// BEGIN SEASONAL SOURCE EVENT CONTEXT\n","end":"\n// END SEASONAL SOURCE EVENT CONTEXT"}),
 Object.freeze({"name":"Festive countdown and personal route","file":"src/features/events/festive-countdown.js","begin":"// BEGIN SEASONAL SOURCE FESTIVE COUNTDOWN\n","end":"\n// END SEASONAL SOURCE FESTIVE COUNTDOWN"}),
 Object.freeze({"name":"Achievement and loot valuation","file":"src/features/events/achievements-loot.js","begin":"// BEGIN SEASONAL SOURCE ACHIEVEMENTS LOOT\n","end":"\n// END SEASONAL SOURCE ACHIEVEMENTS LOOT"}),
 Object.freeze({"name":"Seasonal challenges and dashboard hint","file":"src/features/events/challenges-hint.js","begin":"// BEGIN SEASONAL SOURCE CHALLENGES HINT\n","end":"\n// END SEASONAL SOURCE CHALLENGES HINT"}),
 Object.freeze({"name":"Snow globe data and bookmarks","file":"src/features/events/snow-globes.js","begin":"// BEGIN SEASONAL SOURCE SNOW GLOBES\n","end":"\n// END SEASONAL SOURCE SNOW GLOBES"}),
 Object.freeze({"name":"Ornaments and speed upgrades","file":"src/features/events/ornaments.js","begin":"// BEGIN SEASONAL SOURCE ORNAMENTS\n","end":"\n// END SEASONAL SOURCE ORNAMENTS"}),
 Object.freeze({"name":"Manual scratchpad and chest evidence","file":"src/features/events/scratchpad.js","begin":"// BEGIN SEASONAL SOURCE SCRATCHPAD\n","end":"\n// END SEASONAL SOURCE SCRATCHPAD"}),
 Object.freeze({"name":"Visible radar and filters","file":"src/features/events/radar.js","begin":"// BEGIN SEASONAL SOURCE RADAR\n","end":"\n// END SEASONAL SOURCE RADAR"}),
 Object.freeze({"name":"Manual word games and garland","file":"src/features/events/word-garland.js","begin":"// BEGIN SEASONAL SOURCE WORD GARLAND\n","end":"\n// END SEASONAL SOURCE WORD GARLAND"}),
 Object.freeze({"name":"Visual and typing aids","file":"src/features/events/visual-typing.js","begin":"// BEGIN SEASONAL SOURCE VISUAL TYPING\n","end":"\n// END SEASONAL SOURCE VISUAL TYPING"}),
 Object.freeze({"name":"Game preferences and context","file":"src/features/events/game-preferences.js","begin":"// BEGIN SEASONAL SOURCE GAME PREFERENCES\n","end":"\n// END SEASONAL SOURCE GAME PREFERENCES"}),
 Object.freeze({"name":"Manual coordinate and saved route tools","file":"src/features/events/map-routes.js","begin":"// BEGIN SEASONAL SOURCE MAP ROUTES\n","end":"\n// END SEASONAL SOURCE MAP ROUTES"}),
 Object.freeze({"name":"Coordinate directory and catalogue","file":"src/features/events/coordinate-catalogue.js","begin":"// BEGIN SEASONAL SOURCE COORDINATE CATALOGUE\n","end":"\n// END SEASONAL SOURCE COORDINATE CATALOGUE"}),
 Object.freeze({"name":"Seasonal readiness and manual assistant workspace","file":"src/features/events/manual-assistant.js","begin":"// BEGIN SEASONAL SOURCE MANUAL ASSISTANT\n","end":"\n// END SEASONAL SOURCE MANUAL ASSISTANT"}),
 Object.freeze({"name":"Manual overlay lifecycle and daily controls","file":"src/features/events/manual-overlay.js","begin":"// BEGIN SEASONAL SOURCE MANUAL OVERLAY\n","end":"\n// END SEASONAL SOURCE MANUAL OVERLAY"}),
 Object.freeze({"name":"Session analytics and personal goals","file":"src/features/events/session-model.js","begin":"// BEGIN SEASONAL SOURCE SESSION MODEL\n","end":"\n// END SEASONAL SOURCE SESSION MODEL"}),
 Object.freeze({"name":"Reward classification and coverage","file":"src/features/events/reward-classification.js","begin":"// BEGIN SEASONAL SOURCE REWARD CLASSIFICATION\n","end":"\n// END SEASONAL SOURCE REWARD CLASSIFICATION"}),
 Object.freeze({"name":"Reward evidence ledger workspace","file":"src/features/events/reward-evidence.js","begin":"// BEGIN SEASONAL SOURCE REWARD EVIDENCE\n","end":"\n// END SEASONAL SOURCE REWARD EVIDENCE"}),
 Object.freeze({"name":"Personal sessions journal and checklist","file":"src/features/events/session-journal.js","begin":"// BEGIN SEASONAL SOURCE SESSION JOURNAL\n","end":"\n// END SEASONAL SOURCE SESSION JOURNAL"}),
 Object.freeze({"name":"Seasonal workspace shortcuts and overview","file":"src/features/events/workspace-overview.js","begin":"// BEGIN SEASONAL SOURCE WORKSPACE OVERVIEW\n","end":"\n// END SEASONAL SOURCE WORKSPACE OVERVIEW"}),
 Object.freeze({"name":"Seasonal backup and goals workspace","file":"src/features/events/backup-goals.js","begin":"// BEGIN SEASONAL SOURCE BACKUP GOALS\n","end":"\n// END SEASONAL SOURCE BACKUP GOALS"}),
 Object.freeze({"name":"Seasonal participation sharing","file":"src/features/events/participation.js","begin":"// BEGIN SEASONAL SOURCE PARTICIPATION\n","end":"\n// END SEASONAL SOURCE PARTICIPATION"}),
 Object.freeze({"name":"Seasonal workspace routing and lifecycle","file":"src/features/events/workspace.js","begin":"// BEGIN SEASONAL SOURCE ROUTING WORKSPACE\n","end":"\n// END SEASONAL SOURCE ROUTING WORKSPACE"}),
 Object.freeze({"name":"Seasonal competition planner and previews","file":"src/features/events/competition-preview.js","begin":"// BEGIN SEASONAL SOURCE COMPETITION PREVIEW\n","end":"\n// END SEASONAL SOURCE COMPETITION PREVIEW"}),
 Object.freeze({"name":"Faction Xanax tracker","file":"src/features/war/xanax-tracker.js","begin":"// BEGIN WAR XANAX TRACKER\n","end":"\n// END WAR XANAX TRACKER"}),
 Object.freeze({"name":"Stacking command and protection","file":"src/features/war/stacking-command.js","begin":"// BEGIN WAR STACKING COMMAND\n","end":"\n// END WAR STACKING COMMAND"}),
 Object.freeze({"name":"Personal war advice and command access","file":"src/features/war/personal-advice.js","begin":"// BEGIN WAR PERSONAL ADVICE\n","end":"\n// END WAR PERSONAL ADVICE"}),
 Object.freeze({"name":"Live war command and evidence","file":"src/features/war/live-command.js","begin":"// BEGIN WAR LIVE COMMAND\n","end":"\n// END WAR LIVE COMMAND"}),
 Object.freeze({"name":"War comparison","file":"src/features/war/comparison.js","begin":"// BEGIN WAR COMPARISON\n","end":"\n// END WAR COMPARISON"}),
 Object.freeze({"name":"Enemy roster","file":"src/features/war/enemy-roster.js","begin":"// BEGIN WAR ENEMY ROSTER\n","end":"\n// END WAR ENEMY ROSTER"}),
 Object.freeze({"name":"War matchups","file":"src/features/war/matchups.js","begin":"// BEGIN WAR MATCHUPS\n","end":"\n// END WAR MATCHUPS"}),
 Object.freeze({"name":"War activity","file":"src/features/war/activity.js","begin":"// BEGIN WAR ACTIVITY\n","end":"\n// END WAR ACTIVITY"}),
 Object.freeze({"name":"Opponent history","file":"src/features/war/opponent-history.js","begin":"// BEGIN WAR OPPONENT HISTORY\n","end":"\n// END WAR OPPONENT HISTORY"}),
 Object.freeze({"name":"Opponent scouting","file":"src/features/war/opponent-scouting.js","begin":"// BEGIN WAR OPPONENT SCOUTING\n","end":"\n// END WAR OPPONENT SCOUTING"}),
 Object.freeze({"name":"Skull planning","file":"src/features/war/skull-planning.js","begin":"// BEGIN WAR SKULL PLANNING\n","end":"\n// END WAR SKULL PLANNING"}),
 Object.freeze({"name":"Opening strategy and tactical windows","file":"src/features/war/opening-tactics.js","begin":"// BEGIN WAR OPENING TACTICS\n","end":"\n// END WAR OPENING TACTICS"}),
 Object.freeze({"name":"War roll call","file":"src/features/war/roll-call.js","begin":"// BEGIN WAR ROLL CALL\n","end":"\n// END WAR ROLL CALL"}),
 Object.freeze({"name":"War contribution and efficiency","file":"src/features/war/contribution.js","begin":"// BEGIN WAR CONTRIBUTION\n","end":"\n// END WAR CONTRIBUTION"}),
 Object.freeze({"name":"Faction target board","file":"src/features/war/target-board.js","begin":"// BEGIN WAR TARGET BOARD\n","end":"\n// END WAR TARGET BOARD"}),
 Object.freeze({"name":"Preparation dashboard and competitions","file":"src/features/war/preparation-dashboard.js","begin":"// BEGIN WAR PREPARATION DASHBOARD\n","end":"\n// END WAR PREPARATION DASHBOARD"}),
 Object.freeze({"name":"War workspace routes and lifecycle","file":"src/features/war/workspace.js","begin":"// BEGIN WAR WORKSPACE\n","end":"\n// END WAR WORKSPACE"}),
 Object.freeze({"name":"War template and equipment model","file":"src/features/war/template-model.js","begin":"// BEGIN WAR TEMPLATE MODEL\n","end":"\n// END WAR TEMPLATE MODEL"}),
 Object.freeze({"name":"War preparation evidence and monitoring","file":"src/features/war/preparation-service.js","begin":"// BEGIN WAR PREPARATION SERVICE\n","end":"\n// END WAR PREPARATION SERVICE"}),
 Object.freeze({"name":"War medical readiness data and personal view","file":"src/features/war/medical-readiness.js","begin":"// BEGIN WAR MEDICAL READINESS\n","end":"\n// END WAR MEDICAL READINESS"}),
 Object.freeze({"name":"War medical leadership workspace","file":"src/features/war/medical-workspace.js","begin":"// BEGIN WAR MEDICAL WORKSPACE\n","end":"\n// END WAR MEDICAL WORKSPACE"}),
 Object.freeze({"name":"War preparation workspace","file":"src/features/war/preparation-workspace.js","begin":"// BEGIN WAR PREPARATION WORKSPACE\n","end":"\n// END WAR PREPARATION WORKSPACE"}),
 Object.freeze({"name":"Dormant module extension index","file":"src/core/registry/extension-index.js","begin":"// BEGIN CORE EXTENSION INDEX\n","end":"\n// END CORE EXTENSION INDEX"}),
 Object.freeze({name:'Native Casino runtime',file:'src/features/casino/casino-runtime.js',begin:'// BEGIN CASINO RUNTIME\n',end:'\n// END CASINO RUNTIME'}),
 Object.freeze({name:'Native Casino settings',file:'src/features/casino/casino-settings.js',begin:'// BEGIN CASINO SETTINGS\n',end:'\n// END CASINO SETTINGS'}),
 Object.freeze({name:'Native Casino dashboard',file:'src/features/casino/casino-foundation.js',begin:'// BEGIN CASINO FOUNDATION\n',end:'\n// END CASINO FOUNDATION'}),
 Object.freeze({name:'Settings category navigation',file:'src/features/settings/navigation.js',begin:'// BEGIN SETTINGS CATEGORY NAVIGATION\n',end:'\n// END SETTINGS CATEGORY NAVIGATION'}),
 Object.freeze({"name":"Global motion preference","file":"src/features/settings/motion.js","begin":"// BEGIN GLOBAL MOTION PREFERENCE\n","end":"\n// END GLOBAL MOTION PREFERENCE\n"}),
 Object.freeze({"name":"Settings appearance controls","file":"src/features/settings/appearance.js","begin":"// BEGIN SETTINGS APPEARANCE\n","end":"\n// END SETTINGS APPEARANCE"}),
 Object.freeze({"name":"Settings dashboard preferences","file":"src/features/settings/dashboard-preferences.js","begin":"// BEGIN SETTINGS DASHBOARD PREFERENCES\n","end":"\n// END SETTINGS DASHBOARD PREFERENCES"}),
 Object.freeze({"name":"Settings connection status","file":"src/features/settings/connection-status.js","begin":"// BEGIN SETTINGS CONNECTION STATUS\n","end":"\n// END SETTINGS CONNECTION STATUS"}),
 Object.freeze({"name":"Settings key form","file":"src/features/settings/key-form.js","begin":"// BEGIN SETTINGS KEY FORM\n","end":"\n// END SETTINGS KEY FORM"}),
 Object.freeze({"name":"Settings key actions","file":"src/features/settings/key-actions.js","begin":"// BEGIN SETTINGS KEY ACTIONS\n","end":"\n// END SETTINGS KEY ACTIONS"}),
 Object.freeze({"name":"Settings connection actions","file":"src/features/settings/connection-actions.js","begin":"// BEGIN SETTINGS CONNECTION ACTIONS\n","end":"\n// END SETTINGS CONNECTION ACTIONS"}),
 Object.freeze({"name":"Combat settings interface","file":"src/features/settings/combat.js","begin":"// BEGIN SETTINGS COMBAT INTERFACE\n","end":"\n// END SETTINGS COMBAT INTERFACE"}),
 Object.freeze({"name":"Combat preferences and access","file":"src/features/settings/combat-preferences.js","begin":"// BEGIN SETTINGS COMBAT PREFERENCES\n","end":"\n// END SETTINGS COMBAT PREFERENCES"}),
 Object.freeze({"name":"FFScouter key management","file":"src/features/settings/ffscouter-key.js","begin":"// BEGIN SETTINGS FFSCOUTER KEY\n","end":"\n// END SETTINGS FFSCOUTER KEY"}),
 Object.freeze({"name":"FFScouter connection verification","file":"src/features/settings/ffscouter-connection.js","begin":"// BEGIN SETTINGS FFSCOUTER CONNECTION\n","end":"\n// END SETTINGS FFSCOUTER CONNECTION"}),
 Object.freeze({"name":"Organised crime CPR settings","file":"src/features/settings/oc-cpr.js","begin":"// BEGIN SETTINGS OC CPR\n","end":"\n// END SETTINGS OC CPR"}),
 Object.freeze({"name":"Discord settings","file":"src/features/settings/discord.js","begin":"// BEGIN SETTINGS DISCORD\n","end":"\n// END SETTINGS DISCORD"}),
 Object.freeze({"name":"Leadership Discord settings","file":"src/features/settings/leadership-discord.js","begin":"// BEGIN LEADERSHIP DISCORD SETTINGS\n","end":"\n// END LEADERSHIP DISCORD SETTINGS"}),
 Object.freeze({"name":"Cache manager settings","file":"src/features/settings/cache-manager.js","begin":"// BEGIN SETTINGS CACHE MANAGER\n","end":"\n// END SETTINGS CACHE MANAGER"}),
 Object.freeze({"name":"Privacy preferences","file":"src/features/settings/privacy-preferences.js","begin":"// BEGIN SETTINGS PRIVACY PREFERENCES\n","end":"\n// END SETTINGS PRIVACY PREFERENCES"}),
 Object.freeze({"name":"Privacy actions","file":"src/features/settings/privacy-actions.js","begin":"// BEGIN SETTINGS PRIVACY ACTIONS\n","end":"\n// END SETTINGS PRIVACY ACTIONS"}),
 Object.freeze({"name":"Settings panel lifecycle","file":"src/features/settings/panel-lifecycle.js","begin":"// BEGIN SETTINGS PANEL LIFECYCLE\n","end":"\n// END SETTINGS PANEL LIFECYCLE"}),
 Object.freeze({"name":"Account and privacy section containers","file":"src/features/settings/section-containers.js","begin":"// BEGIN SETTINGS SECTION CONTAINERS\n","end":"\n// END SETTINGS SECTION CONTAINERS"}),
 Object.freeze({"name":"Core route policy and state","file":"src/core/navigation/route-policy.js","begin":"// BEGIN CORE NAVIGATION ROUTE POLICY\n","end":"\n// END CORE NAVIGATION ROUTE POLICY"}),
 Object.freeze({"name":"Core navigation history handlers","file":"src/core/navigation/history.js","begin":"// BEGIN CORE NAVIGATION HISTORY HANDLERS\n","end":"\n// END CORE NAVIGATION HISTORY HANDLERS"}),
 Object.freeze({"name":"Navigation presentation preferences","file":"src/core/navigation/view-preferences.js","begin":"// BEGIN CORE NAVIGATION VIEW PREFERENCES\n","end":"\n// END CORE NAVIGATION VIEW PREFERENCES"}),
 Object.freeze({"name":"Navigation route snapshots","file":"src/core/navigation/route-snapshots.js","begin":"// BEGIN CORE NAVIGATION ROUTE SNAPSHOTS\n","end":"\n// END CORE NAVIGATION ROUTE SNAPSHOTS"}),
 Object.freeze({"name":"Navigation route recording","file":"src/core/navigation/route-recording.js","begin":"// BEGIN CORE NAVIGATION ROUTE RECORDING\n","end":"\n// END CORE NAVIGATION ROUTE RECORDING"}),
 Object.freeze({"name":"Navigation route dispatch and restoration","file":"src/core/navigation/route-dispatch.js","begin":"// BEGIN CORE NAVIGATION ROUTE DISPATCH\n","end":"\n// END CORE NAVIGATION ROUTE DISPATCH"}),
 Object.freeze({"name":"Related workspace rendering","file":"src/core/navigation/related-workspaces.js","begin":"// BEGIN CORE NAVIGATION RELATED WORKSPACES\n","end":"\n// END CORE NAVIGATION RELATED WORKSPACES"}),
 Object.freeze({"name":"Workspace directory rendering","file":"src/core/navigation/workspace-directory.js","begin":"// BEGIN CORE NAVIGATION WORKSPACE DIRECTORY\n","end":"\n// END CORE NAVIGATION WORKSPACE DIRECTORY"}),
 Object.freeze({"name":"Workspace picker and quick routes","file":"src/core/navigation/workspace-picker.js","begin":"// BEGIN CORE NAVIGATION WORKSPACE PICKER\n","end":"\n// END CORE NAVIGATION WORKSPACE PICKER"}),
 Object.freeze({"name":"Main navigation rendering","file":"src/core/navigation/navigation-renderer.js","begin":"// BEGIN CORE NAVIGATION MAIN RENDERER\n","end":"\n// END CORE NAVIGATION MAIN RENDERER"}),
 Object.freeze({"name":"Authorised discovery index","file":"src/core/navigation/search-index.js","begin":"// BEGIN CORE NAVIGATION DISCOVERY INDEX\n","end":"\n// END CORE NAVIGATION DISCOVERY INDEX"}),
 Object.freeze({"name":"Search record loading and labels","file":"src/core/navigation/search-records.js","begin":"// BEGIN CORE NAVIGATION SEARCH RECORDS\n","end":"\n// END CORE NAVIGATION SEARCH RECORDS"}),
 Object.freeze({"name":"Search matching and tool aliases","file":"src/core/navigation/search-matching.js","begin":"// BEGIN CORE NAVIGATION SEARCH MATCHING\n","end":"\n// END CORE NAVIGATION SEARCH MATCHING"}),
 Object.freeze({"name":"Search overlay and keyboard controls","file":"src/core/navigation/search-overlay.js","begin":"// BEGIN CORE NAVIGATION SEARCH OVERLAY\n","end":"\n// END CORE NAVIGATION SEARCH OVERLAY"}),
 Object.freeze({"name":"Dashboard phase state","file":"src/features/dashboard/phase-state.js","begin":"// BEGIN DASHBOARD PHASE STATE\n","end":"\n// END DASHBOARD PHASE STATE"}),
 Object.freeze({"name":"Command Centre renderer","file":"src/features/dashboard/home-renderer.js","begin":"// BEGIN DASHBOARD HOME RENDERER\n","end":"\n// END DASHBOARD HOME RENDERER"}),
 Object.freeze({"name":"Faction briefing model","file":"src/features/dashboard/briefing.js","begin":"// BEGIN DASHBOARD BRIEFING MODEL\n","end":"\n// END DASHBOARD BRIEFING MODEL"}),
 Object.freeze({"name":"Action Centre evidence model","file":"src/features/dashboard/action-model.js","begin":"// BEGIN DASHBOARD ACTION MODEL\n","end":"\n// END DASHBOARD ACTION MODEL"}),
 Object.freeze({"name":"Action Centre request coordination","file":"src/features/dashboard/action-source.js","begin":"// BEGIN DASHBOARD ACTION SOURCE\n","end":"\n// END DASHBOARD ACTION SOURCE"}),
 Object.freeze({"name":"Action Centre renderer","file":"src/features/dashboard/action-centre.js","begin":"// BEGIN DASHBOARD ACTION CENTRE\n","end":"\n// END DASHBOARD ACTION CENTRE"}),
 Object.freeze({"name":"Notification access and header bell","file":"src/features/notifications/access-bell.js","begin":"// BEGIN NOTIFICATIONS ACCESS AND BELL\n","end":"\n// END NOTIFICATIONS ACCESS AND BELL"}),
 Object.freeze({"name":"Notification Centre inbox","file":"src/features/notifications/inbox.js","begin":"// BEGIN NOTIFICATIONS INBOX\n","end":"\n// END NOTIFICATIONS INBOX"}),
 Object.freeze({"name":"Shared workspace overlay creation","file":"src/ui/workspace/overlay.js","begin":"// BEGIN SHARED UI OVERLAY\n","end":"\n// END SHARED UI OVERLAY"}),
 Object.freeze({"name":"Shared workspace status feedback","file":"src/ui/workspace/status.js","begin":"// BEGIN SHARED UI STATUS\n","end":"\n// END SHARED UI STATUS"}),
 Object.freeze({"name":"Authorised member links and previews","file":"src/ui/workspace/member-preview.js","begin":"// BEGIN SHARED UI MEMBER PREVIEW\n","end":"\n// END SHARED UI MEMBER PREVIEW"}),
 Object.freeze({"name":"Shared SVG icons","file":"src/ui/workspace/icons.js","begin":"// BEGIN SHARED UI ICONS\n","end":"\n// END SHARED UI ICONS"}),
 Object.freeze({"name":"Shared search control","file":"src/ui/workspace/search-control.js","begin":"// BEGIN SHARED UI SEARCH CONTROL\n","end":"\n// END SHARED UI SEARCH CONTROL"}),
 Object.freeze({"name":"Shared loading and empty feedback","file":"src/ui/workspace/loading-feedback.js","begin":"// BEGIN SHARED UI LOADING FEEDBACK\n","end":"\n// END SHARED UI LOADING FEEDBACK"}),
 Object.freeze({"name":"Shared metric cards","file":"src/ui/workspace/metric-cards.js","begin":"// BEGIN SHARED UI METRIC CARDS\n","end":"\n// END SHARED UI METRIC CARDS"}),
 Object.freeze({"name":"Shared readable content","file":"src/ui/workspace/readable-content.js","begin":"// BEGIN SHARED UI READABLE CONTENT\n","end":"\n// END SHARED UI READABLE CONTENT"}),
 Object.freeze({"name":"Shared workspace controls","file":"src/ui/workspace/workspace-controls.js","begin":"// BEGIN SHARED UI WORKSPACE CONTROLS\n","end":"\n// END SHARED UI WORKSPACE CONTROLS"}),
 Object.freeze({"name":"Shared workspace view state","file":"src/ui/workspace/view-state.js","begin":"// BEGIN SHARED UI VIEW STATE\n","end":"\n// END SHARED UI VIEW STATE"}),
 Object.freeze({"name":"Shared filter controls","file":"src/ui/workspace/filter-controls.js","begin":"// BEGIN SHARED UI FILTER CONTROLS\n","end":"\n// END SHARED UI FILTER CONTROLS"}),
 Object.freeze({"name":"Shared expandable rows","file":"src/ui/workspace/expandable-rows.js","begin":"// BEGIN SHARED UI EXPANDABLE ROWS\n","end":"\n// END SHARED UI EXPANDABLE ROWS"}),
 Object.freeze({"name":"Shared workspace error","file":"src/ui/workspace/workspace-error.js","begin":"// BEGIN SHARED UI WORKSPACE ERROR\n","end":"\n// END SHARED UI WORKSPACE ERROR"}),
 Object.freeze({"name":"Private module preference pilot factory","file":"src/features/settings/module-pilot-runtime.js","begin":"// BEGIN SETTINGS MODULE PILOT RUNTIME\n","end":"\n// END SETTINGS MODULE PILOT RUNTIME"}),
 Object.freeze({"name":"Module preference pilot Settings lifecycle","file":"src/features/settings/module-pilot-lifecycle.js","begin":"// BEGIN SETTINGS MODULE PILOT LIFECYCLE\n","end":"\n// END SETTINGS MODULE PILOT LIFECYCLE"}),
 Object.freeze({"name":"Native gym summary and reading service","file":"src/features/training/gym-summary.js","begin":"// BEGIN TRAINING GYM SUMMARY\n","end":"\n// END TRAINING GYM SUMMARY"}),
 Object.freeze({"name":"Private browser integration engine factory","file":"src/core/registry/integration-runtime.js","begin":"// BEGIN CORE INTEGRATION ENGINE RUNTIME\n","end":"\n// END CORE INTEGRATION ENGINE RUNTIME"}),
 Object.freeze({"name":"Read-only runtime module registry","file":"src/core/registry/runtime-registry.js","begin":"// BEGIN CORE RUNTIME MODULE REGISTRY\n","end":"\n// END CORE RUNTIME MODULE REGISTRY"}),
 Object.freeze({"name":"Attack Assistant browser candidate","file":"src/features/attack-assistant/runtime.js","begin":"// BEGIN ATTACK ASSISTANT RUNTIME\n","end":"\n// END ATTACK ASSISTANT RUNTIME"}),
 Object.freeze({"name":"Attack Assistant runtime owner","file":"src/features/attack-assistant/owner.js","begin":"// BEGIN ATTACK ASSISTANT OWNER\n","end":"\n// END ATTACK ASSISTANT OWNER"}),
 Object.freeze({"name":"Attack Assistant transport lifecycle","file":"src/features/attack-assistant/transport.js","begin":"// BEGIN ATTACK ASSISTANT TRANSPORT\n","end":"\n// END ATTACK ASSISTANT TRANSPORT"})
]);

// Explicit static dependency order for the browser-only pilot factory.
// Reuse tested implementations; no runtime CommonJS loader or dynamic imports.
const pilotSources=Object.freeze(['module-preference-pilot-scope','module-preference-policy','account-preference-sync','module-preference-transport','module-settings-view-model','module-settings-controller','module-pilot-settings','module-settings-controls']);
function renderModulePilotRuntime(read){
 return require('./registered-pilot-runtime.cjs').renderRegisteredPilotFactories(read).settings;
}

// Static browser integration factory; dependency graph is intentionally explicit.
const integrationSources=Object.freeze(['module-resource-scope','module-owned-resources','torn-page-context','torn-context-manager','torn-navigation-observer','contextual-mount-policy','shared-service-policy','module-lifecycle-fixture','module-activation-executor','context-activation-coordinator','browser-activation-boundary','module-preference-pilot-scope','verified-integration-session','training-context-adapter','training-context-registration','training-context-host']);
function renderIntegrationRuntime(read){
 return require('./registered-pilot-runtime.cjs').renderRegisteredPilotFactories(read).core;
}

// Source-only coordinated browser candidate; never install or mount here.
const coordinatedPilotSources=Object.freeze([...new Set([...pilotSources,...integrationSources,'server-pilot-admission','pilot-admission-lifecycle','pilot-expiry-lifecycle','pilot-resource-lifecycle','pilot-settings-integration','module-extension-invoker','module-extension-mount','module-extension-coordinator','module-extension-context-plan','module-extension-context-runtime','module-dashboard-extension-boundary'])]);
function renderCoordinatedPilotRuntime(read){
 const aliases=new Map(),parts=[];
 for(const name of coordinatedPilotSources){
  const source=read('development/'+name+'.cjs');
  if(typeof source!=='string'||!source.endsWith('\n'))throw Error('Missing coordinated pilot source: '+name);
  let body=source.replace(/require\('\.\/([a-z-]+)\.cjs'\)/g,(_,dep)=>{
   if(!aliases.has(dep))throw Error('Unexpected coordinated pilot dependency: '+dep);
   return aliases.get(dep);
  });
  const exports=/^module\.exports=(\{[A-Za-z0-9_, ]+\});\n$/m;
  if(!exports.test(body))throw Error('Invalid coordinated pilot exports: '+name);
  body=body.replace(exports,'return $1;\n');
  if(/\brequire\s*\(|\bmodule\.exports\b|\bexports\./.test(body))throw Error('Unsupported coordinated pilot source: '+name);
  const alias='part'+parts.length;aliases.set(name,alias);
  parts.push(' const '+alias+'=(()=>{\n'+body+' })();\n');
 }
 const result='// Generated development-only coordinated pilot; not installed.\n'+
  'function fsCreateCoordinatedPilot(dependencies){\n'+parts.join('')+
  ' const lifecycle='+aliases.get('pilot-resource-lifecycle')+'.createPilotResourceLifecycle(dependencies);\n'+
  ' const integration='+aliases.get('pilot-settings-integration')+'.createPilotSettingsIntegration({...dependencies,lifecycle});\n'+
  ' return Object.freeze({lifecycle,integration});\n}\n';
 return result.replace(/[^\x00-\x7f]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
}

const {syncCatalog,CATALOG_BEGIN,CATALOG_END}=require('./module-registry.cjs');
function assemble(bundle,read,report=null){
 let result=bundle;
 for(const r of regions){
  const content=read(r.file);
  if(typeof content!=='string'||!content.trim()||!/\n$/.test(content)||/[^\x00-\x7f]/.test(content))throw Error('Invalid canonical feature source: '+r.file);
  const body=content.slice(0,-1);
  if(body.includes(CATALOG_BEGIN.trim())||body.includes(CATALOG_END.trim())||regions.some(x=>body.includes(x.begin.trim())||body.includes(x.end.trim())))throw Error('Feature source contains region marker: '+r.file);
  if(result.split(r.begin).length!==2||result.split(r.end).length!==2)throw Error('Expected exactly one region: '+r.name);
  const from=result.indexOf(r.begin)+r.begin.length,to=result.indexOf(r.end,from);
  if(to<from)throw Error('Invalid feature region: '+r.name);
  result=result.slice(0,from)+body+result.slice(to);
 }
 if(report!==null)result=syncCatalog(result,report);
 new vm.Script(result,{filename:'FactionStaxx.user.js'});
 return result;
}
function renderAttackInstalled(read){
 const {renderAttackRuntime}=require('./attack-assistant/render-runtime.cjs');
 const {renderAttackOwner}=require('./attack-assistant/render-owner.cjs');
 const {renderAttackTransport}=require('./attack-assistant/render-transport.cjs');
 return Object.freeze({
  'src/features/attack-assistant/runtime.js':renderAttackRuntime(read),
  'src/features/attack-assistant/owner.js':renderAttackOwner(read),
  'src/features/attack-assistant/transport.js':renderAttackTransport(read)
 });
}
function parseSyncArgs(args,root){
 const usage='Usage: node development/sync-feature-sources.cjs [--source readable.user.js] [--write]';
 let write=false,source=null;
 for(let i=0;i<args.length;i++){
  const flag=args[i];
  if(flag==='--write'&&!write){write=true;continue;}
  if(flag==='--source'&&source===null&&args[i+1]&&!args[i+1].startsWith('-')){source=args[++i];continue;}
  throw Error(usage);
 }
 return {file:source===null?canonicalReadableBundlePath(root):path.resolve(root,source),write};
}
function main(args=process.argv.slice(2),root=path.resolve(__dirname,'..'),report=null){
 const {file,write}=parseSyncArgs(args,root),original=fs.readFileSync(file,'utf8');
 const next=assemble(original,p=>fs.readFileSync(path.join(root,p),'utf8'),report);
 if(next!==original){
  if(!write)throw Error('Feature source differs from selected bundle. Re-run with --write and the same source path');
  fs.writeFileSync(file,next);
 }
 console.log('PASS canonical feature sources match standalone userscript');
}
module.exports={assemble,main,regions,renderModulePilotRuntime,renderIntegrationRuntime,renderCoordinatedPilotRuntime,coordinatedPilotSources,renderAttackInstalled};
if(require.main===module&&process.argv.length===3&&process.argv[2]==='--write-pilot'){
 const root=path.resolve(__dirname,'..'),target=path.join(root,'src/features/settings/module-pilot-runtime.js');
 const generated=renderModulePilotRuntime(p=>fs.readFileSync(path.join(root,p),'utf8'));
 new vm.Script(generated);fs.writeFileSync(target,generated);
}else if(require.main===module&&process.argv.length===3&&process.argv[2]==='--write-integration'){
 const root=path.resolve(__dirname,'..'),target=path.join(root,'src/core/registry/integration-runtime.js');
 const generated=renderIntegrationRuntime(p=>fs.readFileSync(path.join(root,p),'utf8'));
 new vm.Script(generated);fs.writeFileSync(target,generated);
 }else if(require.main===module&&process.argv.length===3&&process.argv[2]==='--write-attack'){
 const root=path.resolve(__dirname,'..');
 for(const [file,source] of Object.entries(renderAttackInstalled(p=>fs.readFileSync(path.join(root,p),'utf8')))){
  new vm.Script(source);fs.writeFileSync(path.join(root,file),source);
 }
}else if(require.main===module&&process.argv.length===3&&process.argv[2]==='--write-coordinated-pilot'){
 const root=path.resolve(__dirname,'..'),target=path.join(root,'development/coordinated-pilot-runtime.js');
 const generated=renderCoordinatedPilotRuntime(p=>fs.readFileSync(path.join(root,p),'utf8'));
 new vm.Script(generated);fs.writeFileSync(target,generated);
}else if(require.main===module){
 const root=path.resolve(__dirname,'..'),pilotFile=path.join(root,'src/features/settings/module-pilot-runtime.js');
 const generated=renderModulePilotRuntime(p=>fs.readFileSync(path.join(root,p),'utf8'));
 if(fs.readFileSync(pilotFile,'utf8')!==generated)throw Error('Module pilot source differs from tested components. Regenerate with node development/sync-feature-sources.cjs --write-pilot then --write.');
 const integrationFile=path.join(root,'src/core/registry/integration-runtime.js');
 if(fs.readFileSync(integrationFile,'utf8')!==renderIntegrationRuntime(p=>fs.readFileSync(path.join(root,p),'utf8')))throw Error('Integration source differs from tested components. Regenerate with --write-integration then --write.');
 const coordinatedFile=path.join(root,'development/coordinated-pilot-runtime.js');
 if(fs.readFileSync(coordinatedFile,'utf8')!==renderCoordinatedPilotRuntime(p=>fs.readFileSync(path.join(root,p),'utf8')))throw Error('Coordinated pilot source differs from tested components. Regenerate with --write-coordinated-pilot.');
 for(const [file,source] of Object.entries(renderAttackInstalled(p=>fs.readFileSync(path.join(root,p),'utf8')))){
  if(fs.readFileSync(path.join(root,file),'utf8')!==source)throw Error('Attack Assistant source differs from tested components. Regenerate with --write-attack then --write.');
 }
 const {file}=parseSyncArgs(process.argv.slice(2),root);
 const report=require('./module-registry.cjs').catalog(root,regions,file);
 console.log('PASS module catalog: '+report.modules.length+' source groups, '+report.sourceCount+' canonical regions');
 main(process.argv.slice(2),path.resolve(__dirname,'..'),report);
}

