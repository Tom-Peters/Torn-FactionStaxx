'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createDashboardLifecycle}=require('./module-dashboard-lifecycle.cjs');
function fixture({onClear,onRender,onDraw}={}){
 const events=[],parent={},rules=[];let current=true,serial=1;
 const boundary={
  invalidate(){events.push('invalidate');},
  async clear(){events.push('clear');return {status:onClear?await onClear():'CLEARED'};},
  async render(host,plan){assert.equal(host,parent);assert.equal(plan,rules);events.push('render');return {status:onRender?await onRender():'MOUNTED'};}
 };
 const lifecycle=createDashboardLifecycle({boundary,readView:()=>({current,serial,parent,rules}),drawHome:host=>{assert.equal(host,parent);events.push('draw');onDraw?.();}});
 return {events,lifecycle,depart:()=>{current=false;serial++;},advance:()=>{serial++;}};
}
test('dashboard redraw awaits cleanup and refresh never redraws legacy content',async()=>{
 const f=fixture(),l=f.lifecycle;
 assert.equal((await l.redraw()).status,'MOUNTED');
 assert.deepEqual(f.events,['invalidate','clear','draw','render']);
 assert.equal((await l.refresh()).status,'MOUNTED');
 assert.deepEqual(f.events.slice(-3),['invalidate','clear','render']);
 assert.equal((await l.leave()).status,'CLEARED');
 assert.deepEqual(f.events.slice(-2),['invalidate','clear']);
});
test('new navigation supersedes pending redraw before any destructive draw',async()=>{
 let began,finish,first=true;const started=new Promise(r=>{began=r;});
 const f=fixture({onClear:()=>{if(!first)return 'CLEARED';first=false;began();return new Promise(r=>{finish=r;});}}),l=f.lifecycle;
 const initial=l.redraw();await started;f.depart();const leaving=l.leave();
 assert.equal(f.events.at(-1),'invalidate');finish('CLEARED');
 assert.equal((await initial).status,'CLEARED');assert.equal((await leaving).status,'CLEARED');
 assert.deepEqual(f.events,['invalidate','clear','invalidate','clear']);
});
test('cleanup failure blocks redraw and retry succeeds without duplicate draw',async()=>{
 let fail=true;const f=fixture({onClear:()=>fail?'CLEANUP_FAILED':'CLEARED'}),l=f.lifecycle;
 assert.equal((await l.redraw()).status,'CLEANUP_FAILED');
 assert.deepEqual(f.events,['invalidate','clear']);
 fail=false;assert.equal((await l.redraw()).status,'MOUNTED');
 assert.deepEqual(f.events.slice(-4),['invalidate','clear','draw','render']);
});
test('session or route changes during mount clear stale widgets',async()=>{
 let began,finish;const started=new Promise(r=>{began=r;});
 const f=fixture({onRender:()=>{began();return new Promise(r=>{finish=r;});}}),l=f.lifecycle;
 const pending=l.redraw();await started;f.advance();finish('MOUNTED');
 assert.equal((await pending).status,'STALE');
 assert.deepEqual(f.events.slice(-2),['invalidate','clear']);
});
test('invalid or departed view never draws or mounts',async()=>{
 const f=fixture(),l=f.lifecycle;f.depart();
 assert.equal((await l.redraw()).status,'UNAVAILABLE');assert.deepEqual(f.events,['invalidate','clear']);
});
test('legacy draw exception is redacted and extension resources cleared',async()=>{
 const f=fixture({onDraw:()=>{throw Error('private');}}),l=f.lifecycle;
 assert.equal((await l.redraw()).status,'FAILED');
 assert.deepEqual(f.events,['invalidate','clear','draw','invalidate','clear']);
});

test('same-view refresh coalesces with a queued redraw without losing the legacy draw',async()=>{
 const f=fixture(),l=f.lifecycle;
 const results=await Promise.all([l.redraw(),l.refresh()]);
 assert.deepEqual(results.map(r=>r.status),['MOUNTED','MOUNTED']);
 assert.deepEqual(f.events,['invalidate','invalidate','clear','draw','render']);
});
test('same-view refresh arriving during cleanup preserves the outstanding redraw',async()=>{
 let began,finish,first=true;const started=new Promise(r=>{began=r;});
 const f=fixture({onClear:()=>{if(!first)return 'CLEARED';first=false;began();return new Promise(r=>{finish=r;});}}),l=f.lifecycle;
 const initial=l.redraw();await started;const refresh=l.refresh();finish('CLEARED');
 assert.equal((await initial).status,'MOUNTED');assert.equal((await refresh).status,'MOUNTED');
 assert.deepEqual(f.events,['invalidate','clear','invalidate','clear','draw','render']);
});
test('different-view refresh never inherits a previous view redraw obligation',async()=>{
 const f=fixture(),l=f.lifecycle;
 const old=l.redraw();f.advance();const fresh=l.refresh();
 assert.equal((await old).status,'MOUNTED');assert.equal((await fresh).status,'MOUNTED');
 assert.deepEqual(f.events,['invalidate','invalidate','clear','render']);
});
test('view change without a replacement request prevents stale redraw',async()=>{
 const f=fixture(),l=f.lifecycle;const old=l.redraw();f.advance();
 assert.equal((await old).status,'STALE');assert.deepEqual(f.events,['invalidate','clear']);
});
test('same-view refresh retries an outstanding redraw after cleanup failure',async()=>{
 let fail=true;const f=fixture({onClear:()=>fail?'CLEANUP_FAILED':'CLEARED'}),l=f.lifecycle;
 assert.equal((await l.redraw()).status,'CLEANUP_FAILED');
 fail=false;assert.equal((await l.refresh()).status,'MOUNTED');
 assert.deepEqual(f.events,['invalidate','clear','invalidate','clear','draw','render']);
});
test('refresh during an actual draw does not repeat that completed redraw',async()=>{
 let f;f=fixture({onDraw:()=>{void f.lifecycle.refresh();}});
 assert.equal((await f.lifecycle.redraw()).status,'MOUNTED');
 assert.deepEqual(f.events,['invalidate','clear','draw','invalidate','clear','render']);
});
