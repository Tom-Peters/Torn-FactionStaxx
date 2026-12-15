'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {readPreferenceRecord,preparePreferenceWrite}=require('./account-preference-sync.cjs');
const record=(revision,values,userId='123')=>({userId,version:1,revision,values});
const allowed=['training','seasonal'];
test('independent edits rebase against latest revision without overwriting unknown preferences',()=>{
 const base=record(1,{training:true,seasonal:false,'future-module':true});
 const latest=record(2,{training:true,seasonal:true,'future-module':false});
 const r=preparePreferenceWrite(base,latest,{training:false},'123',allowed);
 assert.equal(r.status,'READY');assert.equal(r.write.expectedRevision,2);
 assert.deepEqual({...r.write.patch},{training:false});
 assert.equal(Object.hasOwn(r.write.patch,'future-module'),false);
 assert.equal(Object.isFrozen(r.write.patch),true);
});
test('same-key changes that already match desired value are idempotent',()=>{
 const r=preparePreferenceWrite(record(1,{training:true}),record(2,{training:false}),{training:false},'123',allowed);
 assert.equal(r.status,'UNCHANGED');assert.equal(r.write,null);
});
test('a concurrent field removal is a conflict and prevents all writes',()=>{
 const r=preparePreferenceWrite(record(1,{training:true,seasonal:false}),record(2,{seasonal:false}),{training:false,seasonal:true},'123',allowed);
 assert.equal(r.status,'CONFLICT');assert.deepEqual(r.conflicts,['training']);assert.equal(r.write,null);
});
test('cross-account, stale revision, unknown editable key and malformed records fail closed',()=>{
 assert.throws(()=>readPreferenceRecord(record(1,{},'456'),'123'),/Invalid account/);
 assert.throws(()=>preparePreferenceWrite(record(1,{}),record(2,{},'456'),{},'123',allowed),/Invalid account/);
 assert.throws(()=>preparePreferenceWrite(record(2,{}),record(1,{}),{},'123',allowed),/Stale/);
 assert.throws(()=>preparePreferenceWrite(record(1,{}),record(1,{}),{unknown:true},'123',allowed),/Invalid preference edit/);
 assert.throws(()=>readPreferenceRecord(record(1,{training:'true'}),'123'),/Invalid stored/);
 assert.throws(()=>readPreferenceRecord(record(1,{}),''),/Verified account/);
});
