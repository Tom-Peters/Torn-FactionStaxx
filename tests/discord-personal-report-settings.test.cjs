'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../src/features/settings/discord.js'),'utf8');
async function fixture(report){
 const calls=[];
 class Node{
  constructor(tag,text,p){this.tag=tag;this.textContent=text||'';this.children=[];this.dataset={};this.attrs={};this.hidden=false;this.isConnected=true;if(p)p.children.push(this);}
  setAttribute(k,v){this.attrs[k]=v;}
  replaceChildren(){this.children=[];}
 }
 const identityBox=new Node('root'),make=(tag,text,p)=>new Node(tag,text,p),button=(text,p,fn)=>Object.assign(make('button',text,p),{onclick:fn});
 const ctx={identityBox,make,button,session:{token:'fixture',expires:Date.now()+100000},connectionEpoch:1,verified:true,fsUiSyncOwner(){},fsUiActionRemember(){},resourceConsentFor:()=>true,identity:{id:42},v3:async(route,method,auth,body)=>{calls.push({route,method,body});if(route.includes('view=report'))return method==='PUT'?{...report,optedIn:body.optedIn,revision:report.revision+1}:report;return {linked:true,enabled:true,resourceRemindersAvailable:true,revision:1};}};
 await vm.runInNewContext(src+'\nfsDiscordPanel.hidden=false;fsLoadDiscordSettings()',ctx);
 const all=(n=identityBox)=>[n,...n.children.flatMap(x=>all(x))];
 const section=()=>all().find(n=>n.tag==='section'&&n.children.some(x=>x.textContent==='Daily personal report'));
 return {calls,all:()=>all(section()),ctx};
}
test('linked report defaults off, explicit save writes only separate preference',async()=>{
 const f=await fixture({linked:true,available:true,optedIn:false,revision:0});
 const input=f.all().find(n=>n.tag==='input');assert.equal(input.checked,false);
 assert.equal(f.calls.filter(x=>x.method==='PUT').length,0);
 input.checked=true;f.all().find(n=>n.textContent==='Save report preference').onclick();
 await new Promise(setImmediate);
 const put=f.calls.find(x=>x.method==='PUT');assert.equal(put.route,'discord-personal?view=report');assert.equal(put.body.type,'report_preferences');assert.equal(put.body.optedIn,true);assert.equal(put.body.revision,0);
});
test('unavailable report cannot enable; existing consent can still revoke',async()=>{
 const off=await fixture({linked:true,available:false,optedIn:false,revision:0});
 assert.equal(off.all().find(n=>n.tag==='input').disabled,true);assert.equal(off.all().some(n=>n.textContent==='Save report preference'),false);
 const opted=await fixture({linked:true,available:false,optedIn:true,revision:2});
 opted.all().find(n=>n.tag==='input').checked=false;opted.all().find(n=>n.textContent==='Save report preference').onclick();
 await new Promise(setImmediate);assert.equal(opted.calls.find(x=>x.method==='PUT').body.optedIn,false);
});
test('old backend is read-only and stale session cannot save',async()=>{
 const old=await fixture({linked:true,enabled:true,revision:3});assert.equal(old.all().some(n=>n.tag==='input'),false);
 const f=await fixture({linked:true,available:true,optedIn:false,revision:0});
 f.ctx.connectionEpoch=2;f.all().find(n=>n.textContent==='Save report preference').onclick();
 assert.equal(f.calls.some(x=>x.method==='PUT'),false);
});

test('disabled report delivery cannot renew consent and invalid revision remains read-only',async()=>{
 const f=await fixture({linked:true,available:false,optedIn:true,revision:2});
 f.all().find(n=>n.textContent==='Save report preference').onclick();
 await new Promise(setImmediate);
 assert.equal(f.calls.some(x=>x.method==='PUT'),false);
 const invalid=await fixture({linked:true,available:true,optedIn:false,revision:-1});
 assert.equal(invalid.all().some(n=>n.tag==='input'),false);
});
