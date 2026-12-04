'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const part=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+1);assert.ok(i>=0&&j>i);return src.slice(i,j);};
const p=new Function(part('function fsPulseEnemy(','function fsNativeEnemyHeader(')+part('function fsHospitalShort(','function fsHospitalRadar(')+part('function fsWarFinishDate(','function fsPaintWarFinish(')+part('function fsNativeEnergySplit(','function fsNativeEnergyLabel(')+'return {enemy:fsPulseEnemy,count:fsObservedPulseCount,label:fsObservedPulseLabel,tone:fsNativeEvidenceTone,hospital:fsHospitalShort,date:fsWarFinishDate,split:fsNativeEnergySplit}')();
test('short hospital countdowns display minutes and seconds without changing longer timers',()=>{
 for(const [n,text] of [[0,'H due'],[1,'H 0:01'],[65,'H 1:05'],[299,'H 4:59'],[300,'H 5:00'],[301,'H 5m'],[3720,'H 1h 02m']])assert.equal(p.hospital(n),text);
});
test('recorded attack energy proportion never invents a missing side',()=>{
 const split=p.split({ours:6500,theirs:725});
 assert.ok(Math.abs(split.ours-89.9654)<.01);assert.ok(Math.abs(split.ours+split.theirs-100)<1e-8);
 assert.deepEqual(p.split({ours:100,theirs:0}),{ours:100,theirs:0});
 assert.equal(p.split({ours:100,theirs:null}),null);assert.equal(p.split({ours:0,theirs:0}),null);
});
test('estimated finish includes date and Torn UTC time',()=>{
 assert.equal(p.date(Date.UTC(2026,11,7,12,5)),'Mon 7 Dec 12:05 TCT');
 assert.equal(p.date(null),'');
});
test('marked skull count and observed recent hitters distinguish zero records from unavailable feeds',()=>{
 const rows=[p.enemy('ready',null,{skullTarget:null},0,null),p.enemy('hospital',{seconds:60},{skullTarget:'potential',recentHits:0},0,null)];
 assert.equal(p.label(p.count(rows,'heavy',true)),'0');
 assert.equal(p.label(p.count(rows,'recent',true)),'0*');
 const unknown=[p.enemy('ready',null,null,0,null)];
 assert.equal(p.label(p.count(unknown,'heavy',false)),'?');
 assert.equal(p.label(p.count(unknown,'recent',false)),'?');
 assert.equal(p.label(p.count(unknown,'recent',true)),'0*');
 const mixed=[...rows,p.enemy('ready',null,{skullTarget:'potential',recentHits:4},1,null)];
 assert.equal(p.label(p.count(mixed,'heavy',true)),'1');
 assert.equal(p.label(p.count(mixed,'recent',true)),'1*');
});
test('target colours distinguish proof, historical wins, estimates, losses and reservations',()=>{
 const tone=(match,history,estimate,stale=false,reservation=null,signal=null)=>p.tone(match,history,estimate,stale,reservation,signal);
 assert.equal(tone({tone:'review',target:{classification:'proven'}},{wins:4,losses:0},null),'proven');
 assert.equal(tone({tone:'history'},{wins:4,losses:0},null),'history');
 assert.equal(tone({tone:'good',target:{classification:'estimated'}},null,null),'estimated');
 assert.equal(tone({tone:'avoid'},{wins:4,losses:3},null),'danger');
 assert.equal(tone(null,null,{ff:5}),'danger');assert.equal(tone(null,null,{ff:5},true),'');
 assert.equal(tone({tone:'good'},null,{ff:5},false,{blocked:true}),'reserved');
});
test('mobile display preserves explicit partial data and no extra attack polling',()=>{
 assert.match(src,/fsLiveEnergyMeter\.hidden=!split/);assert.match(src,/fs-live-energy-meter/);
 assert.match(src,/partialTiles\?' \| \* partial data'/);
 assert.match(src,/fsnw-skull-protected\):not\(\.fsnw-skull-online\)/);
 assert.match(src,/now-fsNativeCombatFeed\.attempt<60000/);
 assert.doesNotThrow(()=>new Function(src));
});
