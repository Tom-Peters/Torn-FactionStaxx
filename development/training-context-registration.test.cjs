'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createTrainingContextRegistration}=require('./training-context-registration.cjs');
const {createBrowserActivationBoundary}=require('./browser-activation-boundary.cjs');
const source=fs.readFileSync(path.resolve(__dirname,'../src/features/training/gym-summary.js'),'utf8');
function fixture(){
 const window=new EventTarget(),document=new EventTarget(),timers=new Map(),now=Date.now(),calls=[];
 let timer=0,admitted=false,preference=null,energy=150,hostAvailable=true;
 class Node{
  constructor(tag){this.tag=tag;this.ownerDocument=document;this.children=[];this.attrs={};this.hidden=false;this.textContent='';}
  append(...nodes){for(const node of nodes){node.parent=this;this.children.push(node);}}
  setAttribute(k,v){this.attrs[k]=v;}
  remove(){if(this.parent){this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null;}}
 }
 document.createElement=tag=>new Node(tag);document.hidden=false;document.hasFocus=()=>true;
 window.location={href:'https://www.torn.com/gym.php'};
 window.setInterval=fn=>{timers.set(++timer,fn);return timer;};window.clearInterval=id=>timers.delete(id);
 const host=new Node('main'),native=new Node('button');host.append(native);
 const cache=new Map([['factionstaxx-active-gym-v1:123',JSON.stringify({owner:123,at:now,cost:10,name:'Example gym'})]]);
 const env={Date,identity:{id:123},verified:{permissions:['personal','status_bar'],war:{phase:'training'}},
  statusBarAllowed:()=>admitted,fsWarEnergy:()=>energy,warWorkspaceActive:()=>false,
  fsChristmasDisplayMode:()=>'',fsOtherActiveEvent:()=>false,
  localStorage:{getItem:()=>null},sessionStorage:{getItem:k=>cache.get(k)??null},tornRead:()=>{throw Error('Unexpected API request');}};
 const shared=vm.runInNewContext(source+'\n({read:fsReadSharedGymSummary,subscribe:fsSubscribeSharedGymSummary,notify:fsNotifySharedGymSummary,subscribers:()=>fsGymSummarySubscribers?.size??0,bind:fsBindGymSummaryPreference})',env);
 const registration=createTrainingContextRegistration({
  isAdmitted:()=>admitted&&env.verified.permissions.includes('personal')&&env.verified.permissions.includes('status_bar'),
  readPreference:()=>preference,
  isGymForeground:()=>!document.hidden&&document.hasFocus()&&new URL(window.location.href).pathname==='/gym.php',
  resolveHost:()=>{calls.push('host');return hostAvailable?host:null;},
  readSummary:()=>{calls.push('read');return shared.read(now);},subscribeSummary:shared.subscribe
 });
 const boundary=createBrowserActivationBoundary({platform:{window,document},admitted:()=>admitted,...registration});
 return {window,document,host,native,cache,env,shared,registration,boundary,calls,timers,
  admit:v=>{admitted=v;},prefer:v=>{preference=v;},energy:v=>{energy=v;},hostAvailable:v=>{hostAvailable=v;},
  panel:()=>host.children.find(n=>n.attrs['data-fs-module']==='training.gym-context')};
}
const flush=()=>new Promise(resolve=>setImmediate(resolve));
test('registration requires admission and a confirmed preference before resolving the host or reading cached data',async()=>{
 const f=fixture();assert.equal(f.registration.readPlan().mounts[0].permitted,false);
 assert.equal((await f.boundary.start()).status,'UNAVAILABLE');assert.deepEqual(f.calls,[]);assert.equal(f.timers.size,0);
 f.admit(true);await f.boundary.start();assert.deepEqual(f.calls,[]);assert.equal(f.panel(),undefined);
 f.prefer(false);await f.boundary.refresh();assert.deepEqual(f.calls,[]);
 f.prefer(true);f.hostAvailable(false);await f.boundary.refresh();assert.equal(f.panel(),undefined);assert.equal(f.calls.includes('read'),false);
 f.hostAvailable(true);await f.boundary.refresh();assert.ok(f.panel());assert.equal(f.shared.subscribers(),1);
 await f.boundary.close();assert.equal(f.shared.subscribers(),0);
});
test('registered adapter renders actual shared cache and responds to existing invalidation signals without data acquisition',async()=>{
 const f=fixture();f.admit(true);f.prefer(true);await f.boundary.start();
 assert.equal(f.panel().children[1].textContent,'Example gym - 10 E per train');
 assert.equal(f.panel().children[2].textContent,'15 available trains');
 f.energy(80);f.shared.notify();assert.equal(f.panel().children[2].textContent,'8 available trains');
 f.energy(null);f.shared.notify();assert.equal(f.panel().children[2].textContent,'Available trains not yet verified');
 assert.equal(f.timers.size,1);
 f.window.location.href='https://www.torn.com/factions.php';f.window.dispatchEvent(new Event('popstate'));await flush();
 assert.equal(f.panel(),undefined);assert.equal(f.shared.subscribers(),0);assert.deepEqual(f.host.children,[f.native]);
 assert.equal(f.shared.read().energyCost,10);assert.equal(f.cache.size,1);
 await f.boundary.close();assert.equal(f.timers.size,0);
});
test('revoked preference or permission prevents stale display and releases owned subscription on reconciliation',async()=>{
 const f=fixture();f.admit(true);f.prefer(true);await f.boundary.start();const panel=f.panel();
 f.prefer(null);f.shared.notify();assert.equal(panel.hidden,true);assert.equal(panel.children[2].textContent,'');
 await f.boundary.refresh();assert.equal(f.panel(),undefined);assert.equal(f.shared.subscribers(),0);
 f.prefer(true);await f.boundary.refresh();assert.ok(f.panel());
 f.env.verified.permissions=['status_bar'];f.shared.notify();assert.equal(f.panel().hidden,true);
 await f.boundary.refresh();assert.equal(f.panel(),undefined);assert.equal(f.shared.subscribers(),0);assert.equal(f.cache.size,1);
 await f.boundary.close();
});
