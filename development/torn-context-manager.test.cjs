'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {createTornContextManager}=require('./torn-context-manager.cjs');
const torn=path=>'https://www.torn.com'+path;
test('context manager deduplicates internal history and tracks foreground and native route changes',()=>{
 const manager=createTornContextManager(),events=[];
 const off=manager.subscribe((next,previous)=>events.push([next,previous]));
 assert.equal(manager.update(torn('/gym.php'),true).changed,true);
 assert.equal(manager.update(torn('/gym.php?__factionstaxx_ui=fs-1'),true).changed,false);
 assert.equal(manager.update(torn('/gym.php'),false).changed,true);
 assert.equal(manager.update(torn('/factions.php#/war'),true).changed,true);
 assert.deepEqual(manager.snapshot().contexts,['faction','war']);assert.equal(manager.snapshot().revision,3);
 off();off();manager.update(torn('/item.php'),true);assert.equal(events.length,3);
 assert.equal(events[0][1].revision,0);assert.equal(Object.isFrozen(events[0][0]),true);
});
test('same-context native target changes invalidate the previous revision without exposing URLs',()=>{
 const manager=createTornContextManager();
 manager.update(torn('/profiles.php?XID=123'),true);
 const r=manager.update(torn('/profiles.php?XID=456'),true);
 assert.equal(r.changed,true);assert.equal(r.snapshot.revision,2);assert.deepEqual(r.snapshot.contexts,['profile']);
 assert.deepEqual(Object.keys(r.snapshot).sort(),['contexts','foreground','revision']);
 assert.equal(manager.update(torn('/profiles.php?XID=456&__factionstaxx_ui=fs-2'),true).changed,false);
 manager.update('https://example.com/gym.php',true);assert.deepEqual(manager.snapshot().contexts,[]);
});
test('subscriber failure is isolated, reentrant updates rejected and removed listeners skipped',()=>{
 const manager=createTornContextManager(),events=[];
 let off;
 manager.subscribe(()=>{off();manager.update(torn('/item.php'),true);});
 off=manager.subscribe(()=>events.push('removed'));
 manager.subscribe(next=>events.push(next.contexts[0]));
 const r=manager.update(torn('/gym.php'),true);
 assert.equal(r.subscriberFailures,1);assert.deepEqual(events,['gym']);assert.deepEqual(manager.snapshot().contexts,['gym']);
});
