'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createGymContextAdapter,gymContextMountRule}=require('./training-context-adapter.cjs');
const {createBrowserActivationBoundary}=require('./browser-activation-boundary.cjs');
function fixture(){
 const window=new EventTarget(),document=new EventTarget(),timers=new Map(),subscribers=new Set(),oldCallbacks=[];
 let timer=0,reads=0,permitted=true,enabled=true,admitted=true;
 const shared={gymName:'Example gym',energyCost:10,availableTrains:15};
 class Node{
  constructor(tag){this.tag=tag;this.ownerDocument=document;this.children=[];this.attrs={};this.hidden=false;this.textContent='';}
  append(...nodes){for(const node of nodes){node.parent=this;this.children.push(node);}}
  setAttribute(key,value){this.attrs[key]=value;}
  remove(){if(this.parent){this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null;}}
 }
 document.createElement=tag=>new Node(tag);document.hidden=false;document.hasFocus=()=>true;
 const host=new Node('main'),native=new Node('button');host.append(native);native.textContent='Train';
 window.location={href:'https://www.torn.com/gym.php'};
 window.setInterval=fn=>{timers.set(++timer,fn);return timer;};window.clearInterval=id=>timers.delete(id);
 const adapter=createGymContextAdapter({
  resolveHost:()=>host,readSummary:()=>{reads++;return {...shared};},
  subscribeSummary:fn=>{subscribers.add(fn);oldCallbacks.push(fn);return ()=>subscribers.delete(fn);},
  isAllowed:()=>admitted&&permitted&&enabled&&!document.hidden&&new URL(window.location.href).pathname==='/gym.php'
 });
 const boundary=createBrowserActivationBoundary({platform:{window,document},admitted:()=>admitted,
  adapters:[adapter],readPlan:()=>({mounts:[gymContextMountRule({permitted,available:true,enabled})],services:[]})});
 return {window,document,host,native,shared,subscribers,oldCallbacks,timers,boundary,reads:()=>reads,
  permission:v=>{permitted=v;},enable:v=>{enabled=v;},admit:v=>{admitted=v;},
  notify:()=>{for(const fn of [...subscribers])fn();},panel:()=>host.children.find(x=>x.attrs['data-fs-module']==='training.gym-context')};
}
const flush=()=>new Promise(resolve=>setImmediate(resolve));
test('gym contextual adapter mounts only on gym, reads shared data and leaves native controls untouched',async()=>{
 const f=fixture();f.window.location.href='https://www.torn.com/factions.php';
 assert.equal((await f.boundary.start()).status,'APPLIED');assert.equal(f.panel(),undefined);assert.equal(f.reads(),0);
 f.window.location.href='https://www.torn.com/gym.php';f.window.dispatchEvent(new Event('popstate'));await flush();
 const panel=f.panel();assert.ok(panel);assert.equal(panel.children[1].textContent,'Example gym - 10 E per train');assert.equal(panel.children[2].textContent,'15 available trains');
 assert.equal(f.subscribers.size,1);assert.equal(f.timers.size,1);assert.equal(f.host.children[0],f.native);assert.equal(f.native.textContent,'Train');
 f.shared.availableTrains=1;f.notify();assert.equal(panel.children[2].textContent,'1 available train');
 f.shared.availableTrains=0;f.notify();assert.equal(panel.children[2].textContent,'0 available trains');
 await f.boundary.close();assert.deepEqual(f.host.children,[f.native]);assert.equal(f.subscribers.size,0);assert.equal(f.timers.size,0);
});
test('leaving gym removes only owned panel and subscription; shared summary remains available',async()=>{
 const f=fixture();await f.boundary.start();const stale=f.oldCallbacks[0],panel=f.panel();
 f.window.location.href='https://www.torn.com/item.php';const before=f.reads();f.notify();
 assert.equal(f.reads(),before);assert.equal(panel.hidden,true);assert.equal(panel.children[2].textContent,'');
 f.window.dispatchEvent(new Event('popstate'));await flush();
 assert.equal(f.panel(),undefined);assert.equal(f.subscribers.size,0);stale();assert.equal(f.reads(),before);
 assert.deepEqual(f.shared,{gymName:'Example gym',energyCost:10,availableTrains:15});assert.equal(f.host.children[0],f.native);
 await f.boundary.close();
});
test('permission revocation and disabled preference suppress reading even before reconciliation',async()=>{
 const f=fixture();await f.boundary.start();const before=f.reads();
 f.permission(false);f.notify();assert.equal(f.panel().hidden,true);assert.equal(f.reads(),before);
 await f.boundary.refresh();assert.equal(f.panel(),undefined);assert.equal(f.subscribers.size,0);
 f.permission(true);f.enable(false);await f.boundary.refresh();assert.equal(f.panel(),undefined);
 f.enable(true);await f.boundary.refresh();assert.ok(f.panel());assert.equal(f.subscribers.size,1);
 f.admit(false);await f.boundary.refresh();assert.equal(f.panel(),undefined);assert.equal(f.timers.size,0);
});
test('unknown or invalid cached values are not displayed as verified zero; text remains literal',async()=>{
 const f=fixture();f.shared.gymName='<b>Example</b>';f.shared.availableTrains=null;await f.boundary.start();
 assert.equal(f.panel().children[1].textContent,'<b>Example</b> - 10 E per train');
 assert.equal(f.panel().children[2].textContent,'Available trains not yet verified');
 f.shared.energyCost=0;f.shared.availableTrains=10;f.notify();assert.equal(f.panel().children[1].textContent,'Active gym not verified yet');
 assert.equal(f.panel().children[2].textContent,'Available trains not yet verified');
 await f.boundary.close();
});

test('predicted whole gains retain en-GB digit grouping across sizes and fractional fallback',async()=>{
 const f=fixture();
 Object.assign(f.shared,{trainEnergy:150,unusedEnergy:0,stats:[{stat:'strength',dots:7.5,predictedGain:0}]});
 await f.boundary.start();
 try{
  for(const value of [0,7,999,1000,50000,1234567,1234567890,Number.MAX_SAFE_INTEGER,1000.5]){
   f.shared.stats[0].predictedGain=value;f.notify();
   const tile=f.panel().children[4].children[0];
   assert.equal(tile.children[1].textContent,'~+'+value.toLocaleString('en-GB'));
  }
 }finally{await f.boundary.close();}
});
