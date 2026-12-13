'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
function segment(name){const i=src.indexOf('function '+name+'('),j=src.indexOf('\nfunction ',i+1);return src.slice(i,j<0?src.length:j);}
test('activity prefers historical enemy scanner observations without mixing metrics or treating zero as missing',()=>{
 const pick=new Function(segment('fsPreferredActivityMetric')+'\n;return fsPreferredActivityMetric')();
 const groups=[{key:'friendly',series:[{online:40,scannerScore:12}]},{key:'enemy',series:[{online:null,scannerScore:0}]}];
 assert.equal(pick(groups,'all'),'scannerScore');
 assert.equal(pick(groups,'heavy'),'online');
 assert.equal(pick([{key:'enemy',series:[{online:null,recent:0}]}],'enemy'),'recent');
 assert.equal(pick([],'all'),'online');
});
test('opponent history is current-war scoped, role gated and shows source and freshness',()=>{
 const w=segment('renderOpponentHistory');
 for(const token of ["v3('war-opponent-history','GET',auth)",'canViewWarReadiness(verified)','featureEpoch===epoch','r.phase.opponentId!==opponentId','r.history.opponentId!==opponentId','Official Torn history','History awaiting collection','fsVisualBars','wins+losses'])assert.ok(w.includes(token),token);
 assert.match(src,/view\[0\]==='opponentHistory'&&readinessAllowed/);
 assert.match(src,/warViewNodes\.opponentHistory\?\.tick\(\)/);
 assert.doesNotThrow(()=>new Function(src));
});

test('peak hours rank repeat observations without turning missing cells into zero',()=>{
 const peaks=new Function(segment('fsPeakActivityHours')+'\n;return fsPeakActivityHours')();
 const series=[{hour:3600,online:0,period:'war'},{hour:90000,online:0,period:'war'},{hour:7200,online:50,period:'war'},{hour:93600,online:70,period:'war'},{hour:10800,online:99,period:'war'},{hour:97200,online:null,period:'war'}];
 assert.deepEqual(peaks(series,'online','war'),[{hour:2,value:60,samples:2},{hour:1,value:0,samples:2}]);
 assert.deepEqual(peaks(series,'online','peace'),[]);
});
test('historical reports are lazy, matched-opponent scoped and distinguish attack efficiency from battle strength',()=>{
 const w=segment('renderOpponentHistory');
 for(const token of ["v3('war-opponent-history?report='+w.warId",'p.opponentId!==opponentId','!details.open','token!==serial','Score / attack','Lowest observed score','not energy efficiency or battle strength'])assert.ok(w.includes(token),token);
});

test('hourly comparisons match exact timestamps and distinguish unknown from zero',()=>{
 const compare=new Function(segment('fsPairedActivity')+'\n'+segment('fsHourlyPairedActivity')+'\n;return fsHourlyPairedActivity')();
 const groups=[{key:'friendly',series:[{hour:0,online:0,period:'war'},{hour:86400,online:60,period:'war'},{hour:3600,online:50,period:'peace'}]},{key:'enemy',series:[{hour:0,online:20,period:'war'},{hour:172800,online:80,period:'war'},{hour:3600,online:10,period:'peace'}]}];
 const rows=compare(groups,'online','war');assert.equal(rows.length,24);assert.deepEqual(rows[0].pair,{count:1,left:0,right:20});assert.equal(rows[1].pair,null);assert.equal(compare(groups,'online','peace')[1].pair.left,50);assert.equal(compare(groups.slice(0,1),'online'),null);
});

test('scouting accepts only a recent complete matched shared identity roster',()=>{
 const project=new Function(segment('fsScoutingSharedRoster')+';return fsScoutingSharedRoster')();
 const now=1000000,phase={warId:1,opponentId:2},scoutingRoster={version:1,warId:1,opponentId:2,observedAt:900000,members:[{id:3,name:'Player',level:50}]};
 const response={phase,scoutingRoster};
 assert.deepEqual(project(response,1,2,now),{members:scoutingRoster.members,observedAt:900000,source:'CoreStaxx'});
 for(const patch of [{observedAt:600000},{observedAt:now+1},{warId:4},{members:[]},{members:[{id:3,name:'Player'}]},{members:[...scoutingRoster.members,...scoutingRoster.members]}])assert.equal(project({...response,scoutingRoster:{...scoutingRoster,...patch}},1,2,now),null);
 assert.equal(project({...response,phase:{...phase,opponentId:9}},1,2,now),null);
 assert.equal(project({phase},1,2,now),null);
 const w=segment('renderOpponentScouting');assert.match(w,/war-opponent-history\?includeRoster=1/);assert.match(w,/fsScoutingSharedRoster\(snapshot,warId,opponentId,Date.now\(\)\)\|\|await fsOfficialFactionRead/);
 assert.doesNotThrow(()=>new Function(src));
});
