'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {discoverTargets}=require('../development/attack-assistant/discovery.cjs');
const {buildAttackPlan}=require('../development/attack-assistant/plan.cjs');
const {chainSaveModel}=require('../development/attack-assistant/chain-save.cjs');
function fixtures(discover,plan,chainSave,check){
 const now=2000000000000,actor={id:1,authorized:true,authorizationAt:now,location:'Torn',locationAt:now,travelling:false,energyKnown:true,energy:25,energyAt:now};
 const modes=Object.fromEntries(['war','chain','mug','overseas','retaliation','manual'].map(m=>[m,{minFF:1,maxFF:3,queueSize:5}]));
 const preferences={enabled:true,showTopBar:true,chainSave:{enabled:true},modes};
 const limits=Object.fromEntries(['authorization','location','discovery','order','relationship','status','reservation','ff','ffSource','chain','fight','energy','history'].map(k=>[k+'Ms',1000]));limits.upcomingMs=60000;limits.maxDemand=2;
 const row=(id,extra={})=>({id,relationship:'opponent',relationshipAt:now,excluded:false,location:'Torn',status:'ready',statusAt:now,reservation:{blocked:false,at:now},difficulty:'standard',factionKnown:true,factionId:null,factionAt:now,activityKnown:true,activityAt:now,lastActionAt:now-28*86400000,...extra});
 const feed=(rows,extra={})=>({actorId:1,verified:true,complete:true,at:now,rows,...extra});
 const war={id:5,active:true,order:'attack',at:now,opponentFactionId:10};
 const rows=new Map([[20,{ff:1,at:now}],[21,{ff:1.004,at:now}],[22,{ff:4,at:now}],[23,{ff:2,at:now}],[24,{ff:1,at:now}]]);
 const base={now,actor,war,limits,preferences,feeds:{chain:feed([row(21),row(20),row(22),row(24,{status:'hospital',releaseAt:now+5000})]),war:feed([row(23,{warEligible:true,warId:5,factionId:10}),row(20,{warEligible:true,warId:5,factionId:10})],{warId:5})},ffCache:{actorId:1,keyOwnerId:1,verified:true,rows}};
 const d=x=>discover(x),withChain=(r,extra={})=>({...base,feeds:{chain:feed(r,extra)}});
 const save=x=>{const o=d(x);return chainSave({...x,targets:o.targets,leadership:{verified:true,warId:5,at:now,mode:'always'},chain:{actorId:1,active:true,at:now,endsAt:now+30000},fight:{actorId:1,state:'idle',at:now}},plan);};
 const cases=[
 ['preserves provider war order',()=>d(base).targets.war.map(x=>x.id).join()==='23,20'],
 ['exact FF1 chain save',()=>save(base).targetId===20],
 ['no rounded FF1',()=>save(withChain([row(21)])).state==='empty'],
 ['uncapped FF not changed',()=>d(base).targets.chain.find(x=>x.id===22).ff.value===4],
 ['uncapped FF excluded by planner',()=>plan({...base,mode:'chain',targets:d(base).targets.chain}).queue.every(x=>x.id!==22)],
 ['hospital separate nonclickable',()=>d(base).upcoming.chain[0].canOpen===false&&!d(base).targets.chain.some(x=>x.id===24)],
 ['elapsed release never implies ready',()=>d(withChain([row(24,{status:'hospital',releaseAt:now})])).targets.chain.length===0],
 ['too distant hospital not included',()=>d(withChain([row(24,{status:'hospital',releaseAt:now+60001})])).upcoming.chain.length===0],
 ['stale roster unavailable',()=>d(withChain([row(20)],{at:now-1001})).coverage.chain==='unavailable'],
 ['wrong account feed unavailable',()=>d(withChain([row(20)],{actorId:2})).coverage.chain==='unavailable'],
 ['unverified feed unavailable',()=>d(withChain([row(20)],{verified:false})).coverage.chain==='unavailable'],
 ['wrong FF key owner denied',()=>d({...base,ffCache:{...base.ffCache,keyOwnerId:2}}).targets.chain.length===0],
 ['wrong cache owner no demand',()=>d({...base,ffCache:{...base.ffCache,actorId:2}}).ffDemand.length===0],
 ['missing FF bounded demand',()=>d(withChain([row(30),row(31),row(32)])).ffDemand.join()==='30,31'],
 ['same demand deduplicated across modes',()=>d({...base,feeds:{chain:feed([row(30)]),manual:feed([row(30)])}}).ffDemand.join()==='30'],
 ['no demand when budget zero',()=>d({...withChain([row(30)]),limits:{...limits,maxDemand:0}}).ffDemand.length===0],
 ['stale estimate excluded',()=>d({...withChain([row(20)]),ffCache:{...base.ffCache,rows:new Map([[20,{ff:1,at:now-1001}]])}}).targets.chain.length===0],
 ['old source estimate excluded',()=>d({...withChain([row(20)]),ffCache:{...base.ffCache,rows:new Map([[20,{ff:1,at:now,updatedAt:now-1001}]])}}).targets.chain.length===0],
 ['duplicate candidate rejected',()=>d(withChain([row(20),row(20)])).targets.chain.length===0],
 ['allies excluded before demand',()=>d(withChain([row(30,{relationship:'ally'})])).ffDemand.length===0],
 ['reserved excluded before demand',()=>d(withChain([row(30,{reservation:{blocked:true,at:now}})])).ffDemand.length===0],
 ['own ID excluded',()=>d(withChain([row(1)])).ffDemand.length===0],
 ['wrong location excluded',()=>d(withChain([row(20,{location:'Japan'})])).targets.chain.length===0],
 ['stale status excluded',()=>d(withChain([row(20,{statusAt:now-1001})])).targets.chain.length===0],
 ['war hold no war queue',()=>d({...base,war:{...war,order:'hold'}}).coverage.war==='unavailable'],
 ['war scope mismatch denied',()=>d({...base,feeds:{war:feed([row(20,{warEligible:true,warId:5})],{warId:6})}}).coverage.war==='unavailable'],
 ['unknown retaliation expiry excluded',()=>d({...base,feeds:{retaliation:feed([row(20)])}}).targets.retaliation.length===0],
 ['unrelated faction rejected before FF demand',()=>d(withChain([row(30,{factionId:11})])).ffDemand.length===0],
 ['active chain target rejected before FF demand',()=>d(withChain([row(30,{lastActionAt:now-1000})])).ffDemand.length===0],
 ['fresh factionless mug selected, inactive mug omitted',()=>d({...base,feeds:{mug:feed([row(20,{lastActionAt:now-1000}),row(21)])}}).targets.mug.map(x=>x.id).join()==='20'],
 ['evidence postdating feed excluded',()=>d(withChain([row(20)],{at:now-1})).targets.chain.length===0],
 ['no synthetic mug source',()=>!Object.hasOwn(d(base).targets,'mug')],
 ['partial evidence marked',()=>d(withChain([row(20)],{complete:false})).coverage.chain==='partial'],
 ['travel blocks discovery',()=>d({...base,actor:{...actor,travelling:true}}).state==='unavailable']
 ];for(const [n,f] of cases)check(n,f);
}
fixtures(discoverTargets,buildAttackPlan,chainSaveModel,(name,fn)=>test(name,()=>assert.equal(fn(),true)));
