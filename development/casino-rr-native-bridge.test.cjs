'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createNativeRrPilot}=require('./casino-rr-native-bridge.cjs');
class Node{
 constructor(tag='',text=null){this.tag=tag;this.textContent=text;this.children=[];this.events={};this.dataset={};}
 appendChild(n){n.parent=this;this.children.push(n);}
 remove(){if(this.parent){this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null;}}
 setAttribute(){}
 addEventListener(n,f){this.events[n]=f;}
 fire(n,trusted=true){return this.events[n]?.({isTrusted:trusted});}
 find(text){return this.textContent===text?this:this.children.map(n=>n.find(text)).find(Boolean);}
 tagFind(tag){return this.tag===tag?this:this.children.map(n=>n.tagFind(tag)).find(Boolean);}
}
const clock=1800000000000,id=11,token='a'.repeat(64),key='SyntheticKey1234',baseUrl='https://example.test/v3/faction/';
function setup(){
 const state={approvedOwner:id,casinoEnabled:true,privacyTransportEnabled:true,identity:{id,member:true},verified:{id,permissions:['personal']},
 session:{id,token,expires:clock+100000},connectionConsent:true,foreground:true,connectionEpoch:1,context:'settings'};
 const host=new Node(),timers=new Map(),calls=[];let seq=0,serverEnabled=false,generation=1,delay=null;
 const bridge=createNativeRrPilot({readState:()=>state,readKey:()=>key,baseUrl,workerHttp:async(url,method,headers,body)=>{
  calls.push({url,method,headers,body});if(delay)return delay();
  if(url.endsWith('casino-history-consent')){if(method==='PUT'){serverEnabled=true;generation++;}return {status:200,ok:true,data:{version:1,owner:id,generation,enabled:serverEnabled}};}
  if(url.endsWith('casino-history-withdrawal'))return {status:200,ok:true,data:{version:1,withdrawn:true}};
  if(url.endsWith('casino-rr-import'))return {status:200,ok:true,data:{version:1,owner:id,generation,result:{status:'OBSERVED',pages:1,inserted:1,duplicates:0,providerEndObserved:true,outcomeCoverageVerified:false,financialCoverageVerified:false}}};
  if(url.includes('casino-rr-history?')){
   const p=new URL(url).searchParams,from=Number(p.get('from')),to=Number(p.get('to')),calendar=[];
   for(let start=from;start<=to;){const end=Math.min(to,(Math.floor(start/86400)+1)*86400-1);calendar.push({period:new Date(start*1000).toISOString().slice(0,10),from:start,to:end,coverage:'missing',coveredSeconds:0,totalSeconds:end-start+1,observed:0,wins:0,losses:0,count:null});start=end+1;}
   return {status:200,ok:true,data:{version:1,owner:id,generation,query:{from,to,groupBy:'day',inactivitySeconds:1800},report:{scope:'rr-settled-outcomes-v1',financialCoverageVerified:false,coverage:{from,to,coveredSeconds:0,totalSeconds:to-from+1,state:'missing',gaps:[{from,to}]},calendar,sessions:[]}}};
  }
  return {status:503,ok:false};
 },make:(tag,text,parent)=>{const n=new Node(tag,text);if(parent)parent.appendChild(n);return n;},toolbar(){},metricCard(){},setWorkspaceState(){},
 now:()=>clock,elapsedNow:()=>1,scheduleExpiry:(fn,ms)=>{const k=++seq;timers.set(k,{fn,ms});return k;},cancelExpiry:k=>timers.delete(k)});
 return {state,host,timers,calls,bridge,delay:f=>{delay=f;}};
}
test('native bridge requires approved foreground verified owner and explicit trusted controls',async()=>{
 const f=setup();f.state.approvedOwner=12;assert.equal(f.bridge.mount(f.host).status,'UNAVAILABLE');assert.equal(f.calls.length,0);
 f.state.approvedOwner=id;assert.equal(f.bridge.mount(f.host).status,'MOUNTED');assert.equal(f.calls.length,0);
 const check=f.host.find('Check private access');await check.fire('click',false);assert.equal(f.calls.length,0);
 await check.fire('click');assert.equal(f.calls[0].url,baseUrl+'casino-history-consent');assert.equal(f.calls[0].headers.Authorization,'Bearer '+token);
 await f.host.find('Allow history sync').fire('click');assert.deepEqual(JSON.parse(f.calls[1].body),{version:1,expectedGeneration:1,enabled:true});
 const confirmation=f.host.tagFind('input');confirmation.checked=true;await confirmation.fire('change',false);assert.equal(confirmation.checked,false);
 confirmation.checked=true;await confirmation.fire('change');await f.host.find('Import observations').fire('click');
 assert.equal(f.calls[2].url,baseUrl+'casino-rr-import');assert.equal(f.calls[2].headers['X-CoreStaxx-Casino-Key'],'ApiKey '+key);assert.equal(f.calls[2].body.includes(key),false);
 await f.host.find('Load report').fire('click');assert.match(f.calls[3].url,/\/casino-rr-history\?from=\d+&to=\d+&groupBy=day&inactivitySeconds=1800$/);
 assert.equal(f.calls[3].headers['X-CoreStaxx-Casino-Key'],undefined);assert.ok(f.host.find('Outcome coverage unavailable'));
 await f.host.find('Pause history sync').fire('click');assert.deepEqual(JSON.parse(f.calls[4].body),{version:1,enabled:false});assert.equal(f.host.find('Outcome coverage unavailable'),undefined);
 f.bridge.transition();assert.equal(f.host.children.length,0);assert.equal(f.timers.size,0);
});
test('authority loss fences late responses and does not remount',async()=>{
 const f=setup();f.bridge.mount(f.host);let finish;f.delay(()=>new Promise(r=>{finish=r;}));
 const pending=f.host.find('Check private access').fire('click');assert.equal(f.calls.length,1);
 f.state.identity={id:12,member:true};f.bridge.transition();finish({status:200,ok:true,data:{version:1,owner:id,generation:1,enabled:true}});
 await pending;assert.equal(f.host.children.length,0);assert.equal(f.timers.size,0);assert.equal(f.bridge.mount(f.host).status,'UNAVAILABLE');
});
test('privacy-only withdrawal never reads or imports and session deadline removes view',async()=>{
 const f=setup();f.state.casinoEnabled=false;f.state.verified.permissions=[];assert.equal(f.bridge.mount(f.host).status,'MOUNTED');
 await f.host.find('Check private access').fire('click');assert.equal(f.calls.length,0);
 await f.host.find('Pause history sync').fire('click');assert.equal(f.calls.length,1);assert.equal(f.calls[0].url,baseUrl+'casino-history-withdrawal');
 [...f.timers.values()][0].fn();assert.equal(f.host.children.length,0);assert.equal(f.timers.size,0);
});
