'use strict';
// Offline browser checks against the exact PR userscript, not the demo copy.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const styles={};
for(const m of src.matchAll(/(fsUiSkin|fsUiBeta\d+Style|fsUiTypography)\.textContent\s*(\+?=)\s*("(?:\\.|[^"\\])*")/g)){
 styles[m[1]]=(m[2]==='+='?(styles[m[1]]||''):'')+JSON.parse(m[3]);
}
assert(styles.fsUiTypography,'Missing actual shared typography');
for(let n=1;n<=22;n++)assert(styles.fsUiTypography.includes('UI polish pass '+n+':'),'Missing pass '+n);
assert(!src.includes('function fsSyncChainBubble'),'Floating chain constructor must remain removed');
assert(!src.includes('data-native-chain'),'Retired toggle must remain removed');
assert(src.includes('if(!document.hidden)fsPaintChainClock(Date.now())'),'Main timer must still tick');
const version=src.match(/^\/\/ @version\s+(\S+)$/m)?.[1];
assert(version&&src.includes("const fsVersion='"+version+"';"));
const fixture='<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><div id="factionstaxx-root" data-open="true"><main class="sx-panel"><nav class="fs-ui-tools fs-ui-simple-tools"><button>Back</button><button aria-current="page">Home</button><button>All tools</button><button>Notifications</button></nav><div class="fs-ui-home-summary"><strong class="fs-ui-phase-label">Ranked war</strong><p class="sx-caption">Active ranked war</p></div><h3 class="fs-ui-home-section">Quick tools</h3><div class="fs-ui-quick-list"><button class="fs-ui-direct-tool">My activity</button><button class="fs-ui-direct-tool">Faction members</button></div><button class="fs-ui-home-utility">My medical profile</button><div class="fs-ui-native-links"><a href="#gym">Gym</a><a href="#faction">Faction</a></div><div class="fs-loading"><div class="fs-loading-line">Loading verified faction data</div><div class="fs-skeleton-grid"><span></span><span></span><span></span><span></span></div></div><details class="sx-card fs-ui-workspace-summary"><summary>Faction status</summary><div class="sx-grid"><div class="fs-metric-card"><div class="fs-metric-label">Members</div><strong class="fs-metric-value">95</strong></div></div></details><details class="sx-card fs-ui-workspace-summary" hidden><summary>Restricted summary</summary></details><div class="fs-member-section"><section class="sx-card"><div class="fs-member-grid"><div class="fs-member-tile"><strong class="fs-member-value">60%</strong></div><button class="fs-member-tile">Open record</button></div></section></div><div class="fs-war-workspace-phase"><h2>Ranked war</h2><p class="fs-war-opponent">vs Example faction</p></div><details class="fs-war-prep-fold fs-war-prep-task" data-state="action"><summary>Readiness</summary><div class="fs-war-prep-task-body"><div class="fs-war-prep-task-actions"><button>Confirm completed</button></div></div></details><section class="fs-xanax-tracker"><div class="fs-xan-controls"><button aria-pressed="true">7 days</button></div></section><section class="fs-comp-workspace"><div class="fs-comp-rank-tools"><input type="search"><button>My position</button></div><div class="fs-comp-rank-list"><div class="fs-visual-rank" data-mine="true">#2 Your position</div></div></section><div class="fs-christmas-workspace"><div class="fs-ct-route-line"><div>Daily checklist</div><button>Open</button></div></div><div class="fs-admin-nav"><button aria-pressed="true">Discord</button></div><div class="fs-admin-fields"><label class="sx-field">Channel ID<input type="text" placeholder="Enter channel ID"></label><label class="sx-field">Verified channel<input type="text" readonly value="123"></label><label class="sx-field">Unavailable channel<select disabled><option>Unavailable</option></select></label><label class="sx-field">Channel validation<input type="text" aria-invalid="true" value="Invalid"></label><label class="sx-field">Notice<textarea rows="2"></textarea></label><label class="sx-field">Enable notice<input type="checkbox"></label></div><section class="fs-notification-list"><div class="fs-notification-summary"><small>Faction notifications</small><strong>1 unread faction messages</strong></div><section class="sx-card fs-notification-card" data-read="false" data-priority="true"><strong>Priority notice</strong><p class="fs-notification-meta">Unread · Priority</p><button>Mark as read</button></section><section class="sx-card fs-notification-card" data-read="false" data-priority="false"><strong>Ordinary notice</strong></section></section><div class="fs-feature-body"><div class="fs-workspace-toolbar"><h3>Member statistics</h3></div><details class="sx-card fs-player-card" style="border:4px solid rgb(251,191,36)"><summary class="fs-player-summary" data-tone="warn"><span class="fs-war-roster-identity"><strong>Example member</strong><small>Observed account</small></span><span class="fs-war-roster-stat"><strong>12</strong><small>War hits</small></span></summary><p>Verified detail</p></details><details class="sx-card fs-player-card" hidden><summary class="fs-player-summary">Restricted player</summary></details><section class="fs-visual-board"><div class="fs-chart-scale"><span>Daily chart maximum</span><strong>100</strong></div><div class="fs-circle-gain-chart" role="img" aria-label="Daily observed gym gains"><span data-evidence="known" style="height:60%;background:#4ade80"></span><span data-evidence="zero" style="height:2px;background:#4ade80"></span><span data-evidence="missing" style="height:4px;background:#526176"></span></div><div class="fs-chart-axis"><span>01 December</span><span>13 December</span></div><div class="fs-chart-key"><span style="--fs-key-color:#4ade80">Captured gains</span><span style="--fs-key-color:#526176">No captured log</span></div><div class="fs-visual-track" data-known="true"><span style="width:60%;background:#4ade80"></span></div><div class="fs-visual-track" data-known="false"></div><details class="fs-chart-readings"><summary>Exact readings</summary><dl class="fs-chart-readings-list"><div><dt>13 December</dt><dd>Unknown</dd></div></dl></details></section><div class="fs-empty"><div class="fs-empty-heading"><strong>No captured readings</strong></div></div><div class="fs-sharing-notice" hidden>Restricted notice</div><div class="fs-filter-panel"><div class="fs-search-control"><input type="search" aria-label="Find member"><button hidden>Clear</button></div><select aria-label="Filter"><option>All</option></select></div><div class="fs-table-scroll"><table class="fs-roster-table"><thead><tr><th aria-sort="ascending"><button>Member</button></th><th>Hits</th></tr></thead><tbody><tr><td>Example member</td><td>18</td></tr><tr><td>Another member</td><td>12</td></tr></tbody></table></div></div><nav class="fs-ui-nav"><section class="fs-fixture-overlay" hidden><div class="fs-ui-overlay-head"><strong>Example overlay</strong><button>Close</button></div></section></nav></main></div><section id="factionstaxx-profile-intel"><div class="sx-card"><div class="fs-native-profile-head"><button aria-expanded="false">Open</button></div><div class="fs-native-profile-body" hidden><div class="fs-native-profile-title"><strong>Example member</strong></div><dl class="fs-profile-facts"><div><dt>Membership</dt><dd>Current faction member</dd></div></dl><div class="fs-native-period"><button aria-pressed="true">7d</button><button aria-pressed="false">14d</button></div></div></div></section><div id="factionstaxx-status-host"><div class="sx-bar"><button class="fs-top-cell">Chain</button><button class="fs-war-comp-rank" data-rank="first">1st</button></div><div class="fs-combat-controls"><button aria-pressed="true">FFS</button><button aria-pressed="false">War List</button><button class="fs-travel-jump">Travel</button></div></div>';
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  for(const width of [320,390,1280]){
   const context=await browser.newContext({viewport:{width,height:850},isMobile:width<720,hasTouch:width<720});
   try{
    const page=await context.newPage(),errors=[],outbound=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',r=>{if(r.request().url()==='https://fixture.invalid/torn')return r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><main>Offline fixture</main>'});outbound.push(r.request().url());return r.abort();});
    await page.addInitScript(()=>{window.GM_getValue=(k,d)=>d;window.GM_setValue=()=>{};window.GM_deleteValue=()=>{};window.GM_xmlhttpRequest=()=>{throw Error('Unexpected network request');};});
    await page.goto('https://fixture.invalid/torn');
    await page.addScriptTag({content:src});
    await page.locator('#factionstaxx-root').waitFor({state:'attached'});
    assert.equal(await page.locator('#fsnw-chain-bubble').count(),0);
    await page.locator('#factionstaxx-root .sx-launch').click();
    await page.locator('#factionstaxx-root .sx-panel').waitFor({state:'visible'});
    assert.equal(await page.locator('#factionstaxx-root').count(),1);
    await page.waitForTimeout(1100);
    assert.deepEqual(errors,[],'Disconnected boot errors at '+width);
    assert.deepEqual(outbound,[],'Unexpected external calls');
    // Use the real extracted CSS with representative static markup, independently
    // of the disconnected application. This is not authenticated live Torn/PDA.
    const visual=await context.newPage();
    await visual.setContent(fixture);
    await visual.addStyleTag({content:'*{box-sizing:border-box}body{margin:0}.sx-panel{width:100%;max-width:100%;padding:8px;overflow:auto}'+Object.values(styles).join('\n')});
    const nav=visual.locator('.fs-ui-simple-tools');
    assert.equal(await nav.evaluate(n=>getComputedStyle(n).gridTemplateColumns.split(' ').length),width<560?2:4);
    assert.equal(await nav.locator('[aria-current=page]').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(50, 39, 68)');
    assert(await visual.locator('.fs-ui-home-utility').evaluate(n=>n.getBoundingClientRect().height>=44));
    assert(await visual.locator('.fs-ui-native-links>a').first().evaluate(n=>n.getBoundingClientRect().height>=44));
    assert(await visual.locator('.fs-ui-home-section').evaluate(n=>parseFloat(getComputedStyle(n).fontSize)>=15));
    assert(await visual.locator('.fs-ui-quick-list>.fs-ui-direct-tool').first().evaluate(n=>n.getBoundingClientRect().height>=84));
    assert(await visual.locator('.fs-ui-phase-label').evaluate(n=>parseFloat(getComputedStyle(n).fontSize)>=23));
    const summary=visual.locator('.fs-ui-workspace-summary').first();
    assert.equal(await summary.locator('.sx-grid').isVisible(),false);
    assert(await summary.locator('summary').evaluate(n=>n.getBoundingClientRect().height>=44));
    await summary.locator('summary').click();
    assert.equal(await summary.locator('.sx-grid').isVisible(),true);
    assert.equal(await visual.locator('.fs-ui-workspace-summary[hidden]').isVisible(),false);
    assert.equal(await visual.locator('.fs-member-section div.fs-member-tile').evaluate(n=>getComputedStyle(n).backgroundColor),'rgba(0, 0, 0, 0)');
    assert.equal(await visual.locator('.fs-member-section button.fs-member-tile').isVisible(),true);
    const selected=visual.locator('.fs-admin-nav>button');
    assert.equal(await selected.evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(50, 39, 68)');
    assert(await selected.evaluate(n=>n.getBoundingClientRect().height>=44));
    const fields=visual.locator('.fs-admin-fields');
    assert.equal(await fields.locator('input[placeholder]').evaluate(n=>getComputedStyle(n,'::placeholder').opacity),'1');
    assert.equal(await fields.locator('input[placeholder]').evaluate(n=>getComputedStyle(n,'::placeholder').color),'rgb(193, 189, 204)');
    assert.equal(await fields.locator('input[readonly]').evaluate(n=>getComputedStyle(n).borderTopStyle),'dashed');
    assert.equal(await fields.locator('select:disabled').evaluate(n=>getComputedStyle(n).cursor),'not-allowed');
    assert.equal(await fields.locator('input[aria-invalid=true]').evaluate(n=>getComputedStyle(n).outlineColor),'rgb(252, 165, 165)');
    assert.equal(await fields.locator('textarea').evaluate(n=>getComputedStyle(n).resize),'vertical');
    if(width<720)assert(await fields.locator('input[placeholder]').evaluate(n=>n.getBoundingClientRect().height>=44));
    assert.equal(await fields.locator('input[type=checkbox]').evaluate(n=>getComputedStyle(n).minHeight),'0px','Do not resize checkbox via form control rule');
    assert.equal(await visual.locator('.fs-notification-card[data-priority=true]').evaluate(n=>getComputedStyle(n).borderLeftColor),'rgb(251, 191, 36)');
    assert.equal(await visual.locator('.fs-notification-card[data-priority=false]').evaluate(n=>getComputedStyle(n).borderLeftColor),'rgb(167, 139, 250)');
    assert(await visual.locator('.fs-notification-card button').evaluate(n=>n.getBoundingClientRect().height>=44));
    assert.equal(await visual.locator('.fs-war-prep-task-body').isVisible(),false);
    await visual.locator('.fs-war-prep-task>summary').click();
    assert.equal(await visual.locator('.fs-war-prep-task-body').isVisible(),true);
    assert(await visual.locator('.fs-war-prep-task-actions button').evaluate(n=>n.getBoundingClientRect().height>=44));
    assert.equal(await visual.locator('.fs-table-scroll tbody tr').first().locator('td').first().evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(25, 25, 31)');
    assert.equal(await visual.locator('.fs-table-scroll tbody tr').last().locator('td').first().evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(36, 33, 44)');
    assert.equal(await visual.locator('.fs-feature-body').isVisible(),true,'Workspace must be visible before measuring its controls');
    const player=visual.locator('.fs-player-card').first();
    assert.equal(await player.evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(25, 25, 31)');
    assert.equal(await player.evaluate(n=>getComputedStyle(n).borderLeftColor),'rgb(251, 191, 36)');
    assert(await player.locator('summary').evaluate(n=>n.getBoundingClientRect().height>=44));
    assert.equal(await player.locator('p').isVisible(),false);
    await player.locator('summary').click();
    assert.equal(await player.locator('p').isVisible(),true);
    assert.equal(await visual.locator('.fs-player-card[hidden]').isVisible(),false);
    const profile=visual.locator('#factionstaxx-profile-intel');
    assert.equal(await profile.locator('.sx-card').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(25, 25, 31)');
    assert.equal(await profile.locator('.fs-native-profile-body').isVisible(),false);
    await profile.locator('.fs-native-profile-body').evaluate(n=>n.hidden=false);
    assert.equal(await profile.locator('.fs-native-period button[aria-pressed=true]').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(50, 39, 68)');
    assert.equal(await profile.locator('.fs-profile-facts dd').innerText(),'Current faction member');
    assert.equal(await profile.locator('.fs-profile-facts>div').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(36, 35, 43)');
    assert(await profile.evaluate(n=>n.scrollWidth<=n.clientWidth+1),'Native profile fixture must not overflow at '+width);
    const chart=visual.locator('.fs-circle-gain-chart');
    assert((await chart.evaluate(n=>getComputedStyle(n).backgroundImage)).includes('repeating-linear-gradient'));
    assert.equal(await chart.locator('[data-evidence=known]').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(74, 222, 128)');
    assert.equal(await chart.locator('[data-evidence=zero]').evaluate(n=>n.style.height),'2px');
    assert((await chart.locator('[data-evidence=missing]').evaluate(n=>getComputedStyle(n).backgroundImage)).includes('repeating-linear-gradient'));
    assert.equal(await visual.locator('.fs-chart-key>span').first().evaluate(n=>getComputedStyle(n,'::before').backgroundColor),'rgb(74, 222, 128)');
    assert.equal(await visual.locator('.fs-chart-key>span').first().evaluate(n=>getComputedStyle(n).fontSize),'12px');
    assert.equal(await visual.locator('.fs-visual-track[data-known=true]').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(52, 49, 62)');
    assert((await visual.locator('.fs-visual-track[data-known=false]').evaluate(n=>getComputedStyle(n).backgroundImage)).includes('repeating-linear-gradient'));
    await visual.locator('.fs-chart-readings>summary').click();
    assert.equal(await visual.locator('.fs-chart-readings-list dd').innerText(),'Unknown');
    assert.equal(await visual.locator('.fs-empty').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(25, 25, 31)');
    assert.equal(await visual.locator('.fs-sharing-notice[hidden]').isVisible(),false);
    assert(await visual.locator('.fs-table-scroll th button').evaluate(n=>n.getBoundingClientRect().height>=44));
    assert(await visual.locator('.fs-search-control input').evaluate(n=>n.getBoundingClientRect().height>=44));
    assert.equal(await visual.locator('.fs-search-control button').isVisible(),false);
    assert(await visual.locator('.fs-filter-panel select').evaluate(n=>n.getBoundingClientRect().height>=44));
    await visual.locator('.fs-fixture-overlay').evaluate(n=>{n.classList.add('fs-ui-overlay');n.hidden=false;});
    assert.equal(await visual.locator('.fs-feature-body').isVisible(),false,'Open overlay hides underlying workspace');
    assert(await visual.locator('.fs-ui-overlay-head button').evaluate(n=>n.getBoundingClientRect().height>=44));
    await visual.locator('.fs-fixture-overlay').evaluate(n=>{n.classList.remove('fs-ui-overlay');n.hidden=true;});
    assert.equal(await visual.locator('.fs-feature-body').isVisible(),true,'Closing overlay restores workspace');
    assert.equal(await visual.locator('#factionstaxx-status-host .fs-combat-controls button[aria-pressed=true]').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(50, 39, 68)');
    assert.equal(await visual.locator('#factionstaxx-status-host .fs-combat-controls button[aria-pressed=false]').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(36, 35, 43)');
    assert.equal(await visual.locator('#factionstaxx-status-host .fs-war-comp-rank').evaluate(n=>getComputedStyle(n).color),'rgb(255, 224, 138)');
    assert(await visual.locator('.sx-panel').evaluate(n=>n.scrollWidth<=n.clientWidth+1),'Horizontal panel overflow at '+width);
    console.log('PASS exact userscript disconnected boot and representative UI at '+width+'px');
   }finally{await context.close();}
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
