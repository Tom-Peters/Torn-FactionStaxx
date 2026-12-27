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
 const ctx={identityBox,make,button,session:{token:'fixture',expires:Date.now()+100000},connectionEpoch:1,verified:{id:42,groups:['member'],permissions:['personal']},accessSignature:JSON.stringify,fsUiSyncOwner(){},fsUiActionRemember(){},resourceConsentFor:()=>true,identity:{id:42},v3:async(route,method,auth,body)=>{calls.push({route,method,body});if(route.includes('view=report'))return method==='PUT'?{...report,optedIn:body.optedIn,revision:report.revision+1}:report;return {linked:true,enabled:true,resourceRemindersAvailable:true,revision:1};}};
 await vm.runInNewContext(src+'\nfsDiscordPanel.hidden=false;fsLoadDiscordSettings()',ctx);
 const all=(n=identityBox)=>[n,...n.children.flatMap(x=>all(x))];
 const section=()=>all().find(n=>n.tag==='section'&&n.children.some(x=>x.textContent==='Daily personal report'));
 return {calls,all:()=>all(section()),panel:()=>all(),ctx};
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

const optedOut={linked:true,available:true,optedIn:false,revision:4};
const tick=()=>new Promise(resolve=>setImmediate(resolve));
test('Discord controls cannot submit the previous account preferences with renewed authority',async()=>{
 for(const change of ['actor','role','renewal','rerender']){
  const f=await fixture(optedOut);
  const old=f.panel().find(n=>n.textContent==='Save Discord preferences');
  if(change==='actor'){f.ctx.identity.id=43;f.ctx.verified.id=43}
  if(change==='role')f.ctx.verified.permissions=[];
  if(change==='renewal')f.ctx.session.token='renewed';
  if(change==='rerender')await f.ctx.fsLoadDiscordSettings();
  old.onclick();await tick();
  assert.equal(f.calls.filter(c=>c.method==='PUT').length,0,change);
 }
});
test('late personal report preference cannot render after an account or access change',async()=>{
 const f=await fixture(optedOut);
 let resolve;
 f.ctx.v3=()=>new Promise(r=>{resolve=r});
 f.all().find(n=>n.tag==='input').checked=true;
 f.all().find(n=>n.textContent==='Save report preference').onclick();
 f.ctx.verified.permissions=[];
 resolve({...optedOut,optedIn:true,revision:5});await tick();
 assert.ok(!f.panel().some(n=>['Opted in','Report preference saved.','Unlink Discord'].includes(n.textContent)));
});
test('a stale or contradictory report acknowledgement needs a read-only retry',async()=>{
 for(const result of [{...optedOut,revision:5},{...optedOut,optedIn:true,revision:3}]){
  const f=await fixture(optedOut),methods=[];
  f.ctx.v3=async(route,method)=>{methods.push(method);return method==='PUT'?result:optedOut};
  f.all().find(n=>n.tag==='input').checked=true;
  f.all().find(n=>n.textContent==='Save report preference').onclick();await tick();
  assert.ok(!f.all().some(n=>n.textContent==='Report preference saved.'));
  f.all().find(n=>n.textContent==='Retry report settings').onclick();await tick();
  assert.deepEqual(methods,['PUT','GET']);
 }
});
test('closing and reopening after renewal retires the old read without blocking the new session',async()=>{
 const f=await fixture(optedOut),read=f.ctx.v3;
 let resolve;
 f.ctx.v3=()=>new Promise(r=>{resolve=r});
 const pending=f.ctx.fsLoadDiscordSettings();
 vm.runInContext('fsDiscordRequest++;fsDiscordPanel.hidden=true;fsDiscordPanel.replaceChildren()',f.ctx);
 f.ctx.connectionEpoch++;f.ctx.session.token='renewed';f.ctx.v3=read;
 await vm.runInContext('fsDiscordPanel.hidden=false;fsLoadDiscordSettings()',f.ctx);
 resolve({linked:false,enabled:true});await pending;
 assert.ok(f.panel().some(n=>n.textContent==='Torn Discord account linked'));
 assert.ok(!f.panel().some(n=>/Previous request|Discord not linked/.test(n.textContent)));
});
