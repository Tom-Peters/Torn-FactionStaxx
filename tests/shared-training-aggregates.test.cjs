'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const code=src.slice(src.indexOf('function fsTrainingAggregateView('),src.indexOf('function renderFactionXanax('));
const {fsTrainingAggregateView:training,fsEnergyAggregateView:energy}=new Function(code+'return {fsTrainingAggregateView,fsEnergyAggregateView}')();
const report={days:7,members:[{id:1},{id:2}],aggregate:{version:1,days:7,today:{members:2,xanax:{value:0,observed:1},refillConfirmed:1},completed:{eligible:10,xanax:{value:8,observed:4},refills:{value:0,observed:2},targetEligible:5,targetObserved:3,targetMet:2,refillObserved:2,refillMet:0}}};
test('central training summary retains zero, denominators and unknown counts',()=>{
 assert.deepEqual(training(report),report.aggregate);
 assert.equal(training({...report,aggregate:undefined}),null);
 for(const change of [{eligible:15},{targetMet:4},{refillObserved:3},{xanax:{value:0,observed:0}}]){
  assert.equal(training({...report,aggregate:{...report.aggregate,completed:{...report.aggregate.completed,...change}}}),null);
 }
 assert.equal(training({...report,days:14}),null);
});
test('central energy summary validates each metric and never invents missing energy',()=>{
 const metrics=Object.fromEntries(['xanax','refills','cans','xanaxNominal','gym','attacks','ranked'].map(k=>[k,{value:null,observed:0}]));
 metrics.gym={value:0,observed:1};
 const r={...report,energyDays:7,energyAggregate:{days:7,eligible:10,metrics}};
 assert.equal(energy(r).metrics.gym.value,0);
 assert.equal(energy(r).metrics.attacks.value,null);
 assert.equal(energy({...r,energyAggregate:{...r.energyAggregate,eligible:15}}),null);
 assert.equal(energy({...r,energyAggregate:{...r.energyAggregate,metrics:{...metrics,ranked:{value:1,observed:0}}}}),null);
 assert.equal(energy(report),null);
});
test('dashboard reads the additive central aggregates and keeps old backend fallback',()=>{
 assert.match(src,/central=fsTrainingAggregateView\(data\)/);
 assert.match(src,/central=funding\?null:fsEnergyAggregateView\(data\)/);
 assert.match(src,/Others are unconfirmed, not unused/);
 assert.match(src,/const today=central\?null:members\.filter/);
 assert.doesNotThrow(()=>new Function(src));
});
