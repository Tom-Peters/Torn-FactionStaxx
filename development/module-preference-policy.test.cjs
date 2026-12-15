'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {createModulePreferencePolicy}=require('./module-preference-policy.cjs');
const declarations=[{id:'settings',mandatory:true,defaultEnabled:true},{id:'training',mandatory:false,defaultEnabled:true},{id:'seasonal',mandatory:false,defaultEnabled:false}];
test('module defaults and individual toggles preserve independent choices',()=>{
 const p=createModulePreferencePolicy(declarations),defaults=p.defaults();
 assert.deepEqual({...defaults.values},{settings:true,training:true,seasonal:false});
 const changed=p.change(defaults,'training',false);
 assert.equal(changed.values.training,false);assert.equal(defaults.values.training,true);
 assert.equal(changed.values.settings,true);
 assert.equal(p.change(changed,'seasonal',true).values.seasonal,true);
});
test('mandatory recovery preferences cannot be disabled, but cannot override authority',()=>{
 const p=createModulePreferencePolicy(declarations),r=p.normalize({version:1,values:{settings:false}});
 assert.equal(r.values.settings,true);assert.throws(()=>p.change(r,'settings',false),/Mandatory/);
 const effective=p.resolve(r,{settings:{permitted:false,available:true},training:{permitted:true,available:true}});
 assert.equal(effective[0].preferred,true);assert.equal(effective[0].enabled,false);
 assert.equal(effective[0].reason,'PERMISSION_REQUIRED');assert.equal(effective[1].enabled,true);
});
test('temporary permission loss preserves preference without activating restricted modules',()=>{
 const p=createModulePreferencePolicy(declarations),r=p.defaults();
 assert.equal(p.resolve(r,{training:{permitted:false,available:true}})[1].enabled,false);
 assert.equal(p.resolve(r,{training:{permitted:true,available:false}})[1].reason,'FEATURE_UNAVAILABLE');
 assert.equal(p.resolve(r,{training:{permitted:true,available:true}})[1].enabled,true);
 assert.equal(r.values.training,true);
});
test('unknown stored keys are not activated and malformed versions or values are rejected',()=>{
 const p=createModulePreferencePolicy(declarations);
 const r=p.normalize({version:1,values:JSON.parse('{"unknown":true,"__proto__":true}')});
 assert.equal(Object.hasOwn(r.values,'unknown'),false);assert.equal(Object.hasOwn(r.values,'__proto__'),false);
 assert.throws(()=>p.normalize({version:2,values:{}}),/Invalid preference record/);
 assert.throws(()=>p.normalize({version:1,values:{training:'false'}}),/Invalid preference value/);
 assert.throws(()=>p.change(r,'unknown',true),/Invalid preference change/);
 assert.equal(Object.isFrozen(r.values),true);
 assert.equal(Object.isFrozen(p.resolve(r,{})[0]),true);
});
