'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const ui=path.join(__dirname,'../src/ui');
module.exports=async function checkChartComponents(browser){
 const script=fs.readFileSync(path.join(ui,'components/charts.js'),'utf8');
 const styles=['theme/tokens.css','theme/status.css','charts.css'].map(p=>fs.readFileSync(path.join(ui,p),'utf8')).join('\n');
 for(const width of [320,360,390,768,1280]){
  const context=await browser.newContext({viewport:{width,height:1000},reducedMotion:'reduce'});
  try{
   const page=await context.newPage(),errors=[],outbound=[];
   page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>{outbound.push(r.request().url());return r.abort();});
   await page.setContent('<!doctype html><meta name="viewport" content="width=device-width"><div id="native" class="fs-ds-chart">Native</div><div id="factionstaxx-root"><main class="sx-panel"><div id="host"></div></main></div>');
   await page.addStyleTag({content:styles});await page.addScriptTag({content:script});
   await page.evaluate(()=>{
    const ds=fsCreateChartComponents(document),host=ds.mount(document.querySelector('#host'));
    const v=(label,value,state='verified')=>({label,value,state});
    const rows=[v('Day 1',0),v('Day 2',4),v('Day 3',null,'missing'),v('Day 4',7),v('Day 5',8,'stale'),v('Day 6',10),v('Day 7',12)];
    host.append(ds.line('Attacks over time',rows),ds.sparkline('Compact trend',[v('Only reading',0)]),ds.comparison('Contribution comparison',[v('Loss',-10),v('Gain',20),v('Zero',0),v('Unknown',null,'missing'),v('Cached',5,'stale')]),ds.progress('Chain target',v('Chain',125),{target:100}),ds.progress('Unknown target progress',v('Chain',null,'missing'),{target:100}),ds.line('Empty trend',[v('Unknown',null,'missing')]),ds.bars('Empty comparison',[]));
    let rejected=0;
    for(const fn of [()=>ds.line('x',[v('x',0,'missing')]),()=>ds.line('x',[v('x',NaN)]),()=>ds.line('x',[v('x',Infinity)]),()=>ds.progress('x',v('x',-1),{target:100}),()=>ds.progress('x',v('x',1),{target:0}),()=>ds.mount(document.body)]){try{fn()}catch{rejected++}}
    window.rejected=rejected;
   });
   const host=page.locator('#host'),figures=host.locator('figure');
   assert.equal(await figures.count(),7);
   const line=figures.nth(0),spark=figures.nth(1),bars=figures.nth(2),progress=figures.nth(3);
   assert.equal(await line.locator('.fs-ds-chart-segment').count(),2,'Do not join across missing or stale evidence');
   assert.equal(await line.locator('.fs-ds-chart-point').count(),6);
   assert.equal(await line.locator('.fs-ds-chart-point[data-evidence=stale]').count(),1);
   assert.equal(await line.locator('svg').getAttribute('aria-hidden'),'true');
   const summary=line.locator('summary');await summary.focus();await page.keyboard.press('Enter');
   assert.equal(await line.locator('details').evaluate(n=>n.open),true);
   assert.equal(await line.locator('dd').nth(0).textContent(),'0 · Verified');
   assert.equal(await line.locator('dd').nth(2).textContent(),'No data');
   assert.equal(await line.locator('dd').nth(4).textContent(),'8 · Stale data');
   assert.equal(await spark.locator('circle').count(),1);
   assert.equal(await spark.locator('svg').getAttribute('viewBox'),'0 0 320 70');
   const barRows=bars.locator('.fs-ds-chart-bar-row');
   const geom=await barRows.evaluateAll(nodes=>nodes.map(n=>{const f=n.querySelector('.fs-ds-chart-fill');return f?[parseFloat(f.style.left),parseFloat(f.style.width)]:null;}));
   assert(Math.abs(geom[0][0])<.001&&Math.abs(geom[0][1]-100/3)<.001);
   assert(Math.abs(geom[1][0]-100/3)<.001&&Math.abs(geom[1][1]-200/3)<.001);
   assert.equal(geom[2][1],0);assert.equal(geom[3],null);
   assert.equal(await progress.locator('.fs-ds-chart-fill').evaluate(n=>n.style.width),'100%');
   assert.equal(await progress.locator('.fs-ds-chart-progress-value').textContent(),'125 · Verified');
   assert.equal(await progress.getByText('Above target').count(),1);
   assert.equal(await figures.nth(4).locator('.fs-ds-chart-track').count(),0);
   assert.equal(await figures.nth(5).locator('svg').count(),0);
   assert.equal(await figures.nth(6).getByText('No chart data').count(),1);
   assert.equal(await page.evaluate(()=>window.rejected),6);
   assert.equal(await page.locator('#native').evaluate(n=>getComputedStyle(n).paddingTop),'0px');
   assert(await host.evaluate(n=>n.scrollWidth<=n.clientWidth+1),'Chart host overflow at '+width);
   assert(await figures.evaluateAll(nodes=>nodes.every(n=>n.scrollWidth<=n.clientWidth+1)),'Chart overflow at '+width);
   assert.deepEqual(errors,[]);assert.deepEqual(outbound,[]);
  }finally{await context.close();}
 }
 console.log('PASS chart fixtures: 320/360/390/768/1280px');
};
