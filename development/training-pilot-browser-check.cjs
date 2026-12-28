'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const selector='[data-fs-module="training.gym-context"]';
const source=fs.readFileSync(process.argv[2],'utf8'),baseline=fs.readFileSync(process.argv[3],'utf8');
async function run(browser,{pilot,bridge,width,script=source}){
 const context=await browser.newContext({viewport:{width,height:850},isMobile:width<720,hasTouch:width<720,serviceWorkers:'block'});
 const page=await context.newPage(),errors=[],escaped=[];
 page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.route('**/*',async r=>{
   const u=new URL(r.request().url());
   if(u.origin==='https://www.torn.com'&&u.pathname==='/gym.php')return r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><main id="mainContent"><button id="native-train">Native Train</button></main>'});
   if(u.origin==='https://api.torn.com')return r.fulfill({contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Authorization, Accept, Content-Type','Access-Control-Allow-Methods':'GET, OPTIONS'},body:JSON.stringify(u.pathname.endsWith('/basic')?{profile:{id:123,name:'Fixture Member'}}:u.pathname.endsWith('/faction')?{faction:{id:57819,position:'Member'}}:{energy:{current:100,maximum:150},nerve:{current:30,maximum:50},happy:{current:1000,maximum:1000},life:{current:100,maximum:100},cooldowns:{drug:0,medical:0,booster:0}})});
   escaped.push(u.origin+u.pathname);return r.abort();
  });
  await page.addInitScript(({pilot,bridge})=>{
   const key='abcdefghijklmnop',token='a'.repeat(64),id=123;
   const perms=['personal','status_bar'];
   const me={id,name:'Fixture Member',groups:['member'],permissions:perms,war:{phase:'training',warId:null},collectionEnabled:false,competitionsEnabled:false};
   const grant={version:1,enabled:true,modules:['training.gym-summary']};
   const calls=[],unexpectedWorkerOrigins=[];let revoked=false,revision=0,pref=true;
   window.fsPilotFixture={calls,unexpectedWorkerOrigins,revoke:()=>{revoked=true;}};
   localStorage.setItem('factionstaxx-consent-'+id,'factionstaxx-2026-11-v2');
   for(const key of ['gym','resource','activity'])localStorage.setItem('factionstaxx-'+key+'-consent-'+id,'0');
   sessionStorage.setItem('factionstaxx-active-gym-v1:'+id,JSON.stringify({owner:id,at:Date.now(),cost:10,name:'Fixture gym'}));
   window.GM_getValue=(k,d)=>k==='factionstaxx-browser-api-key-v1'?key:d;
   window.GM_setValue=()=>{};window.GM_deleteValue=()=>{};
   const respond=(url,method,headers,body)=>{
    const u=new URL(url),route=u.pathname.replace('/v3/faction/','');
    if(u.origin==='https://api.torn.com'){
     const data=u.pathname.endsWith('/basic')?{profile:{id,name:'Fixture Member'}}:u.pathname.endsWith('/faction')?{faction:{id:57819,position:'Member'}}:{energy:{current:100,maximum:150},cooldowns:{drug:0,medical:0,booster:0}};
     return {status:200,responseText:JSON.stringify(data)};
    }
    if(u.origin!=='https://corestaxx.tom-peters.workers.dev'){if(u.pathname.startsWith('/v3/faction/'))unexpectedWorkerOrigins.push(u.origin);return {status:503,responseText:'{"error":"offline fixture"}'};}
    calls.push({route,method});
    let data,status=200;
    if(route==='session'&&method==='PUT'){if(headers.Authorization!=='ApiKey '+key)throw Error('Invalid fixture login');data={...me,token,expires:Date.now()+1200000,...(pilot?{modulePreferencePilotHint:1}:{})};}
    else if(route==='me'&&method==='GET'){if(headers.Authorization!=='Bearer '+token)throw Error('Invalid fixture bearer');data={...me,...(pilot&&!revoked?{modulePreferencePilot:grant}:{})};}
    else if(route==='module-preferences'&&pilot&&!revoked&&headers.Authorization==='Bearer '+token){
     if(method==='PUT'||method==='POST'){const x=JSON.parse(body);if(x.expectedRevision!==revision){status=409;data={error:'conflict'};}else{pref=x.patch['training.gym-summary'];revision++;}}
     data??={userId:String(id),version:1,revision,values:{'training.gym-summary':pref}};
    }else{status=503;data={error:'offline fixture'};}
    return {status,responseText:JSON.stringify(data)};
   };
   if(bridge==='pda'){
    window.PDA_httpGet=(u,h)=>Promise.resolve(respond(u,'GET',h));
    window.PDA_httpPut=(u,h,b)=>Promise.resolve(respond(u,'PUT',h,b));
   }else window.GM_xmlhttpRequest=opts=>queueMicrotask(()=>opts.onload(respond(opts.url,opts.method,opts.headers,opts.data)));
  },{pilot,bridge});
  await page.clock.install({time:new Date('2026-11-15T12:00:00Z')});
  await page.goto('https://www.torn.com/gym.php');await page.bringToFront();
  await page.addScriptTag({content:script});
  await page.waitForFunction(()=>window.fsPilotFixture.calls.some(x=>x.route==='session'),{},{timeout:15000});
  await page.locator('#factionstaxx-status-host').waitFor({state:'visible',timeout:15000});
  const calls=()=>page.evaluate(()=>window.fsPilotFixture.calls);
  const readCount=async()=> (await calls()).filter(x=>x.route==='module-preferences').length;
  const meCount=async()=> (await calls()).filter(x=>x.route==='me').length;
  if(pilot)await page.waitForFunction(()=>window.fsPilotFixture.calls.some(x=>x.route==='me'),{},{timeout:15000});
  await page.getByRole('button',{name:'Open FactionStaxx'}).filter({visible:true}).click();
  await page.getByRole('button',{name:'Settings',exact:true}).click();
  const appearance=page.getByRole('button',{name:/Appearance & display/});
  if(!await appearance.isVisible())await page.getByRole('button',{name:'Back to all settings',exact:true}).click();
  await appearance.click();
  const opt=page.getByRole('switch',{name:'Sync module preferences'});
  if(pilot){
   await opt.waitFor();assert.equal(await opt.isChecked(),false);assert.equal(await readCount(),0);
   const planner=page.locator(selector);
   await planner.waitFor({state:'attached'});
   const original=await planner.elementHandle();
   await opt.click();assert.equal(await opt.isChecked(),true);
   const box=page.locator('.fs-module-pilot');
   const load=box.getByRole('button',{name:/load/i});
   await load.click();
   const pref=box.locator('fieldset input[type=checkbox]');
   await pref.waitFor({state:'visible'});
   assert.equal(await pref.isChecked(),true);
   assert.equal(await planner.count(),1);
   assert.equal(await original.evaluate(n=>n.isConnected),true);
   assert.equal(await readCount(),1);
   // A confirmed change must remove the native planner, then restore it once.
   await pref.click();
   await planner.waitFor({state:'detached'});
   assert.equal(await pref.isChecked(),false);
   await pref.click();
   await planner.waitFor({state:'attached'});
   assert.equal(await planner.count(),1);assert.equal(await pref.isChecked(),true);
   await pref.click();
   await planner.waitFor({state:'detached'});
   const requests=(await calls()).filter(x=>x.route==='module-preferences').map(x=>x.method);
   assert.deepEqual(requests,['GET','GET','PUT','GET','PUT','GET','PUT']);
   await page.evaluate(()=>window.dispatchEvent(new Event('offline')));
   await opt.waitFor({state:'detached'});
   // Dropping the pilot removes its override. The ordinary local planner returns.
   await planner.waitFor({state:'attached'});
   assert.equal(await planner.count(),1);
   await page.evaluate(()=>{history.pushState({},'','/item.php');window.dispatchEvent(new PopStateEvent('popstate'));});
   await page.locator(selector).waitFor({state:'detached'});
   await page.evaluate(()=>{history.pushState({},'','/gym.php');window.dispatchEvent(new PopStateEvent('popstate'));});
   await page.locator(selector).waitFor({state:'attached'});
   assert.equal(await readCount(),requests.length);
  }else{
   assert.equal(await opt.count(),0);assert.equal(await page.getByRole('button',{name:'Check Training module availability'}).count(),0);
   assert.equal(await readCount(),0);
  }
  assert.equal(await page.locator('#native-train').textContent(),'Native Train');assert.deepEqual(escaped,[]);assert.deepEqual(await page.evaluate(()=>window.fsPilotFixture.unexpectedWorkerOrigins),[]);assert.deepEqual(errors,[]);
  console.log('PASS '+bridge+' '+width+'px '+(pilot?'pilot':'ordinary')+' actual userscript');return await meCount();
 }catch(e){console.log('fixture requests',await page.evaluate(()=>window.fsPilotFixture?.calls).catch(()=>null),'unexpected worker origins',await page.evaluate(()=>window.fsPilotFixture?.unexpectedWorkerOrigins).catch(()=>null),'errors',errors,'escaped',escaped);console.log((await page.locator('body').innerText().catch(()=>'' )).slice(0,2500));throw e;}finally{await context.close();}
}
(async()=>{const browser=await chromium.launch({headless:true,...(process.env.FS_CHROMIUM_EXECUTABLE?{executablePath:process.env.FS_CHROMIUM_EXECUTABLE}:{})});
 try{await run(browser,{pilot:true,bridge:'gm',width:1280});await run(browser,{pilot:true,bridge:'pda',width:390});const ordinary=await run(browser,{pilot:false,bridge:'gm',width:390}),original=await run(browser,{pilot:false,bridge:'gm',width:390,script:baseline});assert.equal(ordinary,original,'Ordinary account must not gain /me reads compared with public baseline');}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
