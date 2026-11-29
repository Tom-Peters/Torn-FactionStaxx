const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'../FactionStaxx.user.js'),'utf8');
const section=source.slice(source.indexOf('function statEvidence('),source.indexOf('function renderGrowth('));
const {statEvidence,observedStatChanges}=new Function(section+'return {statEvidence,observedStatChanges}')();
test('PDA source and document wrapper parse',()=>{assert.doesNotMatch(source,/[\u2018\u2019\u201c\u201d]/);assert.doesNotThrow(()=>new Function(source));assert.doesNotThrow(()=>new Function('if(!window.__pdaOnce){(function(){'+source+'}())}'))});
test('stat freshness distinguishes missing, future, fresh, delayed and stale',()=>{const now=Date.UTC(2026,10,29,18);for(const [minutes,key] of [[0,'fresh'],[45,'fresh'],[46,'delayed'],[1440,'delayed'],[1441,'stale'],[-1,'unknown']])assert.equal(statEvidence({total:100,at:now-minutes*60000},now).key,key);assert.equal(statEvidence(null,now).key,'unknown')});
test('per-stat growth needs two verified timestamps and preserves unknown components',()=>{const first={at:1,total:10,strength:2,defense:2,speed:3,dexterity:3},last={at:2,total:16,strength:4,defense:2,speed:5,dexterity:5},data={firstAt:1,lastAt:2,history:[{first,last}]};assert.deepEqual(observedStatChanges(data),{strength:2,defense:0,speed:2,dexterity:2});assert.equal(observedStatChanges({...data,lastAt:1}),null);delete last.speed;assert.equal(observedStatChanges(data).speed,null)});
