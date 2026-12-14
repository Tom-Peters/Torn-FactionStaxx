'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const ui=path.join(__dirname,'../src/ui');
module.exports=async function checkFeedbackComponents(browser){
 const script=fs.readFileSync(path.join(ui,'components/feedback.js'),'utf8');
 const styles=['theme/tokens.css','theme/status.css','feedback.css'].map(p=>fs.readFileSync(path.join(ui,p),'utf8')).join('\n');
 for(const width of [320,360,390,768,1280]){
  const context=await browser.newContext({viewport:{width,height:1000},reducedMotion:'reduce'});
  try{
   const page=await context.newPage(),errors=[],outbound=[];
   page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>{outbound.push(r.request().url());return r.abort();});
   await page.setContent('<!doctype html><meta name="viewport" content="width=device-width"><div id="native" class="fs-ds-metric-grid">Native</div><div id="factionstaxx-root"><main class="sx-panel"><div id="host"></div></main></div>');
   await page.addStyleTag({content:styles});await page.addScriptTag({content:script});
   await page.evaluate(()=>{
    const ds=fsCreateFeedbackComponents(document),host=ds.mount(document.querySelector('#host'));window.retries=0;
    host.append(ds.state('loading',{title:'Loading roster',description:'Waiting for verified evidence'}),ds.state('empty',{title:'No matching members'}),ds.state('error',{title:'Request failed',actionLabel:'Retry',onAction:()=>window.retries++}),ds.state('unavailable',{title:'Evidence unavailable'}));
    host.append(ds.metricGrid([{label:'Verified hits',value:0,state:'verified'},{label:'Previous reading',value:125,state:'stale',detail:'Last verified snapshot'},{label:'Unknown respect',state:'missing'},{label:'Long exact number',value:123456789012345,state:'verified'}]));
    let rejected=0;
    for(const fn of [()=>ds.metric('x',{value:0,state:'missing'}),()=>ds.metric('x',{state:'verified'}),()=>ds.metric('x',{value:NaN,state:'stale'}),()=>ds.state('loading',{title:'x',actionLabel:'Retry',onAction:()=>{}}),()=>ds.mount(document.body)]){try{fn()}catch{rejected++}}
    window.rejected=rejected;
   });
   const host=page.locator('#host'),metrics=host.locator('.fs-ds-metric');
   assert.equal(await metrics.count(),4);
   assert.equal(await metrics.nth(0).locator('.fs-ds-metric-value').textContent(),'0');
   assert.equal(await metrics.nth(1).locator('.fs-ds-metric-value').textContent(),'125');
   assert.equal(await metrics.nth(1).locator('.fs-ds-metric-evidence').textContent(),'Stale data');
   assert.equal(await metrics.nth(2).locator('.fs-ds-metric-value').textContent(),'—');
   assert.equal(await metrics.nth(2).locator('.fs-ds-metric-evidence').textContent(),'No data');
   assert.equal(await metrics.nth(3).locator('.fs-ds-metric-value').textContent(),'123456789012345');
   assert.equal(await host.getByRole('alert').textContent(),'Request failed');
   assert.equal(await host.locator('.fs-ds-skeleton').getAttribute('aria-hidden'),'true');
   assert.equal(await host.locator('.fs-ds-skeleton-line').count(),3);
   assert.equal(await host.locator('.fs-ds-skeleton-line').first().evaluate(n=>getComputedStyle(n).animationName),'none');
   const retry=host.getByRole('button',{name:'Retry'});
   assert(await retry.evaluate(n=>n.getBoundingClientRect().height>=44));
   await retry.focus();await page.keyboard.press('Enter');
   assert.equal(await page.evaluate(()=>window.retries),1);
   assert.equal(await page.evaluate(()=>window.rejected),5);
   assert.equal(await page.locator('#native').evaluate(n=>getComputedStyle(n).display),'block');
   assert(await host.evaluate(n=>n.scrollWidth<=n.clientWidth+1),'Feedback overflows at '+width);
   assert(await metrics.evaluateAll(nodes=>nodes.every(n=>n.scrollWidth<=n.clientWidth+1)),'Metric overflows at '+width);
   assert.deepEqual(errors,[]);assert.deepEqual(outbound,[]);
  }finally{await context.close();}
 }
 console.log('PASS feedback and metric fixtures: 320/360/390/768/1280px');
};
