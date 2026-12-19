'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {chainSaveModel,chainSaveSettings,outsideHitSummary}=require('../development/attack-assistant/chain-save.cjs');
const {buildAttackPlan}=require('../development/attack-assistant/plan.cjs');
function additional(model,settings,summary,buildPlan,check){
 const now=2000000000000,actor={id:1,authorized:true,authorizationAt:now,energyKnown:true,energy:25,energyAt:now,location:'Torn',locationAt:now,travelling:false};
 const prefs={enabled:true,showTopBar:true,chainSave:{enabled:true},modes:{chain:{minFF:2,maxFF:3,queueSize:2}}};
 const row=(id,ff=1)=>({id,factionId:null,factionKnown:true,factionAt:now,activityKnown:true,activityAt:now,lastActionAt:now-28*86400000,difficulty:'standard',relationship:'opponent',relationshipAt:now,location:'Torn',status:'ready',statusAt:now,reservation:{blocked:false,at:now},ff:{actorId:1,at:now,value:ff},excluded:false});
 const input={now,actor,preferences:prefs,leadership:{verified:true,warId:5,at:now,mode:'below',maxSeconds:60},war:{id:5,active:true,opponentFactionId:10,order:'attack',at:now},chain:{actorId:1,active:true,at:now,endsAt:now+30000},fight:{actorId:1,state:'finished',at:now},limits:Object.fromEntries(['authorization','order','chain','fight','energy','relationship','location','status','reservation','ff','history'].map(k=>[k+'Ms',1000])),targets:{chain:[row(20,2),row(21),row(22)]}};
 const v=x=>model(x,buildPlan);
 const h=(targetId,lastResult='win')=>({actorId:1,targetId,lastResult,verified:true,at:now});
 const win={attackId:1,actorId:1,targetId:21,endedAt:now,verified:true,result:'win',targetFactionKnown:true,targetFactionId:11,matchedIntent:'chain-save',matchedIntentVerified:true,matchedIntentActorId:1,matchedIntentTargetId:21,matchedIntentWarId:5};
 const stats={actorId:1,war:{id:5,opponentFactionId:10,startedAt:now-1000,until:now+1000},coverageComplete:true,records:[win]};
 const s=x=>summary(x);
 const cases=[
 ['conflicting RW and outside identity rejected before filtering',()=>v({...input,targets:{chain:[row(21),{...row(21),factionId:10},row(22)]}}).targetId===22],
 ['duplicate with unknown faction rejected before filtering',()=>v({...input,targets:{chain:[row(21),{...row(21),factionKnown:false},row(22)]}}).targetId===22],
 ['duplicate across explicit chain save feed rejected',()=>v({...input,chainSaveTargets:[row(21),{...row(21),difficulty:'hard'}]}).state==='empty'],
 ['countdown uses fixed deadline across redraws',()=>{const x={...input,limits:Object.fromEntries(Object.keys(input.limits).map(k=>[k,120000])),chain:{...input.chain,endsAt:now+90000}};const a=v(x),b=v({...x,now:now+30000}),c=v({...x,now:now+60000}),d=v({...x,now:now+90000});return a.remainingMs===90000&&!a.canOpen&&b.remainingMs===60000&&b.tone==='amber'&&b.canOpen&&c.remainingMs===30000&&c.tone==='red'&&c.canOpen&&!d.canOpen&&d.targetId===null}],
 ['blocked outside target replaced by next verified target',()=>v({...input,targets:{chain:[{...row(21),reservation:{blocked:true,at:now}},row(22)]}}).targetId===22],
 ['stale outside target cannot be recommended',()=>v({...input,targets:{chain:[{...row(21),statusAt:now-1001},row(22)]}}).targetId===22],
 ['default exact FF1',()=>settings().minFF===1&&settings().maxFF===1&&v(input).targetId===21],
 ['separate FF range',()=>v({...input,preferences:{...prefs,chainSave:{enabled:true,minFF:2,maxFF:2}}}).targetId===20],
 ['invalid FF range rejected',()=>settings({minFF:2,maxFF:1})===null],
 ['invalid urgency thresholds rejected',()=>settings({amberSeconds:20,redSeconds:30})===null],
 ['red at threshold',()=>v(input).tone==='red'],
 ['amber at 60 seconds',()=>v({...input,chain:{...input.chain,endsAt:now+60000}}).tone==='amber'],
 ['normal above amber',()=>v({...input,leadership:{...input.leadership,mode:'always'},chain:{...input.chain,endsAt:now+61000}}).tone==='normal'],
 ['custom thresholds',()=>v({...input,preferences:{...prefs,chainSave:{enabled:true,redSeconds:10,amberSeconds:40}}}).tone==='amber'],
 ['leadership threshold blocks',()=>!v({...input,chain:{...input.chain,endsAt:now+60001}}).canOpen],
 ['leadership never blocks',()=>v({...input,leadership:{...input.leadership,mode:'never'}}).state==='hold'],
 ['missing policy blocks',()=>v({...input,leadership:null}).state==='hold'],
 ['wrong war policy blocks',()=>v({...input,leadership:{...input.leadership,warId:7}}).state==='hold'],
 ['stale policy blocks',()=>v({...input,leadership:{...input.leadership,at:now-1001}}).state==='hold'],
 ['unverified policy blocks',()=>v({...input,leadership:{...input.leadership,verified:false}}).state==='hold'],
 ['verified prior win first',()=>v({...input,targets:{chain:[row(21),{...row(22),history:h(22)}]}}).targetId===22],
 ['wrong account history cannot prioritize',()=>v({...input,targets:{chain:[row(21),{...row(22),history:{...h(22),actorId:2}}]}}).targetId===21],
 ['recent loss excluded',()=>v({...input,targets:{chain:[{...row(21),history:h(21,'loss')},row(22)]}}).targetId===22],
 ['win cannot bypass FF',()=>v({...input,targets:{chain:[row(21),{...row(22,2),history:h(22)}]}}).targetId===21],
 ['win cannot bypass faction exclusion',()=>v({...input,targets:{chain:[row(21),{...row(22),factionId:10,history:h(22)}]}}).targetId===21],
 ['confirmed outside win separate',()=>s(stats).chainSaveWins===1&&s(stats).outsideWins===1&&s(stats).rwWins===0],
 ['RW win separate',()=>s({...stats,records:[{...win,targetFactionId:10}]}).rwWins===1],
 ['unknown intent separate',()=>s({...stats,records:[{...win,matchedIntentVerified:false}]}).unclassifiedOutsideWins===1],
 ['other intent separate',()=>s({...stats,records:[{...win,matchedIntent:'other'}]}).otherOutsideWins===1],
 ['wrong actor intent not attributed',()=>s({...stats,records:[{...win,matchedIntentActorId:2}]}).chainSaveWins===0],
 ['loss no hit',()=>s({...stats,records:[{...win,result:'loss'}]}).outsideWins===0],
 ['duplicates count once',()=>s({...stats,records:[win,win]}).outsideWins===1],
 ['conflicting duplicates not counted',()=>{const a=s({...stats,records:[win,{...win,result:'loss'}]});return a.state==='partial'&&a.outsideWins===0}],
 ['unknown faction partial',()=>s({...stats,records:[{...win,targetFactionKnown:false}]}).state==='partial'],
 ['no evidence not complete',()=>s({...stats,records:[],coverageComplete:false}).state==='partial'],
 ['outside time not counted',()=>s({...stats,records:[{...win,endedAt:now-1001}]}).outsideWins===0],
 ['other member not counted',()=>s({...stats,records:[{...win,actorId:2}]}).outsideWins===0]
 ];for(const [n,f] of cases)check(n,f);
}
additional(chainSaveModel,chainSaveSettings,outsideHitSummary,buildAttackPlan,(name,fn)=>test(name,()=>assert.equal(fn(),true)));
