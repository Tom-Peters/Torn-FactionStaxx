'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
function segment(name){const i=src.indexOf('function '+name+'('),j=src.indexOf('\nfunction ',i+1);return src.slice(i,j<0?src.length:j);}
test('activity prefers historical enemy scanner observations without mixing metrics or treating zero as missing',()=>{
 const pick=new Function(segment('fsPreferredActivityMetric')+';return fsPreferredActivityMetric')();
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
