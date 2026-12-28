'use strict';
// Offline mobile fixture. The actual generated registration, shared gym source,
// native bar reader and canonical styles run with synthetic authorised data.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const src=read('development/FactionStaxx.readable.user.js');
const integration=src.split('// BEGIN CORE INTEGRATION ENGINE RUNTIME\n')[1].split('\n// END CORE INTEGRATION ENGINE RUNTIME')[0];
const design=src.match(/function fsDsInstall\(\)\{[\s\S]*?skin\.textContent=\x60([\s\S]*?)\x60;/)[1];
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.FS_CHROMIUM_EXECUTABLE?{executablePath:process.env.FS_CHROMIUM_EXECUTABLE}:{})});
 try{
  // Always run the complete functional and timing checks before paired trials.
  for(const width of [320,390]){
   await coldGym(browser,width,read('FactionStaxx.user.js'));
  }
  if(process.argv[2]){
   const baseline=fs.readFileSync(process.argv[2],'utf8'),candidate=read('FactionStaxx.user.js');
   assert.ok(baseline!==candidate,'Expected a distinct comparison installer');
   const {compareGym}=require('./repair-gym-comparison.cjs');
   await compareGym((width,index)=>coldGym(browser,width,index?candidate:baseline,true));
  }
  for(const width of [320,360,390,768]){
   const page=await browser.newPage({viewport:{width,height:850},deviceScaleFactor:2,isMobile:true,hasTouch:true});
   try{
    const client=await page.context().newCDPSession(page);
    await client.send('Emulation.setCPUThrottlingRate',{rate:4});
    let requests=0;
    await page.route('**/*',r=>r.request().url()==='https://www.torn.com/gym.php'?r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><main id="host"><div id="factionstaxx-status-host"></div><div id="sidebarroot"><div class="bar_x energy_x"><span class="bar-value">100/150</span></div><div class="bar_x happy_x"><span class="bar-value">3475/3475</span></div></div><div id="gymroot"><h2 id="active">Active gym: Test Gym</h2><button id="train">Train</button></div></main>'}):(requests++,r.abort()));
    await page.goto('https://www.torn.com/gym.php');
    await page.addStyleTag({content:'*{box-sizing:border-box}body{margin:0;font-family:Arial}main{padding:4px}'+design});
    await page.addScriptTag({content:'function make(tag,text,parent){const e=document.createElement(tag);parent.append(e);return e;}\n'+read('src/ui/legacy-styles/workspace-typography.js')});
    await page.addScriptTag({content:integration});
    await page.addScriptTag({content:`
      const identity={id:123},connectionEpoch=1,identityKeyProof='fixture',session={expires:Date.now()+3600000};
      const verified={id:123,permissions:['personal','status_bar'],war:{phase:'training'},stats:{at:Date.now(),strength:5000000,defense:4000000,speed:3000000,dexterity:2000000}};
      const statusBarAllowed=()=>true,warWorkspaceActive=()=>false,fsChristmasDisplayMode=()=>'',fsOtherActiveEvent=()=>false;
      const freshWarResources=()=>null,warStackSummary=()=>({energy:null}),readSession=k=>JSON.parse(sessionStorage.getItem(k)||'null');
      const barHost={hidden:false},barEnabled=()=>true,barResuming=false,consentFor=()=>true;
      function paintStatusBar(){fsNotifySharedGymSummary();}
      `+read('src/features/war/native-energy.js')+'\n'+read('src/features/training/gym-summary.js')+'\nfsGymInstallLocalStyles(document);'});
    const result=await page.evaluate(async()=>{
     const now=Date.now(),host=document.querySelector('#host');
     localStorage.setItem(fsGymCatalogKey,JSON.stringify({at:now,rows:[{id:1,name:'Test Gym',energy_cost:10,strength:7.5,defense:0,speed:6,dexterity:5}]}));
     const scope={guard:fn=>fn,own:()=>{}},adapter=fsCreateIntegrationFactories().createTrainingRegistration({isAdmitted:()=>true,readPreference:()=>true,isGymForeground:()=>true,resolveHost:()=>host,readSummary:fsReadSharedGymSummary,subscribeSummary:fsSubscribeSharedGymSummary}).adapters[0];
     const waitPaint=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
     const start=performance.now();adapter.activate(scope);await waitPaint();
     const root=document.querySelector('[data-fs-module="training.gym-context"]'),trains=root.querySelectorAll('[data-fs-part=metric]')[1];
     const elapsed=performance.now()-start,initial=trains.textContent,initialPrediction=root.querySelector('[data-stat=strength] strong').textContent;
     const original=root.getBoundingClientRect().height;
     const nativeBefore=document.querySelector('#train').getBoundingClientRect().top;
     // Remove the local source; no speculative count while data is unavailable.
     localStorage.removeItem(fsGymCatalogKey);fsNotifySharedGymSummary();await waitPaint();
     const pending=trains.textContent,pendingHeight=root.getBoundingClientRect().height;
     const nativePending=document.querySelector('#train').getBoundingClientRect().top;
     // Restore valid cached API reading while retaining the same layout.
     sessionStorage.setItem(fsGymActiveKey+123,JSON.stringify({owner:123,id:1,at:Date.now(),name:'Test Gym',cost:10,dots:{strength:7.5,defense:0,speed:6,dexterity:5}}));
     const refreshStart=performance.now();fsNotifySharedGymSummary();await waitPaint();
     const cacheElapsed=performance.now()-refreshStart,restored=trains.textContent,restoreHeight=root.getBoundingClientRect().height;
     document.querySelector('.energy_x span').textContent='70/150';const change=performance.now();
     fsQueueNativeGymPaint();await waitPaint();
     const updated=trains.textContent,changeElapsed=performance.now()-change;
     // PDA screenshot: plain current gym name and native 'You have' energy text.
     // Start cold, without a personal API observation or shared catalogue.
     fsGymReading=null;sessionStorage.removeItem(fsGymActiveKey+123);localStorage.removeItem(fsGymCatalogKey);
     document.querySelector('#gymroot').innerHTML='<div class="gym-info"><strong>Frontline Fitness</strong><div>You have <span>30</span>/150 energy</div></div><button id="train">Train</button>';
     document.querySelector('.energy_x span').textContent='30/150';
     const coldStart=performance.now();fsNotifySharedGymSummary();await waitPaint();
     const coldElapsed=performance.now()-coldStart,coldTrains=trains.textContent,coldGym=root.querySelector('[data-fs-part=metric]').textContent,coldStrength=root.querySelector('[data-stat=strength] strong').textContent;
     return {elapsed,cacheElapsed,changeElapsed,initial,initialPrediction,pending,restored,updated,original,pendingHeight,restoreHeight,nativeShift:Math.abs(nativePending-nativeBefore),overflow:root.scrollWidth>root.clientWidth+1,coldElapsed,coldTrains,coldGym,coldStrength};
    });
    assert.equal(result.initial,'10 available trains');assert.match(result.initialPrediction,/^~\+/);
    assert.equal(result.pending,'Available trains not yet verified');assert.equal(result.restored,'10 available trains');
    assert.equal(result.updated,'7 available trains');assert(result.elapsed<500&&result.cacheElapsed<500&&result.changeElapsed<500,JSON.stringify(result));
    assert(!result.overflow);assert(result.nativeShift<=4&&Math.abs(result.original-result.pendingHeight)<=4&&Math.abs(result.restoreHeight-result.original)<=4,JSON.stringify(result));
    assert.equal(result.coldTrains,'1 available train');assert.match(result.coldGym,/Frontline Fitness - 25 E per train \(reference\)/);assert.match(result.coldStrength,/^~\+/);assert(result.coldElapsed<500);
    assert.equal(requests,0);console.log('PASS '+width+'px @ 4x CPU '+JSON.stringify(result));
   }finally{await page.close();}
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

async function coldGym(browser,width,installer,measureOnly=false){
 const page=await browser.newPage({viewport:{width,height:850},isMobile:true,hasTouch:true});
 try{
  const client=await page.context().newCDPSession(page);
  await client.send('Emulation.setCPUThrottlingRate',{rate:4});
  const errors=[],outbound=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>r.request().url()==='https://www.torn.com/gym.php'?r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><main id="mainContent"><div id="sidebarroot"><div class="bar_x energy_x"><span class="bar-value">40/150</span></div><div class="bar_x happy_x"><span class="bar-value">3459/3475</span></div></div><div id="gymroot"><div class="gym-info"><strong>Frontline Fitness</strong><div>You have <span>40/150</span> energy</div></div><div><strong>Strength</strong> <span>5,594,591</span></div><div><strong>Defense</strong> <span>2,001,797</span></div><div><strong>Speed</strong> <span>3,034,535</span></div><div><strong>Dexterity</strong> <span>1,007,916</span></div><button id="train">Train</button></div></main>'}):(outbound.push(r.request().url()),r.abort()));
  await page.addInitScript(()=>{
   window.GM_getValue=(k,d)=>k==='factionstaxx-browser-api-key-v1'?'testkey123456789':d;
   window.GM_setValue=()=>{};window.GM_deleteValue=()=>{};
   localStorage.setItem('staxx-torn-api-budget-v1',JSON.stringify(Array(30).fill(Date.now())));
  });
  await page.goto('https://www.torn.com/gym.php');
  await page.evaluate(()=>{
   const topObserver=new MutationObserver(()=>{
    const bar=document.querySelector('[data-fs-local-bar]');
    if(!bar||!bar.textContent.includes('E 40/150')||!bar.textContent.includes('Trains 1')||!bar.getClientRects().length)return;
    topObserver.disconnect();
    window.fsBarReady=performance.now()-window.fsFixtureStart;
    requestAnimationFrame(()=>{window.fsFixtureTopPaint=performance.now()-window.fsFixtureStart;window.fsFixtureTopHeight=bar.getBoundingClientRect().height;});
   });
   topObserver.observe(document.body,{subtree:true,childList:true,characterData:true});
   const observer=new MutationObserver(()=>{
    const node=document.querySelector('[data-fs-module="training.gym-context"] [data-stat="strength"] strong');
    if(!node||!/^~\+/.test(node.textContent)||!node.getClientRects().length)return;
    observer.disconnect();
    window.fsPlannerReady=performance.now()-window.fsFixtureStart;
    requestAnimationFrame(()=>{window.fsFixturePaint=performance.now()-window.fsFixtureStart;window.fsFixtureHeight=node.closest('[data-fs-module]').getBoundingClientRect().height;});
   });
   observer.observe(document.body,{subtree:true,childList:true,characterData:true});
  });
  await page.addScriptTag({content:'window.fsFixtureStart=performance.now();\n'+installer});
  if(measureOnly){
   await page.waitForFunction(()=>Number.isFinite(window.fsFixturePaint)&&Number.isFinite(window.fsFixtureTopPaint));
   const sample=await page.evaluate(()=>{
    const panels=document.querySelectorAll('[data-fs-module="training.gym-context"]');
    const buttons=document.querySelectorAll('[data-fs-local-bar] button');
    const btn=buttons[0],box=btn?.getBoundingClientRect();
    if(panels.length!==1||buttons.length!==1||!btn.onclick||btn.disabled||
     document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)!==btn)throw Error('Missing, duplicate or obstructed Gym launcher');
    if(!panels[0].textContent.includes('1 available train')||!/^~\+/.test(panels[0].querySelector('[data-stat=strength] strong').textContent))
     throw Error('Incomplete prediction');
    return {bar:window.fsFixtureTopPaint,planner:window.fsFixturePaint,barReady:window.fsBarReady,plannerReady:window.fsPlannerReady};
   });
   assert.deepEqual(errors,[]);assert.deepEqual(outbound,[]);
   return sample;
  }
  const planner=page.locator('[data-fs-module="training.gym-context"]');
  await planner.locator('[data-stat=strength] strong').filter({hasText:/^~\+/}).waitFor({timeout:3000});
  await page.waitForFunction(()=>Number.isFinite(window.fsFixturePaint));
  const elapsed=await page.evaluate(()=>window.fsFixturePaint);
  assert(elapsed<500,'Cold full startup '+elapsed);
  await page.locator('#factionstaxx-root').waitFor({state:'attached'});
  assert.equal(await planner.count(),1);
  const geometry=await planner.evaluate(el=>({early:window.fsFixtureHeight,settled:el.getBoundingClientRect().height}));
  assert(Math.abs(geometry.early-geometry.settled)<=4,'Early-to-shell geometry shift '+JSON.stringify(geometry));
  assert.match(await planner.locator('[data-fs-part=heading]').textContent(),/Local estimates/);
  assert.match(await planner.textContent(),/1 available train/);
  assert.match(await planner.locator('[data-stat=defense] strong').textContent(),/Not trainable/);
  const top=page.locator('#factionstaxx-status-host'),local=top.locator('[data-fs-local-bar]');
  assert.equal(await top.count(),1);assert.equal(await local.isVisible(),true);
  assert.equal(await top.getAttribute('data-local-only'),'true');
  assert.match(await local.textContent(),/Verifying/);assert.match(await local.textContent(),/E 40\/150/);assert.match(await local.textContent(),/Trains 1/);
  assert.equal(await top.locator(':scope > :not([data-fs-local-bar]):visible').count(),0);
  await page.waitForFunction(()=>Number.isFinite(window.fsFixtureTopPaint));
  const topPaint=await local.evaluate(el=>({elapsed:window.fsFixtureTopPaint,early:window.fsFixtureTopHeight,settled:el.getBoundingClientRect().height,overflow:el.scrollWidth>el.clientWidth+1}));
  assert(topPaint.elapsed<500&&!topPaint.overflow&&Math.abs(topPaint.early-topPaint.settled)<=4,JSON.stringify(topPaint));
  assert.equal(await planner.evaluate(el=>el.scrollWidth>el.clientWidth+1),false);
  await page.locator('.gym-info span').evaluate(el=>el.textContent='65/150');
  await page.locator('.energy_x span').evaluate(el=>el.textContent='65/150');
  await local.locator('.fs-local-trains').filter({hasText:'Trains 2'}).waitFor({timeout:1500});
  await planner.locator('[data-fs-part=metric]').filter({hasText:'2 available trains'}).waitFor({timeout:700});
  assert.equal(await planner.count(),1);
  assert.deepEqual(errors,[]);assert.deepEqual(outbound,[]);
  console.log('PASS cold full installer, blocked identity '+width+'px @ 4x CPU '+elapsed.toFixed(1)+' ms; top bar '+JSON.stringify(topPaint));
 }finally{await page.close();}
}
