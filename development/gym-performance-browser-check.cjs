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
      `+read('src/features/war/native-energy.js')+'\n'+read('src/features/training/gym-summary.js')});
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
