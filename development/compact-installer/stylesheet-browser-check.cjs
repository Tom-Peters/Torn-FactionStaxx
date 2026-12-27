'use strict';
// Compare real browser output in two disposable, disconnected pages. This
// diagnostic measures stylesheet work separately from the timed Gym fixture.
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {readReadableBundle}=require('../readable-bundle.cjs');
const {normalizeStyleComments}=require('./strip-style-comments.cjs');

async function capture(browser,installer){
 const page=await browser.newPage({viewport:{width:390,height:850},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const errors=[],url='https://www.torn.com/gym.php';
 try{
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>{
   if(r.request().isNavigationRequest()&&r.request().url()===url)return r.fulfill({contentType:'text/html',
    body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><main id="mainContent"><div id="gymroot"></div></main>'});
   errors.push('Unexpected request');return r.abort();
  });
  await page.goto(url);
  await page.evaluate(()=>{
   window.GM_getValue=(_,fallback)=>fallback;
   window.GM_setValue=window.GM_deleteValue=()=>{};
   window.GM_xmlhttpRequest=()=>{throw Error('Unexpected userscript request');};
   const descriptor=Object.getOwnPropertyDescriptor(Node.prototype,'textContent');
   window.sheetWork={writes:0,characters:0};
   // Count actual replacements, including the repeated prefix on each +=.
   Object.defineProperty(HTMLStyleElement.prototype,'textContent',{...descriptor,set(value){
    descriptor.set.call(this,value);
    sheetWork.writes++;sheetWork.characters+=value.length;
   }});
  });
  await page.addScriptTag({content:installer});
  await page.locator('#factionstaxx-root').waitFor({state:'attached'});
  const result=await page.evaluate(async()=>{
   await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
   return {work:window.sheetWork,sheets:[...document.querySelectorAll('style')].map(el=>[el.id,el.textContent])};
  });
  assert.deepEqual(errors,[]);
  assert.ok(result.sheets.length>0&&result.sheets.some(([id])=>id==='fs-gym-context-styles'));
  // Avoid dumping full stylesheets into workflow logs on a mismatch.
  return {work:result.work,sheets:result.sheets.map(([id,css])=>[id,createHash('sha256').update(css).digest('hex')])};
 }finally{await page.close();}
}
async function checkStyles(browser,installer){
 const reference=await capture(browser,normalizeStyleComments(readReadableBundle()).body);
 const compact=await capture(browser,installer);
 assert.deepEqual(compact.sheets,reference.sheets,'Stylesheet content or DOM order changed');
 assert.ok(compact.work.writes<reference.work.writes/2,'Repeated style writes returned');
 assert.ok(compact.work.characters<reference.work.characters/2,'Repeated stylesheet parsing returned');
 console.log('Identical ordered stylesheets',compact.sheets.length,JSON.stringify({reference:reference.work,compact:compact.work}));
}
module.exports={checkStyles};
