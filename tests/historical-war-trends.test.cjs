const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../FactionStaxx.user.js'),'utf8');
const start=source.indexOf('function fsHistoricalWarTrends('),end=source.indexOf('function renderHistoricalWarComparison(',start);
assert.ok(start>=0&&end>start);
const trends=new Function(source.slice(start,end)+';return fsHistoricalWarTrends;')();
const wars=Array.from({length:6},(_,i)=>({warId:i+1,start:100000+i*100000,end:100000+i*100000+86400,combatBackfillComplete:true,coverage:{count:20}}));
const data=(hits,scores=hits.map(x=>x*5))=>new Map(hits.map((h,i)=>[i+1,{officialHits:h,officialScore:scores[i],net:5,given:1}]));
test('sustained improvement uses the same two three-war windows independent of input ordering',()=>{
 const t=trends(data([10,10,10,16,18,20]),[...wars].reverse());
 assert.equal(t.attackTrend.state,'up');assert.equal(t.attackTrend.before,10);assert.equal(t.attackTrend.after,18);assert.equal(t.attackTrend.percent,80);
 assert.equal(t.scoreTrend.state,'up');assert.ok(t.flags.includes('Consistent contributor'));assert.ok(t.flags.includes('Consistently positive captured net'));
});
test('one outlier, missing data and a five-war period cannot trigger a direction',()=>{
 assert.equal(trends(data([10,10,10,10,10,100]),wars).attackTrend.state,'steady');
 const d=data([10,10,10,30,30,30]);d.delete(5);
 assert.equal(trends(d,wars).attackTrend.state,'unknown');
 assert.equal(trends(data([10,10,10,30,30,30]),wars.slice(1)).scoreTrend.state,'unknown');
});
test('decline is sustained and duration-adjusted, zero baseline has no percentage',()=>{
 const t=trends(data([20,20,20,5,5,5]),wars);assert.equal(t.attackTrend.state,'down');
 const longer=wars.map(w=>({...w,end:w.start+(w.warId>=4?172800:86400)}));
 assert.equal(trends(data([10,10,10,20,20,20]),longer).attackTrend.state,'steady');
 const z=trends(data([0,0,0,3,4,5]),wars);assert.equal(z.attackTrend.state,'up');assert.equal(z.attackTrend.percent,null);
});
test('defence flags require three checked observations, repeated zero hits require actual zero',()=>{
 const d=data([10,10,10,0,0,10]);d.get(4).net=-3;d.get(5).net=-2;
 const t=trends(d,wars);assert.ok(t.flags.includes('Repeated zero hits'));assert.ok(t.flags.includes('Repeated negative captured net'));assert.ok(t.flags.includes('Repeated captured concessions'));
 const incomplete=wars.map(w=>w.warId===5?{...w,combatBackfillComplete:false}:w);
 assert.ok(!trends(d,incomplete).flags.includes('Repeated negative captured net'));assert.ok(!trends(d,incomplete).flags.includes('Repeated captured concessions'));
 d.get(5).officialHits=null;assert.ok(!trends(d,wars).flags.includes('Repeated zero hits'));
});
test('trends stay within role-verified historical reports',()=>{
 assert.match(source,/if\(k==='war_history'\)return canViewWarReadiness\(verified\)/);
 assert.match(source,/\['trends','Trends','officialScore'\]/);
 assert.doesNotThrow(()=>new Function(source));
});
