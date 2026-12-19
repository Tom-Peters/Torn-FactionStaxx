'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {buildAttackPlan}=require('../development/attack-assistant/plan.cjs');
function runFixtures(plan,check){
 const now=2000000000000,actor={id:10,authorized:true,authorizationAt:now,location:'Torn',locationAt:now,travelling:false};
 const limits=Object.fromEntries(['authorization','location','order','relationship','status','reservation','ff','history'].map(k=>[k+'Ms',1000]));
 const prefs={minFF:1,maxFF:3,queueSize:2};
 const preferences={enabled:true,modes:Object.fromEntries(['war','chain','mug','overseas','retaliation','manual'].map(k=>[k,prefs]))};
 const row=id=>({id,factionKnown:true,factionId:null,factionAt:now,activityKnown:true,activityAt:now,lastActionAt:now-28*86400000,relationship:'opponent',relationshipAt:now,location:'Torn',status:'ready',statusAt:now,warEligible:true,warId:3,reservation:{blocked:false,at:now},ff:{actorId:10,at:now,value:2},excluded:false,difficulty:'standard'});
 const input={now,actor,mode:'war',preferences,limits,war:{id:3,active:true,order:'attack',at:now},targets:[row(20),row(21),row(22)]};
 const ids=x=>plan(x).queue.map(r=>r.id);
 const single=t=>({...input,targets:[t]});
 const cases=[
 ['ordered bounded queue',()=>JSON.stringify(ids(input))==='[20,21]'],
 ['disabled',()=>plan({...input,preferences:{enabled:false}}).state==='disabled'],
 ['unauthorized',()=>plan({...input,actor:{...actor,authorized:false}}).state==='locked'],
 ['stale authority',()=>plan({...input,actor:{...actor,authorizationAt:now-1001}}).state==='locked'],
 ['hold order',()=>plan({...input,war:{...input.war,order:'hold'}}).state==='hold'],
 ['stale order',()=>plan({...input,war:{...input.war,at:now-1001}}).state==='hold'],
 ['ally',()=>ids(single({...row(20),relationship:'ally'})).length===0],
 ['self',()=>ids(single(row(10))).length===0],
 ['duplicate',()=>ids({...input,targets:[row(20),row(20)]}).length===0],
 ['hospital',()=>ids(single({...row(20),status:'hospital'})).length===0],
 ['stale status',()=>ids(single({...row(20),statusAt:now-1001})).length===0],
 ['other country',()=>ids(single({...row(20),location:'Japan'})).length===0],
 ['reservation blocked',()=>ids(single({...row(20),reservation:{blocked:true,at:now}})).length===0],
 ['reservation unknown',()=>ids(single({...row(20),reservation:undefined})).length===0],
 ['wrong account FF',()=>ids(single({...row(20),ff:{actorId:11,at:now,value:2}})).length===0],
 ['FF cap',()=>ids(single({...row(20),ff:{actorId:10,at:now,value:3.1}})).length===0],
 ['hard without history',()=>ids(single({...row(20),difficulty:'hard'})).length===0],
 ['hard with verified win',()=>plan(single({...row(20),difficulty:'hard',history:{actorId:10,targetId:20,verified:true,at:now,lastResult:'win'}})).queue[0]?.warning.includes('not a guarantee')===true],
 ['other account win',()=>ids(single({...row(20),difficulty:'hard',history:{actorId:11,targetId:20,verified:true,at:now,lastResult:'win'}})).length===0],
 ['win does not override FF',()=>ids(single({...row(20),difficulty:'hard',ff:{actorId:10,at:now,value:3.1},history:{actorId:10,targetId:20,verified:true,at:now,lastResult:'win'}})).length===0],
 ['recent loss',()=>ids(single({...row(20),history:{actorId:10,targetId:20,verified:true,at:now,lastResult:'loss'}})).length===0],
 ['retaliation expiry',()=>ids({...single({...row(20),retaliationUntil:now}),mode:'retaliation'}).length===0],
 ['valid retaliation',()=>ids({...single({...row(20),retaliationUntil:now+1}),mode:'retaliation'}).length===1],
 ['chain without war order',()=>ids({...input,mode:'chain',war:undefined}).length===2],
 ['future status rejected',()=>ids(single({...row(20),statusAt:now+1})).length===0],
 ['mode settings independent',()=>ids({...input,mode:'mug',targets:input.targets.map(t=>({...t,lastActionAt:now-1000})),preferences:{...preferences,modes:{...preferences.modes,mug:{...prefs,maxFF:1.5}}}}).length===0],
 ['unknown exclusion',()=>ids(single({...row(20),excluded:undefined})).length===0],
 ['war queue scope',()=>ids(single({...row(20),warId:4})).length===0],
 ['no travel readiness inference',()=>plan({...input,actor:{...actor,travelling:true}}).state==='unavailable'],
 ['overseas valid',()=>ids({...single({...row(20),location:'Japan'}),actor:{...actor,location:'Japan'},mode:'overseas'}).length===1]
 ];
 for(const [name,fn] of cases)check(name,fn);
}
runFixtures(buildAttackPlan,(name,fn)=>test(name,()=>assert.equal(fn(),true)));
