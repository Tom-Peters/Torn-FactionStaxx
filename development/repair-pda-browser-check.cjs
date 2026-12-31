'use strict';
// Disposable mobile contexts with a synthetic PDA key. Every network path
// is intercepted. Find taps use synthetic responses only. Never tap an attack, save or game control.
const assert=require('node:assert/strict');
const url='https://www.torn.com/index.php';
async function offline(browser,errors,web,gym=false,faction=false,jobs=false){
 const address=jobs?url.replace('index.php','job.php'):faction?url.replace('index.php','factions.php?step=your'):gym?url.replace('index.php','gym.php'):url;
 const content=faction?'<div id="sidebarroot"><div class="bar_x energy_x"><span class="bar-value">105/150</span></div></div><div id="factions">Faction</div>':gym?'<div id="sidebarroot"><div class="bar_x energy_x"><span class="bar-value">260/150</span></div><div class="bar_x happy_x"><span class="bar-value">3516/3475</span></div></div><div id="gymroot"><div class="gym-info"><strong>Frontline Fitness</strong><div>You have <span>260</span>/150 energy</div></div><div>Strength 10,086,586</div><div>Speed 3,034,535</div></div>':'Offline';
 const context=await browser.newContext({viewport:{width:390,height:850},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const page=await context.newPage();
 page.setDefaultTimeout(8000);
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',route=>{
  const req=route.request(),u=new URL(req.url());
  if(req.isNavigationRequest()&&req.url()===address)return route.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><main id="mainContent">'+content+'</main>'});
  if(web&&u.origin==='https://api.torn.com'&&['GET','OPTIONS'].includes(req.method()))web.push(u.pathname);
  else errors.push('Unexpected request '+u.pathname);
  return route.abort('failed');
 });
 await page.goto(address);
 return page;
}
async function checkIdentity(browser,installer,scenario){
 const errors=[],web=[],page=await offline(browser,errors,web);
 try{
  await page.evaluate(s=>{
   const bridge=['bridge','page-limited','native-return','empty','bad-pair','bad-member'].includes(s);
   const calls=window.calls=[],n=s==='no-space'?29:s==='full'?30:s==='limited'?0:['native-return','bad-pair'].includes(s)?26:bridge?27:28;
   if(bridge)window.fetch=async (url,opts)=>{
    const u=new URL(url);calls.push('web '+u.pathname);
    if(u.origin!=='https://api.torn.com'||opts.credentials!=='omit'||opts.redirect!=='error'||opts.cache!=='no-store')throw Error('Unexpected page access');
    if(s==='bad-pair'&&u.pathname.endsWith('/faction'))return new Response('');
    if(s==='native-return'&&u.pathname.endsWith('/faction'))throw Error('Page unavailable');
    const data=s==='page-limited'?{error:{code:5,error:'Fixture limit'}}:u.pathname.endsWith('/basic')?{profile:{id:123,name:'Fixture'}}:{faction:{id:57819,position:'Member'}};
    return new Response(JSON.stringify(data));
   };
   localStorage.setItem('staxx-torn-api-budget-v1',JSON.stringify(Array(n).fill(Date.now())));
   window.PDA_httpGet=async url=>{
    const u=new URL(url);calls.push(u.pathname);
    if(u.origin!=='https://api.torn.com'||!['/v2/user/basic','/v2/user/faction'].includes(u.pathname))throw Error('Unexpected read');
    if(s==='throttled')return {status:429,responseText:''};
    if(s==='denied')return {status:403,responseText:''};
    if(s==='busy')return {status:503,responseText:''};
    if(s==='no-space'||s==='empty'||s==='bad-pair'&&u.pathname.endsWith('/basic')||s==='bad-member'&&u.pathname.endsWith('/faction'))return {status:200,responseText:'<html></html>'};
    if(bridge&&!['bad-member','bad-pair'].includes(s)&&(s!=='native-return'||u.pathname.endsWith('/basic')))throw Error('Unavailable bridge');
    const data=s==='limited'?{error:{code:5,error:'Fixture limit'}}:u.pathname.endsWith('/basic')?{profile:{id:123,name:'Fixture'}}:{faction:{id:57819,position:'Member'}};
    return {status:200,responseText:JSON.stringify(data)};
   };
  },scenario);
  await page.addScriptTag({content:installer.replace('###PDA-APIKEY###','abcdefghijklmnop')});
  await page.waitForFunction(()=>/retry in|Connect account/i.test(document.querySelector('.fs-local-state')?.textContent||''),null,{timeout:8000});
  const result=await page.evaluate(()=>({text:document.querySelector('.fs-local-state').textContent,calls,budget:JSON.parse(localStorage.getItem('staxx-torn-api-budget-v1')).length,cooldown:Number(localStorage.getItem('staxx-torn-api-cooldown-v1'))>Date.now()}));
  assert.deepEqual(errors,[]);
  assert.deepEqual(web,[]);
  if(['bridge','page-limited','native-return','empty','bad-pair','bad-member'].includes(scenario)){
   const expected=['/v2/user/basic',scenario==='bad-member'?'/v2/user/faction':'web /v2/user/basic'];
   if(scenario!=='page-limited')expected.push('web /v2/user/faction');
   if(['native-return','bad-pair'].includes(scenario))expected.push('/v2/user/faction');
   assert.deepEqual(result.calls,expected);
   assert.equal(result.budget,scenario==='page-limited'?29:30);
   assert.equal(result.cooldown,scenario==='page-limited');
   assert.match(result.text,scenario==='page-limited'?/retry in/i:/Connect account/i);
   return;
  }
  if(['denied','throttled','busy','no-space'].includes(scenario)){
   assert.deepEqual(result.calls,['/v2/user/basic']);
   assert.equal(result.budget,scenario==='no-space'?30:29);
   assert.equal(result.cooldown,scenario==='throttled');
   assert.match(result.text,/^Verifying .*retry in/i);
   assert.ok(result.text.includes({denied:'HTTP 403',busy:'HTTP 503',throttled:'Torn limit','no-space':'API budget'}[scenario]),result.text);
   assert.match(result.text,/retry in/i);
   return;
  }
  const normal=scenario==='normal',limited=scenario==='limited';
  assert.deepEqual(result.calls,normal?['/v2/user/basic','/v2/user/faction']:limited?['/v2/user/basic']:[]);
  assert.equal(result.budget,limited?1:30);
  assert.equal(result.cooldown,limited);
  assert.match(result.text,normal?/Connect account/i:/retry in/i);
 }finally{await page.context().close();}
}
async function checkCombat(browser,installer,scenario,ffCase='default',factionCase='',chainClock=false){
 const gym=['prep-chain','prep-mug'].includes(scenario);
 const jobs=factionCase.startsWith('job-');
 const errors=[],page=await offline(browser,errors,null,gym,!!factionCase,jobs&&!chainClock);
 if(chainClock)await page.evaluate(()=>{
  document.getElementById('factions').innerHTML='<section class="chain"><h2>Chain active</h2><div><span>85</span><span id="timer">01:00</span></div></section>';
 });
 try{
  const destinations=[];let arrived;const opened=new Promise(resolve=>{arrived=resolve;});
  if(jobs){
   // A 204 keeps the source page for negative and request-count assertions.
   // The landing case must actually replace Jobs with an offline document.
   await page.route(/^https:\/\/www\.torn\.com\/loader\.php\?sid=attack&user2ID=45[6-9]$/,route=>{
    destinations.push(route.request().url());arrived();
    if(factionCase==='job-ready')return route.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><main id="mainContent"><div id="sidebarroot"><div class="bar_x energy_x"><span class="bar-value">0/150</span></div></div><div id="attack-root" style="margin-top:400px"><button class="torn-btn">Escape</button></div></main>'});
    if(factionCase==='job-land')return route.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><main id="selected">Fixture 456</main>'});
    return route.fulfill({status:204});
   });
   await page.evaluate(()=>{
    const now=Date.now.bind(Date);window.elapsed=0;
    Date.now=()=>now()+window.elapsed;
   });
  }
  const sync=scenario.startsWith('sync-');
  if(sync){
   // Keep host scheduling and the mocked two-second sync deadline separate.
   const start=new Date('2026-12-29T11:00:00Z');
   await page.clock.install({time:start});
   await page.clock.pauseAt(new Date(+start+60000));
  }
  const device=scenario.startsWith('device-');
  const setup=async ({s,ffCase,jobsCase})=>{
   const wide=jobsCase==='job-ready',windowSize=wide?50:25;
   const now=Date.now(),id=ffCase==='rank-high'?321:123,token='a'.repeat(64),permissions=s.startsWith('sync-')?['personal','stats_sync','status_bar','war']:['personal','status_bar','war'],expires=now+(s.startsWith('renew')?120000:1200000);
   const calls=window.calls=[];
   let checks=0;
   localStorage.setItem('factionstaxx-consent-'+id,'factionstaxx-2026-11-v2');
   for(const purpose of ['gym','resource','activity'])localStorage.setItem('factionstaxx-'+purpose+'-consent-'+id,'0');
   sessionStorage.setItem('factionstaxx-verified-session-v1',JSON.stringify({id,token,expires,attackChoices:{permissions:JSON.stringify(permissions),featureConsent:true,attackDeveloperOptIn:s!=='off'&&s!=='renew-off'}}));
   if(s==='initial-choice')sessionStorage.removeItem('factionstaxx-verified-session-v1');
   if(s.startsWith('device-')){
    sessionStorage.clear();
    if(s==='device-other')localStorage.removeItem('factionstaxx-attack-choices-v1:123');
    if(s==='device-malformed')localStorage.setItem('factionstaxx-attack-choices-v1:123','123:11x');
   }
   const find=['prep-chain','prep-mug'].includes(s),outsideMode=s==='prep-chain'?'chain':'mug';
   const separate=ffCase!=='default',ffKey=ffCase==='rank-high'?'yyyyyyyyyyyyyyyy':separate?'zzzzzzzzzzzzzzzz':'abcdefghijklmnop';
   if(separate)window.GM_getValue=(k,fallback)=>k==='factionstaxx-ffscouter-key-v1:'+id?ffKey:fallback;
   if(find&&ffCase!=='off')for(const name of ['ff','ff-consent'])localStorage.setItem('fs-combat-'+id+'-'+name,'1');
   const grant={version:1,playerId:id,enabled:true,audience:'member',modules:['feature.attack-assistant']};
   const member={id,name:'Fixture',permissions,groups:['member'],collectionEnabled:s.startsWith('sync-'),competitionsEnabled:false,
    war:{phase:s==='mug'?'peace':'training',mode:'normal',warId:s==='scheduled'?42:null,opponentId:null,observed:s.startsWith('recheck-')||['stale','refreshed'].includes(s)?now-120000:now},attackAssistantPilot:grant};
   if(s.startsWith('prep-')){
    member.war={phase:'preparation',mode:'preparing',warId:42,opponentId:987,
     startAt:now+(['prep-stack','prep-mug'].includes(s)?3600000:367200000),observed:ffCase==='expired'?now-361000:
      find&&ffCase==='auto'?now-295000:['prep-chain','prep-mug','prep-live'].includes(s)?now:now-120000};
    window.PDA_storage={getMany:()=>new Promise(resolve=>{window.releaseCache=()=>resolve({});}),setMany:async()=>{}};
   }
   const res=data=>({status:200,responseText:JSON.stringify(data)});
   window.fetch=async (url,opts)=>{
    const u=new URL(url);if(opts?.method&&opts.method!=='GET'||u.origin!=='https://api.torn.com')calls.push('unexpected web');
    if(u.pathname.endsWith('/search')){calls.push('unexpected page search');return {ok:false,status:403,json:async()=>({})};}
    if(u.pathname.endsWith('/basic')&&u.searchParams.has('timestamp'))calls.push('unexpected page location');
    if(u.origin!=='https://api.torn.com')throw Error('blocked web');
    return {ok:true,status:200,json:async()=>torn(u)};
   };
   function torn(u){
    if(ffCase.startsWith('rank-')&&u.pathname.endsWith('/attacksfull'))return {attacks:[{id:78,attacker:{id},defender:{id:456},ended:Math.floor(Date.now()/1000)-4000,result:'Mugged'}]};
    if(ffCase.startsWith('rank-')&&u.pathname.endsWith('/log')&&u.searchParams.get('log')==='8155')return {log:[{id:'test',details:{id:8155},timestamp:Math.floor(Date.now()/1000)-4000,data:{defender:456,money_mugged:712345}}]};
    if(find&&u.pathname.endsWith('/search')){
     calls.push('search '+u.searchParams.get('sort'));
     return {search:[{id:456,level:50,faction_id:null},{id:789,level:50,faction_id:123}]};
    }
    if(s==='prep-chain'&&u.pathname.endsWith('/cooldowns'))
     return calls.filter(x=>x==='GET cooldowns').length===1?{cooldowns:{medical:0}}:{cooldowns:{drug:2640,medical:0}};
    if(u.pathname.endsWith('/basic'))return {profile:{id,name:'Fixture',status:{state:'Okay',until:null}}};
    if(u.pathname.endsWith('/faction'))return {faction:{id:57819,position:'Member'}};
    return {energy:{current:100,maximum:150},cooldowns:{drug:0,medical:0,booster:0}};
   }
   window.PDA_httpGet=async (url,headers)=>{
    const u=new URL(url),path=u.pathname.split('/').at(-1);calls.push('GET '+path);
    if(u.origin==='https://api.torn.com'){
     if(separate&&headers?.Authorization==='ApiKey '+ffKey){
      if(path!=='basic'||!u.searchParams.has('timestamp'))calls.push('unexpected FFS owner route');
      calls.push('FFS owner');
      if(ffCase==='withdraw')localStorage.removeItem('fs-combat-'+id+'-ff-consent');
      return res({profile:{id:ffCase==='wrong'?999:id,name:'Fixture',status:{state:'Okay',until:null}}});
     }
     if(u.pathname.endsWith('/basic')&&u.searchParams.has('timestamp'))calls.push('location');
     return res(torn(u));
    }
    if(find&&u.origin==='https://ffscouter.com'){
     if(u.searchParams.get('key')!==ffKey)calls.push('unexpected FFS key');
     if(path==='check-key')return res({registered:true});
     if(['job-budget','job-ready','job-replace'].includes(jobsCase)&&path==='get-stats'&&u.searchParams.get('targets')===Array.from({length:windowSize},(_,i)=>456+i).join(','))
      return res(Array.from({length:windowSize},(_,i)=>({player_id:456+i,fair_fight:i===0?1.4:wide||i<7?1.5:5,last_updated:Date.now()-5000})));
     if(path==='get-stats'&&u.searchParams.get('targets')==='456')return res([{player_id:456,fair_fight:ffCase==='rank-low'?1:ffCase==='rank-high'?5:1.4,last_updated:Date.now()-5000}]);
    }
    if(path==='me'){
     checks++;
     if(checks===2)window.admittedAt=Date.now();
     if(s==='sync-lost'&&calls.includes('mock renewal'))return {status:401,responseText:'{}'};
     if(s==='sync-revoked'&&calls.includes('mock renewal'))return res({...member,permissions:['personal','status_bar']});
     if(s==='device-denied')return res({...member,attackAssistantPilot:undefined});
     if(s==='recovered'&&checks===1)return res({...member,war:{phase:'unknown',mode:'unknown',warId:null,opponentId:null,observed:null}});
     if(s==='resume-revoked'&&checks>2)return res({...member,permissions:['personal','status_bar']});
     if(s==='renew-denied'&&checks>1)return res({...member,attackAssistantPilot:undefined});
     if(s==='revoked'&&checks>1)return res({...member,permissions:['personal','status_bar']});
     if(s.startsWith('recheck-')&&checks===3){
      if(s==='recheck-denied')return res({...member,permissions:['personal','status_bar']});
      if(s==='recheck-old')return res(member);
      return res({...member,war:{...member.war,warId:s==='recheck-match'?42:null,observed:Date.now()}});
     }
     if((ffCase==='expired'||find&&ffCase==='auto')&&checks===3)return res({...member,war:{...member.war,observed:Date.now()}});
     if(s==='prep-conflict'&&checks===2)return res({...member,war:{...member.war,opponentId:988,observed:now}});
     if(s==='refreshed'&&checks===2)return res({...member,war:{...member.war,observed:Date.now()}});
     if(s==='conflict'&&checks===2)return res({...member,war:{...member.war,warId:42}});
     return res(member);
    }
    if(s.startsWith('prep-')&&path==='war-preparation')return {status:503,responseText:'{}'};
    if(path==='attack-preferences'&&jobsCase==='job-ready'&&location.search.includes('sid=attack'))
     localStorage.setItem('staxx-torn-api-budget-v1',JSON.stringify(Array(22).fill(Date.now())));
    if(path==='attack-preferences'&&s==='defaults')return res({version:1,actorId:id,revision:0,values:{}});
    if(path==='attack-preferences'&&s!=='unavailable')return res({version:1,actorId:s==='wrong'?321:id,revision:2,values:{...(wide?{['modes.'+outsideMode+'.queueSize']:50}:{}),enabled:s!=='disabled',showTopBar:true,preferredMode:find?outsideMode:s.startsWith('prep-')?'war':s==='mug'?'mug':'chain'}});
    if(!['reference-data','attack-preferences'].includes(path)&&!((s==='scheduled'||s.startsWith('prep-'))&&path==='war-orders'))calls.push('unexpected GET '+s+' '+path);
    return {status:503,responseText:'{}'};
   };
   window.PDA_httpPost=async (url,headers,body)=>{
    if([url,JSON.stringify(headers),body].some(v=>v.includes(ffKey)))calls.push('unexpected key in Core request');
    const req=JSON.parse(body),at=Date.now(),modes=[outsideMode];
    if(!find&&req.action==='list'&&['chain','mug'].includes(req.mode)&&new URL(url).pathname.endsWith('/attack-outside-targets')){
     calls.push('list '+req.mode);
     return res({actorId:id,at,mode:req.mode,pool:{page:0,total:0,recent:0,latest:null,oldest:null},candidates:[]});
    }
    if(find&&req.action==='list'&&req.mode===outsideMode&&new URL(url).pathname.endsWith('/attack-outside-targets')&&!['auto','saved'].includes(ffCase)&&!ffCase.startsWith('rank-')){
     calls.push('empty list');return res({actorId:id,at,mode:outsideMode,candidates:[]});
    }
    if((ffCase==='saved'||ffCase==='auto'||ffCase.startsWith('rank-'))&&new URL(url).pathname.endsWith('/attack-outside-targets')&&req.action===(wide?'queue':'list')&&req.mode===outsideMode){
     calls.push('list '+req.mode);
     if(jobsCase==='job-retry'){
      window.allowAt=Date.now()+27000;
      localStorage.setItem('staxx-torn-api-budget-v1',JSON.stringify(Array(22).fill(window.allowAt-60000)));
     }
     if(['job-budget','job-denied'].includes(jobsCase)&&checks===2)
      localStorage.setItem('staxx-torn-api-budget-v1',JSON.stringify(Array(22).fill(Date.now()-33000)));
     if(['job-budget','job-ready','job-replace'].includes(jobsCase)){
      const candidates=Array.from({length:windowSize},(_,i)=>({id:456+i,observedAt:at-(i<12?60000:3600000),level:47,lastActionAt:at-(outsideMode==='chain'?30:1)*86400000}));
      return res({actorId:id,at,mode:outsideMode,pool:{page:0,total:jobsCase==='job-budget'?82:117,recent:12,latest:at-60000,oldest:at-3600000},candidates});
     }
     return res({actorId:id,at,mode:outsideMode,pool:(ffCase.startsWith('rank-')||ffCase==='auto'&&(!jobsCase||jobsCase.startsWith('job-')))?{page:0,total:1,recent:0,latest:at-3600000,oldest:at-3600000}:undefined,candidates:[{id:456,observedAt:at-3600000,level:47,lastActionAt:at-(outsideMode==='chain'?30:1)*86400000}]});
    }
    const selected=jobsCase==='job-replace'&&calls.includes('claim')?457:456;
    if(!new URL(url).pathname.endsWith('/attack-outside-targets')||!['read','refresh'].includes(req.action)||JSON.stringify(req.ids)!==JSON.stringify([selected])){
     calls.push('unexpected post');return {status:403,responseText:'{}'};
    }
    calls.push(req.action+' candidates');
    if(outsideMode==='mug'&&req.action==='read')return res({actorId:id,at,profiles:[],policy:[]});
    const personal=ffCase==='auto';
    return res({actorId:id,at,profiles:[{id:selected,observedAt:at,level:50,...(personal?{protectionAt:at,protectionBasis:'torn-profile-age-civilian'}:{}),lastActionAt:at-(outsideMode==='chain'?30:1)*86400000,lastActionStatus:'Offline',modes}],
     policy:[{id:selected,relationship:'opponent',relationshipAt:at,excluded:false,...(personal?{difficulty:'personal-ff',basis:'torn-profile-protection'}:{difficulty:'standard'}),policyAt:at,reservation:{blocked:false,at},modes}]});
   };
   window.PDA_httpPut=async (url,headers,body)=>{
    if((s==='initial-choice'||s.startsWith('device-'))&&new URL(url).pathname.endsWith('/session')){
     calls.push('mock session');
     return res({...member,token,expires,attackAssistantPilot:undefined,attackAssistantPilotHint:1});
    }
    if((s.startsWith('renew')||s.startsWith('sync-'))&&new URL(url).pathname.endsWith('/session')){
     calls.push('mock renewal');
     if(s==='sync-timeout')return new Promise(()=>{});
     if(['sync-busy','sync-lost','sync-revoked'].includes(s))return {status:503,responseText:'{}'};
     if(s==='sync-denied')return {status:403,responseText:'{}'};
     if(s==='sync-offline')return new Promise(resolve=>{window.finishSync=()=>resolve(res({...member,token:'b'.repeat(64),expires:Date.now()+1200000}));});
     return res({...member,token:'b'.repeat(64),expires:Date.now()+1200000,attackAssistantPilot:undefined,attackAssistantPilotHint:1});
    }
    if(s==='mode'&&new URL(url).pathname.endsWith('/attack-preferences')){
     const edit=JSON.parse(body);
     if(edit.expectedRevision===2&&JSON.stringify(edit.patch)==='{"preferredMode":"mug"}'){
      calls.push('mock mode save');
      return new Promise(resolve=>{window.finishMode=()=>resolve(res({version:1,actorId:id,revision:3,values:{enabled:true,showTopBar:true,preferredMode:'mug'}}));});
     }
    }
    calls.push('unexpected PUT');return {status:403,responseText:'{}'};
   };
  };
  const load=async s=>{
   await page.evaluate(setup,{s,ffCase,jobsCase:factionCase});
   await page.addScriptTag({content:installer.replace('###PDA-APIKEY###','abcdefghijklmnop')});
  };
  if(device){
   await load('initial-choice');
   const settings=page.locator('.fs-command-fallback:visible').getByText('Settings',{exact:true});
   const consent=page.getByRole('switch',{name:'Allow Attack Assistant data access'});
   const usage=page.getByRole('switch',{name:'Use Attack Assistant'});
   await settings.tap();
   await consent.waitFor();
   assert.equal(await consent.isChecked(),false);
   await consent.tap();
   await page.waitForFunction(()=>calls.includes('GET attack-preferences'));
   assert.equal(await usage.isChecked(),true);
   if(scenario==='device-off')await usage.tap();
   if(scenario==='device-withdraw')await consent.tap();
   assert.equal(await page.evaluate(()=>localStorage.getItem('factionstaxx-attack-choices-v1:123')),scenario==='device-off'?'123:10':scenario==='device-withdraw'?'123:01':'123:11');
   if(scenario==='device-other')await page.evaluate(()=>{
    const k='factionstaxx-attack-choices-v1:';
    localStorage.setItem(k+'999',localStorage.getItem(k+'123'));
   });
   await page.goto(url);
   await load(scenario);
   if(scenario==='device-on'){
    await page.locator('.fs-aa-bar .fs-aa-next:enabled:visible').waitFor({timeout:3500});
    assert.equal(await page.locator('.fs-aa-current-mode:visible').innerText(),'Chain');
    // Another tab removes access. No stale command or settings ticket survives.
    const peer=await page.context().newPage();
    try{
     await peer.route('**/*',r=>r.request().url()===url?r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:," />'}):r.abort());
     await peer.goto(url);
     await peer.evaluate(()=>localStorage.setItem('factionstaxx-attack-choices-v1:123','123:00'));
     await page.waitForFunction(()=>!JSON.parse(sessionStorage.getItem('factionstaxx-verified-session-v1'))?.attackChoices);
    }finally{await peer.close();}
    await page.locator('.fs-aa-next:enabled:visible').waitFor({state:'hidden'});
    assert.equal(await page.evaluate(()=>calls.filter(c=>c==='GET attack-preferences').length),1);
   }else{
    await settings.waitFor();
    await page.waitForTimeout(400);
    assert.equal(await page.locator('.fs-aa-next:enabled:visible').count(),0);
    assert.equal(await page.evaluate(()=>calls.includes('GET attack-preferences')),false);
    if(scenario!=='device-denied'){
     await settings.tap();
     await consent.waitFor();
     assert.equal(await consent.isChecked(),scenario==='device-off');
     if(scenario==='device-off')assert.equal(await usage.isChecked(),false);
    }
   }
   const seen=await page.evaluate(()=>window.calls);
   assert.deepEqual(seen.filter(c=>c.startsWith('unexpected')),[]);
   assert.deepEqual(errors,[]);
   return;
  }
  await load(scenario);
  if(sync){
   const chain=page.locator('.fs-aa-current-mode:visible');
   const seenCalls=()=>page.evaluate(()=>window.calls.slice());
   // Deliver every frame up to the first shell tick, even on a busy runner.
   for(let i=0;i<16;i++)await page.clock.runFor(100);
   const before=await seenCalls();
   assert.ok(before.includes('GET attack-preferences'),scenario+' '+JSON.stringify(before));
   assert.ok(!before.includes('mock renewal'),scenario+' sync fired early');
   assert.equal(await chain.count(),1,scenario+' before sync '+JSON.stringify(before));
   await page.clock.runFor(700);
   assert.ok((await seenCalls()).includes('mock renewal'),scenario);
   const choice=()=>page.evaluate(()=>JSON.parse(sessionStorage.getItem('factionstaxx-verified-session-v1'))?.attackChoices?.attackDeveloperOptIn);
   if(scenario==='sync-timeout'){
    await page.clock.fastForward(4000);
    assert.equal(await chain.count(),1,'verified Chain must survive a slow optional sync');
    await page.clock.fastForward(27000);
    await page.clock.runFor(200);
   }
   if(scenario==='sync-offline'){
    await page.evaluate(()=>{window.dispatchEvent(new Event('offline'));window.finishSync();});
    await page.clock.runFor(1800);
    assert.equal(await page.locator('.fs-aa-next:enabled:visible').count(),0);
    assert.equal(await page.evaluate(()=>calls.filter(c=>c==='GET attack-preferences').length),1);
    await page.evaluate(()=>{for(let i=0;i<2;i++)window.dispatchEvent(new Event('online'));});
    await page.clock.runFor(1500);
    assert.equal((await seenCalls()).filter(c=>c==='GET attack-preferences').length,2);
    await chain.waitFor();
   }else if(scenario==='sync-revoked'){
    await page.clock.runFor(1400);
    assert.equal(await page.locator('.fs-aa-next:enabled:visible').count(),0);
    assert.equal(await choice(),undefined);
   }else if(['sync-denied','sync-lost'].includes(scenario)){
    assert.equal(await page.evaluate(()=>sessionStorage.getItem('factionstaxx-verified-session-v1')),null);
    assert.equal(await choice(),undefined);
    assert.equal(await page.locator('.fs-aa-next:enabled:visible').count(),0);
   }else{
    await page.clock.runFor(1700);
    assert.equal(await choice(),true);
    assert.equal(await chain.count(),1,scenario+' after sync '+JSON.stringify(await seenCalls()));
    assert.equal(await chain.innerText(),'Chain');
   }
   const seen=await page.evaluate(()=>window.calls);
   assert.equal(seen.filter(c=>c==='mock renewal').length,1);
   assert.deepEqual(seen.filter(c=>c.startsWith('unexpected')),[]);
   assert.deepEqual(errors,[]);
   return;
  }
  const enabled=['chain','mug','refreshed','mode','defaults','recovered','resume-on','resume-revoked','renew'].includes(scenario),read=!['off','revoked','renew-off','renew-denied'].includes(scenario);
  const next=page.locator('.fs-aa-next:visible');
  await next.first().waitFor();
  if(ffCase==='expired'){
   // An expired scheduled observation remains closed until a trusted recheck.
   await page.locator('.fs-aa-bar .fs-aa-next:visible').waitFor();
   assert.match(await next.innerText(),/Phase stale/);
   assert.equal(await next.isDisabled(),true);
   await page.locator('.fs-aa-drop:visible').tap();
   const same=page.locator('.fs-aa-mode[aria-pressed=true]');
   await same.evaluate(el=>el.click());
   assert.equal(await page.evaluate(()=>calls.filter(x=>x==='GET me').length),2);
   await same.tap();
   await page.locator('.fs-aa-bar .fs-aa-next:enabled:visible').waitFor();
   assert.match(await next.innerText(),/Find targets/);
   const seen=await page.evaluate(()=>calls);
   assert.equal(seen.filter(x=>x==='GET me').length,3);
   assert.deepEqual(seen.filter(x=>['location','FFS owner','GET search','GET get-stats'].includes(x)||x.startsWith('unexpected')),[]);
   assert.deepEqual(errors,[]);
   return;
  }
  if(enabled||gym){
   await page.locator('.fs-aa-bar .fs-aa-next:enabled:visible').waitFor();
   assert.match(await next.textContent(),/Find targets|Searching|Chain target|Mug target|No saved match/);
   assert.equal(await page.locator('.fs-aa-current-mode:visible').textContent(),['mug','prep-mug'].includes(scenario)?'Mug':'Chain');
  }else{
   // Allow two normal shell pulses after the verified fallback appears.
   await page.waitForTimeout(2200);
   assert.equal(await next.isDisabled(),true,scenario);
  }
  assert.equal(await next.count(),1);
  const calls=await page.evaluate(()=>window.calls);
  assert.equal(calls.filter(c=>c==='GET attack-preferences').length,read?1:0,scenario);
  assert.equal(calls.includes('location'),enabled,scenario);
  if(scenario.startsWith('prep-')){
   const label=['prep-stack','prep-mug'].includes(scenario)?'Stacking':'Preparing';
   const bar=page.locator('#factionstaxx-status-host');
   assert.equal(await bar.locator('.fs-top-phase').innerText(),label);
   if(gym){
    // A quick ranking may already have painted this member's own value.
    const expected=ffCase==='rank-low'?/Find targets|Searching|FF 1\.00/:/Find targets|Searching|FF 1\.40|No saved match/;
    assert.match(await next.locator('.fs-aa-meta').innerText(),expected);
   }
   else {
    // These fixtures deliberately have FFScouter off. An agreed match should
    // identify the missing setting, but a conflicting fixture stays closed.
    assert.equal(await next.locator('.fs-aa-meta').innerText(),scenario==='prep-conflict'?'Phase unknown':'Check FFScouter');
    assert.equal(await next.isDisabled(),true);
   }
   assert.equal(await bar.locator('[data-metric=reset]:visible').count(),0);
   assert.match(await bar.locator('.fs-top-plan:visible').innerText(),/Starts in/);
   for(const width of [320,360,390,768]){
    await page.setViewportSize({width,height:850});
    assert.ok(await bar.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    if(jobs){
     const buttons=bar.locator('.fs-aa-group > button:visible');
     assert.equal(await buttons.count(),4);
     assert.ok(await buttons.evaluateAll(items=>items.every(el=>el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1&&el.getBoundingClientRect().right<=innerWidth)),scenario+' actions at '+width);
    }
   }
   if(jobs){
    await page.setViewportSize({width:360,height:830});
    if(['job-budget','job-idle','job-denied'].includes(factionCase)){
     const idle=factionCase==='job-idle',denied=factionCase==='job-denied';
     const targets=bar.locator('.fs-aa-targets');
     await page.setViewportSize({width:502,height:850});
     await targets.waitFor();
     await page.waitForTimeout(1200);
     if(!idle){
      await page.evaluate(()=>{
       localStorage.setItem('staxx-torn-api-budget-v1',JSON.stringify(Array(22).fill(Date.now()-33000)));
      });
      await next.tap();
      await page.waitForFunction(()=>document.querySelector('.fs-aa-next .fs-aa-meta')?.textContent.startsWith('Retry in '));
      assert.equal(await next.isDisabled(),true);
      assert.equal(await next.locator('.fs-aa-label').innerText(),'API budget');
      await targets.tap();
      await bar.locator('.fs-aa-enemy-list').waitFor();
      assert.ok(await bar.locator('.fs-aa-enemy-list').evaluate(n=>n.clientWidth>innerWidth*.9));
      await targets.tap();
      if(denied)await page.evaluate(()=>{
       const get=window.PDA_httpGet;
       window.PDA_httpGet=(url,...args)=>{
        if(!url.endsWith('/me'))return get(url,...args);
        calls.push('denied me');
        return Promise.resolve({status:403,responseText:'{}'});
       };
      });
     }
     if(idle){
      await page.waitForFunction(()=>/^(Chain|Mug) target$/.test(document.querySelector('.fs-aa-bar .fs-aa-label')?.textContent));
      await page.evaluate(()=>window.elapsed+=47000);
      await page.waitForTimeout(1300);
      assert.match(await next.locator('.fs-aa-label').innerText(),/^(Chain|Mug) target$/);
      assert.equal(await page.evaluate(()=>calls.includes('refresh candidates')),false);
     }
     // Advance beyond the actual 60-second admission. No search may replay.
     await page.evaluate(()=>{window.elapsed+=window.admittedAt+61000-Date.now();});
     // The opted-in, focused outside bar also renews without a tap.
     if(denied){
      await page.waitForFunction(()=>calls.includes('denied me'),null,{timeout:5000});
      await page.waitForTimeout(1200);
      assert.equal(await targets.count(),0);
      assert.equal(await page.evaluate(()=>calls.filter(c=>c==='denied me').length),1);
      assert.equal(await page.evaluate(()=>calls.filter(c=>c==='GET attack-preferences').length),1);
     }else{
      await page.waitForFunction(()=>calls.filter(c=>c==='GET attack-preferences').length===2,null,{timeout:5000});
      await targets.locator('.fs-aa-total').filter({hasText:idle?/^1$/:/^82$/}).waitFor({timeout:4000});
      assert.equal(await page.evaluate(()=>calls.filter(c=>c==='GET me').length),3);
     }
     assert.deepEqual(await page.evaluate(()=>calls.filter(c=>c.startsWith('unexpected')||['claim','GET search'].includes(c))),[]);
     if(denied)assert.deepEqual(await page.evaluate(()=>calls.filter(c=>['FFS owner','location','read candidates','GET get-stats'].includes(c))),[]);
     if(!denied){
      await page.waitForFunction(()=>document.querySelector('.fs-aa-next .fs-aa-meta')?.textContent.includes('FF 1.40'),null,{timeout:6000});
     }
     assert.equal(destinations.length,0);
     assert.deepEqual(errors,[]);
     return;
    }
    const targets=bar.locator('.fs-aa-targets');
    const mode=scenario==='prep-chain'?'chain':'mug';
    if(['job-ready','job-replace'].includes(factionCase)){
     await targets.locator('.fs-aa-total').filter({hasText:/^117$/}).waitFor();
     await page.waitForFunction(()=>document.querySelector('.fs-aa-bar .fs-aa-next')?.textContent.includes('FF 1.40'));
     assert.match(await next.getAttribute('aria-label'),factionCase==='job-ready'?/50 queued/:/7 queued/);
     assert.deepEqual(destinations,[]);
     if(chainClock){
      await bar.locator('.fs-aa-drop').tap();
      const threshold=bar.locator('.fs-aa-chain-threshold');
      await threshold.tap();await next.filter({hasText:'Easy win'}).waitFor();
      await threshold.tap();await next.filter({hasText:/Chain target|Mug target/}).waitFor();
      await threshold.tap();await threshold.tap();
      const sort=bar.locator('.fs-aa-queue-sort');
      await sort.tap();await sort.tap();await sort.filter({hasText:'Higher FF'}).waitFor();
      await next.filter({hasText:'FF 1.50'}).waitFor();
      await page.evaluate(()=>document.getElementById('timer').textContent='00:59');
      await next.filter({hasText:'Easy win'}).waitFor();
      assert.match(await next.innerText(),/FF 1.40/);
      await page.evaluate(()=>document.getElementById('timer').textContent='04:50');
      await next.filter({hasText:'FF 1.50'}).waitFor();
      assert.match(await sort.innerText(),/Higher FF/);
      assert.deepEqual(destinations,[]);assert.deepEqual(errors,[]);return;
     }
     if(factionCase==='job-replace'){
      await bar.locator('.fs-aa-drop').tap();
      await page.getByRole('button',{name:'Skip next opponent',exact:true}).tap();
      await next.filter({hasText:'FF 1.50'}).waitFor();
      assert.match(await next.getAttribute('aria-label'),/#457/);
      assert.deepEqual(destinations,[]);
     }else{
      // A fresh document and a saturated local allowance after every tap.
      // Each subsequent page must prepare its own next player during combat.
      for(let target=456;target<=458;target++){
       assert.match(await next.getAttribute('aria-label'),new RegExp('#'+target+'\\b'));
       assert.equal(await next.isEnabled(),true);
       const trace=await page.evaluate(()=>calls);
       assert.deepEqual(trace.filter(x=>x.startsWith('unexpected')||x.endsWith(' candidates')||['GET search','claim','location','FFS owner','GET get-stats'].includes(x)),target===456?['FFS owner','GET get-stats']:[]);
       assert.equal(trace.filter(c=>c.startsWith('list ')).length,target===456?1:0);
       if(target===458)await page.evaluate(()=>{
        const slot='fs-aa-pool-v1',cached=JSON.parse(sessionStorage.getItem(slot));
        cached.value.candidates[3].level=99;
        sessionStorage.setItem(slot,JSON.stringify(cached));
       });
       await next.tap();
       await page.waitForURL('https://www.torn.com/loader.php?sid=attack&user2ID='+target);
       assert.equal(destinations.length,target-455);
       await load(scenario);
       await next.filter({hasText:'queued'}).waitFor({timeout:7500});
       assert.equal(await next.isDisabled(),true);
       await next.filter({hasText:'Fighting'}).waitFor();
       assert.equal(await page.evaluate(()=>calls.filter(c=>c.startsWith('list ')).length),target===458?1:0);
       await page.evaluate(()=>{
        document.querySelector('#attack-root').innerHTML='<div>The fight is over. <a href="/loader.php?sid=attackLog&ID=0123456789abcdef0123456789abcdef">View attack log</a></div>';
       });
       await next.filter({hasText:/Chain target|Mug target/}).waitFor({timeout:3000});
       assert.match(await next.innerText(),/L47/);
       assert.match(await next.getAttribute('aria-label'),new RegExp('#'+(target+1)+'\\b'));
       assert.equal(destinations.length,target-455);
      }
     }
     assert.deepEqual(await page.evaluate(()=>calls.filter(c=>c.startsWith('unexpected')||c==='claim')),[]);
     assert.deepEqual(errors,[]);
     return;
    }
    await targets.locator('.fs-aa-total').filter({hasText:/^1$/}).waitFor({timeout:4000});
    assert.match(await targets.getAttribute('aria-label'),new RegExp(mode+' targets','i'));
    await targets.tap();
    await bar.locator('.fs-aa-enemy').waitFor({timeout:4000});
    assert.equal(await targets.getAttribute('aria-expanded'),'true');
    assert.equal(await bar.locator('.fs-aa-mode:visible').count(),0);
    assert.match(await bar.locator('.fs-aa-pool').innerText(),mode==='chain'?/Chain pool/:/Mug pool/);
    await targets.tap();
    assert.equal(await targets.getAttribute('aria-expanded'),'false');
    assert.equal(await bar.locator('.fs-aa-enemy-list:visible').count(),0);
    if(factionCase==='job-retry'){
     // Cross the actual local deadline explicitly. The initial layout
     // checks can otherwise outlast a four-second wait on busy hosts.
     await page.waitForTimeout(1600);
     assert.equal(await page.evaluate(()=>Date.now()<window.allowAt&&!calls.includes('FFS owner')),true);
     await page.evaluate(()=>window.elapsed+=window.allowAt-Date.now()+100);
    }
    const dialogs=[];
    page.on('dialog',async dialog=>{dialogs.push(dialog.message());await dialog.dismiss();});
    await page.evaluate(test=>{
     if(test==='job-low'||test==='job-land')document.querySelector('#sidebarroot .energy_x .bar-value').textContent='0/150';
     if(test==='job-conflict'||test==='job-slow'){
      const post=window.PDA_httpPost;
      window.PDA_httpPost=async(url,headers,body)=>{
       if(JSON.parse(body).action!=='claim')return post(url,headers,body);
       calls.push('claim');
       if(test==='job-slow')return new Promise(()=>{});
       return {status:409,responseText:'{}'};
      };
     }
    },factionCase);
    // No Find gesture, claim or game-page navigation during preparation.
    await page.waitForFunction(()=>document.querySelector('.fs-aa-bar .fs-aa-next .fs-aa-meta')?.textContent.includes('FF 1.40'));
    assert.equal(destinations.length,0);
    assert.deepEqual(await page.evaluate(()=>calls.filter(x=>x==='claim'||x.startsWith('unexpected'))),[]);
    if(factionCase==='job-land'||factionCase==='job-low')await page.waitForFunction(()=>document.querySelector('.fs-command-energy')?.textContent.includes('0/150'));
    assert.match(await next.locator('.fs-aa-label').innerText(),/^(Chain|Mug) target$/);
    assert.match(await next.getAttribute('aria-label'),/Open attack page for #456/);
    if(factionCase==='job-land'){
     assert.deepEqual(destinations,[]);
     assert.deepEqual(await page.evaluate(()=>calls.filter(x=>x.endsWith(' candidates')||x==='claim'||x.startsWith('unexpected'))),[]);
     await next.tap();
     await page.locator('#selected').waitFor({timeout:5000});
     assert.equal(await page.locator('#selected').innerText(),'Fixture 456');
     assert.deepEqual(dialogs,[]);
     assert.equal(page.url(),'https://www.torn.com/loader.php?sid=attack&user2ID=456');
     assert.deepEqual(destinations,[page.url()]);
     assert.deepEqual(errors,[]);
     return;
    }
    assert.equal(await targets.locator('.fs-aa-total').textContent(),'1');
    await targets.tap();
    if(factionCase==='job-late'){
     await bar.locator('.fs-aa-drop').tap();
     await bar.locator('.fs-aa-enemies').tap();
    }
    const pool=bar.locator('.fs-aa-pool');
    await pool.waitFor();
    assert.match(await pool.innerText(),scenario==='prep-chain'?/Chain pool/:/Mug pool/);
    assert.match(await bar.locator('.fs-aa-enemy').innerText(),/#456/);
    assert.equal(destinations.length,0);
    assert.deepEqual(await page.evaluate(()=>calls.filter(x=>x.startsWith('list '))),['list '+mode]);
    await targets.tap();
    if(factionCase==='job-late'){
     await page.evaluate(()=>window.elapsed+=16000);
     await page.waitForTimeout(1250);
     assert.match(await next.locator('.fs-aa-label').innerText(),/^(Chain|Mug) target$/);
     assert.match(await next.innerText(),/L47 · FF 1.40/);
     assert.equal(await next.getAttribute('title'),null);
     assert.equal(await next.isEnabled(),true);
    }
    if(factionCase==='job-edge')await page.evaluate(()=>window.elapsed+=13000);
    if(['job-scripted','job-retry'].includes(factionCase))await next.evaluate(el=>el.click());
    else await next.tap();
    const success=!['job-scripted','job-retry'].includes(factionCase);
    if(success)await Promise.race([opened,page.waitForTimeout(3500)]);
    await page.waitForTimeout(300);
    const trace=await page.evaluate(()=>calls);
    assert.deepEqual(trace.filter(x=>x.startsWith('unexpected')),[]);
    assert.deepEqual(dialogs,[]);
    assert.deepEqual(trace.filter(x=>x==='claim'||x.endsWith(' candidates')||x==='location'),[]);
    assert.deepEqual(destinations,success?['https://www.torn.com/loader.php?sid=attack&user2ID=456']:[]);
    assert.deepEqual(errors,[]);
    return;
   }
   if(factionCase){
    await page.setViewportSize({width:360,height:830});
    const full=factionCase==='full';
    if(factionCase==='slow')await page.evaluate(()=>{
     localStorage.removeItem('staxx-torn-api-budget-v1');
     const original=window.fetch;
     window.fetch=async(url,opts)=>{
      const path=new URL(url).pathname;
      if(path.endsWith('/attacksfull')){
       calls.push('slow history');
       await new Promise(resolve=>{window.resumeHistory=resolve;});
      }
      if(path.endsWith('/log'))calls.push('manual mug log');
      return original(url,opts);
     };
    });
    else await page.evaluate(full=>{
     const now=Date.now(),entries=Array(21).fill(now);
     if(full)entries.unshift(now-56000);
     localStorage.setItem('staxx-torn-api-budget-v1',JSON.stringify(entries));
    },full);
    await next.tap();
    if(full){
     await page.waitForFunction(()=>document.querySelector('.fs-aa-next .fs-aa-meta')?.textContent.startsWith('Retry in '));
     await page.waitForFunction(()=>document.querySelector('.fs-aa-next .fs-aa-meta')?.textContent==='Find targets');
     // Let the optional five-second drug retry become due before the next tap.
     if(scenario==='prep-chain'){
      await page.waitForTimeout(2500);
      assert.equal(await page.evaluate(()=>calls.filter(x=>x==='GET cooldowns').length),1);
     }
     assert.deepEqual(await page.evaluate(()=>calls.filter(x=>['location','FFS owner','GET get-stats','read candidates'].includes(x))),[]);
     await next.tap();
    }
    await page.waitForFunction(()=>document.querySelector('.fs-aa-next .fs-aa-meta')?.textContent.includes('FF 1.40'),null,{timeout:5500});
    assert.equal(await next.isEnabled(),true);
    if(factionCase==='slow'){
     assert.equal(await page.evaluate(()=>calls.filter(x=>x==='slow history').length),0);
     // Full ranking is still available from an FF-only preview.
     await bar.locator('.fs-aa-targets').tap();
     await bar.locator('.fs-aa-enemy-rank').tap();
     await page.waitForFunction(()=>typeof window.resumeHistory==='function');
     assert.equal(await page.evaluate(()=>calls.filter(x=>x==='slow history').length),1);
     await page.evaluate(()=>window.resumeHistory());
     await page.waitForFunction(()=>calls.includes('manual mug log'));
    }
    const trace=await page.evaluate(()=>calls);
    assert.deepEqual(trace.filter(x=>x.startsWith('unexpected')||['location','FFS owner','GET search','GET get-stats','read candidates','refresh candidates'].includes(x)),['FFS owner','GET get-stats','refresh candidates']);
    assert.deepEqual(errors,[]);
    return;
   }
   if(scenario==='prep-chain'){
    assert.equal(await bar.locator('.fs-aa-current-mode:visible').innerText(),'Chain');
    await page.waitForFunction(()=>document.querySelector('#factionstaxx-status-host .fs-command-drug .fs-top-value')?.textContent==='44m',null,{timeout:12000});
    assert.deepEqual(await page.evaluate(()=>calls.filter(x=>/^GET (bars|cooldowns)$/.test(x)).sort()),['GET bars','GET cooldowns','GET cooldowns']);
    if(ffCase!=='auto')assert.equal(await next.locator('.fs-aa-meta').innerText(),'Find targets');
   }
   if(gym){
    if(ffCase!=='auto'&&!ffCase.startsWith('rank-'))assert.equal(calls.includes('FFS owner'),false);
    if(['wrong','off','withdraw'].includes(ffCase)){
     await next.tap();
     await page.waitForFunction(()=>document.querySelector('.fs-aa-next .fs-aa-label')?.textContent==='FFS settings');
     assert.equal(await next.locator('.fs-aa-meta').innerText(),({wrong:'Wrong FFS key',off:'FFS off',withdraw:'FFS unverified'})[ffCase]);
     const trace=await page.evaluate(()=>calls);
     assert.equal(trace.filter(x=>x==='FFS owner').length,ffCase==='off'?0:1);
     assert.deepEqual(trace.filter(x=>x.startsWith('unexpected')||['GET search','GET check-key','GET get-stats','read candidates','refresh candidates'].includes(x)),[]);
     if(ffCase==='wrong'){
      await next.tap();
      await page.getByRole('button',{name:'Check FFScouter',exact:true}).waitFor();
      assert.equal(await page.evaluate(()=>calls.filter(x=>x==='GET search').length),0);
     }
     assert.deepEqual(errors,[]);
     return;
    }
    const planner=page.locator('[data-fs-module="training.gym-context"]:visible');
    assert.equal(await planner.count(),1);
    assert.match(await planner.innerText(),/10 available trains/);
    assert.match(await planner.innerText(),/250 E trainable now/);
    assert.equal(calls.includes('GET search'),false);
    const toggle=planner.locator('.fs-gym-toggle');
    await toggle.tap();
    assert.equal(await toggle.getAttribute('aria-expanded'),'false');
    assert.equal(await planner.locator('[data-fs-part=stats]').isVisible(),false);
    if(scenario==='prep-chain'){
     // Simulate a host redraw losing the button while the panel survives.
     await toggle.evaluate(el=>el.remove());
     await toggle.waitFor();
     assert.equal(await toggle.count(),1);
     assert.equal(await toggle.getAttribute('aria-expanded'),'false');
    }
    if(ffCase==='auto')await page.waitForFunction(()=>document.querySelector('.fs-aa-bar .fs-aa-next .fs-aa-meta')?.textContent.includes('FF 1.40'));
    else if(ffCase.startsWith('rank-')){
     await page.waitForFunction(()=>calls.includes('GET get-stats')&&document.querySelector('.fs-aa-bar .fs-aa-next')?.disabled===false);
    }else assert.match(await next.getAttribute('aria-label'),/Find targets/);
    // Reproduce the low-energy Gym screenshot with the ordinary stacking
    // allowance already in use. Preserve the sign-in reserve.
    if(scenario==='prep-mug'){
     await page.evaluate(()=>{
      document.querySelector('#gymroot .gym-info span').textContent='10';
      document.querySelector('#sidebarroot .energy_x .bar-value').textContent='10/150';
      localStorage.setItem('staxx-torn-api-budget-v1',JSON.stringify(Array(15).fill(Date.now())));
     });
     await page.waitForFunction(()=>document.querySelector('.fs-command-energy')?.textContent.includes('10/150'));
    }
    if(ffCase.startsWith('rank-')){
     await page.evaluate(()=>localStorage.removeItem('staxx-torn-api-budget-v1'));
     await page.setViewportSize({width:320,height:850});
     await bar.locator('.fs-aa-drop').tap();
     await bar.locator('.fs-aa-enemies').tap({timeout:4000});
     await bar.locator('.fs-aa-enemy-rank').tap({timeout:4000});
     const row=bar.locator('.fs-aa-enemy');
     await page.waitForFunction(()=>document.querySelector('.fs-aa-enemy')?.textContent.includes('won'),null,{timeout:7000});
     assert.match(await bar.locator('.fs-aa-pool').innerText(),/Mug pool/);
     const high=ffCase==='rank-high';
     assert.ok((await row.innerText()).includes(high?'FF 5.00':'FF 1.00'));
     assert.match(await row.innerText(),/won.*avg .712,345/);
     assert.equal(await row.isDisabled(),true);
     assert.match(await row.innerText(),/Mug cooldown · 22h 5[34]m left/);
     const trace=await page.evaluate(()=>calls);
     assert.deepEqual(trace.filter(x=>x.startsWith('unexpected')||['GET search','read candidates','refresh candidates'].includes(x)),[]);
     assert.equal(trace.filter(x=>x==='FFS owner').length,1);
     assert.equal(trace.filter(x=>x==='GET get-stats').length,1);
     assert.deepEqual(errors,[]);
     return;
    }
    if(ffCase==='saved'){
     await page.setViewportSize({width:320,height:850});
     await bar.locator('.fs-aa-drop').tap();
     await bar.locator('.fs-aa-enemies').tap({timeout:4000});
     const row=bar.locator('.fs-aa-enemy');
     await row.waitFor({timeout:4000});
     assert.match(await row.innerText(),/#456 · L47/);
     assert.ok(await row.evaluate(b=>b.scrollWidth<=b.clientWidth+1&&b.getBoundingClientRect().right<=innerWidth));
     assert.deepEqual(await page.evaluate(()=>calls.filter(x=>x.startsWith('list ')||['location','FFS owner','GET search','read candidates','refresh candidates'].includes(x))),['list '+(scenario==='prep-chain'?'chain':'mug')]);
     await row.tap();
    }else if(ffCase!=='auto')await next.tap();
    const age=scenario==='prep-chain'?'30d':'1d';
    const level=ffCase==='auto'?47:50;
    await page.waitForFunction(text=>document.querySelector('.fs-aa-next .fs-aa-meta')?.textContent===text,'L'+level+' · FF 1.40 · '+age,{timeout:9000});
    assert.equal(await next.isEnabled(),true);
    assert.match(await next.locator('.fs-aa-label').innerText(),/^(Chain|Mug) target$/);
    assert.equal(await page.evaluate(()=>calls.filter(x=>x==='GET search').length),['saved','auto'].includes(ffCase)?0:1);
    const owners=await page.evaluate(()=>calls.filter(x=>['location','FFS owner','GET search','GET get-stats'].includes(x)));
    assert.deepEqual(owners,[ffCase==='default'?'location':'FFS owner',...(['saved','auto'].includes(ffCase)?[]:['GET search']),'GET get-stats']);
    const preview='Level '+level+' · FF 1.40 · Last active '+age+' ago'+(ffCase==='auto'?' · 1 queued':'');
    assert.ok((await next.getAttribute('aria-label')).includes(preview));
    for(const width of [320,360,390]){
     await page.setViewportSize({width,height:850});
     assert.ok(await next.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1),scenario+' preview at '+width);
    }
    await bar.locator('.fs-aa-drop').tap();
    if(ffCase==='auto'){
     const rows=bar.locator('.fs-aa-lineup-row:visible');
     assert.equal(await rows.count(),1);
     assert.equal(await rows.locator('.fs-aa-person').innerText(),'#456');
     assert.equal(await rows.locator('.fs-aa-estimate').innerText(),'FF 1.40');
     assert.equal(await rows.locator('.fs-aa-status').innerText(),'L47');
     assert.equal(await rows.locator('.fs-aa-hint').innerText(),age+' ago');
    }else assert.equal(await bar.locator('.fs-aa-preview:visible').innerText(),preview);
    await bar.locator('.fs-aa-drop').tap();
    await page.evaluate(()=>{
     document.querySelector('#gymroot .gym-info span').textContent='10';
     document.querySelector('#sidebarroot .energy_x .bar-value').textContent='10/150';
    });
    await page.waitForFunction(()=>document.querySelector('.fs-command-energy')?.textContent.includes('10/150'));
    assert.equal(await next.isEnabled(),true);
    const seen=await page.evaluate(()=>window.calls);
    assert.deepEqual(seen.filter(x=>['location','FFS owner'].includes(x)||x.startsWith('search ')||x.endsWith(' candidates')||x==='unexpected post'),[ffCase==='default'?'location':'FFS owner',...(ffCase==='auto'?[]:ffCase==='saved'?['refresh candidates']:[scenario==='prep-chain'?'search ASC':'search DESC','read candidates',...(scenario==='prep-mug'?['refresh candidates']:[])])]);
    assert.equal(await toggle.getAttribute('aria-expanded'),'false');
    await toggle.tap();
    assert.equal(await planner.locator('[data-fs-part=stats]').isVisible(),true);
    await page.waitForFunction(()=>document.querySelector('[data-fs-module="training.gym-context"]').innerText.includes('0 E trainable now · 10 E remaining'),null,{timeout:9000});
    assert.equal(await bar.locator('.fs-top-phase').innerText(),label);
    assert.equal(await planner.count(),1);
    assert.equal(await page.evaluate(()=>localStorage.getItem('factionstaxx-gym-collapsed-v1')),'0');
    if(scenario==='prep-chain'){
     assert.deepEqual(await page.evaluate(()=>calls.filter(c=>c.startsWith('unexpected'))),[]);
     await toggle.tap();
     await page.reload();
     await load(scenario);
     await toggle.waitFor();
     assert.equal(await toggle.getAttribute('aria-expanded'),'false');
     assert.equal(await planner.locator('[data-fs-part=stats]').isVisible(),false);
     await toggle.tap();
     assert.equal(await planner.locator('[data-fs-part=stats]').isVisible(),true);
    }
   }
   if(scenario==='prep-old'){
    const style=bar.locator('select.fs-header-style-select');
    await page.evaluate(()=>{
     const header=document.createElement('header');header.id='headerroot';
     header.style.cssText='position:sticky;top:0;height:36px';
     document.body.prepend(header);document.querySelector('#mainContent').style.minHeight='2500px';
    });
    for(const width of [320,390,500]){
     await page.setViewportSize({width,height:850});
     const heights={};
     for(const mode of ['full','compact','static','minimal']){
      await style.selectOption(mode);
      await page.waitForFunction(m=>document.querySelector('#factionstaxx-status-host').dataset.headerDisplay===m,mode==='static'?'compact':mode);
      assert.equal(await bar.locator('[data-metric=reset]:visible').count(),0);
      assert.equal(await bar.locator('.fs-top-plan:visible').count(),1);
      for(const selector of ['.fs-command-drug','.fs-command-energy','.fs-aa-next'])
       assert.equal(await bar.locator(selector+':visible').count(),1,mode+' '+selector);
      assert.equal(await bar.locator('.fs-aa-save:visible').count(),0);
      assert.equal(await bar.locator('.fs-combat-controls:visible').count(),mode==='minimal'?0:1);
      // The attack runtime rejects a narrower basis on its next measurement.
      assert.equal(await bar.locator('.fs-command-actions').evaluate(el=>getComputedStyle(el).flexBasis),'280px');
      assert.equal(await bar.locator('.fs-aa-next:visible .fs-aa-meta').innerText(),'Check FFScouter');
      assert.ok(await bar.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      heights[mode]=await bar.evaluate(el=>el.offsetHeight);
     }
     assert.equal(heights.static,heights.compact);
     assert.ok(heights.minimal<heights.compact&&heights.compact<=heights.full,JSON.stringify(heights));
    }
    await style.selectOption('compact');
    await page.waitForFunction(()=>document.querySelector('#factionstaxx-status-host').dataset.compactSticky==='true');
    await style.selectOption('static');
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('fs-header-display-v1:123'))),{mode:'compact',sticky:false,chainWarning:90});
    await page.evaluate(()=>scrollTo(0,800));
    await page.waitForFunction(()=>document.querySelector('#factionstaxx-status-host').getBoundingClientRect().bottom<0);
    assert.equal(await bar.getAttribute('data-compact-sticky'),null);
    assert.equal(await style.inputValue(),'static');
    await page.reload();
    await load(scenario);
    await bar.locator('select.fs-header-style-select:enabled').waitFor();
    assert.equal(await style.inputValue(),'static');
    assert.equal(await bar.getAttribute('data-header-display'),'compact');
    await style.selectOption('compact');
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('fs-header-display-v1:123')).sticky),true);
   }
   await page.evaluate(()=>window.releaseCache?.());
  }
  if(scenario==='stale')assert.match(await next.textContent(),/Phase stale/);
  if(['conflict','scheduled'].includes(scenario))assert.match(await next.textContent(),/Phase unknown/);
  if(scenario.startsWith('recheck-')){
   assert.match(await next.textContent(),/Phase stale/);
   assert.equal(calls.filter(x=>x==='GET me').length,2);
   await page.locator('.fs-aa-drop:visible').tap();
   assert.match(await page.locator('.fs-aa-menu-heading:visible').textContent(),/Reselect/);
   const same=page.locator('.fs-aa-mode[aria-label="chain"]');
   await same.evaluate(b=>b.click());
   assert.equal(await page.evaluate(()=>calls.filter(x=>x==='GET me').length),2);
   await same.tap();
   await page.waitForTimeout(1600);
   const after=await page.evaluate(()=>window.calls);
   assert.equal(after.filter(x=>x==='GET me').length,3,scenario+' '+JSON.stringify(after));
   assert.equal(after.includes('location'),scenario==='recheck-ok');
   assert.equal(await page.locator('.fs-aa-next:enabled:visible').count(),scenario==='recheck-ok'?1:0);
   if(scenario==='recheck-ok')assert.match(await next.textContent(),/Find targets/);
   if(scenario==='recheck-old'){
    assert.match(await next.textContent(),/Still stale/);
    await page.locator('.fs-aa-drop:visible').tap();
    await same.tap();
    assert.equal(await page.evaluate(()=>calls.filter(x=>x==='GET me').length),3);
   }
  }
  if(scenario.startsWith('renew')){
   assert.equal(calls.filter(x=>x==='mock renewal').length,1);
   assert.equal(calls.filter(x=>x==='GET me').length,scenario==='renew'?3:scenario==='renew-denied'?2:1);
   const choice=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('factionstaxx-verified-session-v1')).attackChoices?.attackDeveloperOptIn);
   assert.equal(choice,scenario==='renew-denied'?undefined:scenario==='renew');
  }
  if(scenario.startsWith('resume-')){
   await page.evaluate(async()=>{
    let hidden=false;
    Object.defineProperty(document,'hidden',{configurable:true,get:()=>hidden});
    window.flip=value=>{hidden=value;document.dispatchEvent(new Event('visibilitychange'));};
    flip(true);flip(true);
   });
   await page.locator('.fs-aa-bar .fs-aa-next:enabled:visible').waitFor({state:'hidden'});
   await page.evaluate(()=>{flip(false);flip(false);});
   await page.waitForFunction(()=>window.calls.filter(c=>c==='GET me').length>=3);
   if(scenario==='resume-on'){
    await page.locator('.fs-aa-bar .fs-aa-next:enabled:visible').waitFor();
    assert.match(await next.textContent(),/Find targets|Searching|Chain target|Mug target|No saved match/);
   }else{
    await page.waitForTimeout(350);
    assert.equal(await page.locator('.fs-aa-bar .fs-aa-next:enabled:visible').count(),0);
   }
   const after=await page.evaluate(()=>window.calls);
   assert.equal(after.filter(c=>c==='GET me').length,3);
   assert.equal(after.filter(c=>c==='GET attack-preferences').length,scenario==='resume-on'?2:1);
  }
  if(scenario==='mode'){
   const counter=page.locator('.fs-aa-targets:visible');
   await counter.locator('.fs-aa-total').filter({hasText:/^0$/}).waitFor({timeout:4000});
   assert.match(await counter.getAttribute('aria-label'),/^Chain targets/);
   const menu=page.locator('.fs-aa-drop:visible');
   await menu.tap();
   await page.locator('.fs-aa-mode[aria-label="mug"]').tap();
   await page.waitForFunction(()=>typeof window.finishMode==='function');
   assert.equal(await menu.isDisabled(),true);
   assert.equal(await next.isDisabled(),true);
   assert.match(await next.textContent(),/Saving mug/);
   assert.equal(await page.locator('.fs-aa-current-mode:visible').textContent(),'Chain');
   await page.evaluate(()=>finishMode());
   await page.locator('.fs-aa-current-mode:visible').filter({hasText:/^Mug$/}).waitFor();
   assert.equal(await menu.isEnabled(),true);
   await counter.locator('.fs-aa-total').filter({hasText:/^0$/}).waitFor({timeout:4000});
   assert.match(await counter.getAttribute('aria-label'),/^Mug targets/);
   assert.deepEqual(await page.evaluate(()=>calls.filter(x=>x.startsWith('list '))),['list chain','list mug']);
   assert.equal(await page.evaluate(()=>window.calls.filter(c=>c==='mock mode save').length),1);
  }
  if(scenario==='chain'){
   await page.locator('.fs-aa-drop:visible').tap();
   await page.getByRole('button',{name:'Attack Assistant settings',exact:true}).tap();
   await page.locator('.fs-aa-settings:visible').waitFor();
   assert.match(await page.locator('.fs-aa-settings-entry').textContent(),/Combat page observation/);
   assert.equal(await page.locator('.fs-aa-settings select').first().inputValue(),'chain');
  }
  assert.deepEqual(await page.evaluate(()=>window.calls.filter(c=>c.startsWith('unexpected'))),[]);
  const target=new URL(page.url());target.searchParams.delete('__factionstaxx_ui');
  assert.equal(target.href,gym?url.replace('index.php','gym.php'):url);
  assert.deepEqual(errors,[]);
 }finally{await page.context().close();}
}
async function checkColdResources(browser,installer,scenario){
 const errors=[],page=await offline(browser,errors);
 try{
  await page.evaluate(s=>{
   const id=123,now=Date.now(),calls=window.calls=[];
   const member={id,name:'Fixture',permissions:s==='denied'?[]:['personal','status_bar'],groups:['member'],collectionEnabled:false,competitionsEnabled:false,
    war:{phase:'training',mode:'normal',warId:null,opponentId:null,observed:now}};
   localStorage.setItem('factionstaxx-consent-'+id,'factionstaxx-2026-11-v2');
   for(const purpose of ['gym','resource','activity'])localStorage.setItem('factionstaxx-'+purpose+'-consent-'+id,'0');
   if(s==='capacity-valid'){
    sessionStorage.setItem('factionstaxx-session-wait-v1',String(now+180000));
    window.PDA_httpPut=async()=>{calls.push('unexpected PUT');throw Error('unexpected renewal');};
   }
   if(s==='service'||s==='throttled'||s==='capacity'){
    if(s==='capacity'){
     const now=Date.now;window.shift=0;Date.now=()=>now()+window.shift;
    }
    window.PDA_httpPut=async url=>{
     calls.push('put '+new URL(url).pathname.split('/').at(-1));
     await new Promise(resolve=>{window.finishSession=resolve;});
     return {status:s==='service'?503:429,responseText:s==='capacity'?JSON.stringify({error:'Fixture busy; retry in five minutes'}):'{}'};
    };
   }else sessionStorage.setItem('factionstaxx-verified-session-v1',JSON.stringify({id,token:'a'.repeat(64),expires:now+(s==='capacity-valid'?240000:1200000)}));
   // Keep the native snapshot pending until after the energy paint.
   if(s==='storage'){
    const schedule=window.setTimeout;
    window.setTimeout=(fn,ms,...args)=>schedule(fn,ms===1200?30000:ms,...args);
    window.PDA_storage={getMany:()=>new Promise(resolve=>{window.releaseCache=()=>resolve({});}),setMany:async()=>{}};
   }
   function torn(path){
    if(path==='basic')return {profile:{id,name:'Fixture',status:{state:'Okay',until:null}}};
    if(path==='faction')return {faction:{id:57819,position:'Member'}};
    if(path==='bars')return {bars:{energy:{current:87,maximum:150}}};
    if(path==='cooldowns')return {cooldowns:{drug:0,medical:0,booster:0}};
    return {};
   }
   window.fetch=async (url,opts)=>{
    const u=new URL(url),path=u.pathname.split('/').at(-1);
    if(u.origin!=='https://api.torn.com'||opts?.method&&opts.method!=='GET'){calls.push('unexpected web');throw Error('unexpected web');}
    calls.push('web '+path);
    if(s==='web'&&['bars','cooldowns'].includes(path))await new Promise((_,reject)=>opts.signal.addEventListener('abort',()=>reject(Error('blocked'))));
    return {ok:true,status:200,json:async()=>torn(path)};
   };
   window.PDA_httpGet=async url=>{
    const u=new URL(url),path=u.pathname.split('/').at(-1);
    calls.push('native '+path);
    if(!['me','reference-data'].includes(path)&&u.origin!=='https://api.torn.com')calls.push('unexpected native');
    if(s==='fallback'&&path==='bars')throw Error('bridge unavailable');
    if(u.origin==='https://api.torn.com'||path==='me')return {status:200,responseText:JSON.stringify(path==='me'?member:torn(path))};
    return {status:503,responseText:'{}'};
   };
  },scenario);
  await page.addScriptTag({content:installer.replace('###PDA-APIKEY###','abcdefghijklmnop')});
  if(scenario==='service'||scenario==='throttled'||scenario==='capacity'){
   const label=page.locator('.fs-local-state');
   await page.waitForFunction(()=>typeof window.finishSession==='function');
   assert.equal(await label.textContent(),'Verifying account');
   await page.evaluate(()=>window.finishSession());
   await page.waitForFunction(()=>document.querySelector('.fs-local-state')?.textContent!=='Verifying account');
   assert.match(await label.textContent(),scenario==='service'?/^Not connected$/:/retry in/i);
   assert.deepEqual(await page.evaluate(()=>window.calls),['native basic','native faction','put session']);
   assert.equal(await page.evaluate(()=>sessionStorage.getItem('factionstaxx-verified-session-v1')),null);
   if(scenario==='capacity'){
    assert.match(await label.textContent(),/retry in (?:5:00|4:5[0-9])/i);
    assert.equal(await page.evaluate(()=>localStorage.getItem('staxx-torn-api-cooldown-v1')),null);
    const deadline=await page.evaluate(()=>Number(sessionStorage.getItem('factionstaxx-session-wait-v1')));
    assert.ok(Number.isSafeInteger(deadline)&&deadline>0);
    await page.evaluate(()=>{window.shift=95000;});
    await page.waitForFunction(()=>/retry in 3:/i.test(document.querySelector('.fs-local-state')?.textContent||''));
    assert.deepEqual(await page.evaluate(()=>window.calls),['native basic','native faction','put session']);
    assert.equal(await page.evaluate(()=>Number(sessionStorage.getItem('factionstaxx-session-wait-v1'))),deadline);
    await page.evaluate(()=>{window.shift=301000;});
    await page.waitForFunction(()=>window.calls.filter(c=>c==='put session').length===2);
    assert.deepEqual(await page.evaluate(()=>window.calls),['native basic','native faction','put session','native basic','native faction','put session']);
   }
   if(scenario==='throttled')assert.match(await label.textContent(),/retry in 1:/i);
   assert.deepEqual(errors,[]);
   return;
  }
  if(scenario==='denied'){
   await page.waitForFunction(()=>document.querySelector('.sx-action')?.textContent.includes('Current energy unavailable'));
   const reads=await page.evaluate(()=>window.calls.filter(x=>/ (bars|cooldowns|objectives)$/.test(x)||x.startsWith('unexpected')));
   assert.deepEqual(reads,[]);
   assert.deepEqual(errors,[]);
   return;
  }
  await page.waitForFunction(()=>document.querySelector('.fs-command-energy:not([hidden]) .fs-top-value')?.textContent==='87/150');
  const calls=await page.evaluate(()=>window.calls);
  assert.deepEqual(errors,[]);
  assert.equal(calls.some(x=>x.startsWith('unexpected')),false);
  assert.equal(calls.filter(x=>x==='native me').length,1);
  for(const name of ['bars','cooldowns']){
   const reads=calls.filter(x=>x.endsWith(' '+name));
   assert.deepEqual(reads,scenario==='fallback'&&name==='bars'?['native bars','web bars']:['native '+name]);
   assert.ok(calls.indexOf('native me')<calls.indexOf('native '+name));
  }
  if(scenario==='storage')await page.evaluate(()=>window.releaseCache());
 }finally{await page.context().close();}
}
async function checkLostTransport(browser,installer){
 const errors=[],page=await offline(browser,errors);
 try{
  await page.evaluate(()=>{
   window.calls=[];
   window.PDA_httpGet=async url=>{
    const name=new URL(url).pathname.split('/').at(-1);
    calls.push(name);
    const data=calls.length===1?{}:name==='basic'?{profile:{id:123,name:'Fixture'}}:{faction:{id:57819}};
    return {status:200,responseText:JSON.stringify(data)};
   };
   window.fetch=async()=>{calls.push('page');throw new TypeError('Failed to fetch');};
  });
  await page.addScriptTag({content:installer.replace('###PDA-APIKEY###','abcdefghijklmnop')});
  await page.waitForFunction(()=>document.querySelector('.fs-local-state')?.textContent.includes('Network'));
  await page.waitForFunction(()=>document.querySelector('.fs-local-state')?.textContent==='Connect account');
  assert.deepEqual(await page.evaluate(()=>calls),['basic','page','basic','faction']);
  assert.deepEqual(errors,[]);
 }finally{await page.context().close();}
}
async function checkPartialBudget(browser,installer){
 const errors=[],page=await offline(browser,errors);
 try{
  await page.evaluate(()=>{
   const now=Date.now,at=now();window.elapsed=0;Date.now=()=>now()+window.elapsed;
   const hits=[at-20000,...Array(28).fill(at)];
   localStorage.setItem('staxx-torn-api-budget-v1',JSON.stringify(hits));
   window.calls=[];
   window.PDA_httpGet=async url=>{
    const path=new URL(url).pathname.split('/').at(-1);
    calls.push(path);
    return {status:200,responseText:JSON.stringify(path==='basic'?{profile:{id:123,name:'Fixture'}}:{faction:{id:57819}})};
   };
  });
  await page.addScriptTag({content:installer.replace('###PDA-APIKEY###','abcdefghijklmnop')});
  await page.waitForFunction(()=>document.querySelector('.fs-local-state')?.textContent.includes('API budget'));
  assert.deepEqual(await page.evaluate(()=>calls),['basic']);
  await page.evaluate(()=>{window.elapsed=41000;});
  await page.waitForFunction(()=>document.querySelector('.fs-local-state')?.textContent==='Connect account');
  assert.deepEqual(await page.evaluate(()=>calls),['basic','faction']);
  assert.deepEqual(errors,[]);
 }finally{await page.context().close();}
}
async function checkFreshPdaTab(browser,installer){
 const errors=[],page=await offline(browser,errors);
 const deviceKey='factionstaxx-pda-server-check-v1',slot='factionstaxx-pda-check-v1',sessionKey='factionstaxx-verified-session-v1';
 async function start(mode,stamp){
  await page.goto(url);
  await page.evaluate(({mode,stamp,slot})=>{
   sessionStorage.clear();localStorage.clear();
   const now=Date.now(),calls=window.calls=[];
   if(mode!=='withdrawn')localStorage.setItem('factionstaxx-consent-123','factionstaxx-2026-11-v2');
   for(const kind of ['gym','resource','activity'])localStorage.setItem('factionstaxx-'+kind+'-consent-123','0');
   if(mode==='off-again')localStorage.setItem('factionstaxx-pda-fast-off-v1:123','1');
   if(mode.startsWith('device-')){
    localStorage.setItem('factionstaxx-pda-server-check-v1',JSON.stringify(stamp));
    localStorage.setItem('staxx-torn-api-budget-v1',JSON.stringify(Array(40).fill(Date.now()-14000)));
    if(mode==='device-limit')localStorage.setItem('staxx-torn-api-cooldown-v1',String(now+90000));
    if(mode==='device-wait')sessionStorage.setItem('factionstaxx-session-wait-v1',String(now+180000));
   }else if(stamp){
    localStorage.setItem(slot,JSON.stringify(mode==='edited'?{...stamp,at:stamp.at-1}:stamp));
    if(mode==='expired'){const clock=Date.now;Date.now=()=>clock()+300001;}
    if(mode==='limit')localStorage.setItem('staxx-torn-api-cooldown-v1',String(now+90000));
    localStorage.setItem('staxx-torn-api-budget-v1',JSON.stringify(Array(30).fill(Date.now()-18000)));
   }
   const res=data=>({status:200,responseText:JSON.stringify(data)});
   window.PDA_httpGet=async href=>{
    const u=new URL(href);
    if(u.origin!=='https://api.torn.com')return {status:503,responseText:'{}'};
    const path=u.pathname.split('/').at(-1);calls.push(path);
    return res(path==='basic'?{profile:{id:123,name:'Fixture'}}:{faction:{id:57819}});
   };
   window.PDA_httpPut=async href=>{
    calls.push(new URL(href).pathname.split('/').at(-1));
    if(stamp)await new Promise(resolve=>{window.respond=resolve;});
    if(mode==='denied')return {status:403,responseText:'{}'};
    return res({id:['other','device-other'].includes(mode)?321:123,name:'Fixture',permissions:['status_bar'],groups:['member'],
     token:'a'.repeat(64),expires:now+(mode==='invalid'?-1000:1200000),collectionEnabled:false,
     war:{phase:'training',mode:'normal',warId:null,opponentId:null,observed:now}});
   };
  },{mode,stamp,slot});
  await page.addScriptTag({content:installer.replace('###PDA-APIKEY###',['key','device-key'].includes(mode)?'abcdefghijklmnox':'abcdefghijklmnop')});
 }
 try{
  await start('initial');
  await page.waitForFunction(key=>localStorage.getItem(key),slot);
  const stamp=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),slot);
  assert.deepEqual(Object.keys(stamp).sort(),['at','id','tag']);
  assert.equal(stamp.id,123);assert.match(stamp.tag,/^[a-f0-9]{64}$/);
  assert.deepEqual(await page.evaluate(()=>calls.slice(0,3)),['basic','faction','session']);
  const setting=page.locator('input[aria-label="Fast PDA verification"]');
  const readDevice=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),deviceKey);
  await page.waitForFunction(key=>localStorage.getItem(key),deviceKey);
  assert.equal(await setting.isChecked(),true);
  const device=await readDevice();
  assert.deepEqual(Object.keys(device).sort(),['id','tag']);
  assert.equal(device.id,123);assert.notEqual(device.tag,stamp.tag);
  await setting.evaluate(el=>el.click());
  assert.equal(await readDevice(),null);
  assert.equal(await page.evaluate(key=>localStorage.getItem(key),slot),null);
  assert.equal(await page.evaluate(()=>localStorage.getItem('factionstaxx-pda-fast-off-v1:123')),'1');
  await start('off-again');
  await page.waitForFunction(key=>sessionStorage.getItem(key),sessionKey);
  await page.waitForFunction(()=>!document.querySelector('input[aria-label="Fast PDA verification"]').disabled);
  assert.equal(await setting.isChecked(),false);
  assert.equal(await readDevice(),null);
  assert.equal(await page.evaluate(key=>localStorage.getItem(key),slot),null);
  await setting.evaluate(el=>el.click());
  await page.waitForFunction(key=>localStorage.getItem(key),deviceKey);
  assert.deepEqual(await readDevice(),device);
  assert.equal(await page.evaluate(()=>localStorage.getItem('factionstaxx-pda-fast-off-v1:123')),null);
  for(const mode of ['device-cold','device-other','device-cancel']){
   await start(mode,device);
   await page.waitForFunction(()=>window.respond!==undefined);
   assert.equal(await page.evaluate(key=>sessionStorage.getItem(key),sessionKey),null);
   if(mode==='device-cancel')await page.evaluate(key=>localStorage.removeItem(key),deviceKey);
   await page.evaluate(()=>window.respond());
   if(mode==='device-cold'){
    await page.waitForFunction(key=>sessionStorage.getItem(key),sessionKey);
    assert.deepEqual(await readDevice(),device);
   }else{
    await page.waitForFunction(()=>/retry in/i.test(document.querySelector('.fs-local-state')?.textContent||''));
    assert.equal(await page.evaluate(key=>sessionStorage.getItem(key),sessionKey),null);
   }
   assert.deepEqual(await page.evaluate(()=>calls),['session']);
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('staxx-torn-api-budget-v1')).length),40);
  }
  for(const mode of ['device-key','device-limit','device-wait']){
   await start(mode,device);
   await page.waitForFunction(()=>/retry in/i.test(document.querySelector('.fs-local-state')?.textContent||''));
   assert.deepEqual(await page.evaluate(()=>calls),[]);
  }
  for(const mode of ['fresh','other','denied','invalid','withdraw-during']){
   await start(mode,stamp);
   await page.waitForFunction(()=>window.respond!==undefined);
   assert.equal(await page.evaluate(key=>sessionStorage.getItem(key),sessionKey),null);
   assert.equal(await page.locator('.fs-top-phase:visible').count(),0);
   await page.evaluate(mode=>{
    if(mode==='withdraw-during')localStorage.removeItem('factionstaxx-consent-123');
    window.respond();
   },mode);
   if(mode==='fresh'){
    await page.waitForFunction(key=>sessionStorage.getItem(key),sessionKey);
    assert.deepEqual(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),slot),stamp);
    await page.waitForFunction(key=>localStorage.getItem(key),deviceKey);
    assert.deepEqual(await readDevice(),device);
   }else{
    await page.waitForFunction(key=>!localStorage.getItem(key),slot);
    assert.equal(await page.evaluate(key=>sessionStorage.getItem(key),sessionKey),null);
   }
   assert.deepEqual(await page.evaluate(()=>calls),['session'],mode);
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('staxx-torn-api-budget-v1')).length),30);
  }
  for(const mode of ['withdrawn','key','expired','edited','limit']){
   await start(mode,stamp);
   await page.waitForFunction(()=>/retry in/i.test(document.querySelector('.fs-local-state')?.textContent||''));
   assert.deepEqual(await page.evaluate(()=>calls),[],mode);
   assert.equal(await page.evaluate(key=>sessionStorage.getItem(key),sessionKey),null);
  }
  assert.deepEqual(errors,[]);
 }finally{await page.context().close();}
}
async function checkPda(browser,installer){
 await checkFreshPdaTab(browser,installer);
 await checkLostTransport(browser,installer);
 await checkPartialBudget(browser,installer);
 for(const s of ['normal','full','limited','bridge','page-limited','native-return','empty','bad-pair','bad-member','denied','throttled','busy','no-space'])await checkIdentity(browser,installer,s);
 for(const s of ['web','storage','fallback','denied','service','throttled','capacity','capacity-valid'])await checkColdResources(browser,installer,s);
 console.log('PASS simulated PDA verified resources with stalled page transport, pending storage and native fallback');
 for(const s of ['prep-old','prep-live','prep-chain','prep-mug','prep-conflict','prep-stack','recheck-ok','recheck-old','recheck-match','recheck-denied','device-on','device-off','device-withdraw','device-denied','device-malformed','device-other','sync-timeout','sync-busy','sync-lost','sync-revoked','sync-denied','sync-ok','sync-offline','chain','mug','refreshed','mode','defaults','recovered','resume-on','resume-revoked','renew','renew-off','renew-denied','conflict','off','disabled','revoked','wrong','stale','scheduled','unavailable']){console.log('Checking PDA',s);await checkCombat(browser,installer,s);}
 for(const variant of ['separate','wrong','off','withdraw'])await checkCombat(browser,installer,'prep-mug',variant);
 await checkCombat(browser,installer,'prep-chain','separate');
 for(const variant of ['job-late','job-edge','job-scripted','job-retry','job-low','job-conflict','job-budget','job-denied'])await checkCombat(browser,installer,'prep-chain','auto',variant);
 for(const mode of ['prep-chain','prep-mug'])await checkCombat(browser,installer,mode,'auto','job-land');
 for(const mode of ['prep-chain','prep-mug'])await checkCombat(browser,installer,mode,'auto','job-ready');
 await checkCombat(browser,installer,'prep-chain','auto','job-ready',true);
 await checkCombat(browser,installer,'prep-chain','auto','job-replace');
 await checkCombat(browser,installer,'prep-mug','auto','job-late');
 await checkCombat(browser,installer,'prep-mug','auto','job-slow');
 await checkCombat(browser,installer,'prep-mug','auto','job-idle');
 await checkCombat(browser,installer,'prep-chain','auto','one');
 await checkCombat(browser,installer,'prep-mug','auto','full');
 await checkCombat(browser,installer,'prep-chain','auto','full');
 await checkCombat(browser,installer,'prep-mug','auto','slow');
 for(const mode of ['prep-chain','prep-mug'])await checkCombat(browser,installer,mode,'saved');
 for(const mode of ['prep-chain','prep-mug']){
  await checkCombat(browser,installer,mode,'auto');
  await checkCombat(browser,installer,mode,'expired');
 }
 for(const variant of ['rank-low','rank-high'])await checkCombat(browser,installer,'prep-mug',variant);
 console.log('PASS simulated PDA identity budget and member Attack Assistant controls');
}
module.exports={checkPda};
