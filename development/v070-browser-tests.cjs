'use strict';
// Real Chromium DOM/history against the candidate shell; fictional roles, no Torn/API calls.
// Legacy workspace renderers and network are stubbed: this is not full-device validation.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');
const source=fs.readFileSync(path.join(__dirname,'FactionStaxx-0.7.0-candidate.js'),'utf8');
const version=source.match(/^\/\/ @version\s+(\S+)$/m)?.[1];assert(version,'candidate metadata version');assert(source.includes("const fsVersion='"+version+"';"),'visible version must match metadata');
function extract(a,b){const i=source.indexOf(a),j=source.indexOf(b,i+1);assert(i>=0&&j>i,'Missing candidate section '+a);return source.slice(i,j);}
const shell=extract('// FactionStaxx 0.7.0 candidate UI shell.','function canViewWarReadiness(member){');
const permissions=extract('function allowedFeature(k){','function openCircleMember(')+extract('function canViewWarReadiness(member){','function renderStackingCommand(')+extract('function innerCircleMember(member){','function innerCircleStart(')+extract('function warMode(w,now=Date.now()){','function freshWarResources(');
const styles={};
for(const m of source.matchAll(/(fsUiSkin|fsUiBeta\d+Style|fsUiTypography)\.textContent\s*(\+?=)\s*("(?:\\.|[^"\\])*")/g)){
 styles[m[1]]=(m[2]==='+='?(styles[m[1]]||''):'')+JSON.parse(m[3]);
}
assert(styles.fsUiSkin,'Candidate skin missing');
const css=['fsUiSkin',...Object.keys(styles).filter(k=>k!=='fsUiSkin')].map(k=>styles[k]).join('\n');
const fixture=[
"const root=document.querySelector('#factionstaxx-root'),panel=root.querySelector('.sx-panel'),featureTabs=panel.querySelector('#tabs'),featureBody=panel.querySelector('#workspace'),featureHost=panel.querySelector('#host');",
"const fsUiRelatedHost=document.createElement('nav');fsUiRelatedHost.className='fs-ui-related-strip';fsUiRelatedHost.hidden=true;featureHost.insertBefore(fsUiRelatedHost,featureBody);const identity={id:123,member:true},identityBox={hidden:true},nav={hidden:false},notices={hidden:false},ordersBox={hidden:false};",
"let verified,session={token:'fixture-only',expires:Date.now()+600000},connectionEpoch=1,featureCacheRevision=0;",
"const accessSignature=x=>JSON.stringify([x?.id,x?.groups,x?.permissions]),validId=x=>Number.isInteger(x)&&x>0,fsSeasonalAllowed=()=>!warWorkspaceActive(),showAccountSettings=v=>{identityBox.hidden=!v;if(!v){fsCPRPanel.hidden=true;fsDiscordPanel.hidden=true;}},fmt=String;",
"let circleMemberDays=7,circleMemberFrom='stats_all',intelPlayer='',warWorkspaceSelection=null,rosterDays=7,rosterActivityView=false,historyDays=1,historyYesterday=false,objectivePeriod='today',rankPeriod='today',circleSummaryPeriod=7,ocDays=7,resourcePeriod=1,circleReviewMode='all',circleReviewQuery='',circleReviewSort='attention',circleReviewLayout='cards',circleReviewReverse=false,caseFilter='all',caseQuery='',ocView='readiness';",
"let usualWarView=true,warViewNodes=null,warReadinessView=null,featureEpoch=0,activeFeature=null;",
"const circleRosterQueries={details:'',activity:''},prefs=new Map(),fsViewState=(k,f)=>{if(!prefs.has(k))prefs.set(k,f());return prefs.get(k)},fsSeasonalContext=()=>({event:{year:2026}});",
"const phaseName=p=>p||'Unknown',phaseColor=()=> '#fff',phaseCountdown=()=>'';",
"const make=(tag,txt,parent,cls)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;if(parent)parent.append(n);return n;};",
"const button=(txt,parent,fn,cls)=>{const b=make('button',txt,parent,cls);b.type='button';b.onclick=fn;return b;};",
"function fsControlIcon(){} function addNavigationIcon(){} function fsSearchControl(){} function link(label,href,parent){const a=make('a',label,parent);a.href=href;return a;}",
"const fsCPRPanel={hidden:true,replaceChildren(){}},fsDiscordPanel={hidden:true,replaceChildren(){}},fsCPRSettings={scrollIntoView(){}},fsDiscordSettings={scrollIntoView(){}},fsCombatSettings={scrollIntoView(){}};let cprReads=0,discordReads=0,fsCPRRequest=0,fsDiscordRequest=0;function fsLoadCPR(){cprReads++;}function fsLoadDiscordSettings(){discordReads++;}",
"function open(v){panel.hidden=!v;if(!v)fsUiExitHistory();}",
"function selectFeatureLegacy(k){featureBody.textContent=fsUiLabels[k];return Promise.resolve();}",
"function renderWarWorkspace(){featureBody.textContent='War fixture';}",
permissions,shell,
"fsUiLoadSearchRecords=(live,draw)=>{if(live())draw();};",
"window.addEventListener('popstate',fsUiPop,true);",
"window.fixture={setRole:(groups,grants,active=false)=>{verified={id:123,groups,permissions:grants,competitionsEnabled:true,war:{warId:7,opponentId:9,phase:active?'war':'recovery'}};fsUiSyncOwner();return fsUiGo(fsUiLanding(null),true);},openHistory:fsUiEnterHistory,route:()=>fsUiRoute?.key,allowed:fsUiAllowed,seed:()=>fsUiIndexRows('circle_member',[{id:987,name:'Private Fixture Member'}]),matches:q=>fsUiSearchMatches(q),stack:()=>fsUiStack.length,marker:()=>fsUiMarker,go:r=>fsUiGo(r),cprReads:()=>cprReads,settings:()=>({cpr:!fsCPRPanel.hidden,discord:!fsDiscordPanel.hidden,tab:fsUiRoute?.tab,cprReads,discordReads,fsCPRRequest,fsDiscordRequest}),phase:(phase,startAt,warId=7)=>{verified.war={warId,opponentId:9,phase,startAt};return fsUiTickPhase();}};"
].join('\n');
async function testWholeScript(browser){
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 try{
  const page=await context.newPage(),errors=[],outbound=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>{if(r.request().url()==='https://fixture.invalid/torn')return r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><main>Offline Torn fixture</main>'});outbound.push(r.request().url());return r.abort();});
  await page.addInitScript(()=>{window.GM_getValue=(k,d)=>d;window.GM_setValue=()=>{};window.GM_deleteValue=()=>{};window.GM_xmlhttpRequest=()=>{throw new Error('Unexpected GM network request in disconnected fixture');};});
  await page.goto('https://fixture.invalid/torn');
  await page.addScriptTag({content:source});
  const root=page.locator('#factionstaxx-root');
  await root.waitFor({state:'attached'});
  const launcher=root.locator('.sx-launch');
  assert.equal(await launcher.getAttribute('title'),'FactionStaxx '+version);
  await launcher.click();
  const panel=root.locator('.sx-panel');
  await panel.waitFor({state:'visible'});
  assert(new URL(page.url()).searchParams.has('__factionstaxx_ui'),'history armed before verification');
  await root.getByText('API key required',{exact:true}).waitFor({state:'visible'});
  const key=root.locator('input[placeholder="Paste your 16-character Torn API key"]');
  await key.waitFor({state:'visible'});
  assert.equal(await key.inputValue(),'','no key in disconnected fixture');
  assert.equal(await root.locator('.fs-ui-nav').count(),0,'no verified navigation in disconnected fixture');
  // Disconnected setup is a transient account panel: first Back closes it, second closes FS.
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>document.querySelector('#fs-account-settings').hidden);
  assert.equal(await panel.isVisible(),true,'first Escape dismisses account settings only');
  await page.keyboard.press('Escape');
  await panel.waitFor({state:'hidden'});
  await page.waitForURL('https://fixture.invalid/torn');
  await page.addScriptTag({content:source});
  assert.equal(await root.count(),1,'duplicate mount prevented');
  await page.waitForTimeout(1200);
  assert.deepEqual(errors,[],'whole userscript boot errors');
  assert.deepEqual(outbound,[],'unexpected outbound requests');
  console.log('PASS whole userscript '+version+' disconnected boot, visible version, setup, Escape and duplicate-mount protection');
 }finally{await context.close();}
}
async function run(){
 const browser=await chromium.launch({headless:true});
 try{
 await testWholeScript(browser);
 for(const viewport of [{width:320,height:700},{width:390,height:844},{width:1200,height:900}]){
  const mobile=viewport.width<760,context=await browser.newContext({viewport,hasTouch:mobile,isMobile:mobile});
  const page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://fixture.invalid/**',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0}*{box-sizing:border-box}button{font:inherit}#factionstaxx-root{width:100%}.sx-panel{overflow:auto;padding:8px}.sx-row{display:flex}.sx-card{padding:8px}</style><div id="factionstaxx-root" data-open="true"><main class="sx-panel"><div id="host"><div id="tabs"></div><section id="workspace"></section></div></main></div>'}));
  await page.goto('https://fixture.invalid/previous');await page.goto('https://fixture.invalid/torn?step=your&type=1#/war');
  await page.addStyleTag({content:css});await page.addScriptTag({content:fixture});
  const common=['personal','leaderboard','objectives','development'];
  const grants=[...common,'war','stats_all','activity_all','reports','review','targets','manage_faction','case_management'];
  const roles=[['Member',[],common,false],['Skull',['black_skulls'],[...common,'war'],true],['Officer',['officer'],[...common,'war','reports'],true],['Inner Circle',['inner_circle'],grants,true],['Leadership',['leadership','inner_circle'],grants,false]];
  for(const [name,groups,p,active] of roles){
   await page.evaluate(([g,p,a])=>window.fixture.setRole(g,p,a),[groups,p,active]);
   const privateAllowed=await page.evaluate(()=>window.fixture.allowed('circle_member'));
   assert.equal(privateAllowed,name==='Inner Circle'||name==='Leadership',name+' private route');
   assert.equal(await page.evaluate(()=>window.fixture.route()),active?'@war':'@home',name+' landing');
   if(mobile){
    const buttons=await page.locator('.fs-ui-primary button,.fs-ui-secondary button:visible,.fs-ui-tools button').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().height));
    assert(buttons.every(h=>h>=44),name+' minimum touch height '+buttons.join(','));
   }
   const overflow=await page.locator('.fs-ui-nav').evaluate(n=>n.scrollWidth-n.clientWidth);
   assert(overflow<=2,name+' navigation overflows '+overflow+'px');
  }
  // Leadership alone must not imply Inner Circle membership in the existing access policy.
  await page.evaluate(p=>window.fixture.setRole(['leadership'],p,false),grants);
  assert.equal(await page.evaluate(()=>window.fixture.allowed('circle_member')),false,'leadership without inner_circle grant');
  await page.evaluate(p=>window.fixture.setRole(['leadership','inner_circle'],p,false),grants);
  for(const [phase,hours,expected] of [['preparation',72,'@war'],['preparation',12,'@war'],['war',0,'@war'],['recovery',0,'@home']]){
   await page.evaluate(([p,h])=>{window.fixture.phase(p,Date.now()+h*3600000);if(p!=='recovery')return window.fixture.go({key:'@war'});},[phase,hours]);
   await page.waitForFunction(r=>window.fixture.route()===r,expected);
   assert.equal(await page.evaluate(()=>window.fixture.allowed('@war')),phase!=='recovery','verified phase '+phase);
  }
  await page.evaluate(()=>window.fixture.seed());
  assert.equal(await page.evaluate(()=>window.fixture.matches('Private Fixture Member').length),1);
  await page.evaluate(p=>window.fixture.setRole([],p,false),common);
  assert.equal(await page.evaluate(()=>window.fixture.matches('Private Fixture Member').length),0,'revoked index cleared');
  const nativeURL=page.url();
  await page.evaluate(()=>window.fixture.openHistory());
  const markedURL=new URL(page.url());
  assert.notEqual(page.url(),nativeURL,'native history entry has a distinct URL');
  assert.equal(markedURL.searchParams.get('step'),'your');assert.equal(markedURL.searchParams.get('type'),'1');assert.equal(markedURL.hash,'#/war');
  assert.equal(markedURL.searchParams.get('__factionstaxx_ui'),await page.evaluate(()=>window.fixture.marker()));
  await page.evaluate(()=>history.replaceState(null,'',location.href)); // host can discard custom history state

  assert.equal(await page.locator('.fs-ui-primary,.fs-ui-secondary').count(),0,'no stacked navigation rows');
  assert.equal(await page.locator('.fs-ui-action-list').count(),0,'home has no expanded action list');
  assert.equal(await page.locator('.fs-ui-native-links a').count(),2,'native links remain accessible');
  assert.equal(await page.locator('.fs-ui-related-strip').isVisible(),false,'home does not display unrelated tools');
  const quick=page.getByRole('group',{name:'Quick tools'});
  assert((await quick.getByRole('button').count())<=4,'home shows at most four shortcuts');
  await page.getByRole('button',{name:'All tools',exact:true}).click();
  const all=page.getByRole('region',{name:'All tools'});
  assert.equal(await all.getByRole('searchbox',{name:'Search FactionStaxx'}).count(),1,'directory and search share one screen');
  assert.equal(await page.getByRole('button',{name:'All tools',exact:true}).count(),1,'one navigation entry');
  assert.equal(await quick.isVisible(),false,'directory replaces home rather than stacking');
  assert.equal(await all.isVisible(),true,'directory visible');
  assert.equal(await all.getByRole('button',{name:'Rankings',exact:true}).count(),1,'secondary tools accessible directly');
  assert((await all.locator('.fs-ui-directory-group').count())>=2,'directory groups related tools');
  assert.equal(await all.getByRole('region',{name:'Actions'}).getByRole('button',{name:'Needs attention'}).count(),1,'action remains directly accessible');
  assert(await all.locator('.fs-ui-directory-grid').evaluate(n=>n.scrollWidth<=n.clientWidth+1),'directory does not overflow');
  assert.equal(await all.getByRole('button',{name:'Member profile',exact:true}).count(),0,'restricted tools hidden');
  await page.goBack();await page.waitForFunction(()=>!document.querySelector('.fs-ui-overlay'));
  const activity=quick.getByRole('button',{name:'My activity',exact:true});
  await activity.focus();await activity.press('Enter');
  await page.waitForFunction(()=>window.fixture.route()==='personal');
  assert.equal(await page.evaluate(()=>window.fixture.stack()),1,'direct shortcut adds one workspace entry');
  assert.equal(await page.locator('.fs-ui-related-strip').isVisible(),true,'personal workspace exposes related tools');
  assert((await page.locator('.fs-ui-related-strip button').count())>0,'related tools available');
  const search=page.getByRole('button',{name:'All tools',exact:true});
  await search.click();
  const input=page.getByRole('searchbox',{name:'Search FactionStaxx'});
  assert.equal(await all.locator('.fs-ui-directory-context strong').textContent(),'My activity','directory shows current workspace');
  assert.equal(await all.getByRole('button',{name:'My activity',exact:true}).getAttribute('aria-current'),'page','current directory entry identified');
  await input.fill('my activity');
  assert.equal(await all.locator('button[data-fs-ui-result][aria-current=page] strong').textContent(),'My activity','current search result identified');
  assert.equal(await page.locator('#workspace').isVisible(),false,'search replaces active workspace');
  assert.equal(await page.locator('.fs-ui-related-strip').isVisible(),false,'related tools hidden while search is open');
  await input.fill('cpr');
  assert.equal(await page.getByRole('region',{name:'All tools'}).getByRole('button',{name:/My OC/}).count(),1);
  assert.equal(await page.getByRole('region',{name:'All tools'}).getByRole('button',{name:/OC intelligence/}).count(),0);
  assert(await input.evaluate(n=>n.getBoundingClientRect().right<=n.closest('.fs-ui-overlay').getBoundingClientRect().right+1),'search input overflow');
  await input.fill('');
  assert.equal(await all.getByRole('button',{name:'Rankings',exact:true}).count(),1,'clearing search restores the directory');
  await input.fill('cpr');
  await input.press('ArrowDown');
  assert.equal(await page.evaluate(()=>document.activeElement.matches('button[data-fs-ui-result]')),true,'keyboard enters result list');
  await page.keyboard.press('ArrowUp');
  assert.equal(await input.evaluate(n=>n===document.activeElement),true,'keyboard returns to search');
  await page.goBack();await page.waitForFunction(()=>!document.querySelector('.fs-ui-overlay'));
  assert.equal(await page.evaluate(()=>document.activeElement.textContent),'All tools','overlay returns focus');
  assert.equal(await page.evaluate(()=>window.fixture.route()),'personal','overlay back retains workspace');
  assert.equal(await page.locator('#workspace').isVisible(),true,'workspace visible again on Back');
  assert.equal(await page.locator('.fs-ui-related-strip').isVisible(),true,'related tools restored after search');
  const relatedGrowth=page.locator('.fs-ui-related-strip').getByRole('button',{name:'Open My growth'});
  if(await relatedGrowth.count()){
   await relatedGrowth.click();await page.waitForFunction(()=>window.fixture.route()==='development');
   assert.equal(await page.evaluate(()=>window.fixture.stack()),2,'related link records one workspace');
   await page.goBack();await page.waitForFunction(()=>window.fixture.route()==='personal');
   assert.equal(await page.evaluate(()=>window.fixture.stack()),1,'native Back restores related link origin');
  }
  await page.getByRole('button',{name:'All tools',exact:true}).click();
  await all.getByRole('button',{name:'My activity',exact:true}).click();
  assert.equal(await page.locator('.fs-ui-overlay').count(),0,'current workspace selection only dismisses directory');
  assert.equal(await page.evaluate(()=>window.fixture.stack()),1,'current workspace selection adds no history');
  await page.locator('#workspace').evaluate(n=>{const d=document.createElement('dl');d.className='fs-readable-metrics';const c=document.createElement('div');c.innerHTML='<dt>Recorded evidence</dt><dd>Unknown</dd>';d.append(c);n.append(d);});
  assert.equal(await page.locator('.fs-readable-metrics>div').evaluate(n=>getComputedStyle(n).backgroundColor),'rgba(0, 0, 0, 0)','evidence uses flat metrics without nested tiles');
  assert.equal(await page.locator('.fs-readable-metrics dd').textContent(),'Unknown','unknown evidence remains explicit');
  await page.evaluate(()=>window.fixture.go({key:'@settings',tab:'cpr'}));
  assert.equal(await page.evaluate(()=>window.fixture.cprReads()),1,'CPR route opens existing settings loader');
  await page.evaluate(()=>window.fixture.go({key:'@settings',tab:'discord'}));
  let settings=await page.evaluate(()=>window.fixture.settings());
  assert.equal(settings.cpr,false,'CPR closes when switching to Discord');assert.equal(settings.discord,true,'Discord opens');assert.equal(settings.fsCPRRequest,1,'old CPR request invalidated');
  await page.evaluate(()=>window.fixture.go({key:'@settings',tab:'discord'}));
  assert.equal(await page.evaluate(()=>window.fixture.settings().discordReads),1,'revisiting open integration does not reload it');
  await page.goBack();await page.waitForFunction(()=>window.fixture.settings().tab==='cpr');
  settings=await page.evaluate(()=>window.fixture.settings());assert.equal(settings.cpr,true,'Back restores CPR section');assert.equal(settings.discord,false,'Back closes Discord');assert.equal(settings.fsDiscordRequest,1,'old Discord request invalidated');
  await page.goBack();await page.waitForFunction(()=>window.fixture.route()==='personal');
  await page.goBack();await page.waitForFunction(()=>window.fixture.route()==='@home');
  assert.equal(page.url(),markedURL.href,'workspace back keeps the single history marker');
  await page.goBack();await page.waitForFunction(()=>document.querySelector('.sx-panel').hidden);
  assert.equal(page.url(),nativeURL,'root back restores the original Torn URL exactly');
  await page.goBack();assert.equal(new URL(page.url()).pathname,'/previous','native history remains usable');
  assert.deepEqual(errors,[],'unexpected browser errors');
  console.log('PASS Chromium '+viewport.width+'px: five fictional role/phase fixtures, touch layout, search, focus, native history');
  await context.close();
 }
 }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
