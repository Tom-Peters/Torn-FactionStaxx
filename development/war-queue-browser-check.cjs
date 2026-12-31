'use strict';
// Isolated PDA simulation. Intercept every navigation and mock all provider calls.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const installer=fs.readFileSync(process.argv[2]||'FactionStaxx.user.js','utf8').replace('###PDA-APIKEY###','abcdefghijklmnop');
async function setup(high=false){
 const id=123,now=Date.now(),permissions=['personal','status_bar','war'],token='a'.repeat(64);
 window.calls=[];
 const preview=typeof high==='string'?high:null;if(preview)high=false;
 for(const purpose of ['gym','resource','activity'])localStorage.setItem('factionstaxx-'+purpose+'-consent-'+id,'0');
 localStorage.setItem('factionstaxx-consent-'+id,'factionstaxx-2026-11-v2');
 for(const k of ['ff','ff-consent'])localStorage.setItem('fs-combat-'+id+'-'+k,'1');
 sessionStorage.setItem('factionstaxx-verified-session-v1',JSON.stringify({id,token,expires:Number(sessionStorage.fixtureExpires||=now+900000),attackChoices:{permissions:JSON.stringify(permissions),featureConsent:true,attackDeveloperOptIn:true}}));
 const grant={version:1,playerId:id,enabled:true,audience:'member',modules:['feature.attack-assistant']};
 const member={id,...(high?{stats:{total:5000000,at:now}}:{}),name:'Fixture',permissions,groups:['member'],collectionEnabled:false,competitionsEnabled:false,
 war:{phase:'war',mode:'war',warId:42,opponentId:987,startAt:now-120000,observed:now},attackAssistantPilot:grant};
 if(preview){
  member.war={phase:'preparation',mode:'preparing',warId:42,opponentId:987,
   startAt:Number(sessionStorage.fixtureNow||now)+(preview==='stacking'?3600000:259200000),observed:now-290000};
  window.GM_getValue=(k,d)=>k==='factionstaxx-ffscouter-key-v1:'+id?'zzzzzzzzzzzzzzzz':d;
 }
 const res=data=>({status:200,responseText:JSON.stringify(data)});
 function torn(u){
  if(preview&&u.pathname.endsWith('/members')){
   calls.push(u.pathname);
   // Reproduce the busy Gym page after a successful roster read. The
   // separate key needs a fresh owner check before requesting estimates.
   if(['preparing','stacking','busy'].includes(preview)){
    const busy=preview==='busy';
    localStorage.setItem('staxx-torn-api-budget-v1',JSON.stringify(Array(busy?22:16).fill(Date.now()-(busy?55000:1000))));
   }
   if(u.pathname!=='/v2/faction/987/members')return {};
   return {members:[456,457,458,459,460,461,...(preview==='browse'?[462,463,464,465,466]:[])].map(n=>({id:n,name:'Matched '+n,
    status:{state:n===458?'Traveling':n===459?'Hospital':'Okay',until:n===459?Math.floor(Date.now()/1000)+120:0},
    last_action:{status:n===457?'Online':'Offline'}}))};
  }
  if(u.pathname.endsWith('/attacksfull'))calls.push('history-read');
  if(!high&&u.pathname.endsWith('/attacksfull'))return {attacks:[{id:95,attacker:{id},defender:{id:457},result:'Attacked',ended:Math.floor(Date.now()/1000)-1}]};
  if(high&&u.pathname.endsWith('/attacksfull'))return {attacks:[{id:79,attacker:{id},defender:{id:456},result:'Mugged',ended:Math.floor(Date.now()/1000)-25}]};
  if(u.pathname.endsWith('/basic'))return {profile:{id,name:'Fixture',status:{state:'Okay',until:null}}};
  if(u.pathname.endsWith('/faction'))return {faction:{id:57819,position:'Member'}};
  return {energy:{current:0,maximum:150},cooldowns:{drug:0,medical:0,booster:0}};
 }
 const switching=preview==='preload'||preview==='switch';
 if(preview==='browse'||preview==='preload'){
  const opponents=preview==='browse'?[457,457,457,457,456,456,456]:[777,777,777];
  const rows=opponents.map((target,i)=>({target,fight:100+i,at:now-10000*(i+1),result:target===456?'Lost':'Attacked'}));
  sessionStorage.setItem('fs-aa-results-v1-'+id,JSON.stringify({actor:id,checked:now,rows}));
 }
 // Exercise both arrival orders without depending on network timing.
 let rosterReady,statsReady;
 const roster=new Promise(r=>rosterReady=r),stats=new Promise(r=>statsReady=r);
 async function order(u){
  if(u.pathname.endsWith('/members')){
   if(preview==='switch')await stats;
   rosterReady();
  }
 }
 window.fetch=async url=>{const u=new URL(url);await order(u);return {ok:true,status:200,json:async()=>torn(u)};};
 window.PDA_httpGet=async (url,headers)=>{
  const u=new URL(url),path=u.pathname.split('/').at(-1);calls.push(path);
  if(preview&&headers?.Authorization==='ApiKey zzzzzzzzzzzzzzzz'){
   calls.push('own FF');return res({profile:{id:preview==='wrong'?321:id,name:'Fixture'}});
  }
  if(u.origin==='https://api.torn.com'){await order(u);return res(torn(u));}
  if(path==='me')return res(member);
  if(path==='check-key')return res({registered:true});
  if(path==='get-stats'){window.batch=u.searchParams.get('targets').split(',').map(Number);statsReady();}
  if(path==='get-stats')return res(u.searchParams.get('targets').split(',').map(n=>({player_id:+n,bs_estimate:12300000,fair_fight:preview&&+n===460?4:high?2.25:1.4,last_updated:Date.now()-1500})));
  if(path==='attack-preferences'&&preview==='roster'){
   localStorage.setItem('staxx-torn-api-budget-v1',JSON.stringify(Array(26).fill(Date.now()-55000)));
  }
  if(path==='attack-preferences')return res({actorId:id,version:1,revision,values:{enabled:true,showTopBar:true,preferredMode:preferred,
   ...(high?{'modes.war.minFF':2,'modes.war.maxFF':2.5,'modes.chain.minFF':2,'modes.chain.maxFF':2.5,'modes.mug.minFF':2,'modes.mug.maxFF':2.5}:{})}});
  return {status:503,responseText:'{}'};
 };
 let revision=2,preferred=preview&&!switching?'war':'chain';
 window.PDA_httpPut=async(url,h,body)=>{
  const edit=JSON.parse(body);
  if(!switching||!url.endsWith('/attack-preferences')||edit.expectedRevision!==revision)return {status:409,responseText:'{}'};
  preferred=edit.patch.preferredMode;calls.push('select '+preferred);
  return res({version:1,actorId:id,revision:++revision,values:{enabled:true,showTopBar:true,preferredMode:edit.patch.preferredMode}});
 };
 window.PDA_httpPost=async(url,h,body)=>{
  const req=JSON.parse(body),at=Date.now();calls.push(req.action);
  if(preview==='preload'&&req.action==='list'){await roster;await new Promise(r=>setTimeout(r,100));}
  if(preview&&['war-board','war-pick','war-finish','claim'].includes(req.action))sessionStorage.setItem('premature',req.action);
  const unavailable=sessionStorage.getItem('unavailable');
  if(req.action==='war-board')return res({version:1,actorId:id,warId:42,opponentId:987,at,observed:at-500,order:'hold',summary:{wins:3,losses:0,attempts:3,measured:3,earned:6,retals:1,retalMeasured:3},
   claimed:sessionStorage.getItem('collision')?[{id:456,until:at+28000},{id:999,until:at+12000}]:[],
   rows:[456,457,458,459,460].filter(n=>n!==456||!sessionStorage.getItem('collision')).map((n,i)=>({id:n,name:'Member '+n,online:n===457,until:n===458?at+9000:unavailable&&n===456?at+45000:0,wins:n===457?(high?4:3):0,losses:0,respect:n===457?2:null,hits:1,retaliationUntil:n===456?at+120000:0}))});
  if(high&&req.action==='list'){
   const page=req.page??0;calls.push(req.mode+'-'+page);
   const candidates=Array.from({length:page===2?1:25},(_,i)=>({id:page===2?456:600+page*25+i,level:20,
    observedAt:at-1000,lastActionAt:at-(req.mode==='chain'?25:1)*86400000}));
   return res({actorId:id,mode:req.mode,at,candidates,pool:{page,total:51,recent:51,oldest:at-1000,latest:at-1000}});
  }
  if(req.action==='list')return res({actorId:id,mode:req.mode,at,candidates:[{...(preview?{}:{name:'Outside Player',lastActionStatus:'Idle'}),id:preview?777:456,observedAt:at-1000,level:20,lastActionAt:at-(req.mode==='chain'?25:1)*86400000}],pool:{page:0,total:1,recent:1,oldest:at-1000,latest:at-1000}});
  if(req.action==='war-pick'){sessionStorage.setItem('fixture-lease',String(req.target));return new Promise(()=>{});}
  return res({});
 };
}
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.FS_CHROMIUM_EXECUTABLE||undefined});
 const page=await browser.newPage({viewport:{width:360,height:780},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 page.setDefaultTimeout(7000);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('dialog',async d=>{errors.push(d.type()+' '+d.message());await d.dismiss();});
 await page.route('**/*',r=>{
  const u=new URL(r.request().url());
  if(r.request().isNavigationRequest()&&u.origin==='https://www.torn.com')return r.fulfill({contentType:'text/html',body:'<!DOCTYPE html><meta name="viewport" content="width=device-width,initial-scale=1"><main id="mainContent">Fixture</main>'+(u.pathname==='/loader.php'?'<div id="attack-root"><button class="torn-btn">Escape</button></div>':'')});
  return r.abort();
 });
 try{
  await page.goto('https://www.torn.com/index.php');
  const load=async()=>{await page.evaluate(setup);await page.addScriptTag({content:installer});};
  await page.goto('https://www.torn.com/loader.php?sid=attack&user2ID=999');
  await page.evaluate(()=>{
   document.querySelector('#attack-root').innerHTML='<div style="margin-top:320px"><span>YOU DO NOT HAVE ENOUGH ENERGY</span></div>';
  });
  await page.evaluate(()=>{sessionStorage.fixtureNow=Date.now();});
  const savedStyle=JSON.stringify({mode:'full',sticky:false,chainWarning:25});
  await page.evaluate(style=>localStorage.setItem('fs-header-display-v1:123',style),savedStyle);
  await page.evaluate(setup,'preparing');await page.addScriptTag({content:installer});
  const actions=page.locator('.fs-aa-bar:visible');
  await actions.locator('.fs-aa-next').filter({hasText:'Matched 457'}).waitFor();
  assert(await actions.locator('.fs-aa-next').isEnabled());
  const header=page.locator('#factionstaxx-status-host');
  assert.equal(await header.getAttribute('data-header-display'),'minimal');
  assert.equal(await header.locator('.fs-header-style-select').inputValue(),'minimal');
  assert.equal(await actions.locator('.fs-aa-pick-name').innerText(),'Matched 457');
  assert.match(await actions.locator('.fs-aa-next').getAttribute('aria-label'),/#457/);
  assert.doesNotMatch(await actions.locator('.fs-aa-next').innerText(),/#457|Open Next/);
  assert.equal(await actions.locator('.fs-aa-activity').innerText(),'Online');
  assert.equal(await actions.locator('.fs-aa-next').getAttribute('data-difficulty'),'unknown');
  assert.equal(await actions.locator('.fs-aa-war-count').innerText(),'3');
  assert.equal(await actions.locator('.fs-aa-pick-info').innerText(),'~12.3M BS');
  assert(await header.locator('.fs-energy-attacks').isHidden());
  await page.evaluate(()=>{document.querySelector('main').innerHTML='<div id="sidebarroot"><div class="bar_a energy_b"><span class="bar-value_t">0/150</span></div></div>';});
  await header.locator('.fs-energy-attacks').filter({hasText:'0'}).waitFor();
  assert.match(await header.locator('.fs-command-energy').getAttribute('aria-label'),/0 attacks at 25 energy/);
  await page.evaluate(()=>{document.querySelector('.bar-value_t').textContent='1000/150';});
  await header.locator('.fs-energy-attacks').filter({hasText:'40'}).waitFor();
  for(const style of ['compact','minimal']){
   await page.locator('.fs-header-style-select').selectOption(style);
   for(const width of [320,360,390,480]){
    await page.setViewportSize({width,height:800});
    await page.waitForFunction(style=>document.querySelector('#factionstaxx-status-host')?.dataset.headerDisplay===style,style);
    const drug=await page.locator('.fs-command-drug:visible').boundingBox(),energy=await page.locator('.fs-command-energy:visible').boundingBox();
    assert(drug&&energy&&drug.x===energy.x&&energy.y>=drug.y+drug.height-1&&energy.width<=80&&drug.height<=22);
    assert(await header.locator('.fs-command-energy .fs-top-value').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    assert(await actions.locator('.fs-aa-war-line').isHidden());
    assert(await actions.locator('.fs-aa-save').isHidden());
    assert(await header.locator('.fs-top-hint').isHidden());
    assert(await actions.locator('.fs-aa-pick-stat').isVisible());
    assert(await actions.locator('.fs-aa-drop').evaluate(el=>Math.abs(el.getBoundingClientRect().right-el.parentElement.getBoundingClientRect().right)<2));
    assert(await actions.locator('.fs-aa-group > button:visible').evaluateAll(a=>a.length>=3&&a.every(el=>el.getBoundingClientRect().right<=innerWidth&&el.scrollWidth<=el.clientWidth+1)));
    assert.equal(await page.locator('#factionstaxx-status-host .fs-war-list-switch').count(),0);
   }
  }
  await page.evaluate(()=>{document.querySelector('.bar-value_t').textContent='0/150';});
  await header.locator('.fs-command-energy .fs-top-value').filter({hasText:/^0\/150$/}).waitFor();
  assert.equal(await page.evaluate(()=>localStorage.getItem('fs-header-display-v1:123')),savedStyle);
  await actions.locator('.fs-aa-next').tap();
  await page.waitForURL('**/loader.php?sid=attack&user2ID=457',{timeout:1800});
  assert.equal(await page.evaluate(()=>sessionStorage.getItem('fixture-lease')),null);
  // Same tab, player and scheduled match. A new admission is mandatory.
  const checkDestination=async cached=>{
   await page.evaluate(()=>{document.querySelector('#attack-root').innerHTML='<button class="torn-btn" style="margin-top:320px">Start Fight</button>';});
   await page.evaluate(setup,'preparing');
   await page.evaluate(()=>{
    window.accessFlash=false;
    const original=window.PDA_httpGet;
    window.PDA_httpGet=async(...args)=>{
     if(args[0].endsWith('/me')&&!window.released)await new Promise(resolve=>{window.releaseMember=()=>{window.released=true;resolve();};});
     if(args[0].endsWith('/bars'))return {status:200,responseText:JSON.stringify({bars:{energy:{current:15,maximum:150,ticktime:200,interval:600,increment:5}}})};
     if(args[0].endsWith('/cooldowns'))await new Promise(resolve=>{window.finishDrug=resolve;});
     const result=await original(...args);
     if(args[0].endsWith('attack-preferences')){
      window.prefsHeld=true;
      await new Promise(resolve=>{window.finishPrefs=resolve;});
      window.prefsHeld=false;
     }
     return result;
    };
    new MutationObserver(()=>{
     const b=document.querySelector('.fs-command-fallback .fs-aa-next');
     if(b?.getClientRects().length&&/Check (access|settings)/i.test(b.textContent))window.accessFlash=true;
    }).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true});
   });
   await page.addScriptTag({content:installer});
   await page.waitForFunction(()=>!!window.releaseMember);
   if(cached){
    const hint=header.locator('.fs-command-fallback button').filter({hasText:'Matched 456'});
    await hint.waitFor({timeout:2000});
    assert(await hint.isDisabled());
    assert.equal(await actions.locator('.fs-aa-next:enabled').count(),0);
   }
   await page.evaluate(()=>window.releaseMember());
   await page.waitForFunction(()=>window.prefsHeld===true);
   const ready=actions.locator('.fs-aa-next').filter({hasText:'Matched 456'});
   if(cached){
    await ready.waitFor({timeout:3000});
    assert(await ready.isEnabled());
    assert(await page.evaluate(()=>window.prefsHeld));
   }else{
    await page.waitForTimeout(200);
    assert.equal(await ready.count(),0);
   }
   if(cached){
    await header.locator('.fs-energy-attacks').filter({hasText:'14m'}).waitFor();
    assert.equal(await header.locator('.fs-command-energy .fs-top-value').innerText(),'15/150');
    assert(await header.locator('.fs-command-energy .fs-top-value').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   }
   await page.evaluate(()=>{window.finishDrug?.();window.finishPrefs();});
   await ready.waitFor();
   assert.equal(await page.evaluate(()=>window.accessFlash),false);
   const requests=await page.evaluate(()=>calls);
   assert(requests.includes('attack-preferences'));
   assert.equal(requests.filter(x=>x==='me').length,cached?1:2);
   assert.equal(await actions.locator('.fs-aa-activity').innerText(),'Offline');
   assert.equal(requests.filter(x=>x==='/v2/faction/987/members').length,cached?0:1);
   assert.equal(await actions.locator('.fs-aa-skip').isVisible(),true);
   assert.equal(await actions.locator('.fs-aa-drop').isEnabled(),true);
   assert.equal(await page.evaluate(()=>sessionStorage.getItem('fixture-lease')),null);
  };
  await checkDestination(true);
  // A signed hint cannot authorise a revoked account or a new grant.
  await page.evaluate(()=>{sessionStorage.originalArrival=sessionStorage.getItem('fs-aa-arrival-v1');
   sessionStorage.originalPrefs=sessionStorage.getItem('fs-aa-prewar-prefs-v1');});
  await page.reload();
  await page.evaluate(setup,'preparing');
  await page.evaluate(()=>{
   const get=window.PDA_httpGet;
   window.PDA_httpGet=async(...args)=>{
    const result=await get(...args);
    if(args[0].endsWith('/me')){
     const data=JSON.parse(result.responseText);
     delete data.attackAssistantPilot;
     result.responseText=JSON.stringify(data);
    }
    return result;
   };
  });
  await page.addScriptTag({content:installer});
  await page.waitForFunction(()=>calls.includes('me')&&calls.includes('war-orders'));
  assert.equal(await actions.locator('.fs-aa-next:enabled').count(),0);
  assert.equal(await page.evaluate(()=>calls.includes('attack-preferences')),false);
  assert.equal(await page.evaluate(()=>sessionStorage.getItem('fs-aa-arrival-v1')),null);

  await page.evaluate(()=>{
   const pref='fs-aa-prewar-prefs-v1',saved=JSON.parse(sessionStorage.originalPrefs);
   const fake=JSON.parse(sessionStorage.originalArrival);
   fake.data.dest=457;fake.data.name='Tampered';
   sessionStorage.setItem('fs-aa-arrival-v1',JSON.stringify(fake));
   saved.record.revision++;sessionStorage.setItem(pref,JSON.stringify(saved));
   const key='fs-aa-matched-v1',record=JSON.parse(sessionStorage.getItem(key));
   record.board.rows[0].id=123456;sessionStorage.setItem(key,JSON.stringify(record));
  });
  await page.reload();await checkDestination(false);
  await page.evaluate(()=>{
   sessionStorage.setItem('fs-aa-arrival-v1',sessionStorage.originalArrival);
   sessionStorage.fixtureNow=Date.now()+30000;
  });
  await page.reload();await checkDestination(false);
  console.log('PASS fast matched roster reuse, tamper rejection and changed kickoff');
  await page.goto('https://www.torn.com/gym.php');
  await page.evaluate(setup,'preparing');await page.addScriptTag({content:installer});
  await page.waitForFunction(()=>document.querySelector('#factionstaxx-status-host')?.dataset.headerDisplay==='full');
  assert.equal(await header.locator('.fs-header-style-select').inputValue(),'full');
  assert(await header.locator('.fs-top-hint').isVisible());
  console.log('PASS stacked Compact and Minimal, manual navigation after low energy');
  await page.evaluate(()=>{localStorage.clear();sessionStorage.clear();});
  await page.goto('https://www.torn.com/factions.php?step=your&type=1#/war');
  await page.evaluate(()=>{document.querySelector('main').innerHTML='<section class="faction-war"><ul class="members-list"></ul></section>';});
  await page.evaluate(setup,'preparing');await page.addScriptTag({content:installer});
  const toggle=page.locator('.fs-war-list-switch:visible');
  await toggle.waitFor();
  for(const state of [true,false,true,false]){
   if(await toggle.getAttribute('aria-pressed')!==String(state))await toggle.tap();
   await page.waitForFunction(on=>document.querySelector('.faction-war')?.previousElementSibling?.getAttribute('aria-pressed')===String(on)&&!!document.querySelector('.fs-native-war-controls')===on,state);
  }
  await page.evaluate(()=>{location.hash='#/info';});
  await toggle.waitFor({state:'detached'});
  assert.deepEqual(errors,[]);
  console.log('PASS enhanced War List switch above native list, including while off');
  await page.evaluate(()=>{localStorage.clear();sessionStorage.clear();});
  await page.setViewportSize({width:390,height:780});
  await page.goto('https://www.torn.com/gym.php');
  // Simulate a visible sidebar before the slower resource request returns.
  await page.evaluate(()=>document.body.insertAdjacentHTML('afterbegin','<div id="sidebarroot"><div class="bar_test energy_test"><span class="bar-value">40 / 150</span></div></div>'));
  await page.evaluate(setup,'stacking');await page.addScriptTag({content:installer});
  const stackHost=page.locator('#factionstaxx-status-host'),stack=stackHost.locator('.fs-stack-jump');
  await stack.filter({hasText:'960 E left'}).waitFor();
  for(const style of ['compact','static']){
   await stackHost.locator('.fs-header-style-select').selectOption(style);
   for(const width of [320,360,390]){
    await page.setViewportSize({width,height:780});
    const row=stackHost.locator('.fs-combat-controls button:visible');
    assert.deepEqual(await row.allTextContents(),['960 E left','Travel','Meds','War']);
    assert(await row.evaluateAll(items=>items.every(n=>n.offsetTop===items[0].offsetTop&&n.scrollWidth<=n.clientWidth+1)));
    assert(await stackHost.locator('.fs-top-data').isHidden());
    assert(await stackHost.locator('.fs-top-hint').isHidden());
   }
  }
  await stackHost.locator('.fs-header-style-select').selectOption('full');
  assert(await stack.isHidden());assert.match(await stackHost.locator('.fs-top-data').innerText(),/960 E/);
  await stackHost.locator('.fs-header-style-select').selectOption('compact');
  await page.locator('#sidebarroot .bar-value').evaluate(el=>el.textContent='1000 / 150');
  await stack.filter({hasText:'Stacked'}).waitFor();
  await stack.tap();await page.locator('#factionstaxx-root .sx-panel:visible').waitFor();
  assert.deepEqual(errors,[]);
  console.log('PASS stacking beside Travel, Full details and target completion');
  await page.evaluate(()=>{localStorage.clear();sessionStorage.clear();});
  await page.goto('https://www.torn.com/gym.php');
  for(const phase of ['browse','preparing','stacking','busy','roster','wrong','preload','switch']){
   await page.evaluate(setup,phase);
   await page.addScriptTag({content:installer});
   const preview=page.locator('.fs-aa-bar[data-war=preview]:visible'),cycle=preview.locator('.fs-aa-next');
   if(phase==='browse'){
    await cycle.filter({hasText:'Matched 457'}).waitFor();
    const skip=preview.locator('.fs-aa-skip');
    const count=preview.locator('.fs-aa-war-count');
    assert.match(await preview.locator('.fs-aa-war-clock').innerText(),/^[12]:[0-5][0-9]$/);
    assert.match(await cycle.getAttribute('aria-label'),/Est. stats 12.3M/);
    assert.equal(await count.innerText(),'8');
    assert.match(await preview.locator('.fs-aa-drop').getAttribute('aria-label'),/8 eligible/);
    assert.match(await cycle.innerText(),/Win ~83%/);
    assert.equal(await cycle.getAttribute('data-difficulty'),'easy');
    assert.equal(await cycle.locator('.fs-aa-pick-info').innerText(),'~12.3M ✓✓');
    assert.match(await cycle.getAttribute('aria-label'),/Three consecutive wins, low FF now/);
    assert.equal(await skip.getAttribute('aria-label'),'Skip opponent #457');
    assert(await skip.locator('svg').isVisible());
    for(const width of [320,360,390]){
     await page.setViewportSize({width,height:780});
     assert(await cycle.locator('.fs-aa-label').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
     assert(await cycle.evaluate(el=>el.scrollHeight<=el.clientHeight+1&&el.querySelector('.fs-aa-pick-info').getBoundingClientRect().bottom<=el.getBoundingClientRect().bottom));
     assert(await skip.evaluate(el=>el.clientWidth>=32&&el.clientWidth<=38&&el.clientHeight>=40));
    }
    await skip.evaluate(el=>el.click());
    assert.match(await cycle.innerText(),/Matched 457/);
    await skip.tap();
    await cycle.filter({hasText:'Matched 456'}).waitFor();
    assert.equal(await count.innerText(),'7');
    assert.match(await cycle.innerText(),/~20%/);
    assert.equal(await cycle.getAttribute('data-difficulty'),'hard');
    assert.equal(await cycle.locator('.fs-aa-pick-info').innerText(),'~12.3M BS');
    assert.equal(await skip.innerText(),'Undo');
    await skip.tap();
    await cycle.filter({hasText:'Matched 457'}).waitFor();
    assert.equal(await count.innerText(),'8');
    assert(await skip.locator('svg').isVisible());
    await skip.tap();
    await cycle.filter({hasText:'Matched 456'}).waitFor();
    assert.equal(await preview.locator('.fs-aa-eligible').innerText(),'7 eligible');
    await preview.locator('.fs-aa-drop').tap();
    assert.equal(await preview.locator('.fs-aa-stats').first().innerText(),'Est. stats 12.3M');
    const forward=preview.locator('.fs-aa-page-forward'),back=preview.locator('.fs-aa-page-back');
    assert.equal(await preview.locator('.fs-aa-lineup-row:visible').first().getAttribute('data-difficulty'),'hard');
    const players=preview.locator('.fs-aa-lineup-row:visible .fs-aa-person');
    const seen=[];
    for(const range of ['1–3 of 7','4–6 of 7','7–7 of 7']){
     if(seen.length)await forward.tap();
     assert.equal(await preview.locator('.fs-aa-page-range').innerText(),range);
     seen.push(...await players.allTextContents());
     assert.match(await cycle.innerText(),/Matched 456/);
    }
    assert.deepEqual(seen,[456,461,462,463,464,465,466].map(id=>'Matched '+id+' #'+id));
    assert(await forward.isDisabled());await back.tap();
    assert.equal(await preview.locator('.fs-aa-page-range').innerText(),'4–6 of 7');
    assert.equal(await page.evaluate(()=>calls.filter(x=>x==='get-stats').length),1);
   }else if(phase==='busy'||phase==='roster'){
    const pattern=phase==='busy'?/Retry in [1-5]s/:/Roster in [1-5]s/;
    await cycle.filter({hasText:pattern}).waitFor();
    assert(await cycle.isDisabled());
    assert(!await page.evaluate(()=>calls.includes('own FF')||calls.includes('get-stats')));
    const before=await cycle.innerText();
    await page.waitForFunction(t=>document.querySelector('.fs-aa-next')?.innerText!==t,before);
    await cycle.filter({hasText:'Matched 457'}).waitFor({timeout:8500});
    assert.match(await cycle.textContent(),/Matched 457.*FF 1\.40/);
    for(const key of ['own FF','get-stats'])assert.equal(await page.evaluate(k=>calls.filter(x=>x===k).length,key),1);
   }else if(phase==='switch'||phase==='preload'){
    const bar=page.locator('.fs-aa-bar:visible');
    await bar.locator('.fs-aa-next').filter({hasText:'Chain target'}).waitFor();
    await bar.locator('.fs-aa-drop').tap();
    assert(await bar.locator('.fs-aa-war-count').isHidden());
    if(phase==='preload'){
     assert.match(await bar.locator('.fs-aa-next').innerText(),/~80%/);
     assert.equal(await bar.locator('.fs-aa-pick-info').innerText(),'~12.3M ✓✓');
     assert.equal(await bar.locator('.fs-aa-next').getAttribute('data-difficulty'),'even');
     assert.match(await bar.locator('.fs-aa-chance').first().innerText(),/Win ~80%/);
    }
    await bar.locator('.fs-aa-mode[aria-label=war]').tap();
    if(phase==='switch'){
     await cycle.filter({hasText:/FF in [0-9]+s/}).waitFor();
     assert(await cycle.isDisabled());
     assert.equal(await page.evaluate(()=>calls.filter(x=>x==='get-stats').length),1);
     await cycle.filter({hasText:'Matched 457'}).waitFor({timeout:70000});
    }else{
     await cycle.filter({hasText:'Matched 457'}).waitFor({timeout:3000});
     assert.deepEqual(await page.evaluate(()=>batch.slice().sort()),[456,457,459,460,461,777]);
     assert.equal(await page.evaluate(()=>calls.filter(x=>x==='get-stats').length),1);
    }
    assert.match(await cycle.textContent(),/Matched 457.*FF 1\.40/);
    await preview.locator('.fs-aa-drop').tap();
    await preview.locator('.fs-aa-mode[aria-label=mug]').tap();
    await bar.locator('.fs-aa-current-mode').filter({hasText:'Mug'}).waitFor();
    assert.deepEqual(await page.evaluate(()=>calls.filter(x=>x?.startsWith('select '))),['select war','select mug']);
    assert.equal(await preview.count(),0);
   }else if(phase==='wrong'){
    await cycle.filter({hasText:'Wrong FFS key'}).waitFor();
    assert(await cycle.isDisabled());
    assert(await preview.locator('.fs-aa-war-count').isHidden());
    assert(!await page.evaluate(()=>calls.includes('get-stats')));
   }else{
    await cycle.filter({hasText:'Matched 457'}).waitFor();
    assert.match(await cycle.textContent(),/Matched 457.*FF 1\.40/);
    assert.equal(await cycle.isEnabled(),true);
    assert.equal(await preview.locator('.fs-aa-war-person').innerText(),'Matched 457 #457');
    assert.equal(await preview.locator('.fs-aa-eligible').innerText(),'3 eligible');
    assert.match(await preview.locator('.fs-aa-war-detail').innerText(),/Release [12]:[0-5][0-9]/);
    await cycle.evaluate(b=>b.click());
    assert.equal(page.url(),'https://www.torn.com/gym.php');
    await preview.locator('.fs-aa-drop').tap();
    await preview.locator('.fs-aa-cycle').tap();
    await cycle.filter({hasText:'Matched 456'}).waitFor();
    const rows=preview.locator('.fs-aa-lineup-row:visible');
    assert.deepEqual(await rows.locator('.fs-aa-person').allTextContents(),['Matched 456 #456','Matched 461 #461','Matched 457 #457']);
    assert.equal(await rows.locator('.fs-aa-visit:enabled').count(),3);
    assert.match(await preview.innerText(),/Faction #987 · 6 members/);
    assert.doesNotMatch(await preview.innerText(),/preview|attacks locked/i);
    assert.match(await preview.innerText(),/Before kickoff/);
    assert.equal(await preview.locator('.fs-aa-retal:visible,.fs-aa-war-hide:visible').count(),0);
    for(const width of [320,360,390]){
     await page.setViewportSize({width,height:780});
     assert(await rows.evaluateAll(items=>items.every(x=>x.scrollWidth<=x.clientWidth+1)));
     assert(await cycle.evaluate(x=>x.scrollWidth<=x.clientWidth+1));
    }
    assert(await page.evaluate(()=>calls.includes('own FF')));
   }
   const strip=page.locator('.fs-aa-bar:visible');
   const expanded=await strip.locator('.fs-aa-menu').isVisible();
   if(!expanded){
    assert(await strip.locator('.fs-aa-war-line').isHidden());
    await strip.locator('.fs-aa-drop').tap();
   }
   const usage=page.locator('.fs-aa-bar:visible .fs-aa-usage:visible');
   assert.match(await usage.innerText(),/^API [0-9]+\/30$/);
   assert.match(await usage.getAttribute('aria-label'),/last 60 seconds/);
   if(!expanded)await strip.locator('.fs-aa-drop').tap();
   const rosters=await page.evaluate(()=>calls.filter(x=>x?.startsWith('/v2/faction/')));
   assert(rosters.length>0&&rosters.length<=(phase==='switch'?2:1)&&rosters.every(path=>path==='/v2/faction/987/members'));
   assert.deepEqual(await page.evaluate(()=>calls.filter(x=>['war-board','war-pick','war-finish','claim'].includes(x))),[]);
   assert.equal(page.url(),'https://www.torn.com/gym.php');
   assert.deepEqual(errors,[]);
   if(phase==='browse'){
    await preview.locator('.fs-aa-visit').nth(2).tap();
    await page.waitForURL('**/loader.php?sid=attack&user2ID=465',{timeout:1800});
    assert.equal(await page.evaluate(()=>sessionStorage.getItem('premature')||sessionStorage.getItem('fixture-lease')),null);
    await page.goto('https://www.torn.com/gym.php');
   }
   if(phase==='preparing'||phase==='stacking'){
    const fromRow=phase==='stacking';
    if(fromRow)await preview.locator('.fs-aa-visit').nth(1).tap();
    else {await preview.locator('.fs-aa-drop').tap();await cycle.tap();}
    await page.waitForURL('**/loader.php?sid=attack&user2ID='+(fromRow?461:456),{timeout:1800});
    assert.equal(await page.evaluate(()=>sessionStorage.getItem('premature')||sessionStorage.getItem('fixture-lease')),null);
    await page.goto('https://www.torn.com/gym.php');
   }
   console.log('PASS matched War',phase);
   await page.evaluate(()=>{localStorage.clear();sessionStorage.clear();});
   await page.reload();
  }
  await page.goto('https://www.torn.com/index.php');
  await load();
  const bar=page.locator('.fs-aa-bar:visible'),next=bar.locator('.fs-aa-next'),drop=bar.locator('.fs-aa-drop');
  await next.filter({hasText:'Win ~80%'}).waitFor();
  assert.equal(await bar.locator('.fs-aa-war-warning').innerText(),'HOLD');
  assert(await next.isEnabled());
  const retal=bar.locator('.fs-aa-retal');
  await retal.waitFor();
  assert.match(await retal.getAttribute('aria-label'),/Member 456/);
  await drop.tap();
  const lineup=bar.locator('.fs-aa-lineup-row:visible');
  assert.deepEqual(await lineup.locator('.fs-aa-person').allTextContents(),['Member 457 #457','Member 456 #456','Member 459 #459']);
  assert.equal(await lineup.locator('button:visible,a:visible').count(),0);
  assert.deepEqual(await bar.locator('.fs-aa-metric strong').allTextContents(),['3W / 0L','6.00','0.080','1']);
  assert.match(await lineup.first().innerText(),/Win ~80%/);
  assert.equal(await next.getAttribute('data-difficulty'),'even');
  assert.equal(await bar.locator('.fs-aa-war-count').innerText(),'4');
  assert.match(await drop.getAttribute('aria-label'),/4 eligible.*HOLD/);
  assert.equal(await next.getAttribute('data-strong-win'),'false');
  assert.equal(await lineup.first().getAttribute('data-strong-win'),'false');
  await bar.locator('.fs-aa-page-forward').tap();
  assert.deepEqual(await lineup.locator('.fs-aa-person').allTextContents(),['Member 460 #460']);
  await bar.locator('.fs-aa-page-back').tap();
  assert.match(await next.innerText(),/~2R/);
  assert.match(await next.getAttribute('aria-label'),/Estimated respect per attack 2.00/);
  assert.match(await lineup.first().innerText(),/~2.00 R\/attack · 0.080 R\/E/);
  const efficiency=bar.locator('button[aria-label^="efficiency"]');
  assert.equal(await efficiency.getAttribute('aria-pressed'),'true');
  await efficiency.tap();await efficiency.filter({hasText:'Off'}).waitFor();
  await efficiency.tap();await efficiency.filter({hasText:'On'}).waitFor();
  assert.match(await lineup.nth(1).innerText(),/need 3 results/);
  for(const width of [320,360,390]){
   await page.setViewportSize({width,height:780});
   assert(await lineup.evaluateAll(rows=>rows.every(row=>row.scrollWidth<=row.clientWidth+1)));
  }
  const spread=bar.locator('button[aria-label^="spread"]');
  await spread.tap();await spread.filter({hasText:'Off'}).waitFor();
  await spread.tap();await spread.filter({hasText:'On'}).waitFor();
  const released=bar.locator('.fs-aa-release-row');
  assert.equal(await released.locator('.fs-aa-person').innerText(),'Member 458');
  assert.match(await released.locator('b').innerText(),/^0:0[1-9]$/);
  const alertToggle=bar.locator('button[aria-label^="hospital"]');
  assert.equal(await alertToggle.getAttribute('aria-pressed'),'false');
  await alertToggle.tap();
  await alertToggle.filter({hasText:'On'}).waitFor();
  const fallback=bar.locator('button[aria-label^="overflow"]');
  assert.equal(await fallback.innerText(),'Auto fallback');
  await fallback.tap();await fallback.filter({hasText:'Fallback off'}).waitFor();
  await bar.locator('.fs-aa-war-hide').tap();
  await next.filter({hasText:'Offline'}).waitFor();
  assert.deepEqual(await lineup.locator('.fs-aa-person').allTextContents(),['Member 456 #456','Member 459 #459','Member 460 #460']);
  await bar.locator('.fs-aa-war-restore').tap();
  await next.filter({hasText:'Win ~80%'}).waitFor();
  await bar.getByText('Mug',{exact:true}).tap();
  await next.filter({hasText:'Outside Player'}).waitFor();
  await page.reload();await load();
  await next.filter({hasText:'Outside Player'}).waitFor();
  assert.equal(await drop.innerText(),'Mug');
  assert.equal(await next.locator('.fs-aa-activity').innerText(),'Idle');
  await drop.tap();
  const star=bar.locator('.fs-aa-star'),saved=bar.locator('.fs-aa-favourites');
  await star.tap();
  await saved.filter({hasText:'(1)'}).waitFor();
  await page.reload();await load();
  await next.filter({hasText:'Outside Player'}).waitFor();
  await drop.tap();await saved.tap();
  await bar.locator('.fs-aa-stars button').filter({hasText:'Remove #456'}).tap();
  await saved.filter({hasText:'(0)'}).waitFor();
  await saved.tap();
  const sorting=bar.locator('.fs-aa-queue-sort');
  assert.match(await sorting.innerText(),/Easy wins/);
  await sorting.tap();
  assert.match(await sorting.innerText(),/Payout/);
  await drop.tap();
  await drop.tap();await bar.locator('.fs-aa-mode').filter({hasText:'War'}).tap();
  await drop.tap();
  await fallback.filter({hasText:'Fallback off'}).waitFor();
  assert.equal(await alertToggle.getAttribute('aria-pressed'),'true');
  await fallback.tap();await fallback.filter({hasText:'Auto fallback'}).waitFor();
  await drop.tap();
  await next.filter({hasText:'Win ~80%'}).waitFor();
  const start=Date.now();
  await next.tap();
  await page.waitForURL('**/loader.php?sid=attack&user2ID=457',{timeout:1500});
  assert.equal(await page.evaluate(()=>sessionStorage.getItem('fixture-lease')),'457');
  console.log('Navigation with a stalled reservation (ms)',Date.now()-start);
  await load();
  await next.filter({hasText:'Fighting'}).waitFor();
  assert.equal(await header.getAttribute('data-header-display'),'minimal');
  assert(await next.isDisabled());assert(await retal.isHidden());
  await next.filter({hasText:'Member 456'}).waitFor();
  assert(await drop.isDisabled());
  assert.equal(await bar.locator('.fs-aa-skip:visible,.fs-aa-targets:visible,.fs-aa-save:visible').count(),0);
  assert.equal(await page.evaluate(()=>calls.includes('war-pick')),false);
  assert.match(await bar.locator('.fs-aa-war-detail').innerText(),/Hospitalise/);
  const boards=await page.evaluate(()=>calls.filter(x=>x==='war-board').length);
  await page.evaluate(()=>{localStorage.removeItem('staxx-torn-api-budget-v1');document.querySelector('#attack-root').innerHTML='<div>The fight is over. <a href="/loader.php?sid=attackLog&ID=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa">View Log</a></div>';});
  await next.filter({hasText:'Offline'}).waitFor();
  await page.waitForFunction(()=>calls.includes('war-finish'));
  await page.waitForFunction(n=>calls.filter(x=>x==='war-board').length===n+1,boards,{timeout:5000});
  assert(await drop.isEnabled());
  assert(await bar.locator('.fs-aa-skip').isVisible());
  assert(await next.isEnabled());
  await page.waitForFunction(()=>JSON.parse(sessionStorage.getItem('fs-aa-results-v1-123'))?.rows[0]?.target===457);
  assert.equal(await page.evaluate(()=>calls.filter(x=>x==='history-read').length),1);
  console.log('PASS automatic personal results after a confirmed finish');
  await retal.tap();
  await page.waitForURL('**/loader.php?sid=attack&user2ID=456',{timeout:1500});
  assert.equal(await page.evaluate(()=>sessionStorage.getItem('fixture-lease')),'456');
  await page.evaluate(()=>{
   sessionStorage.setItem('unavailable','1');
   document.querySelector('#attack-root').innerHTML='<button class="torn-btn" style="margin-top:320px">Start Fight</button>';
  });
  await load();
  await drop.tap();
  await bar.locator('.fs-aa-war-conflict').filter({hasText:'#456 · In hospital'}).waitFor();
  await next.filter({hasText:'Switch target'}).waitFor();
  assert.equal(await page.evaluate(()=>calls.includes('war-pick')),false);
  assert.ok(page.url().endsWith('user2ID=456'));
  console.log('PASS unsuitable target warning with no automatic switch');
  await page.reload();
  await page.evaluate(()=>{
   sessionStorage.removeItem('unavailable');
   sessionStorage.setItem('collision','1');
   document.querySelector('#attack-root').innerHTML='<button class="torn-btn" style="margin-top:320px">Start Fight</button>';
  });
  await load();
  await drop.tap();
  await bar.locator('.fs-aa-war-conflict').filter({hasText:'Teammate reserved #456'}).waitFor();
  await next.filter({hasText:'Switch target'}).waitFor();
  assert.match(await next.innerText(),/Member 459/);
  const h=bar.locator('.fs-aa-lease');
  assert.equal(await h.count(),2);
  assert.match(await h.first().innerText(),/#999 · [0-9]+s/);
  const before=await h.last().innerText();
  await page.waitForFunction(old=>document.querySelectorAll('.fs-aa-lease')[1]?.innerText!==old,before);
  assert.match(await h.last().innerText(),/#456 · [0-9]+s/);
  await drop.tap();
  assert.equal(await page.evaluate(()=>calls.includes('war-pick')),false);
  assert.ok(page.url().endsWith('user2ID=456'));
  await next.tap();
  await page.waitForURL('**/loader.php?sid=attack&user2ID=459',{timeout:1500});
  assert.equal(await page.evaluate(()=>sessionStorage.getItem('fixture-lease')),'459');
  console.log('PASS destination reservation warning and one manual switch');
  assert.deepEqual(errors,[]);
  await page.evaluate(()=>{localStorage.clear();sessionStorage.clear();});
  await page.goto('https://www.torn.com/index.php');
  await page.evaluate(setup,true);await page.addScriptTag({content:installer});
  await next.filter({hasText:'Win ~83%'}).waitFor();
  assert.match(await next.innerText(),/⚠/);
  assert.match(await next.getAttribute('aria-label'),/at least twice yours/);
  assert.equal(await next.getAttribute('data-strong-win'),'true');
  assert.equal(await bar.locator('.fs-aa-lineup-row').first().getAttribute('data-strong-win'),'true');
  await bar.locator('.fs-aa-skip').tap();
  await next.filter({hasText:'Offline'}).waitFor();
  assert.equal(await next.getAttribute('data-strong-win'),'false');
  assert.equal(await page.evaluate(()=>calls.includes('war-pick')),false);
  for(const mode of ['War','Chain','Mug']){
   if(mode!=='War'){
    await bar.getByText(mode,{exact:true}).first().tap();
    await next.filter({hasText:/Chain target|Mug target/}).waitFor();
   }
   await drop.tap();
   await bar.locator('.fs-aa-lineup-row:visible .fs-aa-estimate').first().filter({hasText:'FF 2.25'}).waitFor();
   console.log('PASS',mode,'FF 2.25',await next.innerText());
  }
  assert.equal(await page.evaluate(()=>calls.filter(x=>x==='history-read').length),0);
  for(const mode of ['chain','mug']){
   assert.deepEqual(await page.evaluate(m=>calls.filter(x=>x?.startsWith(m+'-')),mode),[mode+'-0',mode+'-1',mode+'-2']);
  }
  console.log('PASS later batches found a personal match on page three');
  await bar.locator('.fs-aa-results').tap();
  await bar.locator('.fs-aa-result').filter({hasText:'Mugged'}).waitFor();
  await bar.locator('.fs-aa-queue-overview').filter({hasText:'1 on cooldown'}).waitFor();
  console.log('PASS history + cooldown',await bar.locator('.fs-aa-history').innerText());
  const option=bar.locator('.fs-aa-cooldown');
  assert.match(await option.innerText(),/24h/);
  await option.tap();await option.filter({hasText:'48h'}).waitFor();
  await option.tap();await option.filter({hasText:'Off'}).waitFor();
  await next.filter({hasText:/Chain target|Mug target/}).waitFor();
  assert.deepEqual(errors,[]);
  console.log('PASS War kickoff, advisory Hold, Mug across reload, zero energy, manual open, active fight, finish and backup');
 }catch(e){console.log(errors,await page.evaluate(()=>[window.calls,document.querySelector('#factionstaxx-status-host')?.innerText?.slice(0,300)]));throw e;}
 finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
