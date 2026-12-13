'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../FactionStaxx.user.js'),'utf8');
const start=source.indexOf('function fsWarPrepEnergyTarget(');
const end=source.indexOf('async function fsWarPrepOfficialMatch(',start);
assert.ok(start>=0&&end>start);
const {fsWarPrepEnergyTarget,fsWarPrepEquipmentState}=new Function(source.slice(start,end)+';return {fsWarPrepEnergyTarget,fsWarPrepEquipmentState};')();
test('missing energy target defaults to 1000; explicit zero is preserved',()=>{
 for(const raw of [null,undefined,'',' ','abc','-1','5001'])assert.equal(fsWarPrepEnergyTarget(raw),1000);
 assert.equal(fsWarPrepEnergyTarget('0'),0);
 assert.equal(fsWarPrepEnergyTarget('1250'),1250);
});
test('unknown war and unverified equipment never pass; non-pan war is not applicable',()=>{
 for(const check of ['equipped','owned','conflicts','temporary']){
  assert.equal(fsWarPrepEquipmentState('unknown',null,check),'unknown');
  assert.equal(fsWarPrepEquipmentState('standard',null,check),'na');
  assert.equal(fsWarPrepEquipmentState('frying',{state:'unverified',conflicts:[],temporary:[]},check),'unknown');
 }
 const verified={state:'ready',equipped:true,owned:true,conflicts:[],temporary:[]};
 for(const check of ['equipped','owned','temporary'])assert.equal(fsWarPrepEquipmentState('frying',verified,check),'ready');
 // Defensive weapon slots do not affect outgoing pan-only readiness.
 assert.equal(fsWarPrepEquipmentState('frying',{...verified,conflicts:[1]},'conflicts'),'na');
 assert.equal(fsWarPrepEquipmentState('frying',{state:'unverified',owned:true},'owned'),'ready');
 assert.equal(fsWarPrepEquipmentState('frying',{...verified,equipped:false},'equipped'),'action');
 assert.equal(fsWarPrepEquipmentState('frying',{...verified,owned:false},'owned'),'action');
 for(const [classification,expected] of [['damage','action'],['unknown','unknown']])
  assert.equal(fsWarPrepEquipmentState('frying',{...verified,temporary:[{classification}]},'temporary'),expected);
});
