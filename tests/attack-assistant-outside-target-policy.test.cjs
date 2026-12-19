'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {outsideTargetEligibility:check}=require('../development/attack-assistant/discovery.cjs');
const now=2000000000000,day=86400000,limits={relationshipMs:25000};
const row={factionKnown:true,factionId:null,factionAt:now,activityKnown:true,activityAt:now,lastActionAt:now-21*day};
const allowed=(mode,extra={})=>check({mode,target:{...row,...extra},now,limits})===null;
test('chain and save use exact three-week boundary',()=>{for(const mode of ['chain','chain-save']){assert.equal(allowed(mode),true);assert.equal(allowed(mode,{lastActionAt:now-21*day+1}),false)}});
test('mug uses exact seven-day boundary',()=>{assert.equal(allowed('mug',{lastActionAt:now-7*day}),true);assert.equal(allowed('mug',{lastActionAt:now-7*day-1}),false);assert.equal(allowed('mug',{lastActionAt:now}),true)});
test('all faction memberships or ambiguous affiliation fail closed',()=>{for(const mode of ['chain','chain-save','mug'])for(const extra of [{factionId:13},{factionId:0},{factionId:undefined},{factionKnown:false},{factionAt:now-25001},{factionAt:now+1}])assert.equal(allowed(mode,{lastActionAt:mode==='mug'?now:row.lastActionAt,...extra}),false)});
test('unknown stale future or inconsistent last action fails closed',()=>{for(const mode of ['chain','chain-save','mug'])for(const extra of [{activityKnown:false},{activityAt:undefined},{activityAt:now-25001},{activityAt:now+1},{lastActionAt:undefined},{lastActionAt:0},{lastActionAt:now+1},{activityAt:now-1,lastActionAt:now}])assert.equal(allowed(mode,extra),false)});
test('war, retaliation, overseas and manual retain independent rules',()=>{for(const mode of ['war','retaliation','overseas','manual'])assert.equal(allowed(mode,{factionId:13,activityKnown:false}),true)});

test('configurable policy and blacklists are applied consistently',()=>{
 const test=(mode,extra,p)=>check({mode,target:{...row,id:21,...extra},now,limits,preferences:{outsideTargets:p}})===null;
 assert.equal(test('chain',{lastActionAt:now-14*day},{chainInactiveDays:14}),true);
 assert.equal(test('chain',{lastActionAt:now-14*day+1},{chainInactiveDays:14}),false);
 assert.equal(test('mug',{lastActionAt:now-3*day},{mugActiveDays:3}),true);
 assert.equal(test('mug',{lastActionAt:now-3*day-1},{mugActiveDays:3}),false);
 assert.equal(test('chain',{}, {blacklist:'20, 21'}),false);
 assert.equal(test('war',{}, {blacklist:'21'}),true);
 assert.equal(test('chain',{}, {minLevel:20}),false);
 assert.equal(test('chain',{levelKnown:true,level:20,levelAt:now},{minLevel:20}),true);
 assert.equal(test('chain',{levelKnown:true,level:19,levelAt:now},{minLevel:20}),false);
 assert.equal(test('chain',{levelKnown:true,level:20,levelAt:now-25001},{minLevel:20}),false);
 assert.equal(test('chain',{}, {blacklist:'oops'}),false);
});

const {buildAttackPlan}=require('../development/attack-assistant/plan.cjs');
test('verified wins sort first only after eligibility and per-mode FF limits',()=>{
 const actor={id:1,authorized:true,authorizationAt:now,location:'Torn',locationAt:now,travelling:false};
 const p={minFF:1,maxFF:2,queueSize:5},preferences={enabled:true,modes:{chain:p,mug:{...p,maxFF:1.5}},outsideTargets:{preferWins:true}};
 const l={...limits,authorizationMs:25000,locationMs:25000,statusMs:25000,reservationMs:25000,historyMs:25000,ffMs:25000};
 const target=(id,extra={})=>({...row,id,relationship:'opponent',relationshipAt:now,excluded:false,location:'Torn',status:'ready',statusAt:now,reservation:{blocked:false,at:now},difficulty:'standard',ff:{actorId:1,value:2,at:now},...extra});
 const win=id=>({actorId:1,targetId:id,verified:true,at:now,lastResult:'win'});
 const targets=[target(2),target(3,{history:win(3)}),target(4,{history:{...win(4),actorId:9}}),target(5,{history:win(5),factionId:9})];
 const input={now,actor,mode:'chain',preferences,limits:l,targets};
 const ids=x=>buildAttackPlan(x).queue.map(t=>t.id);
 assert.deepEqual(ids(input),[3,2,4]);
 assert.deepEqual(ids({...input,preferences:{...preferences,outsideTargets:{preferWins:false}}}),[2,3,4]);
 assert.deepEqual(ids({...input,mode:'mug',targets:targets.map(t=>({...t,lastActionAt:now-1000}))}),[]);
 assert.deepEqual(ids({...input,preferences:{...preferences,outsideTargets:{blacklist:'3'}}}),[2,4]);
});

const {discoverTargets}=require('../development/attack-assistant/discovery.cjs');
test('personal blacklist and minimum level block FF demand before provider scheduling',()=>{
 const actor={id:1,authorized:true,authorizationAt:now,location:'Torn',locationAt:now,travelling:false};
 const l=Object.fromEntries(['authorization','location','discovery','relationship','status','reservation','ff'].map(k=>[k+'Ms',25000]));l.maxDemand=10;
 const target=(id,extra={})=>({...row,id,relationship:'opponent',relationshipAt:now,excluded:false,location:'Torn',status:'ready',statusAt:now,reservation:{blocked:false,at:now},difficulty:'standard',...extra});
 const input={now,actor,limits:l,preferences:{enabled:true,outsideTargets:{blacklist:'2',minLevel:20}},feeds:{chain:{actorId:1,verified:true,complete:true,at:now,rows:[target(2,{levelKnown:true,level:40,levelAt:now}),target(3),target(4,{levelKnown:true,level:20,levelAt:now})]}},ffCache:{verified:true,actorId:1,keyOwnerId:1,rows:new Map()}};
 assert.deepEqual(discoverTargets(input).ffDemand,[4]);
});
