'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const src=require('./support/readable-bundle.cjs').readReadableBundle();
function region(marker){const begin='// BEGIN '+marker+'\n',end='\n// END '+marker;assert.equal(src.split(begin).length,2);assert.equal(src.split(end).length,2);return src.slice(src.indexOf(begin)+begin.length,src.indexOf(end));}
const war=region('MODULAR WAR SHARED READINESS PRESENTATION'),loot=region('MODULAR SEASONAL LOOT PRESENTATION');
const legacyGuard="box.isConnected&&!panel.hidden&&!document.hidden&&!usualWarView&&session?.token===auth&&session.expires>Date.now()&&verified?.id===id&&verified?.war?.warId===warId&&featureEpoch===epoch&&canViewWarReadiness(verified)&&['preparing','stacking','war'].includes(warMode(verified.war))";
const makeGuard=new Function('panel','document','usualWarView','session','verified','featureEpoch','canViewWarReadiness','warMode','Date',war+'\nreturn [fsWarReadinessViewLive,(box,auth,id,warId,epoch)=>'+legacyGuard+'];');
function guardCase(patch){
 const run=which=>{
  const calls=[];const p={connected:true,panelHidden:false,documentHidden:false,usual:false,session:{token:'auth',expires:200},verified:{id:5,war:{warId:6}},epoch:7,allowed:true,mode:'war',...patch};
  const args=[{get isConnected(){calls.push('connected');return p.connected;}},'auth',5,6,7];
  const guards=makeGuard({get hidden(){calls.push('panel');return p.panelHidden;}},{get hidden(){calls.push('document');return p.documentHidden;}},p.usual,p.session,p.verified,p.epoch,v=>{calls.push('permission');assert.equal(v,p.verified);return p.allowed;},w=>{calls.push('mode');assert.equal(w,p.verified.war);return p.mode;},{now(){calls.push('clock');return 100;}});
  return {value:guards[which](...args),calls};
 };
 return [run(0),run(1)];
}
test('shared readiness guard preserves each legacy stale-state check and short-circuit order',()=>{
 for(const [patch,expected] of [
  [{},true],[{mode:'preparing'},true],[{mode:'stacking'},true],[{connected:false},false],[{panelHidden:true},false],[{documentHidden:true},false],[{usual:true},false],[{session:null},false],[{session:{token:'other',expires:200}},false],[{session:{token:'auth',expires:100}},false],[{session:{token:'auth',expires:99}},false],[{verified:null},false],[{verified:{id:99,war:{warId:6}}},false],[{verified:{id:5,war:null}},false],[{verified:{id:5,war:{warId:99}}},false],[{epoch:99},false],[{allowed:false},false],[{mode:'normal'},false],[{mode:'unknown'},false]
 ]){const [actual,baseline]=guardCase(patch);assert.deepEqual(actual,baseline,JSON.stringify(patch));assert.equal(actual.value,expected);}
});
test('exact readiness callers use shared guard but distinct authority paths remain independent',()=>{
 const cases={renderWarComparison:'player',renderEnemyRoster:'player',renderWarMatchups:'player',renderWarActivity:'id',renderSkullPlanning:'id',renderOpeningStrategy:'id',renderTacticalWindows:'id'};
 for(const [name,id] of Object.entries(cases)){
  const start=src.indexOf('function '+name+'('),end=src.indexOf('\nfunction ',start+1);
  assert.ok(start>=0,name);assert.ok(src.slice(start,end).includes('const live=()=>fsWarReadinessViewLive(box,auth,'+id+',warId,epoch);'),name);
 }
 assert.equal(src.split('const live=()=>fsWarReadinessViewLive(').length-1,7);
 assert.ok(src.includes("verified?.war?.opponentId===opponentId&&featureEpoch===epoch&&canViewWarReadiness(verified)"));
 assert.ok(src.includes("canViewWarReadiness(verified)&&['preparing','stacking'].includes(warMode(verified.war))"));
 assert.ok(src.includes("verified.permissions.includes('war')&&(!all||memberScope||canViewWarReadiness(verified)&&canViewWarCommand(verified))"));
});
test('shared war display helpers retain legacy output including unknown and observed zero',()=>{
 const calls=[],card={};
 const [compact,ratio,number,time,tile]=new Function('fsMetricCard',war+'\nreturn [fsWarCompactNumber,fsWarRatio,fsWarEvidenceNumber,fsWarEvidenceTime,fsWarMetricTile];')((...args)=>{calls.push(args);return {card};});
 for(const n of [0,-0,1,-1,1001,123456789,0.2345,-9876,null,undefined,NaN,Infinity,-Infinity,'1000']){
  assert.equal(compact(n),Number.isFinite(n)?new Intl.NumberFormat('en-GB',{notation:'compact',maximumFractionDigits:2}).format(n):'Unknown');
  assert.equal(number(n),Number.isFinite(n)?new Intl.NumberFormat('en-GB',{maximumFractionDigits:2}).format(n):'Unknown');
  assert.equal(time(n),Number.isFinite(n)?new Date(n*1000).toISOString().slice(0,16).replace('T',' ')+' TCT':'Unknown');
  for(const d of [0,1,-1,3,NaN,null,Infinity,'3'])assert.equal(ratio(n,d),Number.isFinite(n)&&Number.isFinite(d)&&d>0?n+' / '+d:'Unknown');
 }
 const host={};assert.equal(tile(host,'Evidence',0),card);assert.deepEqual(calls,[[host,'Evidence','0',{labelTag:'small'}]]);
 assert.throws(()=>time(Number.MAX_VALUE),RangeError);
});
test('seasonal manual loot retains signed financial estimates and unknown distinction',()=>{
 const format=new Function(loot+'\nreturn fsCtLootFormat;')();
 for(const n of [null,0,-0,1,-1,1234567.89,-1234567.89,NaN,Infinity,undefined])assert.equal(format(n),n===null?'Unknown':(n<0?'-$':'$')+Math.abs(n).toLocaleString('en-GB'));
 assert.equal(src.split(',format=fsCtLootFormat;').length-1,3);
});
