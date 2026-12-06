const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../FactionStaxx.user.js'),'utf8');
const start=source.indexOf('function fsHistoricalWarMetrics('),end=source.indexOf('function renderHistoricalWarComparison(',start);
assert.ok(start>=0&&end>start);
const metrics=new Function(source.slice(start,end)+';return fsHistoricalWarMetrics;')();
const wars=[{warId:1,start:100,end:100+86400},{warId:2,start:200,end:200+2*86400},{warId:3,start:300,end:300+86400},{warId:4,start:400,end:400+86400}];
test('known zero attacks counts as inactivity, absent and unknown wars do not',()=>{
 const m=metrics(new Map([[1,{officialHits:20,officialScore:60,given:12,net:-2}],[2,{officialHits:0,officialScore:0,given:null,net:null}],[3,{officialHits:null,officialScore:null}]]),wars);
 assert.deepEqual(m.active,{value:1,known:2});assert.deepEqual(m.zeroHits,{value:1,known:2});
 assert.deepEqual(m.hitsPerWar,{value:10,known:2});assert.equal(m.hitsPerDay.value,20/3);assert.equal(m.hitsPerDay.hours,72);
 assert.deepEqual(m.givenPerWar,{value:12,known:1});assert.deepEqual(m.negativeRate,{value:100,known:1});
});
test('unknown evidence stays unknown; invalid match duration excluded from daily averages',()=>{
 const m=metrics(new Map([[1,{officialHits:null,given:null,net:null}],[2,{officialHits:5,officialScore:10}]]),[{warId:2,start:20,end:20}]);
 assert.equal(m.hitsPerDay.value,null);assert.equal(m.given.value,null);assert.equal(m.negative.value,null);assert.equal(m.concededRate.value,null);assert.equal(m.zeroHits.value,0);
});
test('dedicated reports retain permission check and compact comparison modes',()=>{
 assert.match(source,/if\(k==='war_history'\)return canViewWarReadiness\(verified\)/);
 assert.match(source,/\['Reports','circle_summary','#2dd4bf',\['circle_summary','war_history'\]\]/);
 for(const key of ['overview','activity','defence','efficiency'])assert.ok(source.includes("['"+key+"',"));
 assert.match(source,/pageSize=10,pages=/);
 assert.doesNotThrow(()=>new Function(source));
});
