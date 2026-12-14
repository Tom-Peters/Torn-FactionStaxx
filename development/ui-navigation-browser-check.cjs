'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const ui=path.join(__dirname,'../src/ui');
module.exports=async function checkNavigationComponents(browser){
 const script=fs.readFileSync(path.join(ui,'components/navigation.js'),'utf8');
 const styles=['theme/tokens.css','theme/status.css','navigation.css'].map(p=>fs.readFileSync(path.join(ui,p),'utf8')).join('\n');
 for(const width of [320,360,390,768,1280]){
  const context=await browser.newContext({viewport:{width,height:800},reducedMotion:'reduce'});
  try{
   const page=await context.newPage(),errors=[],outbound=[];
   page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>{outbound.push(r.request().url());return r.abort();});
   await page.setContent('<!doctype html><meta name="viewport" content="width=device-width"><button id="native" class="fs-ds-nav-row">Native control</button><div id="factionstaxx-root"><main class="sx-panel"><div id="host"></div></main></div>');
   await page.addStyleTag({content:styles});await page.addScriptTag({content:script});
   await page.evaluate(()=>{
    const ds=fsCreateNavigationComponents(document),host=ds.mount(document.querySelector('#host'));
    window.actions=[];
    host.append(ds.header('Faction intelligence and detailed reports',{description:'Shared workspace',onBack:()=>actions.push('back')}));
    host.append(ds.navigationRow('Faction members',{description:'A long descriptive label for narrow displays',iconName:'members',current:true,onClick:()=>actions.push('members')}));
    host.append(ds.navigationRow('Restricted destination',{disabled:true,onClick:()=>actions.push('restricted')}));
    const hidden=ds.navigationRow('Hidden destination',{onClick:()=>actions.push('hidden')});hidden.hidden=true;host.append(hidden);
    host.append(ds.status('Verified',{tone:'success'}),ds.status('Stale data',{tone:'warning',announce:true}),ds.status('Unavailable',{tone:'error',announce:true}));
    let rejected=0;for(const fn of [()=>ds.icon('constructor'),()=>ds.mount(document.body),()=>ds.status('x',{tone:'bad'}),()=>ds.navigationRow('Missing callback')]){try{fn()}catch{rejected++}}
    window.rejected=rejected;
   });
   const host=page.locator('#host'),back=host.getByRole('button',{name:'Back',exact:true}),members=host.getByRole('button',{name:'Faction members',exact:true});
   assert.equal(await host.getByRole('heading',{level:2}).count(),1);
   assert.equal(await members.getAttribute('aria-current'),'page');
   assert.equal(await host.getByRole('button',{name:'Restricted destination'}).isDisabled(),true);
   assert.equal(await host.locator('[hidden]').isVisible(),false);
   assert.equal(await host.locator('svg:not([aria-hidden=true])').count(),0);
   for(const button of [back,members])assert(await button.evaluate(n=>n.getBoundingClientRect().height>=44));
   await back.focus();await page.keyboard.press('Enter');await members.click();
   assert.deepEqual(await page.evaluate(()=>actions),['back','members']);
   assert.equal(await page.evaluate(()=>rejected),4);
   assert.equal(await host.getByRole('status').textContent(),'Stale data');
   assert.equal(await host.getByRole('alert').textContent(),'Unavailable');
   assert.equal(await host.getByText('Verified').evaluate(n=>getComputedStyle(n).color),'rgb(167, 243, 208)');
   assert.equal(await host.getByText('Stale data').evaluate(n=>getComputedStyle(n).color),'rgb(253, 230, 138)');
   assert.equal(await host.getByText('Unavailable').evaluate(n=>getComputedStyle(n).color),'rgb(254, 205, 211)');
   assert.equal(await page.locator('#native').evaluate(n=>getComputedStyle(n).display),'inline-block');
   assert(await host.evaluate(n=>n.scrollWidth<=n.clientWidth+1),'Navigation overflows at '+width);
   assert.deepEqual(errors,[]);assert.deepEqual(outbound,[]);
  }finally{await context.close();}
 }
 console.log('PASS navigation component fixture: 320/360/390/768/1280px');
};
