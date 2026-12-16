'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const src=require('./support/readable-bundle.cjs').readReadableBundle();
function segment(name){const i=src.indexOf('function '+name+'('),j=src.indexOf('\nfunction ',i+1);return src.slice(i,j<0?src.length:j);}
function load(name){return new Function(segment(name)+'\n;return '+name)();}
test('activity comparisons only include common captured hours, preserving observed zero',()=>{
 const compare=load('fsPairedActivity');
 assert.deepEqual(compare([{hour:1,online:0},{hour:2,online:60},{hour:3,online:90},{hour:5,online:null}],[{hour:1,online:20},{hour:2,online:40},{hour:4,online:80},{hour:5,online:90}],'online'),{count:2,left:30,right:30});
 assert.equal(compare([{hour:1,online:20}],[{hour:2,online:20}],'online'),null);
});
test('personal heatmap deduplicates and filters events while leaving missing hours unknown',()=>{
 const hours=load('fsCapturedHours'),at=Date.UTC(2026,11,1,4);
 const events=[{id:'a',at,kind:'gym'},{id:'a',at,kind:'gym'},{id:'b',at,kind:'attack'},{id:'c',at:at+3600000,kind:'gym'},{id:'d',at:Infinity,kind:'gym'}];
 assert.equal(hours(events)[4],2);assert.equal(hours(events,'gym')[4],1);assert.equal(hours(events,'gym')[5],1);assert.equal(hours(events)[6],null);
 assert.equal(hours([]).every(v=>v===null),true);
});
test('interactive charts retain filtering, permission and cleanup checks',()=>{
 const war=segment('renderWarActivity'),personal=segment('renderActivityDashboard');
 assert.ok(war.includes('fsWarReadinessViewLive(box,auth,id,warId,epoch)'));assert.ok(segment('fsWarReadinessViewLive').includes('canViewWarReadiness(verified)'));assert.ok(war.includes('if(!live()||!parent.open||token!==serial)return'));
 assert.ok(war.includes('fsPairedActivity(ours?.cells,enemy?.cells,metric.value)'));assert.ok(war.includes('chart.replaceChildren();detail.replaceChildren()'));
 assert.ok(personal.includes("if(!memberPref('timeline'))"));assert.ok(personal.includes('selectedHour===null||new Date(e.at).getUTCHours()===selectedHour'));
 assert.ok(segment('fsSearchControl').includes("new Event('input',{bubbles:true})"));
 assert.doesNotThrow(()=>new Function(src));assert.doesNotMatch(src,/[^\x00-\x7f]/);
});

