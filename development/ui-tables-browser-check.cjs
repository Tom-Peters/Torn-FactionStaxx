'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const ui=path.join(__dirname,'../src/ui');
module.exports=async function checkTableComponents(browser){
 const script=fs.readFileSync(path.join(ui,'components/tables.js'),'utf8');
 const styles=['theme/tokens.css','theme/status.css','tables.css'].map(p=>fs.readFileSync(path.join(ui,p),'utf8')).join('\n');
 for(const width of [320,360,390,768,1280]){
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
  try{
   const page=await context.newPage(),errors=[],outbound=[];
   page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>{outbound.push(r.request().url());return r.abort();});
   await page.setContent('<!doctype html><meta name="viewport" content="width=device-width"><table id="native" class="fs-ds-table-grid"><tbody><tr><td>Native</td></tr></tbody></table><div id="factionstaxx-root"><main class="sx-panel"><div id="host"></div></main></div>');
   const nativeBefore=await page.locator('#native td').evaluate(n=>({minWidth:getComputedStyle(n).minWidth,padding:getComputedStyle(n).padding}));
   await page.addStyleTag({content:styles});await page.addScriptTag({content:script});
   await page.evaluate(()=>{
    const ds=fsCreateTableComponents(document),host=ds.mount(document.querySelector('#host'));
    const v=(value,state='verified')=>({value,state});
    const row=(name,hits,status,extra='')=>({cells:{name:v(name),hits,status:v(status),hidden:v(extra)}});
    window.makeRow=(name,hits,status)=>row(name,v(hits),status);
    window.tableFixture=ds.table({title:'Members',columns:[{key:'name',label:'Member',type:'text'},{key:'hits',label:'Hits',type:'number'},{key:'status',label:'Availability',type:'text'}],rows:[row('Alpha',v(10),'Ready','private-secret'),row('Bravo',v(0),'Hospital'),row('Charlie',v(null,'missing'),'Ready'),row('Delta',v(10,'stale'),'Ready'),row('<img src=x>',v(-5),'Hospital')],pageSize:2,filterKey:'status'});
    host.append(tableFixture.element);
   });
   const host=page.locator('#host'),table=host.getByRole('table'),sort=host.getByRole('button',{name:'Hits',exact:true}),search=host.getByRole('searchbox'),filter=host.getByRole('combobox'),next=host.getByRole('button',{name:'Next'}),prev=host.getByRole('button',{name:'Previous'}),clear=host.getByRole('button',{name:'Clear filters'});
   const names=()=>table.locator('tbody th').allTextContents();
   assert.deepEqual(await names(),['Alpha','Bravo']);
   assert.equal(await prev.isDisabled(),true);
   await next.click();assert.deepEqual(await names(),['Charlie','Delta']);
   assert.equal(await table.getByText('No data').count(),1);assert.equal(await table.getByText('Stale data').count(),1);
   await next.click();assert.equal(await next.isDisabled(),true);assert.deepEqual(await names(),['<img src=x>']);assert.equal(await host.locator('img').count(),0);
   await sort.focus();await page.keyboard.press('Enter');assert.deepEqual(await names(),['<img src=x>','Bravo']);
   assert.equal(await sort.locator('..').getAttribute('aria-sort'),'ascending');
   await sort.click();assert.deepEqual(await names(),['Alpha','Delta']);assert.equal(await sort.locator('..').getAttribute('aria-sort'),'descending');
   await next.click();await next.click();assert.deepEqual(await names(),['Charlie']);
   await filter.selectOption({label:'Ready'});assert.deepEqual(await names(),['Alpha','Delta']);
   await search.fill('charlie');assert.deepEqual(await names(),['Charlie']);
   await search.fill('private-secret');assert.equal(await host.getByText('No matching rows').count(),1);
   await clear.click();assert.deepEqual(await names(),['Alpha','Delta']);
   await filter.selectOption({label:'Ready'});
   await page.evaluate(()=>tableFixture.setRows([makeRow('New',3,'Available'),makeRow('Ready member',1,'Ready')]));
   assert.equal(await filter.locator('option:checked').textContent(),'Ready');assert.deepEqual(await names(),['Ready member']);
   await page.evaluate(()=>{try{tableFixture.setRows([{cells:{}}]);}catch{}});
   assert.equal(await table.getByText('No rows available').count(),1);assert.equal(await host.getByText('Ready member').count(),0);
   assert.equal(await host.getByRole('status').textContent(),'0 matching rows');
   assert(await next.evaluate(n=>n.getBoundingClientRect().height>=44));
   assert.deepEqual(await page.locator('#native td').evaluate(n=>({minWidth:getComputedStyle(n).minWidth,padding:getComputedStyle(n).padding})),nativeBefore);
   assert(await host.evaluate(n=>n.scrollWidth<=n.clientWidth+1),'Table host overflow at '+width);
   assert.deepEqual(errors,[]);assert.deepEqual(outbound,[]);
  }finally{await context.close();}
 }
 console.log('PASS table fixtures: 320/360/390/768/1280px');
};
