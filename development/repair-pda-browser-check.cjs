'use strict';
// Disposable mobile contexts with a synthetic PDA key. Every network path
// is intercepted. Never tap an attack, search, save or game control.
const assert=require('node:assert/strict');
const url='https://www.torn.com/index.php';
async function offline(browser,errors,web){
 const page=await browser.newPage({viewport:{width:390,height:850},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 page.setDefaultTimeout(8000);
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',route=>{
  const req=route.request(),u=new URL(req.url());
  if(req.isNavigationRequest()&&req.url()===url)return route.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><main id="mainContent">Offline</main>'});
  if(web&&u.origin==='https://api.torn.com'&&['GET','OPTIONS'].includes(req.method()))web.push(u.pathname);
  else errors.push('Unexpected request '+u.pathname);
  return route.abort('failed');
 });
 await page.goto(url);
 return page;
}
async function checkIdentity(browser,installer,scenario){
 const errors=[],web=[],page=await offline(browser,errors,web);
 try{
  await page.evaluate(s=>{
   const bridge=['bridge','page-limited','native-return'].includes(s);
   const calls=window.calls=[],n=s==='full'?30:s==='limited'?0:s==='native-return'?26:bridge?27:28;
   if(bridge)window.fetch=async (url,opts)=>{
    const u=new URL(url);calls.push('web '+u.pathname);
    if(u.origin!=='https://api.torn.com'||opts.credentials!=='omit'||opts.redirect!=='error'||opts.cache!=='no-store')throw Error('Unexpected page access');
    if(s==='native-return'&&u.pathname.endsWith('/faction'))throw Error('Page unavailable');
    const data=s==='page-limited'?{error:{code:5,error:'Fixture limit'}}:u.pathname.endsWith('/basic')?{profile:{id:123,name:'Fixture'}}:{faction:{id:57819,position:'Member'}};
    return new Response(JSON.stringify(data));
   };
   localStorage.setItem('staxx-torn-api-budget-v1',JSON.stringify(Array(n).fill(Date.now())));
   window.PDA_httpGet=async url=>{
    const u=new URL(url);calls.push(u.pathname);
    if(u.origin!=='https://api.torn.com'||!['/v2/user/basic','/v2/user/faction'].includes(u.pathname))throw Error('Unexpected read');
    if(bridge&&(s!=='native-return'||u.pathname.endsWith('/basic')))throw Error('Unavailable bridge');
    const data=s==='limited'?{error:{code:5,error:'Fixture limit'}}:u.pathname.endsWith('/basic')?{profile:{id:123,name:'Fixture'}}:{faction:{id:57819,position:'Member'}};
    return {status:200,responseText:JSON.stringify(data)};
   };
  },scenario);
  await page.addScriptTag({content:installer.replace('###PDA-APIKEY###','abcdefghijklmnop')});
  await page.waitForFunction(()=>/retry in|Connect account/i.test(document.querySelector('.fs-local-state')?.textContent||''),null,{timeout:8000});
  const result=await page.evaluate(()=>({text:document.querySelector('.fs-local-state').textContent,calls,budget:JSON.parse(localStorage.getItem('staxx-torn-api-budget-v1')).length,cooldown:Number(localStorage.getItem('staxx-torn-api-cooldown-v1'))>Date.now()}));
  assert.deepEqual(errors,[]);
  assert.deepEqual(web,[]);
  if(['bridge','page-limited','native-return'].includes(scenario)){
   const expected=['/v2/user/basic','web /v2/user/basic'];
   if(scenario!=='page-limited')expected.push('web /v2/user/faction');
   if(scenario==='native-return')expected.push('/v2/user/faction');
   assert.deepEqual(result.calls,expected);
   assert.equal(result.budget,scenario==='page-limited'?29:30);
   assert.equal(result.cooldown,scenario==='page-limited');
   assert.match(result.text,scenario==='page-limited'?/retry in/i:/Connect account/i);
   return;
  }
  const normal=scenario==='normal',limited=scenario==='limited';
  assert.deepEqual(result.calls,normal?['/v2/user/basic','/v2/user/faction']:limited?['/v2/user/basic']:[]);
  assert.equal(result.budget,limited?1:30);
  assert.equal(result.cooldown,limited);
  assert.match(result.text,normal?/Connect account/i:/retry in/i);
 }finally{await page.close();}
}
async function checkCombat(browser,installer,scenario){
 const errors=[],page=await offline(browser,errors);
 try{
  await page.evaluate(s=>{
   const now=Date.now(),id=123,token='a'.repeat(64),permissions=['personal','status_bar','war'],expires=now+(s.startsWith('renew')?120000:1200000);
   const calls=window.calls=[];
   let checks=0;
   localStorage.setItem('factionstaxx-consent-'+id,'factionstaxx-2026-11-v2');
   for(const purpose of ['gym','resource','activity'])localStorage.setItem('factionstaxx-'+purpose+'-consent-'+id,'0');
   sessionStorage.setItem('factionstaxx-verified-session-v1',JSON.stringify({id,token,expires,attackChoices:{permissions:JSON.stringify(permissions),featureConsent:true,attackDeveloperOptIn:s!=='off'&&s!=='renew-off'}}));
   const grant={version:1,playerId:id,enabled:true,audience:'member',modules:['feature.attack-assistant']};
   const member={id,name:'Fixture',permissions,groups:['member'],collectionEnabled:false,competitionsEnabled:false,
    war:{phase:s==='mug'?'peace':'training',mode:'normal',warId:s==='scheduled'?42:null,opponentId:null,observed:['stale','refreshed'].includes(s)?now-120000:now},attackAssistantPilot:grant};
   const res=data=>({status:200,responseText:JSON.stringify(data)});
   window.fetch=async (url,opts)=>{
    const u=new URL(url);if(opts?.method&&opts.method!=='GET'||u.origin!=='https://api.torn.com')calls.push('unexpected web');
    if(u.pathname.endsWith('/basic')&&u.searchParams.has('timestamp'))calls.push('unexpected page location');
    if(u.origin!=='https://api.torn.com')throw Error('blocked web');
    return {ok:true,status:200,json:async()=>torn(u)};
   };
   function torn(u){
    if(u.pathname.endsWith('/basic'))return {profile:{id,name:'Fixture',status:{state:'Okay',until:null}}};
    if(u.pathname.endsWith('/faction'))return {faction:{id:57819,position:'Member'}};
    return {energy:{current:100,maximum:150},cooldowns:{drug:0,medical:0,booster:0}};
   }
   window.PDA_httpGet=async url=>{
    const u=new URL(url),path=u.pathname.split('/').at(-1);calls.push('GET '+path);
    if(u.origin==='https://api.torn.com'){
     if(u.pathname.endsWith('/basic')&&u.searchParams.has('timestamp'))calls.push('location');
     return res(torn(u));
    }
    if(path==='me'){
     checks++;
     if(s==='recovered'&&checks===1)return res({...member,war:{phase:'unknown',mode:'unknown',warId:null,opponentId:null,observed:null}});
     if(s==='resume-revoked'&&checks>2)return res({...member,permissions:['personal','status_bar']});
     if(s==='renew-denied'&&checks>1)return res({...member,attackAssistantPilot:undefined});
     if(s==='revoked'&&checks>1)return res({...member,permissions:['personal','status_bar']});
     if(s==='refreshed'&&checks===2)return res({...member,war:{...member.war,observed:Date.now()}});
     if(s==='conflict'&&checks===2)return res({...member,war:{...member.war,warId:42}});
     return res(member);
    }
    if(path==='attack-preferences'&&s==='defaults')return res({version:1,actorId:id,revision:0,values:{}});
    if(path==='attack-preferences'&&s!=='unavailable')return res({version:1,actorId:s==='wrong'?321:id,revision:2,values:{enabled:s!=='disabled',showTopBar:true,preferredMode:s==='mug'?'mug':'chain'}});
    if(!['reference-data','attack-preferences'].includes(path)&&!(s==='scheduled'&&path==='war-orders'))calls.push('unexpected GET '+s+' '+path);
    return {status:503,responseText:'{}'};
   };
   window.PDA_httpPut=async (url,headers,body)=>{
    if(s.startsWith('renew')&&new URL(url).pathname.endsWith('/session')){
     calls.push('mock renewal');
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
  },scenario);
  await page.addScriptTag({content:installer.replace('###PDA-APIKEY###','abcdefghijklmnop')});
  const enabled=['chain','mug','refreshed','mode','defaults','recovered','resume-on','resume-revoked','renew'].includes(scenario),read=!['off','revoked','renew-off','renew-denied'].includes(scenario);
  const next=page.locator('.fs-aa-next:visible');
  await next.first().waitFor();
  if(enabled){
   await page.locator('.fs-aa-bar .fs-aa-next:enabled:visible').waitFor();
   assert.match(await next.textContent(),/Find targets/);
   assert.equal(await page.locator('.fs-aa-current-mode:visible').textContent(),scenario==='mug'?'Mug':'Chain');
  }else{
   // Allow two normal shell pulses after the verified fallback appears.
   await page.waitForTimeout(2200);
   assert.equal(await next.isDisabled(),true,scenario);
  }
  assert.equal(await next.count(),1);
  const calls=await page.evaluate(()=>window.calls);
  assert.equal(calls.filter(c=>c==='GET attack-preferences').length,read?1:0,scenario);
  assert.equal(calls.includes('location'),enabled,scenario);
  if(['stale','conflict','scheduled'].includes(scenario))assert.match(await next.textContent(),/Phase unknown/);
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
    assert.match(await next.textContent(),/Find targets/);
   }else{
    await page.waitForTimeout(350);
    assert.equal(await page.locator('.fs-aa-bar .fs-aa-next:enabled:visible').count(),0);
   }
   const after=await page.evaluate(()=>window.calls);
   assert.equal(after.filter(c=>c==='GET me').length,3);
   assert.equal(after.filter(c=>c==='GET attack-preferences').length,scenario==='resume-on'?2:1);
  }
  if(scenario==='mode'){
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
  assert.equal(target.href,url);
  assert.deepEqual(errors,[]);
 }finally{await page.close();}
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
 }finally{await page.close();}
}
async function checkPda(browser,installer){
 for(const s of ['normal','full','limited','bridge','page-limited','native-return'])await checkIdentity(browser,installer,s);
 for(const s of ['web','storage','fallback','denied','service','throttled','capacity','capacity-valid'])await checkColdResources(browser,installer,s);
 console.log('PASS simulated PDA verified resources with stalled page transport, pending storage and native fallback');
 for(const s of ['chain','mug','refreshed','mode','defaults','recovered','resume-on','resume-revoked','renew','renew-off','renew-denied','conflict','off','disabled','revoked','wrong','stale','scheduled','unavailable'])await checkCombat(browser,installer,s);
 console.log('PASS simulated PDA identity budget and member Attack Assistant controls');
}
module.exports={checkPda};
