'use strict';
const {readReadableBundle,readableBundlePath}=require('./readable-bundle.cjs');
// Offline browser checks against the exact PR userscript, not the demo copy.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');
require('node:child_process').execFileSync(process.execPath,[path.join(__dirname,'sync-ui-design-system.cjs'),'--source',readableBundlePath()],{stdio:'inherit'});
require('node:child_process').execFileSync(process.execPath,['--test',path.join(__dirname,'ui-source-sync.test.cjs')],{stdio:'inherit'});
const src=readReadableBundle();
// The compact preview exercises the actual executable in the same offline page fixtures.
// Static region/style assertions still use the canonical readable source.
const artifact=process.env.FS_COMPACT_PREVIEW;
const runtimeSource=artifact?fs.readFileSync(artifact,'utf8'):src;
if(artifact){
 const {splitUserscript}=require('./compact-installer/compact-installer.cjs');
 assert.equal(splitUserscript(runtimeSource).header,splitUserscript(src).header);
 assert.notEqual(runtimeSource,src);
 new (require('node:vm').Script)(runtimeSource);
}
const styles={};
for(const m of src.matchAll(/(fsUiSkin|fsUiBeta\d+Style|fsUiTypography)\.textContent\s*(\+?=)\s*("(?:\\.|[^"\\])*")/g)){
 styles[m[1]]=(m[2]==='+='?(styles[m[1]]||''):'')+JSON.parse(m[3]);
}
assert(styles.fsUiTypography,'Missing actual shared typography');
for(let n=1;n<=19;n++)assert(styles.fsUiTypography.includes('UI polish pass '+n+':'),'Missing pass '+n);
assert(!src.includes('function fsSyncChainBubble'),'Floating chain constructor must remain removed');
assert(!src.includes('data-native-chain'),'Retired toggle must remain removed');
assert(src.includes('if(!document.hidden)fsPaintChainClock(Date.now())'),'Main timer must still tick');
const version=src.match(/^\/\/ @version\s+(\S+)$/m)?.[1];
assert(version&&src.includes("const fsVersion='"+version+"';"));
const fixture='<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><div id="factionstaxx-root" data-open="true"><main class="sx-panel"><nav class="fs-ui-tools fs-ui-simple-tools"><button>Back</button><button aria-current="page">Home</button><button>All tools</button><button>Notifications</button></nav><div class="fs-ui-home-summary"><strong class="fs-ui-phase-label">Ranked war</strong><p class="sx-caption">Active ranked war</p></div><h3 class="fs-ui-home-section">Quick tools</h3><div class="fs-ui-quick-list"><button class="fs-ui-direct-tool">My activity</button><button class="fs-ui-direct-tool">Faction members</button></div><button class="fs-ui-home-utility">My medical profile</button><div class="fs-ui-native-links"><a href="#gym">Gym</a><a href="#faction">Faction</a></div><div class="fs-loading"><div class="fs-loading-line">Loading verified faction data</div><div class="fs-skeleton-grid"><span></span><span></span><span></span><span></span></div></div><details class="sx-card fs-ui-workspace-summary"><summary>Faction status</summary><div class="sx-grid"><div class="fs-metric-card"><div class="fs-metric-label">Members</div><strong class="fs-metric-value">95</strong></div></div></details><details class="sx-card fs-ui-workspace-summary" hidden><summary>Restricted summary</summary></details><div class="fs-member-section"><section class="sx-card"><div class="fs-member-grid"><div class="fs-member-tile"><strong class="fs-member-value">60%</strong></div><button class="fs-member-tile">Open record</button></div></section></div><div class="fs-war-workspace-phase"><h2>Ranked war</h2><p class="fs-war-opponent">vs Example faction</p></div><details class="fs-war-prep-fold fs-war-prep-task" data-state="action"><summary>Readiness</summary><div class="fs-war-prep-task-body"><div class="fs-war-prep-task-actions"><button>Confirm completed</button></div></div></details><section class="fs-xanax-tracker"><div class="fs-xan-controls"><button aria-pressed="true">7 days</button></div></section><section class="fs-comp-workspace"><div class="fs-comp-rank-tools"><input type="search"><button>My position</button></div><div class="fs-comp-rank-list"><div class="fs-visual-rank" data-mine="true">#2 Your position</div></div></section><div class="fs-christmas-workspace"><div class="fs-ct-route-line"><div>Daily checklist</div><button>Open</button></div></div><div class="fs-admin-nav"><button aria-pressed="true">Discord</button></div><div class="fs-admin-fields"><label class="sx-field">Channel ID<input type="text"></label></div><section class="fs-notification-list"><div class="fs-notification-summary"><small>Faction notifications</small><strong>1 unread faction messages</strong></div><section class="sx-card fs-notification-card" data-read="false" data-priority="true"><strong>Priority notice</strong><p class="fs-notification-meta">Unread · Priority</p><button>Mark as read</button></section><section class="sx-card fs-notification-card" data-read="false" data-priority="false"><strong>Ordinary notice</strong></section></section><div class="fs-feature-body"><div class="fs-workspace-toolbar"><h3>Member statistics</h3></div><div class="fs-empty"><div class="fs-empty-heading"><strong>No captured readings</strong></div></div><div class="fs-sharing-notice" hidden>Restricted notice</div><div class="fs-filter-panel"><div class="fs-search-control"><input type="search" aria-label="Find member"><button hidden>Clear</button></div><select aria-label="Filter"><option>All</option></select></div><div class="fs-table-scroll"><table class="fs-roster-table"><thead><tr><th aria-sort="ascending"><button>Member</button></th><th>Hits</th></tr></thead><tbody><tr><td>Example member</td><td>18</td></tr><tr><td>Another member</td><td>12</td></tr></tbody></table></div></div><nav class="fs-ui-nav"><section class="fs-fixture-overlay" hidden><div class="fs-ui-overlay-head"><strong>Example overlay</strong><button>Close</button></div></section></nav></main></div><div id="factionstaxx-status-host"><div class="sx-bar"><button class="fs-top-cell">Chain</button><button class="fs-war-comp-rank" data-rank="first">1st</button></div><div class="fs-combat-controls"><button aria-pressed="true">FFS</button><button aria-pressed="false">War List</button><button class="fs-travel-jump">Travel</button></div></div>';
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  // Reproduce a scrolled native equipment card painting above the sticky status
  // bar. Use the canonical sticky rule and confirm pointer hit-testing as well
  // as visual layering, with a higher-priority native dialog preserved.
  const layers=await browser.newPage({viewport:{width:390,height:850}});
  try{
   await layers.setContent('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><header id="native-header">Native header</header><main><div id="factionstaxx-status-host" data-compact-sticky="true"><button id="fs-test">Settings</button></div><div id="equipment">Equipment preview</div><div id="native-dialog" hidden>Native dialog</div></main>');
   await layers.addStyleTag({content:'body{margin:0}main{min-height:1800px;padding-top:80px}#native-header{position:fixed;top:0;height:50px;width:100%;z-index:1000;background:#222}#factionstaxx-status-host{--fs-native-header-offset:50px;width:100%;height:48px}#fs-test{width:100%;height:48px}#equipment{position:relative;margin-top:20px;height:450px;z-index:100;background:#666}#native-dialog{position:fixed;top:50px;left:0;width:100%;height:90px;z-index:1000;background:#222}'+styles.fsUiTypography});
   await layers.evaluate(()=>window.scrollTo(0,160));
   const result=await layers.evaluate(()=>{
    const host=document.querySelector('#factionstaxx-status-host'),equip=document.querySelector('#equipment'),dialog=document.querySelector('#native-dialog'),hit=()=>document.elementFromPoint(30,70)?.id;
    const overlap=equip.getBoundingClientRect().top<70&&equip.getBoundingClientRect().bottom>70;
    const sticky=hit(),top=host.getBoundingClientRect().top,header=document.elementFromPoint(30,20)?.id;
    dialog.hidden=false;const modal=hit();
    return {overlap,sticky,top,header,modal};
   });
   assert.deepEqual(result,{overlap:true,sticky:'fs-test',top:50,header:'native-header',modal:'native-dialog'});
   console.log('PASS sticky status layers above equipment, below native header and dialog');
  }finally{await layers.close();}
  await require('./ui-navigation-browser-check.cjs')(browser);
  await require('./ui-feedback-browser-check.cjs')(browser);
  await require('./ui-charts-browser-check.cjs')(browser);
  await require('./ui-tables-browser-check.cjs')(browser);
  await require('./ui-layout-browser-check.cjs')(browser);
  await require('./dashboard-pins-browser.cjs')(browser);
  // Fast boundary sweep using the actual workspace CSS, including complementary media cutoffs.
  const boundary=await browser.newPage({viewport:{width:320,height:850}});
  try{
   await boundary.setContent('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><button id="native-audit">Native control</button><div id="factionstaxx-root" data-open="true"><main class="sx-panel"><nav class="fs-ui-tools fs-ui-simple-tools"><button>Back</button><button aria-current="page">Home</button><button>VeryLongWorkspaceLabel012345678901234567890</button><button>Notifications</button></nav><div class="fs-ui-quick-list"><button class="fs-ui-direct-tool">VeryLongQuickToolName012345678901234567890</button><button class="fs-ui-direct-tool">Faction members</button></div><div class="fs-ui-directory-grid"><section class="fs-ui-directory-group">One</section><section class="fs-ui-directory-group">Two</section></div><div class="fs-feature-body"><div class="fs-table-scroll" role="region" aria-label="Member evidence" tabindex="0"><table style="min-width:720px"><thead><tr><th>Member</th><th>Evidence</th></tr></thead><tbody><tr><td>A</td><td>Unknown</td></tr></tbody></table></div><div class="fs-heading-actions"><button data-fs-ui-action="true">LongActionName012345678901234567890</button><button data-fs-ui-action="true" hidden>Restricted action</button></div></div><div class="fs-ui-workspace-host"><nav class="fs-ui-nav">Tools</nav><div class="fs-feature-body">Workspace</div></div></main></div>');
   await boundary.locator('.sx-panel').evaluate(n=>{const el=document.createElement('section');el.className='fs-personal-activity-overview';el.innerHTML='<div class="fs-member-grid fs-compact-metrics" style="display:grid"><div class="fs-member-tile"><span class="fs-objective-label">Gym energy</span><strong class="fs-member-value">400</strong></div><div class="fs-member-tile" data-unknown="true"><span class="fs-objective-label">Attacks</span><strong class="fs-member-value" style="color:#f87171">--</strong></div></div>';n.append(el);});
   await boundary.addStyleTag({content:'*{box-sizing:border-box}body{margin:0}.sx-panel{width:100%;max-width:100%;padding:8px;overflow:auto}'+Object.values(styles).join('\n')});
   const widths=[320,321,340,341,359,360,361,380,381,390,419,420,479,480,481,559,560,561,719,720,721,759,760,761,999,1000,1001,1280];
   for(const width of widths){
    await boundary.setViewportSize({width,height:850});
    const v=await boundary.evaluate(()=>{
     const panel=document.querySelector('.sx-panel'),nav=panel.querySelector('.fs-ui-simple-tools'),quick=panel.querySelector('.fs-ui-quick-list'),directory=panel.querySelector('.fs-ui-directory-grid'),tables=panel.querySelector('.fs-table-scroll');
     const columns=n=>getComputedStyle(n).gridTemplateColumns.trim().split(/\s+/).length;const host=panel.querySelector('.fs-ui-workspace-host');
     const bounds=n=>n.scrollWidth<=n.clientWidth+1;
     return {nav:columns(nav),quick:columns(quick),directory:columns(directory),wideHost:getComputedStyle(host).display==='grid'&&columns(host)===2,fits:bounds(panel)&&bounds(host)&&bounds(nav)&&bounds(quick)&&bounds(directory),longLabels:[nav.children[2],quick.children[0]].every(bounds),touch:[...nav.children].every(n=>n.getBoundingClientRect().height>=44),tableScroll:tables.scrollWidth>tables.clientWidth,hidden:panel.querySelector('[hidden]').getBoundingClientRect().height===0,complements:[560,720,760].every(n=>matchMedia('not all and (min-width:'+n+'px)').matches!==matchMedia('(min-width:'+n+'px)').matches)};
    });
    assert.equal(v.nav,4,'Navigation boundary '+width);
    if(width<1000)assert.equal(await boundary.locator('.fs-ui-simple-tools button').first().evaluate(n=>getComputedStyle(n).flexDirection),'column','Compact icon stack '+width);
    assert.equal(v.quick,width<720?2:4,'Quick tools boundary '+width);
    if(width<560)assert.equal(await boundary.locator('.fs-personal-activity-overview .fs-member-grid').evaluate(n=>getComputedStyle(n).gridTemplateColumns.split(' ').length),2);
    assert(await boundary.locator('.fs-personal-activity-overview .fs-member-value').first().evaluate(n=>parseFloat(getComputedStyle(n).fontSize)>=21));
    assert.equal(await boundary.locator('.fs-personal-activity-overview [data-unknown] .fs-member-value').evaluate(n=>getComputedStyle(n).color),'rgb(193, 189, 204)');

    assert.equal(v.directory,width<760?1:2,'Directory boundary '+width);
    assert.equal(await boundary.locator('.fs-ui-directory-group').first().evaluate(n=>getComputedStyle(n).borderLeftWidth),'0px','Flat directory groups '+width);
    assert.equal(v.wideHost,width>=1000,'Wide workspace boundary '+width);
    assert(v.fits&&v.longLabels&&v.touch&&v.hidden&&v.complements,'Responsive/visibility boundary '+width+' '+JSON.stringify(v));
    if(width<720)assert(v.tableScroll,'Table scroll at '+width);
   }
   await boundary.setViewportSize({width:320,height:850});
   await boundary.locator('#native-audit').focus();await boundary.keyboard.press('Tab');
   const first=boundary.locator('.fs-ui-simple-tools button').first();
   assert(await first.evaluate(n=>n===document.activeElement&&n.matches(':focus-visible')&&getComputedStyle(n).outlineStyle!=='none'),'Keyboard-visible navigation focus');
   const scroll=boundary.locator('.fs-table-scroll');await scroll.focus();await boundary.keyboard.press('ArrowRight');
   await boundary.waitForFunction(()=>document.querySelector('.fs-table-scroll').scrollLeft>0,null,{timeout:3000});
   assert.equal(await scroll.getAttribute('aria-label'),'Member evidence');
   assert(await scroll.evaluate(n=>getComputedStyle(n).outlineStyle!=='none'),'Scrollable region has visible keyboard focus');
   assert.equal(await boundary.locator('[data-fs-ui-action][hidden]').isVisible(),false);
   console.log('PASS 28 responsive boundary widths, long labels, keyboard focus, scrollable data and hidden actions');
  }finally{await boundary.close();}
  for(const width of [320,390,1280]){
   const context=await browser.newContext({viewport:{width,height:850},isMobile:width<720,hasTouch:width<720});
   try{
    const page=await context.newPage(),errors=[],outbound=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',r=>{if(r.request().url()==='https://fixture.invalid/torn')return r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><main>Offline fixture</main>'});outbound.push(r.request().url());return r.abort();});
    await page.addInitScript(()=>{window.GM_getValue=(k,d)=>d;window.GM_setValue=()=>{};window.GM_deleteValue=()=>{};window.GM_xmlhttpRequest=()=>{throw Error('Unexpected network request');};});
    await page.goto('https://fixture.invalid/torn');
    await page.addScriptTag({content:runtimeSource});
    await page.locator('#factionstaxx-root').waitFor({state:'attached'});
    assert.equal(await page.locator('#fsnw-chain-bubble').count(),0);
    await page.locator('#factionstaxx-root .sx-launch').click();
    await page.locator('#factionstaxx-root .sx-panel').waitFor({state:'visible'});
    assert.equal(await page.locator('#factionstaxx-root').count(),1);
    // Exercise legacy source styles on the real mounted panel, not a synthetic stylesheet.
    const specialistPalette=await page.locator('#factionstaxx-root .sx-panel').evaluate(panel=>{
     const probe=document.createElement('div');probe.innerHTML='<div class="fs-intel-dashboard"><div class="fs-intel-metric">Intel</div></div><div class="fs-history-tabs"><button>History</button><button aria-pressed="true">Selected</button></div><span class="fs-personal-ffs" data-band="moderate">Moderate</span>';panel.append(probe);
     const color=selector=>getComputedStyle(probe.querySelector(selector)).backgroundColor;
     const result={intel:color('.fs-intel-metric'),idle:color('.fs-history-tabs button'),active:color('[aria-pressed=true]'),band:color('.fs-personal-ffs'),height:probe.querySelector('.fs-history-tabs button').getBoundingClientRect().height};probe.remove();return result;
    });
    assert.equal(specialistPalette.intel,'rgb(25, 25, 31)','Legacy intelligence cards use graphite');
    assert.equal(specialistPalette.band,'rgb(16, 62, 90)','Meaningful FFS moderate colour stays blue');
    assert.notEqual(specialistPalette.idle,specialistPalette.active,'Selected history filter remains distinguishable');
    assert(specialistPalette.height>=44,'Specialist history filters meet touch minimum');

    assert.equal(await page.locator('#fs-workspace-component-styles').count(),1,'Settings activates shared workspace styles once');
    assert.equal(await page.locator('#factionstaxx-root .fs-ds-navigation').count(),2,'Only Settings index and category header opt into workspace components');
    assert.equal(await page.locator('#factionstaxx-root :is(.fs-ds-feedback,.fs-ds-charts,.fs-ds-tables,.fs-ds-layout-host)').count(),0,'Other workspace components remain dormant');
    const settingsControl=page.locator('#factionstaxx-root .fs-settings-button');
    // Verify the real settings layout on all three viewport sizes.
    if(await settingsControl.getAttribute('aria-expanded')!=='true')await settingsControl.click();
    const settings=page.locator('#fs-account-settings');
    await settings.waitFor({state:'visible'});
    assert.equal(await settings.locator('#fs-account-title').textContent(),'Settings');
    const jump=settings.locator('.fs-settings-jump');
    const allSettings=settings.getByRole('button',{name:'Back to all settings',exact:true});
    const sharedHeader=settings.locator('.fs-settings-category-header');
    assert.equal(await sharedHeader.locator('.fs-ds-page-header').count(),1);
    assert.equal(await sharedHeader.locator('h3.fs-ds-page-title').count(),1);
    assert.equal(await allSettings.locator('svg[aria-hidden=true]').count(),1);
    assert.equal(await allSettings.evaluate(n=>n.getBoundingClientRect().height>=44),true);
    assert.equal(await jump.isVisible(),false,'Disconnected boot stays on account recovery');
    assert.equal(await settings.getByRole('heading',{name:'Torn API key',exact:true}).isVisible(),true);
    assert.equal(await settings.getAttribute('data-fs-settings-category'),'account');
    await allSettings.click();
    assert.equal(await jump.evaluate(n=>getComputedStyle(n).display),'grid');
    assert.equal(await jump.getByRole('button').count(),7);
    assert.equal(await jump.locator('button.fs-ds-nav-row').count(),7);
    assert.equal(await jump.locator('button>svg[aria-hidden=true]').count(),14);
    assert.equal(await jump.locator('button>.fs-ds-nav-chevron').count(),7);
    assert.equal(await jump.locator('button>.fs-ds-nav-copy').count(),7);
    assert.equal(await jump.locator('.fs-settings-category-copy,.fs-settings-category-arrow').count(),0);
    assert.equal(await jump.locator('button.fs-ds-nav-row').first().evaluate(n=>getComputedStyle(n).backgroundColor),'rgba(0, 0, 0, 0)');
    assert.equal(await jump.evaluate(n=>n.scrollWidth<=n.clientWidth+1),true);
    assert.equal(await allSettings.isVisible(),false);
    assert.equal(await sharedHeader.isVisible(),false);
    assert.equal(await settings.getByRole('heading',{name:'Torn API key',exact:true}).isVisible(),false);
    const choose=async name=>{
      if(!await jump.isVisible())await allSettings.click();
      await jump.getByRole('button',{name,exact:true}).click();
      assert.equal(await jump.isVisible(),false);
      assert.equal(await allSettings.isVisible(),true);
      assert.equal(await settings.locator('.fs-settings-category-heading').textContent(),name);
      assert.equal(await sharedHeader.isVisible(),true);
      assert.equal(await sharedHeader.evaluate(n=>n.scrollWidth<=n.clientWidth+1),true);
    };
    const display=page.locator('#fs-motion-setting').locator('xpath=ancestor::section[1]');
    assert.equal(await display.evaluate(n=>getComputedStyle(n).borderTopWidth),'0px');
    assert.equal(await display.evaluate(n=>getComputedStyle(n).backgroundColor),'rgba(0, 0, 0, 0)');
    assert.equal(await display.isVisible(),false);
    assert(await jump.getByRole('button',{name:'Appearance & display',exact:true}).evaluate(n=>n.getBoundingClientRect().height>=44));
    await choose('Appearance & display');
    assert(await display.isVisible());
    assert.equal(await settings.getAttribute('data-fs-settings-category'),'appearance');
    assert.equal(await jump.isVisible(),false);
    assert.equal(await allSettings.isVisible(),true);
    assert.equal(await settings.getByText('Dashboard preferences',{exact:true}).isVisible(),false);
    assert.equal(await settings.locator('details.fs-member-detail').evaluate(n=>n.hidden),true,'Dashboard preferences must fail closed before verification');
    const motionSwitch=page.locator('#fs-motion-setting');
    assert.equal(await page.locator('#fs-design-system').count(),1);
    assert.equal(await motionSwitch.evaluate(n=>n.parentElement.dataset.fsUi),'switch-row');
    const ffSwitch=settings.locator('input[role=switch][aria-label=FFScouter]');
    assert.equal(await ffSwitch.count(),1);
    assert.equal(await ffSwitch.isVisible(),false,'Disconnected combat remains gated');
    const ffField=settings.locator('input[data-fs-ui=field][type=password]');
    assert.equal(await ffField.count(),1);
    assert.equal(await ffField.evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(36, 35, 43)');
    const ffSave=settings.locator('button[data-fs-ui=button][data-fs-tone=primary]');
    assert.equal(await ffSave.count(),1);
    assert.equal(await ffSave.evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(114, 84, 181)');
    const ffHelp=settings.locator('details[data-fs-ui=disclosure]');
    assert.equal(await ffHelp.evaluate(n=>n.open),false);
    assert.equal(await ffHelp.getByText('FFScouter data policy',{exact:true}).count(),1);
    assert.equal(await motionSwitch.evaluate(n=>getComputedStyle(n).width),'44px');
    assert.equal(await motionSwitch.evaluate(n=>getComputedStyle(n).height),'26px');
    assert.equal(await motionSwitch.evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(114, 84, 181)');
    assert.equal(await motionSwitch.evaluate(n=>getComputedStyle(n,'::before').left),'21px');
    await choose('Attack Assistant');
    assert.equal(await settings.getAttribute('data-fs-settings-category'),'attack');
    assert.equal(await settings.getByText('Verified faction combat access is required to view your preferences.',{exact:true}).isVisible(),true);
    assert.equal(await ffSwitch.isVisible(),false);
    await choose('Advanced & storage');
    assert.equal(await settings.getByRole('button',{name:'Check developer access',exact:true}).isVisible(),false,'Unverified developer access action remains hidden');
    assert.equal(await settings.getByRole('heading',{name:'Developer diagnostics',exact:true}).count(),0,'Unverified diagnostic panel is not mounted');
    const clearCache=settings.getByRole('button',{name:'Clear display cache',exact:true});
    assert(await clearCache.isVisible());
    assert.equal(await clearCache.evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(51, 44, 32)');
    assert.equal(await settings.locator('button.fs-settings-danger').count(),2);
    await choose('Appearance & display');
    assert.equal(await settings.getByRole('heading',{name:'Torn API key',exact:true}).isVisible(),false);
    await choose('Privacy & data sharing');
    assert.equal(await settings.getByRole('button',{name:'Open Russian Roulette history'}).count(),0,'Unapproved Casino remains invisible');
    assert.equal(await display.isVisible(),false);
    assert.equal(await settings.getByRole('heading',{name:'Data sharing',exact:true}).isVisible(),false);
    assert.equal(await settings.getByRole('heading',{name:'Organised crime CPR',exact:true}).isVisible(),true);
    await choose('Account & connection');
    assert.equal(await settings.getByRole('heading',{name:'Torn API key',exact:true}).isVisible(),true);
    await allSettings.click();
    assert.equal(await settings.getByRole('heading',{name:'Torn API key',exact:true}).isVisible(),false);
    assert.equal(await jump.isVisible(),true);
    await choose('Appearance & display');
    assert(await display.isVisible());
    // Verify the actual Display switch, persisted preference and CSS isolation.
    if(width===390){
     // Disconnected boot opens account settings automatically when no API key exists.
     // Open only if closed; clicking an already open settings button closes it.
     const motion=page.locator('#fs-motion-setting');
     if(await settingsControl.getAttribute('aria-expanded')!=='true')await settingsControl.click();
     await motion.waitFor({state:'visible'});
     assert.equal(await motion.isChecked(),true);
     await page.evaluate(()=>{
      const root=document.getElementById('factionstaxx-root');root.setAttribute('data-ct-snow','');
      const panel=root.querySelector('.sx-panel');panel.insertAdjacentHTML('beforeend','<div id="fs-motion-probe" style="animation:fs-spin 2s linear infinite;transition:opacity 2s">Motion probe</div>');
      document.body.insertAdjacentHTML('beforeend','<div id="native-motion-probe" style="animation:fs-spin 2s linear infinite;transition:opacity 2s">Native probe</div>');
     });
     const fireworksPanel=page.locator('#factionstaxx-root .sx-panel'),probe=page.locator('#fs-motion-probe');
     assert.equal(await fireworksPanel.evaluate(n=>getComputedStyle(n).animationName),'fs-ct-fireworks');
     assert((await fireworksPanel.evaluate(n=>getComputedStyle(n).backgroundImage)).includes('radial-gradient'));
     assert.equal(await settings.evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(16, 16, 20)','Fireworks stay behind opaque Settings surface');
     await motion.uncheck();
     assert.equal(await fireworksPanel.evaluate(n=>getComputedStyle(n).animationName),'none');
     assert((await fireworksPanel.evaluate(n=>getComputedStyle(n).backgroundImage)).includes('radial-gradient'),'Static fireworks remains visible');
     assert.equal(await probe.evaluate(n=>getComputedStyle(n).animationName),'none');
     assert.equal(await probe.evaluate(n=>getComputedStyle(n).transitionDuration),'0s');
     assert.equal(await motion.evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(61, 57, 69)');
     assert.equal(await motion.evaluate(n=>getComputedStyle(n,'::before').left),'3px');
     assert.equal(await page.locator('#native-motion-probe').evaluate(n=>getComputedStyle(n).animationName),'fs-spin');
     assert.equal(await page.evaluate(()=>localStorage.getItem('factionstaxx-animations-on')),'0');
     // The panel owns a history marker; reload may target its synthetic route.
     // Navigate through a blank document to the exact allowlisted origin instead.
     // This destroys the old JS context without clearing origin-local storage.
     await page.goto('about:blank');
     await page.goto('https://fixture.invalid/torn');
     assert.equal(await page.evaluate(()=>localStorage.getItem('factionstaxx-animations-on')),'0');
     await page.addScriptTag({content:runtimeSource});
     await page.locator('#factionstaxx-root .sx-launch').click();
     if(await settingsControl.getAttribute('aria-expanded')!=='true')await settingsControl.click();
     await choose('Appearance & display');
     await motion.waitFor({state:'visible'});
     assert.equal(await motion.isChecked(),false);
     assert.equal(await page.evaluate(()=>document.documentElement.hasAttribute('data-factionstaxx-motion-off')),true);
     await motion.check();
     assert.equal(await page.evaluate(()=>localStorage.getItem('factionstaxx-animations-on')),'1');
     assert.equal(await page.evaluate(()=>document.documentElement.hasAttribute('data-factionstaxx-motion-off')),false);
     await page.emulateMedia({reducedMotion:'reduce'});
     await page.evaluate(()=>document.querySelector('#factionstaxx-root .sx-panel').insertAdjacentHTML('beforeend','<div id="fs-os-motion" style="animation:fs-spin 2s linear infinite">OS motion probe</div>'));
     assert.equal(await page.locator('#fs-os-motion').evaluate(n=>getComputedStyle(n).animationName),'none');
     await page.emulateMedia({reducedMotion:'no-preference'});
     assert.equal(await page.locator('#fs-os-motion').evaluate(n=>getComputedStyle(n).animationName),'fs-spin');
    }
    await page.waitForTimeout(1100);
    assert.deepEqual(errors,[],'Disconnected boot errors at '+width);
    assert.deepEqual(outbound,[],'Unexpected external calls');
    // Use the real extracted CSS with representative static markup, independently
    // of the disconnected application. This is not authenticated live Torn/PDA.
    const visual=await context.newPage();
    await visual.setContent(fixture);
    await visual.addStyleTag({content:'*{box-sizing:border-box}body{margin:0}.sx-panel{width:100%;max-width:100%;padding:8px;overflow:auto}'+Object.values(styles).join('\n')});
    // Compare formerly independent native data-table surfaces using the real common CSS.
    await visual.evaluate(()=>{
     const markup='<thead><tr><th>Member</th><th>Amount</th></tr></thead><tbody><tr><td>A</td><td>0</td></tr><tr><td>B</td><td>Unknown</td></tr></tbody>';
     const host=document.createElement('div');host.id='fs-table-baseline';host.innerHTML='<table class="fs-workspace-table">'+markup+'</table><table class="fs-workspace-table fs-xan-table">'+markup+'</table><table class="fs-workspace-table fs-report-table">'+markup+'</table>';
     document.querySelector('#factionstaxx-root .sx-panel .fs-feature-body').append(host);
     const outside=document.createElement('table');outside.id='fs-native-table-probe';outside.className='fs-workspace-table';outside.innerHTML=markup;document.body.append(outside);
    });
    const tableStyles=await visual.locator('#fs-table-baseline table').evaluateAll(tables=>tables.map(t=>({header:getComputedStyle(t.querySelector('th')).backgroundColor,odd:getComputedStyle(t.querySelector('tbody tr:first-child td')).backgroundColor,even:getComputedStyle(t.querySelector('tbody tr:last-child td')).backgroundColor})));
    assert.deepEqual(tableStyles[0],tableStyles[1],'Regular tables use the same header and row palette');
    assert.deepEqual(tableStyles[0],{header:'rgb(42, 38, 52)',odd:'rgb(25, 25, 31)',even:'rgb(36, 33, 44)'});
    assert.notDeepEqual(tableStyles[2],tableStyles[0],'Report-specific surface is not restyled');
    assert.notEqual(await visual.locator('#fs-native-table-probe th').first().evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(42, 38, 52)','Native Torn table is outside the scope');
    await visual.evaluate(()=>{
     const host=document.createElement('div');host.id='fs-shared-surfaces-probe';host.innerHTML='<section class="sx-card"><div data-fs-ui-heading="true"><strong>Longer evidence section heading that needs room to wrap</strong><button>Action</button></div><div class="sx-card">Nested card</div><div data-fs-table-controls="true"><button aria-pressed="true">Selected filter</button><input class="fs-table-search" type="search"></div><div class="fs-more-rows"><span>Showing 20 of 42</span><button>Show 20 more</button></div></section><section class="sx-card" style="background:rgb(17, 61, 40)">Explicit semantic background</section>';
     document.querySelector('#factionstaxx-root .sx-panel .fs-feature-body').append(host);
    });
    const surfaces=visual.locator('#fs-shared-surfaces-probe'),neutral=surfaces.locator('section').first();
    assert.equal(await neutral.evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(25, 25, 31)');
    assert.equal(await neutral.locator('.sx-card').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(36, 35, 43)');
    assert.equal(await neutral.locator('[data-fs-ui-heading] strong').evaluate(n=>getComputedStyle(n).fontSize),'16px');
    assert.equal(await neutral.locator('[aria-pressed=true]').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(50, 39, 68)');
    assert(await neutral.locator('.fs-table-search').evaluate(n=>n.getBoundingClientRect().height>=44));
    assert(await neutral.locator('.fs-more-rows button').evaluate(n=>n.getBoundingClientRect().height>=44));
    assert.equal(await surfaces.locator('section').last().evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(17, 61, 40)');
    await visual.evaluate(()=>{
     const host=document.createElement('div');host.id='fs-action-layout-probe';host.innerHTML='<div data-fs-ui-action-group="true"><button data-fs-ui-action="true"><svg class="fs-control-icon" viewBox="0 0 24 24" aria-hidden="true"></svg>Refresh evidence</button><button>Longer action label</button></div><div class="fs-workspace-toolbar"><h3>Workspace title</h3><div class="fs-toolbar-actions"><button>Refresh</button></div></div>';
     document.querySelector('#factionstaxx-root .sx-panel .fs-feature-body').append(host);
    });
    const actions=visual.locator('#fs-action-layout-probe'),group=actions.locator('[data-fs-ui-action-group]');
    assert.equal(await group.evaluate(n=>getComputedStyle(n).flexWrap),'wrap');
    assert.equal(await group.evaluate(n=>getComputedStyle(n).gap),'6px');
    assert(await group.locator('button').first().evaluate(n=>n.getBoundingClientRect().height>=44));
    assert.equal(await group.locator('.fs-control-icon').evaluate(n=>getComputedStyle(n).width),'16px');
    assert.equal(await group.locator('.fs-control-icon').evaluate(n=>getComputedStyle(n).height),'16px');
    // Some Chromium builds serialise flex-end as flow-end. Also verify
    // actual placement, so accepting either spelling cannot hide a layout bug.
    const alignment=await actions.locator('.fs-toolbar-actions').evaluate(n=>{
     const css=getComputedStyle(n),button=n.querySelector('button');
     return {value:css.justifyContent,delta:n.getBoundingClientRect().right-parseFloat(css.paddingRight)-parseFloat(css.borderRightWidth)-button.getBoundingClientRect().right};
    });
    assert.match(alignment.value,/^(flex|flow)-end$/);
    assert.ok(Math.abs(alignment.delta)<=1,JSON.stringify(alignment));
    await visual.evaluate(()=>{
     const host=document.createElement('div');host.id='fs-visual-baseline-probe';host.innerHTML='<section class="fs-visual-board"><progress class="fs-progress-bar" max="10" value="0" aria-label="Zero"></progress><progress class="fs-progress-bar" max="10" value="3" style="accent-color:rgb(74,222,128);height:12px"></progress><progress class="fs-progress-bar" hidden></progress><div class="fs-visual-track" data-known="false"></div><div class="fs-chart-key"><span style="--fs-key-color:#38bdf8">Recorded</span><span style="--fs-key-color:#4ade80">Goal</span></div></section>';
     document.querySelector('#factionstaxx-root .sx-panel .fs-feature-body').append(host);
    });
    const dataVisuals=visual.locator('#fs-visual-baseline-probe'),bars=dataVisuals.locator('progress');
    assert.equal(await bars.nth(0).evaluate(n=>n.value),0);
    assert.equal(await bars.nth(0).evaluate(n=>getComputedStyle(n).height),'10px');
    assert.equal(await bars.nth(1).evaluate(n=>getComputedStyle(n).height),'12px');
    assert.equal(await bars.nth(1).evaluate(n=>getComputedStyle(n).accentColor),'rgb(74, 222, 128)');
    assert.equal(await bars.nth(2).evaluate(n=>getComputedStyle(n).display),'none');
    assert.equal(await dataVisuals.locator('.fs-chart-key').evaluate(n=>getComputedStyle(n).flexWrap),'wrap');
    assert.equal(await dataVisuals.locator('.fs-chart-key span').first().evaluate(n=>getComputedStyle(n).fontSize),'12px');
    assert.match(await dataVisuals.locator('.fs-visual-track').evaluate(n=>getComputedStyle(n).backgroundImage),/repeating-linear-gradient/);
    await visual.evaluate(()=>{
     const host=document.createElement('div');host.id='fs-scan-layout-probe';host.innerHTML='<div class="fs-scan-list"><details class="sx-card fs-scan-player" style="--fs-scan-colour:#4ade80"><summary>Member A</summary></details><details class="sx-card fs-scan-player" style="--fs-scan-colour:#fbbf24"><summary>Member B</summary></details><details class="sx-card fs-scan-player" open style="--fs-scan-colour:#94a3b8"><summary>Missing evidence</summary><div class="fs-scan-title"><a href="#">LongMemberNameWithoutSpaces0123456789</a><strong>Unknown</strong></div></details><div class="fs-scan-flat" style="background:rgb(17,61,40)!important">Explicit colour</div></div><div class="fs-loading" role="status" aria-live="polite"><div class="fs-loading-line">Reading evidence</div></div>';
     document.querySelector('#factionstaxx-root .sx-panel .fs-feature-body').append(host);
    });
    const scanProbe=visual.locator('#fs-scan-layout-probe'),scanRows=scanProbe.locator('details');
    assert.equal(await scanRows.nth(0).evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(25, 25, 31)');
    assert.equal(await scanRows.nth(1).evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(32, 32, 41)');
    assert.equal(await scanRows.nth(2).evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(38, 36, 46)');
    assert.equal(await scanRows.nth(1).evaluate(n=>getComputedStyle(n).borderLeftColor),'rgb(251, 191, 36)');
    assert.equal(await scanProbe.locator('.fs-scan-title').evaluate(n=>getComputedStyle(n).flexWrap),'wrap');
    assert.equal(await scanProbe.locator('.fs-scan-flat').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(17, 61, 40)');
    assert.equal(await scanProbe.locator('.fs-loading').getAttribute('aria-live'),'polite');
    const workspaceTokens=await visual.locator('#factionstaxx-root .sx-panel').evaluate(n=>{
     const s=getComputedStyle(n);return Object.fromEntries(['--fs-polish-bg','--fs-polish-surface','--fs-polish-raised','--fs-polish-border','--fs-polish-accent','--fs-polish-active','--fs-type-title','--fs-type-body','--fs-type-muted','--fs-type-divider','--fs-type-accent'].map(k=>[k,s.getPropertyValue(k).trim()]));
    });
    assert.deepEqual(workspaceTokens,{'--fs-polish-bg':'#101014','--fs-polish-surface':'#19191f','--fs-polish-raised':'#24232b','--fs-polish-border':'#3c3945','--fs-polish-accent':'#cbbaff','--fs-polish-active':'#322744','--fs-type-title':'#f5f3fa','--fs-type-body':'#e5e2eb','--fs-type-muted':'#c1bdcc','--fs-type-divider':'#35343e','--fs-type-accent':'#cbbaff'});
    const scaleTokens=await visual.locator('#factionstaxx-root .sx-panel').evaluate(n=>{
     const s=getComputedStyle(n);return Object.fromEntries(['--fs-space-4','--fs-space-6','--fs-space-8','--fs-space-10','--fs-space-12','--fs-space-16','--fs-radius-6','--fs-radius-8','--fs-radius-10','--fs-radius-12','--fs-font-11','--fs-font-12','--fs-font-13','--fs-font-14','--fs-font-15','--fs-font-16','--fs-font-18','--fs-font-20','--fs-line-135','--fs-line-140','--fs-line-145','--fs-line-150','--fs-touch-min'].map(k=>[k,s.getPropertyValue(k).trim()]));
    });
    assert.deepEqual(scaleTokens,{'--fs-space-4':'4px','--fs-space-6':'6px','--fs-space-8':'8px','--fs-space-10':'10px','--fs-space-12':'12px','--fs-space-16':'16px','--fs-radius-6':'6px','--fs-radius-8':'8px','--fs-radius-10':'10px','--fs-radius-12':'12px','--fs-font-11':'11px','--fs-font-12':'12px','--fs-font-13':'13px','--fs-font-14':'14px','--fs-font-15':'15px','--fs-font-16':'16px','--fs-font-18':'18px','--fs-font-20':'20px','--fs-line-135':'1.35','--fs-line-140':'1.4','--fs-line-145':'1.45','--fs-line-150':'1.5','--fs-touch-min':'44px'});
    const nav=visual.locator('.fs-ui-simple-tools');
    assert.equal(await nav.evaluate(n=>getComputedStyle(n).gridTemplateColumns.split(' ').length),4);
    assert.equal(await nav.locator('[aria-current=page]').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(50, 39, 68)');
    assert(await visual.locator('.fs-ui-home-utility').evaluate(n=>n.getBoundingClientRect().height>=44));
    assert(await visual.locator('.fs-ui-native-links>a').first().evaluate(n=>n.getBoundingClientRect().height>=44));
    assert(await visual.locator('.fs-ui-home-section').evaluate(n=>parseFloat(getComputedStyle(n).fontSize)>=15));
    assert(await visual.locator('.fs-ui-quick-list>.fs-ui-direct-tool').first().evaluate(n=>n.getBoundingClientRect().height>=56&&getComputedStyle(n).flexDirection==='row'));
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
    assert.equal(await visual.locator('.fs-empty').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(25, 25, 31)');
    assert.equal(await visual.locator('.fs-sharing-notice[hidden]').isVisible(),false);
    assert(await visual.locator('.fs-table-scroll th button').evaluate(n=>n.getBoundingClientRect().height>=44));
    assert(await visual.locator('.fs-search-control input').evaluate(n=>n.getBoundingClientRect().height>=44));
    assert.equal(await visual.locator('.fs-search-control button').isVisible(),false);
    assert(await visual.locator('.fs-filter-panel select').evaluate(n=>n.getBoundingClientRect().height>=44));
    await visual.locator('.fs-feature-body').evaluate(n=>{const g=document.createElement('section');g.className='fs-personal-detail-group';g.innerHTML='<h3 class="fs-personal-group-title">Activity details</h3><details class="sx-card fs-member-detail"><summary class="fs-disclosure-trigger"><svg aria-hidden="true" class="fs-control-icon" viewBox="0 0 24 24"><path d="M3 18L10 6L15 14L21 4"/></svg><span class="fs-disclosure-copy">Activity timeline · 2 captured</span></summary><label class="sx-field fs-personal-filter">Activity type<select aria-label="Filter activity timeline"><option>All captured activity</option><option>Gym</option></select></label></details><details hidden><summary>Hidden preference</summary></details>';n.append(g);});
    const activityGroup=visual.locator('.fs-personal-detail-group');
    assert.equal(await activityGroup.locator('details[hidden]').isVisible(),false);
    const activitySummary=activityGroup.locator('details:not([hidden])>summary');
    assert(await activitySummary.evaluate(n=>n.getBoundingClientRect().height>=48));
    assert.equal(await activitySummary.evaluate(n=>getComputedStyle(n.parentElement).backgroundColor),'rgba(0, 0, 0, 0)');
    assert.equal(await activitySummary.evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(36, 35, 43)');
    assert.equal(await activityGroup.locator('h3').evaluate(n=>getComputedStyle(n).fontSize),'18px');
    assert.notEqual(await activityGroup.locator('h3').evaluate(n=>getComputedStyle(n).color),await activitySummary.evaluate(n=>getComputedStyle(n).color));
    assert(await activitySummary.locator('svg').evaluate(n=>n.getBoundingClientRect().width===20));
    await activitySummary.click();
    assert.equal(await activitySummary.evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(50, 39, 68)');
    assert.equal(await activityGroup.locator('select').isVisible(),true);
    assert.equal(await activityGroup.locator('select').evaluate(n=>getComputedStyle(n).fontSize),'16px');
    await activityGroup.locator('select').selectOption({label:'Gym'});
    await activitySummary.click();
    assert.equal(await activityGroup.locator('select').isVisible(),false);
    await visual.locator('.fs-feature-body').evaluate(n=>{const b=document.createElement('div');b.className='fs-palette-fixture';b.innerHTML='<div class="sx-card fs-member-summary fs-coach-card"><strong class="fs-summary-value">Train available energy</strong></div><div class="sx-card fs-item-list"><p>Usage breakdown</p></div><div class="fs-live-tile">Energy</div><div class="sx-tabs fs-workspace-period"><button aria-pressed="true">Today</button><button aria-pressed="false">Yesterday</button></div>';n.append(b);});
    const palette=visual.locator('.fs-palette-fixture');
    assert.equal(await palette.locator('.fs-coach-card').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(25, 25, 31)');
    assert.equal(await palette.locator('.fs-item-list').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(25, 25, 31)');
    assert.equal(await palette.locator('.fs-live-tile').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(36, 35, 43)');
    assert.equal(await palette.locator('button[aria-pressed=false]').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(36, 35, 43)');
    assert.equal(await palette.locator('button[aria-pressed=true]').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(50, 39, 68)');
    await visual.locator('.fs-feature-body').evaluate(n=>{const g=document.createElement('div');g.className='fs-faction-palette-fixture';g.dataset.fsWorkspace='circle_resources';g.innerHTML='<h3>Resources</h3><div class="sx-tabs fs-resource-sort"><button aria-pressed="true">Most used</button><button aria-pressed="false">Faction cost</button></div><div class="fs-operation-filters"><label>Sort by<select><option>Member name</option></select></label><label>Evidence<select><option>Everyone</option></select></label></div><button class="fs-operation-metric fs-metric-card"><span class="fs-metric-label">Open positions</span><strong>12</strong></button><div class="fs-operation-metric fs-metric-card"><span>Non-clickable metric</span><strong>4</strong></div><div class="fs-rank-row fs-rank-own"><strong>#1</strong><span>Long member name</span><strong>100%</strong></div>';n.append(g);});
    const factionPalette=visual.locator('.fs-faction-palette-fixture');
    assert.equal(await factionPalette.locator('h3').evaluate(n=>getComputedStyle(n).color),'rgb(214, 200, 250)');
    assert.equal(await factionPalette.locator('.fs-resource-sort button[aria-pressed=true]').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(50, 39, 68)');
    assert.equal(await factionPalette.locator('.fs-resource-sort button[aria-pressed=false]').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(36, 35, 43)');
    assert.equal(await factionPalette.locator('select').first().evaluate(n=>getComputedStyle(n).fontSize),'16px');
    assert.equal(await factionPalette.locator('button.fs-metric-card').evaluate(n=>getComputedStyle(n,'::after').content),'""');
    assert.equal(await factionPalette.locator('div.fs-metric-card').evaluate(n=>getComputedStyle(n,'::after').content),'none');
    assert.equal(await factionPalette.locator('.fs-rank-own').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(50, 39, 68)');
    await visual.locator('.fs-feature-body').evaluate(n=>{const g=document.createElement('div');g.className='fs-oc-palette-fixture';g.dataset.fsWorkspace='circle_oc';g.innerHTML='<details class="sx-card fs-member-detail fs-oc-card"><summary><div class="fs-oc-title"><strong>Crime readiness</strong><span>Open positions</span></div><div class="fs-oc-card-metrics"><div>Level 4</div><div>Filled 2 / 4</div></div><div class="fs-oc-timing">Scheduled ready</div></summary><div>More evidence</div></details>';n.append(g);});
    const crimeSummary=visual.locator('.fs-oc-palette-fixture summary');
    assert.equal(await crimeSummary.evaluate(n=>getComputedStyle(n).display),'grid');
    assert.equal(await crimeSummary.locator('.fs-oc-card-metrics').evaluate(n=>getComputedStyle(n).gridColumnStart),'1');
    assert(await crimeSummary.evaluate(n=>n.scrollWidth<=n.clientWidth+2));
    await crimeSummary.click();
    assert.equal(await visual.locator('.fs-oc-palette-fixture details').evaluate(n=>n.open),true);
    await visual.locator('.fs-fixture-overlay').evaluate(n=>{n.classList.add('fs-ui-overlay');n.hidden=false;});
    assert.equal(await visual.locator('.fs-feature-body').isVisible(),false,'Open overlay hides underlying workspace');
    assert(await visual.locator('.fs-ui-overlay-head button').evaluate(n=>n.getBoundingClientRect().height>=44));
    await visual.locator('.fs-fixture-overlay').evaluate(n=>{const b=document.createElement('button');b.className='fs-ui-result';b.innerHTML='<strong>LongWorkspaceNameWithoutSpaces0123456789</strong><small>Current workspace</small>';n.append(b);});
    const overlayResult=visual.locator('.fs-fixture-overlay .fs-ui-result').last();
    assert.equal(await overlayResult.evaluate(n=>getComputedStyle(n).whiteSpace),'normal');
    assert.equal(await overlayResult.evaluate(n=>getComputedStyle(n).overflowWrap),'anywhere');
    assert.equal(await visual.locator('.fs-ui-overlay-head').evaluate(n=>getComputedStyle(n).flexWrap),'wrap');
    assert.equal(await visual.locator('.fs-fixture-overlay').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(25, 25, 31)');
    await visual.locator('.fs-fixture-overlay').evaluate(n=>{n.classList.remove('fs-ui-overlay');n.hidden=true;});
    assert.equal(await visual.locator('.fs-feature-body').isVisible(),true,'Closing overlay restores workspace');
    assert.equal(await visual.locator('#factionstaxx-status-host .fs-combat-controls button[aria-pressed=true]').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(50, 39, 68)');
    assert.equal(await visual.locator('#factionstaxx-status-host .fs-combat-controls button[aria-pressed=false]').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(36, 35, 43)');
    assert.equal(await visual.locator('#factionstaxx-status-host .fs-war-comp-rank').evaluate(n=>getComputedStyle(n).color),'rgb(255, 224, 138)');
    assert(await visual.locator('.sx-panel').evaluate(n=>n.scrollWidth<=n.clientWidth+1),'Horizontal panel overflow at '+width);
    // Exercise the actual generated Training adapter with its exact canonical CSS.
    const integration=src.split('// BEGIN CORE INTEGRATION ENGINE RUNTIME\n')[1]?.split('\n// END CORE INTEGRATION ENGINE RUNTIME')[0];
    const designCss=src.match(/function fsDsInstall\(\)\{[\s\S]*?skin\.textContent=\x60([\s\S]*?)\x60;/)?.[1];
    assert(integration&&designCss,'Missing generated Training runtime or design stylesheet');
    await visual.addStyleTag({content:designCss});
    await require('./attack-settings-browser-check.cjs')(visual,src,width);
    await visual.addScriptTag({content:integration});
    await visual.evaluate(()=>{
     const host=document.createElement('main');host.id='fs-training-visual-fixture';
     host.style.cssText='width:100%;padding:8px;box-sizing:border-box';
     const native=document.createElement('button');native.id='fs-native-train-fixture';native.textContent='Native Train';
     host.append(native);document.body.append(host);
     let permitted=true,summary={gymName:'Example long gym name '.repeat(4),energyCost:10,availableTrains:15};
     const cleanups=[];let notify;
     const registration=fsCreateIntegrationFactories().createTrainingRegistration({
      isAdmitted:()=>permitted,readPreference:()=>true,isGymForeground:()=>true,resolveHost:()=>host,
      readSummary:()=>summary,subscribeSummary:fn=>{notify=fn;return ()=>{notify=null;};}
     });
     registration.adapters[0].activate({guard:fn=>fn,own:fn=>cleanups.push(fn)});
     window.fsTrainingVisualFixture={
      set:value=>{summary=value;notify();},
      deny:()=>{permitted=false;notify();},
      close:()=>{for(const fn of cleanups.reverse())fn();}
     };
    });
    const training=visual.locator('[data-fs-module="training.gym-context"]');
    assert.equal(await training.count(),1);
    assert.equal(await training.evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(25, 25, 31)');
    assert.equal(await training.evaluate(n=>{const [a,b]=n.querySelectorAll('[data-fs-part=metric]');return Math.abs(a.getBoundingClientRect().top-b.getBoundingClientRect().top)<1;}),width>=420);
    assert(await training.evaluate(n=>n.scrollWidth<=n.clientWidth+1),'Training card overflow at '+width);
    const trains=training.locator('[data-fs-part=metric]').last();
    assert.equal(await trains.textContent(),'15 available trains');
    assert.equal(await trains.getAttribute('data-state'),'ready');
    await visual.evaluate(()=>window.fsTrainingVisualFixture.set({gymName:'Gym',energyCost:10,availableTrains:0}));
    assert.equal(await trains.getAttribute('data-state'),'zero');assert.equal(await trains.textContent(),'0 available trains');
    await visual.evaluate(()=>window.fsTrainingVisualFixture.set(null));
    assert.equal(await trains.getAttribute('data-state'),'unavailable');assert.equal(await trains.textContent(),'Available trains not yet verified');
    await visual.evaluate(()=>window.fsTrainingVisualFixture.deny());
    assert.equal(await training.isVisible(),false);assert.equal(await trains.textContent(),'');
    await visual.evaluate(()=>window.fsTrainingVisualFixture.close());
    assert.equal(await training.count(),0);assert.equal(await visual.locator('#fs-native-train-fixture').textContent(),'Native Train');
    console.log('PASS exact userscript disconnected boot and representative UI at '+width+'px');
   }finally{await context.close();}
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
