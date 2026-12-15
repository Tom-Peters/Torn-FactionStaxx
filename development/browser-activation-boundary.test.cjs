'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createBrowserActivationBoundary}=require('./browser-activation-boundary.cjs');
function fixture({gymHook,failAttach=false}={}){
 const window=new EventTarget(),document=new EventTarget(),timers=new Map(),queued=[],events=[];
 let count=0,allowed=false,enabled=true,focused=true;
 window.location={href:'https://www.torn.com/gym.php'};
 window.setInterval=(fn,delay)=>{assert.equal(delay,1000);if(failAttach)throw Error('private');queued.push(fn);timers.set(++count,fn);return count;};
 window.clearInterval=id=>timers.delete(id);
 document.hidden=false;document.hasFocus=()=>focused;
 const adapter=(id,required,hook)=>({id,required,initialize(){events.push('init '+id);},activate(scope){events.push('start '+id);scope.own(()=>events.push('stop '+id));return hook?.(scope);}});
 const boundary=createBrowserActivationBoundary({platform:{window,document},
  admitted:()=>allowed,adapters:[adapter('gym',['data'],gymHook),adapter('data',[])],
  readPlan:()=>({mounts:[{id:'gym',contexts:['gym'],requires:['data'],permitted:true,available:true,enabled}],
   services:[{id:'data',requires:[],permitted:true,available:true}]})});
 return {window,document,timers,queued,events,boundary,admit:v=>{allowed=v;},enable:v=>{enabled=v;},focus:v=>{focused=v;},
  tick:()=>{for(const fn of timers.values())fn();}};
}
const flush=()=>new Promise(resolve=>setImmediate(resolve));
test('unadmitted boundary acquires no native resources or module adapters',async()=>{
 const f=fixture(),b=f.boundary;assert.equal((await b.start()).status,'UNAVAILABLE');
 assert.equal(f.timers.size,0);assert.deepEqual(f.events,[]);
 f.window.dispatchEvent(new Event('popstate'));assert.equal(b.snapshot().context.revision,0);
 assert.equal((await b.close()).status,'CLOSED');await assert.rejects(()=>b.start(),/already used/);
});
test('admitted observer mounts context, detects silent navigation and closes without orphan callbacks',async()=>{
 const f=fixture(),b=f.boundary;f.admit(true);assert.equal((await b.start()).status,'APPLIED');
 assert.equal(f.timers.size,1);assert.deepEqual(f.events,['init data','start data','init gym','start gym']);
 f.window.location.href='https://www.torn.com/factions.php';f.tick();await flush();
 assert.deepEqual(f.events.slice(-2),['stop gym','stop data']);
 f.window.location.href='https://www.torn.com/gym.php';f.window.dispatchEvent(new Event('popstate'));await flush();
 assert.equal(f.events.at(-1),'start gym');
 const revision=b.snapshot().context.revision,stale=f.queued[0];
 assert.equal((await b.close()).status,'CLOSED');assert.equal(f.timers.size,0);
 f.window.location.href='https://www.torn.com/item.php';stale();f.window.dispatchEvent(new Event('hashchange'));await flush();
 assert.equal(b.snapshot().context.revision,revision);assert.deepEqual(f.events.slice(-2),['stop gym','stop data']);
});
test('visibility and explicit preference changes reconcile through one browser observer',async()=>{
 const f=fixture(),b=f.boundary;f.admit(true);await b.start();
 f.document.hidden=true;f.document.dispatchEvent(new Event('visibilitychange'));await flush();assert.equal(f.events.at(-1),'stop data');
 f.document.hidden=false;f.document.dispatchEvent(new Event('visibilitychange'));await flush();assert.equal(f.events.at(-1),'start gym');
 f.enable(false);await b.refresh();assert.equal(f.events.at(-1),'stop data');
 f.enable(true);await b.refresh();assert.equal(f.events.at(-1),'start gym');
 f.admit(false);assert.equal((await b.refresh()).status,'CLOSED');assert.equal(f.timers.size,0);
});
test('revoked admission during pending activation cancels the hook and never reattaches',async()=>{
 let finish,signal;const f=fixture({gymHook:scope=>{signal=scope.signal;return new Promise(resolve=>{finish=resolve;});}});
 f.admit(true);const start=f.boundary.start();while(!finish)await Promise.resolve();
 f.admit(false);const close=f.boundary.refresh();await Promise.resolve();assert.equal(signal.aborted,true);
 finish();assert.equal((await start).status,'CLOSED');assert.equal((await close).status,'CLOSED');
 assert.equal(f.timers.size,0);assert.deepEqual(f.events,['init data','start data','init gym','start gym','stop gym','stop data']);
});
test('partial native attachment failure closes resources without starting features or leaking errors',async()=>{
 const f=fixture({failAttach:true});f.admit(true);assert.equal((await f.boundary.start()).status,'START_FAILED');
 assert.equal(f.timers.size,0);assert.deepEqual(f.events,[]);
 f.window.location.href='https://www.torn.com/item.php';f.window.dispatchEvent(new Event('popstate'));assert.equal(f.boundary.snapshot().context.revision,0);
});
