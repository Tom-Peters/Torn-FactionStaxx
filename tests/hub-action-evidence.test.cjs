'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(require.resolve('../FactionStaxx.user.js'),'utf8');
const code=src.slice(src.indexOf('function fsUiActionRemember('),src.indexOf('async function fsUiReadActionSource('));
test('captured action evidence expires at the original cache timestamp and is permission scoped',()=>{
 const now=Date.now(),cache=new Map(),allow={on:true};
 const f=new Function('fsUiActionCache','fsUiActionSourceAllowed','fsUiActionModel','fsUiCanManageCompetitions','let fsUiOwner="owner",featureCacheRevision=1;'+code+'return {remember:fsUiActionRemember,value:fsUiActionValue,revise:()=>featureCacheRevision++}')(
 cache,()=>allow.on,()=>({discord:{n:0,note:'Linked'}}),()=>false);
 f.remember('discord-personal',{},now-30000);
 assert.equal(cache.get('discord-personal').at,now-30000);assert.equal(f.value('discord-personal','discord',now).n,0);
 assert.equal(f.value('discord-personal','discord',now+30001),null);
 assert.equal(f.value('discord-personal','discord',now-30001),null);
 allow.on=false;assert.equal(f.value('discord-personal','discord',now),null);allow.on=true;
 f.revise();assert.equal(f.value('discord-personal','discord',now),null);
});
test('reused report evidence does not obtain a new timestamp or survive revision changes',()=>{
 assert.ok(src.includes('fsUiActionRemember(k,data,cached?.at??Date.now())'));
 assert.ok(src.includes('fsUiActionRemember(key,r.data,c?.at??Date.now())'));
 const read=src.slice(src.indexOf('async function fsUiReadActionSource('),src.indexOf('function fsUiActionGroup('));
 assert.ok(read.includes('revision!==featureCacheRevision'));
 assert.ok(src.includes("priority checks verified in the last minute."));
});
