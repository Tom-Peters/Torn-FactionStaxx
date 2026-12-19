'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createReceiptSettingsShell}=require('../development/attack-assistant/receipt-settings.cjs');
const {renderAttackRuntime}=require('../development/attack-assistant/render-runtime.cjs');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
class N{
 constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.events={};this.textContent='';this.hidden=false;this.disabled=false;}
 append(n){this.children.push(n);n.parent=this;}
 setAttribute(){} addEventListener(name,fn){this.events[name]=fn;}
 remove(){if(this.parent)this.parent.children=this.parent.children.filter(n=>n!==this);}
}
const all=n=>[n,...n.children.flatMap(all)];
function fixture(factory){
 let privacy=null,normal=null,remote={revision:0,enabled:false,enabledAt:null},hook=null,failStorage=false;
 const host=new N('host'),now=200000000,map=new Map(),requests=[],base={actorId:1,auth:'a'.repeat(64),deviceScope:'tab',epoch:'1',now,foreground:true,withdrawalPermitted:true};
 const storage={getItem:k=>{if(failStorage)throw Error('denied');return map.get(k)??null;},setItem:(k,v)=>{if(failStorage)throw Error('denied');map.set(k,v)},removeItem:k=>{if(failStorage)throw Error('denied');map.delete(k)}};
 const shell=factory({host,make:(tag,text,parent)=>{const n=new N(tag);n.textContent=text??'';parent.append(n);return n;},readScope:()=>normal,readWithdrawalScope:()=>privacy,storage,request:async(route,method,auth,body,guard)=>{
  requests.push({route,method,auth,body,guard});if(hook)await hook();if(!guard())throw Error('stale');
  if(route==='attack-receipt-withdrawal'){remote={revision:remote.revision+1,enabled:false,enabledAt:null};return {withdrawn:true};}
  if(method==='GET')return {...remote};if(body.expectedRevision!==remote.revision)throw Object.assign(Error(),{status:409});
  remote={revision:remote.revision+1,enabled:true,enabledAt:now};return {...remote};
 }});
 const get=label=>all(host).find(n=>n.textContent===label);
 const press=(label,trust=true)=>get(label).events.click({isTrusted:trust});
 return {shell,host,requests,map,get,press,advertise:()=>{privacy={...base};},admit:()=>{normal={...base,epoch:'pilot-1',available:true,permitted:true,consent:true,activityConsent:true,maxConsentAgeMs:60000};},losePilot:()=>normal=null,losePrivacy:()=>privacy=null,hook:f=>hook=f,failStorage:()=>failStorage=true};
}
for(const [name,factory] of [['source',createReceiptSettingsShell],['generated',vm.runInNewContext(renderAttackRuntime(read)+'\nfsCreateAttackAssistantFactories().createReceiptSettingsShell',{})]]){
 test(name+' no startup requests; normal consent controls only with verified admission',async()=>{
  const x=fixture(factory);x.shell.refresh();assert.equal(x.host.children.length,0);
  x.advertise();x.shell.refresh();assert.equal(x.get('Load receipt consent').hidden,true);assert.equal(x.get('Enable receipt sharing').hidden,true);
  assert.equal(x.requests.length,0);await x.press('Load receipt consent');await x.press('Withdraw and erase receipts',false);assert.equal(x.requests.length,0);
  x.admit();x.shell.refresh();assert.equal(x.get('Load receipt consent').hidden,false);assert.equal(x.get('Enable receipt sharing').disabled,true);
  await x.press('Load receipt consent');assert.equal(x.requests.length,1);assert.equal(x.get('Enable receipt sharing').disabled,false);
  await x.press('Enable receipt sharing',false);assert.equal(x.requests.length,1);
  await x.press('Enable receipt sharing');assert.equal(x.requests.length,3);assert.ok(x.get('Consent enabled. Receipt collection is not active.'));
  x.losePilot();x.shell.refresh();assert.equal(x.get('Load receipt consent').hidden,true);
  await x.press('Withdraw and erase receipts');assert.equal(x.requests.at(-1).route,'attack-receipt-withdrawal');assert.ok(x.get('Sharing withdrawn and stored receipts erased.'));
  x.losePrivacy();x.shell.refresh();assert.equal(x.host.children.length,0);
 });
 test(name+' withdrawal remains actionable during queued opt-in; removed view cannot dispatch',async()=>{
  const x=fixture(factory);x.advertise();x.admit();x.shell.refresh();await x.press('Load receipt consent');
  let done;x.hook(()=>new Promise(r=>done=r));const p=x.press('Enable receipt sharing');assert.ok(done);assert.equal(x.get('Withdraw and erase receipts').disabled,false);
  x.hook(null);await x.press('Withdraw and erase receipts');done();await p;
  assert.ok(x.get('Sharing withdrawn and stored receipts erased.'));
  const stale=x.get('Withdraw and erase receipts');x.shell.dispose();const n=x.requests.length;await stale.events.click({isTrusted:true});assert.equal(x.requests.length,n);
 });
 test(name+' unavailable local storage does not suppress server withdrawal',async()=>{
  const x=fixture(factory);x.advertise();x.failStorage();x.shell.refresh();await x.press('Withdraw and erase receipts');
  assert.equal(x.requests.at(-1).route,'attack-receipt-withdrawal');assert.ok(x.get('Server or local cleanup requires attention. Retry withdrawal.'));
 });
}
test('actual receipt settings scope requires current authenticated member but not pilot or combat permission',()=>{
 const body=read('src/features/settings/combat.js'),i=body.indexOf('var fsAttackReceiptView=');assert.ok(i>=0);
 const s={identity:{id:1,member:true},verified:{id:1,permissions:[]},session:{id:1,token:'a'.repeat(64),expires:Date.now()+60000},connectionEpoch:1,foreground:true,connectionConsent:false};
 const ctx={panel:{hidden:false},identityBox:{hidden:false,dataset:{fsSettingsCategory:'attack'}},identityWarning:false,recognizing:false,validId:v=>Number.isSafeInteger(v)&&v>0,fsAttackReadAccountAuthority:()=>s,fsAttackTransportOwner:()=>null};
 const api=vm.runInNewContext(body.slice(i)+'\n({privacy:fsAttackReceiptPrivacyScope,normal:fsAttackReceiptConsentScope})',ctx);
 assert.equal(api.privacy().actorId,1);assert.equal(api.normal(),null);
 s.identity.member=false;assert.equal(api.privacy(),null);s.identity.member=true;
 s.foreground=false;assert.equal(api.privacy(),null);s.foreground=true;
 ctx.identityBox.dataset.fsSettingsCategory='account';assert.equal(api.privacy(),null);
});
