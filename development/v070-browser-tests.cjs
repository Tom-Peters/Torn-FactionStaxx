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
async function testScouting(browser){
 const page=await browser.newPage({viewport:{width:320,height:760},hasTouch:true,isMobile:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><div id="factionstaxx-root" data-open="true"><main class="sx-panel" id="scouting"></main></div>');
  await page.addStyleTag({content:'*{box-sizing:border-box}body{margin:0}.sx-panel{width:100%;overflow:auto;padding:8px}.sx-row{display:flex;flex-wrap:wrap;gap:4px}'+css});
  await page.addScriptTag({content:[
   `const host=document.getElementById('scouting'),validId=x=>Number.isSafeInteger(x)&&x>0;
    const identity={id:123},session={token:'fixture-only'},PDA_KEY='BrowserFixture01',verified={id:123,war:{warId:80,opponentId:70,opponentName:'Example faction'}};
    let featureEpoch=1,fsCombatEpoch=1,usualWarView=false,premium=false,direct=true,hold=false,release;
    const prefs=new Map(),requests=[],fsUiValid=()=>true,canViewWarReadiness=()=>true,fsCombatAllowed=()=>true,fsCombatPref=()=>true,fsFFKey=()=>PDA_KEY,validApiKey=x=>x===PDA_KEY;
    const make=(tag,text,parent,cls)=>{const node=document.createElement(tag);if(text!=null)node.textContent=text;if(cls)node.className=cls;parent?.append(node);return node;};
    const button=(text,parent,fn)=>{const b=make('button',text,parent);b.type='button';b.onclick=fn;return b;};
    const fsToolbar=(parent,title,fn)=>{const bar=make('div',null,parent,'sx-row');make('h3',title,bar);const actions=make('div',null,bar);return {actions,refresh:button('Refresh',actions,fn)};};
    const featureCard=(parent,label,value)=>make('div',label+' '+value,parent);
    const emptyState=(parent,title,detail)=>make('p',title+' '+detail,parent);
    const fsViewState=(key,init)=>{if(!prefs.has(key))prefs.set(key,init());return prefs.get(key);};
    const phase={warId:80,opponentId:70},end=Math.floor(Date.now()/1000)-86400;
    async function fsOfficialFactionRead(){if(!direct)throw Error('Torn roster unavailable');return {members:[{id:1,name:'Rowan',level:79},{id:2,name:'Fern',level:40}]};}
    async function v3(route){
     if(route==='war-enemies')return {phase,roster:{rosterFresh:true,rows:[{id:1,name:'Rowan'},{id:2,name:'Fern'}]}};
     if(!route.includes('?'))return {phase,history:{opponentId:70,at:Date.now(),wars:[{warId:10,end},{warId:9,end:end-86400},{warId:8,end:end-172800}]}};
     if(route.endsWith('=8'))throw Error('Non-sensitive test failure');
     const warId=Number(route.split('=').at(-1));
     return {phase,report:{opponentId:70,warId,members:warId===10?[{id:1,score:319.3},{id:2,score:0}]:[{id:1,score:279.7}]}};
    }
    async function fsFFRequest(route){
     const [endpoint,query]=route.split('?'),p=new URLSearchParams(query);
     if(p.get('key')!==PDA_KEY)throw Error('Wrong viewer key');
     requests.push([endpoint,p.get('target')||p.get('faction_id')||p.get('targets')]);
     if(endpoint==='check-key')return {is_registered:true,is_premium:premium,policy_update_required:false,premium_entitlement_source:'faction',key:PDA_KEY};
     if(endpoint==='get-stats')return [{player_id:2,bs_estimate:1500000,source:'premium'}];
     if(hold)await new Promise(resolve=>{release=resolve;});
     const type=endpoint.split('/')[1],start=+p.get('start'),end=+p.get('end'),bucket_seconds=+p.get('bucket');
     return {code:0,meta:{subject_type:type,subject_id:+(p.get('target')||p.get('faction_id')),start,end,bucket_seconds,truncated:false},buckets:type==='faction'?[{ts:start+22*3600,active_players:5},{ts:start+22*3600+bucket_seconds,active_players:0}]:[{ts:start+22*3600,activity_score:1},{ts:start+22*3600+bucket_seconds,activity_score:0}]};
    }`,
   extract('function mobileTableWrap(', '// Task launcher:'),
   extract('function fsOfficialRows(', 'function fsParseOfficialScore('),
   extract('function fsParseCombatFF(', 'function fsFFSafeError('),
   extract('function fsScoutingWars(', 'function fsSkullWorkload('),
   extract('function fsFFExternalLink(', 'function fsIntelActivityHeatmap('),
   'renderOpponentScouting(host,1);window.scoutingFixture={requests,allow:()=>{premium=true;},fallback:()=>{direct=false;},hold:()=>{hold=true;},release:()=>{hold=false;release();}};'
  ].join('\n')});
  await page.getByText('2 of 3 completed reports available.').waitFor();
  assert.deepEqual(await page.evaluate(()=>scoutingFixture.requests),[],'Premium requests are on demand');
  assert.equal(await page.getByRole('link',{name:'FFScouter faction profile'}).getAttribute('href'),'https://ffscouter.com/faction-profile/70');
  const fern=page.locator('.fs-scout-table tbody tr').filter({hasText:'Fern'});
  assert.deepEqual(await fern.locator('td').allTextContents(),['40','?','0','\u2014','?','0*']);
  const faction=page.locator('.fs-ff-activity').filter({hasText:'Faction activity / Example faction'});
  await faction.getByRole('button',{name:'Load FFScouter activity'}).click();
  await faction.getByText('FFScouter Premium is inactive on this key.',{exact:false}).waitFor();
  assert.deepEqual(await page.evaluate(()=>scoutingFixture.requests),[['check-key',null]],'denied entitlement stops data fetch');
  await page.evaluate(()=>scoutingFixture.allow());
  await page.getByRole('button',{name:'Load FFScouter estimates'}).click();
  await page.getByText('Highest loaded estimate Fern / ~1.5M').waitFor();
  await faction.getByRole('button',{name:'Load FFScouter activity'}).click();
  await faction.getByText('Peak observed hour 22:00 TCT').waitFor();
  const factionGrid=faction.getByRole('region',{name:'24-hour FFScouter numeric activity'});
  assert.equal(await factionGrid.locator('button').count(),7*24);
  assert.equal(await factionGrid.getByRole('button',{name:/5 players observed/}).textContent(),'5');
  assert.equal(await factionGrid.getByRole('button',{name:/0 players observed/}).textContent(),'0');
  const rowan=page.locator('.fs-ff-activity').filter({hasText:'Rowan activity'});
  await rowan.getByRole('button',{name:'Load FFScouter activity'}).click();
  await rowan.getByText('Peak observed hour 22:00 TCT').waitFor();
  const scroller=rowan.getByRole('region',{name:'24-hour FFScouter numeric activity'});
  assert.equal(await scroller.locator('button').count(),7*24);
  const observed=scroller.getByRole('button',{name:/1 sightings in 2 returned slots/});
  assert.equal(await observed.textContent(),'1');
  await observed.click();
  assert.equal(await rowan.locator('.fs-ff-hour-detail [data-state=seen]').count(),1);
  assert(await scroller.evaluate(node=>node.scrollWidth>node.clientWidth),'heatmap is scrollable at phone size');
  assert(await page.locator('main').evaluate(node=>node.scrollWidth<=node.clientWidth+1),'heatmap does not stretch the workspace');
  await page.evaluate(()=>scoutingFixture.hold());
  await rowan.getByRole('button',{name:'Refresh FFScouter activity'}).click();
  await page.waitForFunction(()=>scoutingFixture.requests.filter(x=>x[0]==='activity/player').length===2);
  await page.getByRole('button',{name:'Scout Fern [#2]',exact:true}).click();
  await page.evaluate(()=>scoutingFixture.release());
  const player=page.locator('.fs-ff-activity').filter({hasText:'Fern activity'});
  assert.equal(await player.locator('table').count(),0,'late Rowan response cannot render for Fern');
  assert.equal(await player.getByRole('button',{name:'Load FFScouter activity'}).evaluate(n=>n===document.activeElement),true,'row selection moves focus to the player control');
  await page.evaluate(()=>scoutingFixture.fallback());
  await page.getByRole('button',{name:'Refresh',exact:true}).click();
  await page.getByText('Using the recent CoreStaxx roster snapshot.',{exact:false}).waitFor();
  assert.equal(await fern.locator('td').first().textContent(),'?','fallback never fabricates a level');
  assert(!await page.locator('body').innerHTML().then(html=>html.includes('BrowserFixture01')),'viewer key absent from rendered HTML');
  assert.deepEqual(errors,[]);
  console.log('PASS Chromium 320px scouting: completed reports, partial scores, entitlement, estimates, faction and player heatmaps, bounded scrolling and stale selection');
 }finally{await page.close();}
}
async function run(){
 const browser=await chromium.launch({headless:true});
 try{
 await testWholeScript(browser);
 await testScouting(browser);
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
