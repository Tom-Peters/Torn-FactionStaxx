'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {createModulePreferencePolicy}=require('./module-preference-policy.cjs');
const {buildModuleSettingsView,changeModuleSetting}=require('./module-settings-view-model.cjs');
const policy=createModulePreferencePolicy([
 {id:'settings',mandatory:true,defaultEnabled:true},
 {id:'training',mandatory:false,defaultEnabled:true},
 {id:'seasonal',mandatory:false,defaultEnabled:false},
 {id:'restricted',mandatory:false,defaultEnabled:true}
]);
const meta=[
 {id:'settings',label:'Settings',group:'Core',description:'Recovery controls'},
 {id:'training',label:'Training',group:'Features',description:'Training tools'},
 {id:'seasonal',label:'Seasonal',group:'Features',description:'Event tools'},
 {id:'restricted',label:'Restricted',group:'Admin',description:'Restricted tools'},
 {id:'unknown',label:'Unknown',group:'Admin',description:'Not registered'}
];
const access={settings:{permitted:true,available:true},training:{permitted:true,available:true},seasonal:{permitted:true,available:false},unknown:{permitted:true,available:true}};
test('settings model groups permitted modules and distinguishes saved preference from effective state',()=>{
 const record=policy.change(policy.defaults(),'seasonal',true);
 const groups=buildModuleSettingsView(policy,record,access,meta);
 assert.deepEqual(groups.map(g=>g.label),['Core','Features']);
 const [settings,training,seasonal]=groups.flatMap(g=>g.rows);
 assert.equal(settings.editable,false);assert.equal(settings.reason,'MANDATORY');
 assert.equal(training.editable,true);assert.equal(training.effective,true);
 assert.equal(seasonal.checked,true);assert.equal(seasonal.effective,false);assert.equal(seasonal.editable,false);
 assert.equal(seasonal.reason,'FEATURE_UNAVAILABLE');
 assert.ok(Object.isFrozen(groups)&&Object.isFrozen(groups[1].rows)&&Object.isFrozen(seasonal));
});
test('toggle changes are immutable and recheck current authority',()=>{
 const original=policy.defaults(),updated=changeModuleSetting(policy,original,access,meta,'training',false);
 assert.equal(original.values.training,true);assert.equal(updated.values.training,false);
 const revoked={...access,training:{permitted:false,available:true}};
 assert.throws(()=>changeModuleSetting(policy,updated,revoked,meta,'training',true),/unavailable/);
 for(const id of ['settings','seasonal','restricted','unknown'])assert.throws(()=>changeModuleSetting(policy,original,access,meta,id,false),/unavailable/);
});
test('duplicate or malformed presentation metadata cannot create controls',()=>{
 assert.throws(()=>buildModuleSettingsView(policy,policy.defaults(),access,[meta[0],meta[0]]),/Invalid module presentation/);
 assert.throws(()=>buildModuleSettingsView(policy,policy.defaults(),access,[{...meta[0],label:''}]),/Invalid module presentation/);
 assert.deepEqual(buildModuleSettingsView(policy,policy.defaults(),{},meta),[]);
});
