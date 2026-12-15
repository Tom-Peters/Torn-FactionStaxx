'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {createResourceScope}=require('./module-resource-scope.cjs');
const {createTornContextManager}=require('./torn-context-manager.cjs');
const {createNavigationObserver}=require('./torn-navigation-observer.cjs');
function fixture(){
 const window=new EventTarget(),document=new EventTarget(),timers=new Map(),queued=[];
 let next=0,focused=true;
 window.location={href:'https://www.torn.com/gym.php'};
 window.setInterval=(fn,delay)=>{assert.equal(delay,1000);queued.push(fn);timers.set(++next,fn);return next;};
 window.clearInterval=id=>{timers.delete(id);};
 document.hidden=false;document.hasFocus=()=>focused;
 return {window,document,timers,queued,setFocus:value=>{focused=value;},tick:()=>{for(const fn of timers.values())fn();}};
}
test('single navigation observer detects events and silent route changes without duplicate publication',async()=>{
 const f=fixture(),manager=createTornContextManager(),observer=createNavigationObserver(manager,f),scope=createResourceScope();
 const initial=observer.attach(scope);assert.deepEqual(initial.snapshot.contexts,['gym']);assert.equal(f.timers.size,1);
 assert.throws(()=>observer.attach(createResourceScope()),/already attached/);
 f.window.location.href='https://www.torn.com/gym.php?__factionstaxx_ui=fs-1';
 f.window.dispatchEvent(new Event('popstate'));f.tick();assert.equal(manager.snapshot().revision,1);
 f.window.location.href='https://www.torn.com/factions.php#/war';
 f.tick();f.window.dispatchEvent(new Event('hashchange'));assert.equal(manager.snapshot().revision,2);
 assert.deepEqual(manager.snapshot().contexts,['faction','war']);
 f.setFocus(false);f.window.dispatchEvent(new Event('blur'));assert.equal(manager.snapshot().foreground,false);
 f.setFocus(true);f.window.dispatchEvent(new Event('focus'));assert.equal(manager.snapshot().foreground,true);
 f.document.hidden=true;f.document.dispatchEvent(new Event('visibilitychange'));assert.equal(manager.snapshot().foreground,false);
 await scope.dispose();assert.equal(f.timers.size,0);
});
test('disposal removes listeners and suppresses queued callbacks before reattachment',async()=>{
 const f=fixture(),manager=createTornContextManager(),observer=createNavigationObserver(manager,f),scope=createResourceScope();
 observer.attach(scope);const stale=f.queued[0];await scope.dispose();
 f.window.location.href='https://www.torn.com/item.php';
 f.window.dispatchEvent(new Event('pageshow'));f.document.dispatchEvent(new Event('visibilitychange'));stale();
 assert.equal(manager.snapshot().revision,1);assert.equal(f.timers.size,0);
 const fresh=createResourceScope();observer.attach(fresh);assert.deepEqual(manager.snapshot().contexts,['inventory']);assert.equal(f.timers.size,1);
 await fresh.dispose();assert.equal(f.timers.size,0);
});
test('closed scopes reject attachment and refresh errors do not leak host details',async()=>{
 const f=fixture(),observer=createNavigationObserver({update(){throw Error('private details');}},f),closed=createResourceScope();
 await closed.dispose();assert.throws(()=>observer.attach(closed),/closed/);assert.equal(f.timers.size,0);
 const scope=createResourceScope();assert.deepEqual(observer.attach(scope),{error:'NAVIGATION_REFRESH_FAILED'});
 assert.doesNotThrow(()=>f.tick());await scope.dispose();assert.equal(f.timers.size,0);
});
