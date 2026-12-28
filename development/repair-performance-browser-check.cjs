'use strict';
// Offline full-installer comparison. Physical PDA and authenticated routes
// need their own samples. No API, backend, saved identity or Torn page loads.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
function summarise(rows){
 assert.ok(rows.length>=20,'At least 20 paired trials required');
 const metric=(key,limit)=>{
  const sorted=rows.map(row=>row[key]).sort((a,b)=>a-b);
  assert.ok(sorted.every(n=>Number.isFinite(n)&&n>0),'Invalid '+key+' reading');
  const p95=sorted[Math.ceil(.95*sorted.length)-1];
  return {p50:sorted[Math.ceil(.5*sorted.length)-1],p95,limit,pass:p95<=limit};
 };
 return {n:rows.length,bar:metric('bar',500),navigation:metric('navigation',200)};
}
module.exports={summarise};
async function run(){
 const {chromium}=require('playwright');
 assert.ok(process.argv[2],'Provide baseline installer path');
 const builds=[process.argv[2],path.join(__dirname,'../FactionStaxx.user.js')].map(file=>fs.readFileSync(file,'utf8'));
 assert.notEqual(builds[0]===builds[1],true,'Use a distinct baseline');
 const n=Number(process.argv[3]||20);
 assert.ok(Number.isInteger(n)&&n>0);
 const browser=await chromium.launch({headless:true,executablePath:process.env.FS_CHROMIUM_EXECUTABLE||undefined});
 try{
  const url='https://www.torn.com/index.php?step=your#/war',errors=[],rows=[[],[]];
  const page=await browser.newPage({viewport:{width:390,height:850},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (Linux; Android 16) AppleWebKit/537.36 Chrome/140 Mobile Safari/537.36',serviceWorkers:'block'});
  page.setDefaultTimeout(30000);
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
  await page.route('**/*',r=>r.request().isNavigationRequest()&&r.request().url().split('#')[0]===url.split('#')[0]?
   r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><main id="mainContent"><p>Offline</p></main>'}):(errors.push('Unexpected request'),r.abort()));
  await page.addInitScript(()=>{window.GM_getValue=(_,fallback)=>fallback;window.GM_setValue=window.GM_deleteValue=()=>{};});
  // Transfer the two local artifacts once, outside the measured intervals.
  await page.addInitScript(sources=>{window.offlineInstallers=sources;},builds);
  for(let i=0;i<n;i++)for(const b of [i%2,1-i%2]){
   await page.goto('about:blank');
   await page.goto(url);
   await page.evaluate(()=>{
    const observer=new MutationObserver(()=>{
     const btn=document.querySelector('[data-fs-local-bar] button');
     if(!btn||btn.disabled||!btn.onclick||!btn.getClientRects().length)return;
     observer.disconnect();
     requestAnimationFrame(()=>{
      const box=btn.getBoundingClientRect();
      if(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)!==btn)throw Error('Launcher obstructed');
      window.bar=performance.now()-window.started;
      btn.click();
     });
    });
    observer.observe(document.body,{subtree:true,childList:true});
   });
   await page.evaluate(index=>{
    const script=document.createElement('script');
    script.textContent='window.started=performance.now();\n'+window.offlineInstallers[index];
    delete window.offlineInstallers;
    document.head.appendChild(script);
   },b);
   await page.locator('#factionstaxx-root[data-open=true]').waitFor({state:'attached'});
   const settings=page.locator('#fs-account-settings');
   if(!await settings.isVisible())await page.locator('.fs-settings-button').click();
   await page.locator('.fs-settings-back').click();
   const account=page.locator('.fs-settings-jump button').filter({hasText:'Account & connection'});
   await account.waitFor();
   const sample=await account.evaluate(btn=>new Promise((resolve,reject)=>{
    const start=performance.now();
    btn.click();
    const handler=performance.now()-start;
    requestAnimationFrame(()=>{
     const account=document.querySelector('#fs-account-settings[data-fs-settings-category="account"] .fs-settings-back');
     if(!account?.getClientRects().length||account.disabled)return reject(Error('Account view unavailable'));
     const navigation=performance.now()-start;
     resolve({bar:window.bar,navigation,handler,frameAndLayout:navigation-handler});
    });
   }));
   assert.ok(sample.bar>0);
   if(i===0){
    await page.keyboard.press('Escape');
    await account.waitFor();
    assert.ok(page.url().includes('__factionstaxx_ui='));
    await page.keyboard.press('Escape');
    await settings.waitFor({state:'hidden'});
    await page.keyboard.press('Escape');
    await page.waitForURL(url);
   }
   assert.deepEqual(errors,[]);
   rows[b].push(sample);
   console.error(b?'candidate':'baseline',i+1,sample);
  }
  const result={environment:'Offline Chromium '+browser.version()+', 390x850 touch, new document, local Settings, 1x CPU',requests:0,baseline:rows[0],candidate:rows[1]};
  if(n>=20){
   result.before=summarise(rows[0]);result.after=summarise(rows[1]);
   for(const key of ['bar','navigation','handler','frameAndLayout']){
    const [before,after]=rows.map(samples=>{
     const values=samples.map(r=>r[key]).sort((a,b)=>a-b);
     return {median:values[Math.ceil(n*.5)-1],p95:values[Math.ceil(n*.95)-1]};
    });
    const delta=after.p95-before.p95;
    console.log('Local comparison',key,JSON.stringify({before,after,delta,reviewSlowdown:delta>0}));
   }
  }
  console.log(JSON.stringify(result,null,2));
  if(!result.after||!result.after.bar.pass||!result.after.navigation.pass)process.exitCode=1;
 }finally{await browser.close();}
}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1;});
