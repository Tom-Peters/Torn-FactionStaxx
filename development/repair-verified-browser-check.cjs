'use strict';
// Offline compact installers. Simulated visibility and an ordinary member session.
// No saved account, real network, background collector or native game controls.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const url='https://www.torn.com/index.php';
const limits={resume:500,settings:200,home:200};
function compare(rows,key){
 const limit=limits[key];
 assert.ok(limit);
 const [before,after]=rows.map(samples=>{
  assert.equal(samples.length,20);
  const values=samples.map(s=>s[key]).sort((a,b)=>a-b);
  assert.ok(values.every(n=>Number.isFinite(n)&&n>0),'Invalid '+key+' sample');
  return {median:values[9],p95:values[18],overLimit:values.filter(n=>n>limit).length};
 });
 const delta=after.p95-before.p95;
 return {before,after,delta,reviewSlowdown:delta>0,limit,pass:after.p95<=limit};
}
module.exports={compare};
function fixture(scenario){
 const review=scenario==='review-leader'||scenario==='review-member';
 const contest=review||scenario==='back-stack'||scenario==='workspace-resume'||scenario==='contest'||scenario==='recovery',watch=scenario==='watchlist';
 const id=123,key='abcdefghijklmnop',token='a'.repeat(64);
 const member={id,name:'Fixture Member',groups:['member'],permissions:['personal','status_bar'],
  war:{phase:'training',warId:null},collectionEnabled:false,competitionsEnabled:false};
 if(contest){
  member.permissions.push('leaderboard','stats_sync');
  member.competitionsEnabled=member.collectionEnabled=true;
 }
 if(review){
  localStorage.setItem('factionstaxx-pinned-tools-v1:57819:123',JSON.stringify(['competitions']));
  if(scenario==='review-leader'){member.groups=['leadership'];member.permissions.push('reports','targets');}
 }
 const list=watch?{version:1,faction:57819,revision:7,limit:10,retentionDays:30,
  entries:[{factionId:123,tags:['war'],note:'before'}]}:null;
 if(watch){
  member.groups=['leadership'];
  member.permissions.push('war','stats_all','activity_all','reports','review','targets','orders','manage_faction');
  localStorage.setItem('factionstaxx-pinned-tools-v1:57819:123',JSON.stringify(['manage_faction']));
 }
 // Seed only the first document. Later installs must retain real storage.
 if(!sessionStorage.getItem('fixture-started')){
  sessionStorage.setItem('fixture-started','1');
  localStorage.setItem('factionstaxx-consent-'+id,'factionstaxx-2026-11-v2');
  for(const purpose of ['gym','resource','activity'])localStorage.setItem('factionstaxx-'+purpose+'-consent-'+id,'0');
  if(contest)localStorage.setItem('factionstaxx-gym-consent-'+id,'1');
 }
 window.GM_getValue=(k,d)=>k==='factionstaxx-browser-api-key-v1'?key:d;
 window.GM_setValue=window.GM_deleteValue=()=>{};
 const calls=window.mockCalls=[];
 window.mockHttpCount=()=>performance.getEntriesByType('resource').filter(e=>e.name.startsWith('https://api.torn.com/')).length;
 window.GM_xmlhttpRequest=opts=>queueMicrotask(()=>{
  const u=new URL(opts.url),route=u.pathname.replace('/v3/faction/','');
  calls.push([opts.method,route]);
  let data,status=200;
  if(u.origin==='https://api.torn.com'&&opts.method==='GET'){
   data=u.pathname.endsWith('/basic')?{profile:{id,name:member.name}}:u.pathname.endsWith('/faction')?
    {faction:{id:57819,position:'Member'}}:{energy:{current:100,maximum:150},cooldowns:{drug:0,medical:0,booster:0}};
  }else if(u.origin==='https://corestaxx.tom-peters.workers.dev'&&u.pathname.startsWith('/v3/faction/')){
   if(route==='session'&&opts.method==='PUT'&&opts.headers.Authorization==='ApiKey '+key){
    data={...member,...(contest?{gymStandingsPending:true}:{}),token,expires:Date.now()+1200000};
   }else if(watch&&route==='faction-watchlist'&&opts.method==='PUT'&&opts.headers.Authorization==='Bearer '+token){
    const body=JSON.parse(opts.data);
    if(body.expectedRevision!==list.revision||body.action!=='edit'||body.factionId!==123)throw Error('Unexpected watchlist write');
    if(list.revision===7){
     // A second editor won the race before this request arrived.
     list.revision++;list.entries[0].note='first edit';status=409;data={error:'conflict'};
    }else{
     // Accept the deliberate retry, then drop its acknowledgement.
     list.revision++;list.entries[0].note=body.note;return opts.onerror({status:0});
    }
   }else if(opts.method==='GET'&&opts.headers.Authorization==='Bearer '+token){
    // Keep collection current so the five-minute identity check tests
    // session reuse independently of the deferred Gym sync timer.
    if(route==='me'&&scenario==='workspace-resume')data={...member,syncHealth:{at:Date.now()},gymSyncHealth:{at:Date.now()}};
    else if(route==='me')data=member;
    else if(['expiry','recovery'].includes(scenario)&&route==='discord-personal'){
     data=u.search==='?view=report'?{linked:true,available:true,optedIn:scenario==='recovery'?'unknown':true,revision:3}:
      {linked:true,enabled:true,resourceRemindersAvailable:false,revision:1};
    }
    else if(watch&&route==='admin')data={access:'leadership',effectivePhase:'training',members:[]};
    else if(watch&&route==='faction-watchlist')data={record:list};
    else if(watch&&route==='faction-watchlist-intelligence')data={version:1,faction:list.faction,
     revision:list.revision,asOf:Date.now(),entries:[{factionId:123,sources:['manual']}]};
    else if(watch&&route==='faction-watchlist-audit'&&u.search==='?limit=20'){status=403;data={error:'denied'};}
    else if(contest&&['competition-home','competitions'].includes(route)){
     const competitionId='c'.repeat(32),mine={id,name:member.name,rank:1,score:125};
     data={competitions:[{id:competitionId,metric:'gym_energy',mode:'standard',status:'active',practice:true,title:'Fixture Gym'}],
      history:[],standings:{competitionId,asOf:Date.now(),mine,rankings:scenario==='recovery'?'unsupported':[mine],unrankedCount:0}};
     if(review&&route==='competitions'){
      data.manage=true;
      data.deliveryIssues=[{competition:competitionId,title:'Fixture notice',eventKey:'manual:123',state:'uncertain',updatedAt:Date.now()}];
     }
    }
    else{status=503;data={error:'offline fixture'};}
   }else throw Error('Unexpected member request '+route);
  }else throw Error('Unexpected fixture request '+u.origin);
  const respond=()=>opts.onload({status,responseText:JSON.stringify(data)});
  if(scenario==='sticky-gym'&&route==='session')window.finishSession=respond;
  else respond();
 });
 window.visibility=hidden=>{
  Object.defineProperties(document,{hidden:{configurable:true,value:hidden},
   visibilityState:{configurable:true,value:hidden?'hidden':'visible'}});
  document.dispatchEvent(new Event('visibilitychange'));
 };
 window.control=selector=>{
  const buttons=[...document.querySelectorAll(selector)].filter(b=>b.getClientRects().length);
  const b=buttons[0],r=b?.getBoundingClientRect();
  if(buttons.length!==1||b.disabled||b.matches(':disabled,[aria-disabled=true]')||
    !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))throw Error('Unavailable control '+selector);
  return b;
 };
 window.launcher=()=>{
  const host=document.querySelector('#factionstaxx-status-host');
  if(!host?.innerText.includes('Peacetime')||host.dataset.localOnly==='true')throw Error('Missing verified status');
  return control('#factionstaxx-status-host button[aria-label="Open FactionStaxx"]');
 };
 window.frame=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve()));
}
async function prepare(browser,installer,errors,scenario=null){
 const gym=scenario==='sticky-gym',target=gym?'https://www.torn.com/gym.php':url;
 const page=await browser.newPage({viewport:{width:390,height:850},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{
  const request=r.request(),u=new URL(request.url());
  if(request.isNavigationRequest()&&request.url()===target)return r.fulfill({contentType:'text/html',
   body:gym?'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><body style="margin:0"><header id="headerroot" style="position:fixed;top:0;height:48px;width:100%;z-index:600;background:#222">Offline header</header><div style="height:128px"></div><main id="mainContent" style="min-height:3600px"><div id="gymroot">Offline Gym</div></main>':
    '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><main id="mainContent">Offline</main>'});
  if(u.origin==='https://api.torn.com'&&['GET','OPTIONS'].includes(request.method())){
   const data=u.pathname.endsWith('/basic')?{profile:{id:123,name:'Fixture Member'}}:u.pathname.endsWith('/faction')?
    {faction:{id:57819,position:'Member'}}:{energy:{current:100,maximum:150},cooldowns:{drug:0,medical:0,booster:0}};
   return r.fulfill({json:data,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Authorization, Accept, Content-Type'}});
  }
  errors.push('Unexpected browser request '+u.origin+u.pathname);return r.abort();
 });
 await page.addInitScript(fixture,scenario);
 await page.goto(target);
 if(scenario==='back-stack'||scenario==='workspace-resume')await page.evaluate(()=>{
  history.replaceState({native:'prior'},'','?fixture=prior#/previous');
  history.pushState({native:'original'},'','?fixture=one#/original');
 });
 await page.evaluate(()=>{
  const observer=new MutationObserver(()=>{
   const host=document.querySelector('#factionstaxx-status-host');
   if(!host?.innerText.includes('Peacetime'))return;
   observer.disconnect();
   requestAnimationFrame(()=>{launcher();window.verifiedAt=performance.now()-window.started;});
  });
  observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true});
 });
 await page.addScriptTag({content:'window.started=performance.now();\n'+installer});
 if(gym){
  await page.waitForFunction(()=>typeof window.finishSession==='function',{},{timeout:6000});
  await page.evaluate(()=>{control('[data-fs-local-bar] button');window.finishSession();});
 }
 await page.waitForFunction(()=>window.mockCalls.some(([m,r])=>m==='PUT'&&r==='session')&&
  Number.isFinite(window.verifiedAt));
 if(gym)return page;
 await page.evaluate(async()=>{await frame();launcher().click();});
 if(scenario)return page;
 await page.locator('.fs-settings-button').click();
 await page.locator('.fs-settings-jump button[aria-label="Account & connection"]').click();
 await page.locator('#fs-account-settings').getByText(/Server verified · member/).waitFor();
 await page.keyboard.press('Escape');
 await page.locator('.fs-settings-jump button[aria-label="Account & connection"]').waitFor();
 await page.keyboard.press('Escape');
 await page.locator('.fs-ui-home-action').first().waitFor();
 await page.keyboard.press('Escape');
 await page.waitForURL(url);
 return page;
}
async function journey(){
 const startCalls=mockCalls.length,priorHttp=mockHttpCount();
 visibility(true);
 await frame();
 const start=performance.now();
 visibility(false);
 await frame();
 const open=launcher();
 const resume=performance.now()-start;
 open.click();
 await frame();
 const settingsButton=control('.fs-settings-button');
 control('.fs-ui-home-action[aria-label="Open Action Centre"]');
 const toSettings=performance.now();
 settingsButton.click();
 const settingsHandler=performance.now()-toSettings;
 await frame();
 control('.fs-settings-jump button[aria-label="Account & connection"]');
 const back=control('button[aria-label="Back within FactionStaxx"]');
 const settings=performance.now()-toSettings;
 const toHome=performance.now();
 back.click();
 const homeHandler=performance.now()-toHome;
 await frame();
 if(document.querySelector('#fs-account-settings')?.getClientRects().length)throw Error('Settings still visible');
 control('.fs-ui-home-action[aria-label="Open Action Centre"]');
 control('.fs-settings-button');
 const home=performance.now()-toHome;
 control('button[aria-label="Close FactionStaxx"]').click();
 await frame();
 launcher();
 return {resume,settings,settingsHandler,home,homeHandler,http:mockHttpCount()-priorHttp,mocks:mockCalls.slice(startCalls)};
}
// These exercise actual compact code in a mocked browser. Android hardware
// Back, touch and WebView frame times remain separate device checks.
async function checkBackStack(browser,installer,errors){
 const page=await prepare(browser,installer,errors,'back-stack');
 try{
  page.setDefaultTimeout(6000);
  const panel=page.locator('#factionstaxx-root'),child=page.locator('.fs-comp-workspace');
  const marker=page.url(),depth=await page.evaluate(()=>history.length);
  assert.match(marker,/\?fixture=one&__factionstaxx_ui=[^#]+#\/original$/);
  await page.locator('.fs-ui-direct-tool[data-feature="competitions"]').tap();
  await child.waitFor();
  await page.getByRole('button',{name:'All tools',exact:true}).tap();
  const tools=page.locator('.fs-ui-overlay');
  await tools.waitFor();
  await page.goBack();
  await tools.waitFor({state:'detached'});
  await child.waitFor();
  assert.equal(page.url(),marker);
  await page.goBack();
  await page.locator('.fs-ui-home-action').first().waitFor();
  assert.equal(await panel.getAttribute('data-open'),'true');
  assert.equal(page.url(),marker);
  assert.equal(await page.evaluate(()=>history.length),depth);
  await page.goBack();
  await page.waitForURL(url+'?fixture=one#/original');
  assert.equal(await panel.getAttribute('data-open'),'false');
  assert.deepEqual(await page.evaluate(()=>history.state),{native:'original'});
  await page.goBack();
  await page.waitForURL(url+'?fixture=prior#/previous');
  assert.deepEqual(await page.evaluate(()=>history.state),{native:'prior'});
  assert.equal(await panel.getAttribute('data-open'),'false');
  assert.deepEqual(errors,[]);
  console.log('PASS compact browser Back through Tools, child, Home, native URL and prior page state');
 }finally{await page.close();}
}

// A foreground identity check can keep the same token but advance the
// connection epoch. The following suspension must still own its route.
async function checkWorkspaceResume(browser,installer,errors){
 const page=await prepare(browser,installer,errors,'workspace-resume');
 try{
  page.setDefaultTimeout(6000);
  const marker=page.url(),panel=page.locator('#factionstaxx-root');
  const child=page.locator('.fs-comp-workspace');
  const back=page.getByRole('button',{name:'Back within FactionStaxx',exact:true});
  const count=route=>page.evaluate(route=>mockCalls.filter(([m,r])=>m==='GET'&&r===route).length,route);
  const actions=page.getByRole('region',{name:'Action Centre',exact:true});
  await page.getByRole('button',{name:'Open Action Centre',exact:true}).tap();
  await actions.waitFor();
  for(let i=0;i<2;i++){
   await page.evaluate(async()=>{visibility(true);await frame();visibility(true);});
   assert.equal(await page.locator('.fs-ui-overlay').count(),0);
   await page.evaluate(async()=>{visibility(false);await frame();visibility(false);});
   await actions.waitFor();
   assert.equal(await actions.count(),1);
   assert.equal(page.url(),marker);
  }
  await page.keyboard.press('Escape');
  await actions.waitFor({state:'detached'});
  await page.locator('.fs-ui-direct-tool[data-feature="competitions"]').tap();
  await child.waitFor();
  const reads=await count('competitions');
  await page.evaluate(async()=>{
   visibility(true);await frame();visibility(true);await frame();
   if(document.querySelector('.fs-comp-workspace'))throw Error('Protected view survived suspension');
   visibility(false);await frame();
  });
  await child.waitFor();
  await page.evaluate(async()=>{visibility(false);await frame();await frame();});
  await child.waitFor();
  assert.equal(await count('competitions'),reads+1,'Duplicate visibility triggered another read');
  await page.locator('.fs-settings-button').tap();
  await page.locator('.fs-settings-jump button[aria-label="Account & connection"]').tap();
  const account=page.locator('#fs-account-settings[data-fs-settings-category="account"] .fs-settings-back');
  const me=await count('me');
  await page.evaluate(async()=>{
   visibility(true);await frame();
   const now=Date.now;
   Date.now=()=>now()+301000;
   visibility(false);
  });
  await page.waitForFunction(n=>mockCalls.filter(([m,r])=>m==='GET'&&r==='me').length>n,me);
  await page.locator('#fs-account-settings').getByText(/Server verified · member/).waitFor();
  await account.waitFor();
  await page.evaluate(async()=>{await frame();await frame();visibility(true);await frame();visibility(false);});
  await account.waitFor();
  assert.equal(await panel.getAttribute('data-open'),'true');
  assert.equal(page.url(),marker);
  await account.tap();
  await back.tap();
  await child.waitFor();
  await page.getByRole('button',{name:'All tools',exact:true}).tap();
  await page.locator('.fs-ui-overlay').getByRole('button',{name:'Close',exact:true}).tap();
  await child.waitFor();
  await back.tap();
  await page.locator('.fs-ui-home-action').first().waitFor();
  assert.equal(page.url(),marker);
  await back.tap();
  await page.waitForURL(url+'?fixture=one#/original');
  assert.deepEqual(await page.evaluate(()=>history.state),{native:'original'});
  assert.deepEqual(await page.evaluate(()=>mockCalls.filter(([m])=>m!=='GET')),[['PUT','session']]);
  assert.deepEqual(errors,[]);
  console.log('PASS duplicate visibility, verified refresh, second resume and in-panel touch Back');
 }finally{await page.close();}
}

// Advance the fixture clock, then suspend a second time while /me is
// deliberately held. No private workspace should paint during the handoff.
async function checkInterruptedRefresh(browser,installer,errors,scenario){
 const page=await prepare(browser,installer,errors,'workspace-resume');
 try{
  page.setDefaultTimeout(8000);
  const account=page.locator('#fs-account-settings[data-fs-settings-category="account"] .fs-settings-back:visible');
  await page.locator('.fs-settings-button').tap();
  await page.locator('.fs-settings-jump button[aria-label="Account & connection"]').tap();
  await account.waitFor();
  await page.evaluate(async scenario=>{
   const gm=window.GM_xmlhttpRequest,now=Date.now;
   window.GM_xmlhttpRequest=opts=>{
    if(!window.releaseAccess&&new URL(opts.url).pathname.endsWith('/me')){
     const done=opts.onload;
     opts.onload=response=>{
      window.releaseAccess=()=>{
       if(scenario==='permissions'){
        const member=JSON.parse(response.responseText);
        member.permissions=member.permissions.filter(p=>p!=='leaderboard');
        response.responseText=JSON.stringify(member);
       }
       done(response);
      };
     };
    }
    gm(opts);
   };
   Date.now=()=>now()+301000;
   visibility(true);await frame();visibility(false);
  },scenario);
  await page.waitForFunction(()=>typeof window.releaseAccess==='function');
  await page.evaluate(async scenario=>{
   visibility(true);await frame();
   if(scenario==='foreground'){visibility(false);await frame();}
  },scenario);
  assert.equal(await account.count(),0);
  await page.evaluate(async scenario=>{
   releaseAccess();await frame();await frame();
   if(scenario!=='foreground')visibility(false);
  },scenario);
  if(scenario==='permissions'){
   await page.locator('.fs-ui-home-action').first().waitFor();
   assert.equal(await account.count(),0);
  }else{
   await account.waitFor();
   await account.tap();
   await page.locator('.fs-settings-jump button[aria-label="Account & connection"]').waitFor();
  }
 }finally{await page.close();}
}
async function checkStaleIdentity(browser,installer,errors){
 const page=await prepare(browser,installer,errors,'workspace-resume');
 try{
  await page.evaluate(()=>{
   const key='factionstaxx-recognition-v1',saved=JSON.parse(sessionStorage.getItem(key));
   saved.at-=301000;sessionStorage.setItem(key,JSON.stringify(saved));
  });
  await page.goto(url);
  await page.addScriptTag({content:installer});
  await page.waitForFunction(()=>{
   const saved=JSON.parse(sessionStorage.getItem('factionstaxx-recognition-v1'));
   return saved?.member&&Date.now()-saved.at<10000;
  },null,{timeout:8000});
  await page.evaluate(async()=>{await frame();await frame();});
  const calls=await page.evaluate(()=>mockCalls.filter(([,r])=>r==='me'||r==='session'));
  assert.deepEqual(calls,[['GET','me']],'A confirmed resume must not repeat the access exchange');
 }finally{await page.close();}
}
async function checkStickyGym(browser,installer,errors){
 const page=await prepare(browser,installer,errors,'sticky-gym');
 try{
  page.setDefaultTimeout(6000);
  const host=page.locator('#factionstaxx-status-host');
  const sticky=async offset=>page.waitForFunction(expected=>{
   const bar=document.querySelector('#factionstaxx-status-host');
   return bar&&getComputedStyle(bar).position==='sticky'&&parseFloat(getComputedStyle(bar).top)===expected;
  },offset);
  await sticky(48);
  const result=await page.evaluate(async()=>{
   const bar=document.querySelector('#factionstaxx-status-host');
   const boundary=Math.round(bar.getBoundingClientRect().top+scrollY-48);
   if(boundary<16)throw Error('Missing approach to sticky boundary');
   const sample=async y=>{
    window.scrollTo(0,y);
    await frame();await frame();
    const rect=bar.getBoundingClientRect();
    if(Math.abs(scrollY-y)>1)throw Error('Scroll jump '+y+' to '+scrollY);
    if(Math.abs(rect.top-Math.max(48,boundary+48-y))>2)throw Error('Unexpected sticky top '+rect.top+' at '+y);
    if(document.querySelectorAll('#factionstaxx-status-host').length!==1)throw Error('Duplicate bar');
    if(document.elementFromPoint(25,20)?.id!=='headerroot')throw Error('Native header obstructed');
    launcher();
    return rect.height;
   };
   const heights=[];
   for(let d=-12;d<=12;d++)heights.push(await sample(boundary+d));
   for(let d=12;d>=-12;d--)heights.push(await sample(boundary+d));
   await sample(boundary+80);
   const rest=scrollY;
   for(let n=0;n<12;n++){await frame();if(scrollY!==rest)throw Error('Movement after stopping');}
   return {samples:heights.length,drift:Math.max(...heights)-Math.min(...heights)};
  });
  assert.ok(result.drift<=2,'Bar height drift: '+result.drift);
  await host.getByRole('button',{name:'Open FactionStaxx',exact:true}).tap();
  await page.locator('.fs-settings-button').tap();
  await page.locator('.fs-settings-jump button[aria-label="Account & connection"]').tap();
  await page.locator('.fs-settings-back').tap();
  await page.getByRole('button',{name:'Close FactionStaxx',exact:true}).tap();
  await page.waitForURL('https://www.torn.com/gym.php');
  await page.setViewportSize({width:850,height:390});
  await page.evaluate(()=>{
   const old=document.querySelector('#headerroot'),replacement=old.cloneNode(true);
   replacement.style.height='56px';
   old.replaceWith(replacement);
  });
  await page.setViewportSize({width:390,height:850});
  await sticky(56);
  for(let i=0;i<2;i++){
   await page.evaluate(async()=>{visibility(true);await frame();visibility(false);await frame();await frame();});
   await sticky(56);
   await page.evaluate(()=>{launcher();});
   assert.equal(await host.count(),1);
  }
  assert.deepEqual(await page.evaluate(()=>mockCalls.filter(([method])=>method!=='GET')),[['PUT','session']]);
  assert.deepEqual(errors,[]);
  console.log('PASS compact Gym slow scroll, stop, Settings taps, rotation, header replacement and two resumes',result);
 }finally{await page.close();}
}

async function checkStandings(browser,installer,errors){
 const page=await prepare(browser,installer,errors,'contest');
 try{
  await page.locator('.fs-ui-direct-tool[data-feature="competitions"]').click({timeout:5000});
  const view=page.locator('.fs-comp-workspace');
  await view.locator('.fs-comp-rank-list [data-mine=true]').waitFor({timeout:5000});
  assert.match(await view.innerText(),/125/);
  assert.match(await view.innerText(),/Score refresh unconfirmed/);
  assert.equal(await view.getByRole('button',{name:'Sync my gym logs'}).count(),1);
  const calls=await page.evaluate(()=>mockCalls);
  assert.deepEqual(calls.filter(([m])=>m!=='GET'),[['PUT','session']]);
  assert.equal(calls.filter(([,r])=>r==='competitions').length,1);
  assert.deepEqual(errors,[]);
  console.log('Ranked gym member retains the pending warning after access refresh');
 }finally{await page.close();}
}
async function checkDeliveryReview(browser,installer,errors,scenario){
 const page=await prepare(browser,installer,errors,scenario);
 try{
  page.setDefaultTimeout(7000);
  const prompts=[];
  page.on('dialog',async dialog=>{prompts.push([dialog.type(),dialog.message()]);await dialog.dismiss();});
  await page.getByRole('group',{name:'Pinned tools'}).locator('[data-feature="competitions"]').click();
  const view=page.locator('.fs-comp-workspace');
  await view.locator('.fs-comp-rank-list').waitFor();
  const choices=view.getByLabel('More competition views');
  if(scenario==='review-leader'){
   await choices.selectOption('delivery');
   await view.getByText('Discord delivery review',{exact:true}).waitFor();
   assert.match(await view.innerText(),/Fixture notice/);
   assert.match(await view.innerText(),/manual:123 \/ uncertain/);
   for(const name of ['Retry','Skip'])await view.getByRole('button',{name,exact:true}).click();
   assert.deepEqual(prompts.map(([type])=>type),['confirm','confirm']);
   assert.match(prompts[0][1],/checked Discord/);
   assert.match(prompts[1][1],/without sending/);
   assert.match(await view.innerText(),/manual:123 \/ uncertain/);
  }else{
   // A stale management response cannot grant a member management access.
   assert.equal(await view.locator('option[value="delivery"]').count(),0);
   assert.doesNotMatch(await view.innerText(),/Fixture notice|manual:123|Discord delivery review/);
   assert.equal(await view.getByRole('button',{name:/^(Retry|Skip)$/}).count(),0);
  }
  await page.evaluate(()=>frame());
  const calls=await page.evaluate(()=>mockCalls);
  assert.deepEqual(calls.filter(([m])=>m!=='GET'),[['PUT','session']]);
  assert.deepEqual(calls.filter(([,r])=>r==='competitions'),[['GET','competitions']]);
  assert.deepEqual(errors,[]);
  console.log('PASS compact delivery review',scenario,'declined',prompts.length,'no competition write');
 }finally{await page.close();}
}
async function checkRecoveryContract(browser,installer,errors){
 const page=await prepare(browser,installer,errors,'recovery');
 try{
  page.setDefaultTimeout(5000);
  await page.locator('.fs-ui-direct-tool[data-feature="competitions"]').click();
  const view=page.locator('.fs-comp-workspace');
  await view.getByText('Leaderboard unavailable',{exact:true}).waitFor();
  assert.equal(await view.locator('.fs-comp-rank-list').count(),0);
  await page.locator('.fs-settings-button').click();
  await page.locator('.fs-settings-jump button[aria-label="Notifications & Discord"]').click();
  await page.getByText('Manage Discord notifications',{exact:true}).click();
  await page.getByText('Personal reports are not available on this backend yet.',{exact:true}).waitFor();
  assert.equal(await page.getByRole('button',{name:'Save report preference'}).count(),0);
  assert.deepEqual(await page.evaluate(()=>mockCalls.filter(([m])=>m!=='GET')),[['PUT','session']]);
  assert.deepEqual(errors,[]);
  console.log('PASS incompatible report and leaderboard responses fail safely without provider writes');
 }finally{await page.close();}
}
async function checkPrivateExpiry(browser,installer,errors){
 const page=await prepare(browser,installer,errors,'expiry');
 try{
  page.setDefaultTimeout(5000);
  await page.locator('.fs-settings-button').click();
  await page.locator('.fs-settings-jump button[aria-label="Notifications & Discord"]').click();
  await page.getByText('Manage Discord notifications',{exact:true}).click();
  const privateRow=page.getByText('Unlink Discord',{exact:true});
  const report=page.getByRole('switch',{name:/Receive my daily report/});
  await report.waitFor();
  assert.ok(await report.isChecked());
  await page.evaluate(()=>visibility(true));
  assert.equal(await privateRow.count(),0);
  await page.evaluate(()=>visibility(false));
  await report.waitFor();
  assert.ok(await report.isChecked());
  assert.equal(await privateRow.count(),1);
  // Advance only this disposable page's wall clock beyond the 20-minute grant.
  await page.evaluate(()=>{const expired=Date.now()+1210000;Date.now=()=>expired;});
  await privateRow.waitFor({state:'detached',timeout:3500});
  assert.equal(await page.getByText('Receive my daily report',{exact:true}).count(),0);
  const calls=await page.evaluate(()=>mockCalls.filter(([,route])=>route==='discord-personal'));
  assert.deepEqual(calls,Array.from({length:4},()=>['GET','discord-personal']));
  assert.deepEqual(errors,[]);
  console.log('PASS private settings cleared on suspension, restored by read and removed on expiry');
 }finally{await page.close();}
}
async function checkWatchlist(browser,installer,errors){
 const page=await prepare(browser,installer,errors,'watchlist');
 try{
  page.setDefaultTimeout(5000);
  await page.getByRole('group',{name:'Pinned tools'}).locator('[data-feature="manage_faction"]').click();
  await page.getByLabel('More management views').selectOption('Watchlist');
  const tap=name=>page.getByText(name,{exact:true}).click();
  const save=async note=>{
   await tap('Edit manual entry');
   await page.getByLabel('Private note').filter({visible:true}).fill(note);
   await tap('Save changes');
  };
  await tap('Load / refresh watchlist');
  await save('my edit');
  await page.getByText(/Change not saved.*7.*8.*#123.*note/).waitFor();
  await page.getByText('first edit',{exact:true}).waitFor();
  await save('reviewed');
  await page.getByText(/Save not confirmed.*matches/).waitFor();
  await page.getByText('reviewed',{exact:true}).waitFor();
  await tap('Change audit');
  await tap('Load change audit');
  await page.getByText(/Watchlist access unavailable/).waitFor();
  assert.equal(await page.getByText('reviewed',{exact:true}).count(),0);
  assert.equal(await page.getByLabel('Private note').count(),0);
  const calls=await page.evaluate(()=>mockCalls.filter(([m,r])=>r.startsWith('faction-watchlist')));
  const read=[['GET','faction-watchlist'],['GET','faction-watchlist-intelligence']];
  const edit=['PUT','faction-watchlist'];
  assert.deepEqual(calls,[...read,edit,...read,edit,...read,['GET','faction-watchlist-audit']]);
  assert.deepEqual(errors,[]);
  console.log('PASS watchlist conflict, manual retry, lost reply and audit denial, no replay');
 }finally{await page.close();}
}
async function checkUpgrade(browser,[before,after],errors){
 const metadata=s=>s.split('// ==/UserScript==')[0].replace(/^\/\/ @version.*$/m,'');
 assert.equal(metadata(before),metadata(after),'Installation identity or grants changed');
 const page=await prepare(browser,before,errors);
 try{
  await page.getByLabel('Header style').selectOption('minimal');
  await page.evaluate(()=>launcher().click());
  await page.getByLabel('Target stat total').fill('4567890');
  await page.getByRole('button',{name:'Save goal'}).click();
  // Simulate a legacy directory containing both a valid pin and revoked tools.
  await page.evaluate(()=>localStorage.setItem('factionstaxx-pinned-tools-v1:57819:123',
   JSON.stringify(['personal','manage_faction','circle_member'])));
  const preferences=()=>page.evaluate(()=>['fs-header-display-v1:123','factionstaxx-gym-goal-v1:123',
   'factionstaxx-pinned-tools-v1:57819:123','factionstaxx-consent-123','factionstaxx-gym-consent-123',
   'factionstaxx-resource-consent-123','factionstaxx-activity-consent-123'].map(k=>localStorage.getItem(k)));
  const saved=await preferences();
  assert.equal(JSON.parse(saved[0]).mode,'minimal');
  assert.equal(JSON.parse(saved[1]).target,4567890);
  assert.deepEqual(saved.slice(3),['factionstaxx-2026-11-v2','0','0','0']);
  for(const [kind,installer] of [['upgrade',after],['rollback',before]]){
   await page.goto(url);
   await page.addScriptTag({content:installer});
   await page.waitForFunction(()=>{try{return mockCalls.some(([m,r])=>m==='GET'&&r==='me')&&!!launcher();}catch{return false;}});
   assert.equal(await page.locator('#factionstaxx-status-host').count(),1);
   assert.equal(await page.locator('#factionstaxx-root').count(),1);
   assert.equal(await page.getByLabel('Header style').inputValue(),'minimal');
   await page.evaluate(()=>launcher().click());
   assert.equal(await page.getByLabel('Target stat total').inputValue(),'4567890');
   const pins=page.getByRole('group',{name:'Pinned tools'});
   await pins.waitFor();
   assert.deepEqual(await pins.locator('button').evaluateAll(nodes=>nodes.map(n=>n.dataset.feature)),['personal']);
   assert.deepEqual(await preferences(),saved);
   const calls=await page.evaluate(()=>mockCalls);
   assert.deepEqual(calls.filter(([method])=>method!=='GET'),[]);
   assert.deepEqual(errors,[]);
   console.log('PASS offline',kind,'one toolbar and workspace, saved header, goal and consent, filtered pins, no writes',calls);
  }
 }finally{await page.close();}
}
async function run(){
 const {chromium}=require('playwright');
 const builds=[process.argv[2],path.join(__dirname,'../FactionStaxx.user.js')].map(p=>fs.readFileSync(p,'utf8'));
 assert.ok(builds[0]!==builds[1],'Expected distinct installers');
 const browser=await chromium.launch({headless:true,executablePath:process.env.FS_CHROMIUM_EXECUTABLE||undefined});
 try{
  const errors=[],pages=[],rows=[[],[]];
  await require('./compact-installer/stylesheet-browser-check.cjs').checkStyles(browser,builds[1]);
  await checkUpgrade(browser,builds,errors);
  await checkBackStack(browser,builds[1],errors);
  await checkWorkspaceResume(browser,builds[1],errors);
  for(const scenario of ['background','foreground','permissions'])await checkInterruptedRefresh(browser,builds[1],errors,scenario);
  await checkStaleIdentity(browser,builds[1],errors);
  console.log('PASS suspend during access refresh, changed permissions and stale identity recheck');
  await checkStickyGym(browser,builds[1],errors);
  await require('./repair-pda-browser-check.cjs').checkPda(browser,builds[1]);
  await checkStandings(browser,builds[1],errors);
  for(const build of builds)for(const scenario of ['review-leader','review-member']){
   await checkDeliveryReview(browser,build,errors,scenario);
  }
  await checkWatchlist(browser,builds[1],errors);
  await checkPrivateExpiry(browser,builds[1],errors);
  await checkRecoveryContract(browser,builds[1],errors);
  for(const build of builds){
   const page=await prepare(browser,build,errors);
   console.log('Verified setup',pages.length?'candidate':'baseline',await page.evaluate(()=>({
    simulatedSignInMs:window.verifiedAt,http:mockHttpCount(),mocks:mockCalls
   })));
   pages.push(page);
  }
  console.log('Verified offline member, 390x850 touch, 1x CPU, Chromium',browser.version());
  for(let j=0;j<20;j++)for(const b of [j%2,1-j%2]){
   const page=pages[b];
   await page.bringToFront();
   const sample=await page.evaluate(journey);
   await page.waitForURL(url);
   assert.deepEqual(errors,[]);
   rows[b].push(sample);
   console.log('Verified sample',j+1,b?'candidate':'baseline',JSON.stringify(sample));
  }
  let pass=true;
  for(const key of Object.keys(limits)){
   const result=compare(rows,key);
   console.log('Verified comparison',key,JSON.stringify(result));
   if(!result.pass)pass=false;
  }
  // Check restoration independently so the timed return trip never includes suspension.
  const candidate=pages[1];
  await candidate.evaluate(async()=>{
   launcher().click();
   await frame();
   control('.fs-settings-button').click();
   await frame();
   control('.fs-settings-jump button[aria-label="Account & connection"]').click();
   await frame();
   visibility(true);
   await frame();
   if(document.querySelector('button[aria-label="Back within FactionStaxx"]')?.getClientRects().length)
    throw Error('Workspace navigation survived suspension');
   visibility(false);
   await frame();
   control('#fs-account-settings[data-fs-settings-category="account"] .fs-settings-back');
  });
  await candidate.locator('#fs-account-settings').getByText(/Server verified · member/).waitFor();
  await candidate.keyboard.press('Escape');
  await candidate.locator('.fs-settings-jump button[aria-label="Account & connection"]').waitFor();
  await candidate.keyboard.press('Escape');
  await candidate.locator('.fs-ui-home-action').first().waitFor();
  assert.deepEqual(errors,[]);
  assert.ok(pass,'Verified member p95 exceeded limit');
 }finally{await browser.close();}
}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1;});
