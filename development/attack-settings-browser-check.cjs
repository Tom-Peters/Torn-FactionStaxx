'use strict';
const assert=require('node:assert/strict');
// Generated Attack Assistant factories + actual stylesheet in an isolated offline
// workspace. These fixture accounts are not production authentication evidence.
module.exports=async function checkAttackSettings(page,src,width){
 const runtime=src.split('// BEGIN ATTACK ASSISTANT RUNTIME\n')[1]?.split('\n// END ATTACK ASSISTANT RUNTIME')[0];
 assert(runtime,'Missing generated Attack Assistant runtime');
 await page.addScriptTag({content:runtime});
 await page.evaluate(()=>{
  const f=fsCreateAttackAssistantFactories(),panel=document.querySelector('#factionstaxx-root .sx-panel');
  const host=document.createElement('section');host.id='fs-account-settings';host.className='fs-account';panel.append(host);
  const make=(tag,text,parent,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;parent.append(n);return n;};
  const owner={actorId:1,auth:'a'.repeat(64),connectionEpoch:1};
  let granted=true,record={actorId:1,version:1,revision:1,values:{}},calls=[],now=100000;
  const choice={available:true,actorId:1,featureConsent:true,attackDeveloperOptIn:true};
  const shell=f.createAttackSettingsShell({document,host,make,makeSwitch:(p,o)=>{const n=make('input',null,p);n.type='checkbox';n.checked=o.checked;return n;},
   readAdvertised:()=>granted?owner:null,readAdmitted:()=>granted?{...owner,featureConsent:true,attackDeveloperOptIn:true,consentEpoch:1,admissionEpoch:1}:null,
   account:{open:()=>1,close:()=>{},snapshot:()=>choice,choose:()=>true},
   request:async(route,method,auth,body,guard)=>{if(!guard())throw Error('stale fixture');calls.push({route,method,body});if(method==='PUT')record={...record,revision:record.revision+1,values:{...record.values,...body.patch}};return record;},
   openCombatSettings:()=>{}});
  const receipt=f.createReceiptSettingsShell({host,make,readScope:()=>null,readWithdrawalScope:()=>({actorId:1,auth:owner.auth,deviceScope:'tab',epoch:'1',now,foreground:true,withdrawalPermitted:true}),request:()=>{throw Error('unexpected receipt request');},storage:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}}});
  shell.refresh();receipt.refresh();
  window.fsAttackVisualFixture={calls:()=>calls,revoke:()=>{granted=false;shell.refresh();},close:()=>{shell.dispose();receipt.dispose();host.remove();}};
 });
 const settings=page.locator('#fs-account-settings');
 const prefs=settings.locator('.fs-aa-settings');
 assert.equal(await prefs.isVisible(),false);
 assert.equal(await page.evaluate(()=>window.fsAttackVisualFixture.calls().length),0);
 await settings.getByRole('button',{name:'Load / reload preferences'}).click();
 await prefs.waitFor({state:'visible'});
 const fields=prefs.locator('input,select');
 // v0.8.3 added five outside-target preferences to the existing 41.
 assert.equal(await fields.count(),46);
 const outside=prefs.locator('fieldset').filter({has:page.locator('legend',{hasText:'Outside targets (Chain, Save Chain and Mug)'})});
 assert.equal(await outside.count(),1);
 assert.equal(await outside.locator('input,select').count(),5);
 assert.equal(await outside.getByLabel('Chain: minimum inactive days').inputValue(),'21');
 assert.equal(await outside.getByLabel('Mug: maximum days since last action').inputValue(),'7');
 assert.equal(await outside.getByLabel('Minimum target level').inputValue(),'1');
 assert.equal(await outside.getByLabel('Prioritise verified previous wins').isChecked(),true);
 assert.equal(await outside.getByLabel('Excluded player IDs (comma-separated, max 50)').inputValue(),'');
 await settings.getByText('Connection and data status',{exact:true}).click();
 const layout=await settings.evaluate(n=>{
  const boxes=[...n.querySelectorAll('.fs-aa-settings fieldset,.fs-aa-fields,.fs-aa-diagnostics dl,.fs-aa-receipt-actions')];
  const controls=[...n.querySelectorAll('.fs-aa-settings input:not([type=checkbox]),.fs-aa-settings select')];
  const toggles=[...n.querySelectorAll('.fs-aa-toggle')];
  const fieldRect=el=>el.getBoundingClientRect();
  const fit=el=>el.scrollWidth<=el.clientWidth+1;
  return {fits:fit(n)&&boxes.every(fit),fields:controls.every(el=>fieldRect(el).height>=44&&getComputedStyle(el).backgroundColor==='rgb(36, 35, 43)'),
   toggles:toggles.every(el=>fieldRect(el).height>=44&&fieldRect(el.querySelector('input')).width>=24),
   diagnostic:getComputedStyle(n.querySelector('.fs-aa-diagnostics dl')).display,
   fieldsets:n.querySelectorAll('.fs-aa-settings fieldset').length};
 });
 assert(layout.fits&&layout.fields&&layout.toggles,'Attack Settings geometry at '+width+': '+JSON.stringify(layout));
 assert.equal(layout.diagnostic,'grid');assert.equal(layout.fieldsets,9);
 assert.equal(await prefs.getByRole('button',{name:'Save settings'}).evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(114, 84, 181)');
 assert.equal(await settings.getByRole('button',{name:'Load receipt consent'}).isVisible(),false);
 const withdraw=settings.getByRole('button',{name:'Withdraw and erase receipts'});
 assert.equal(await withdraw.isVisible(),true);
 assert.equal(await withdraw.evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(53, 33, 42)');
 await prefs.getByRole('checkbox',{name:'Enable Attack Assistant',exact:true}).check();
 await prefs.getByRole('button',{name:'Save settings'}).click();
 await page.waitForFunction(()=>window.fsAttackVisualFixture.calls().some(c=>c.method==='PUT'));
 const calls=await page.evaluate(()=>window.fsAttackVisualFixture.calls());
 assert.deepEqual(calls.filter(c=>c.method==='PUT').map(c=>c.body.patch),[{enabled:true}]);
 await page.evaluate(()=>window.fsAttackVisualFixture.revoke());
 assert.equal(await prefs.count(),0);
 assert.equal(await withdraw.isVisible(),true);
 await page.evaluate(()=>window.fsAttackVisualFixture.close());
 console.log('PASS generated Attack Assistant settings layout, trusted save and withdrawal visibility at '+width+'px');
};
