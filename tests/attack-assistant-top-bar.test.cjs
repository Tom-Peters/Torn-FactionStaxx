'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {topBarModel,skipRecommendation}=require('../development/attack-assistant/top-bar.cjs');
function fixtures(model,skip,check){
 const now=100000,actor={id:1,authorized:true,authorizationAt:now};
 const prefs={enabled:true,showTopBar:true,preferredMode:'mug'};
 const input={now,actor,preferences:prefs,limits:{authorizationMs:1000,orderMs:1000,fightMs:1000},war:{active:false,at:now},fight:{actorId:1,state:'finished',at:now},targets:{mug:[{id:20,ff:2.84},{id:21,ff:2.7}],war:[{id:30,ff:2.9}],retaliation:[]}};
 const plan=({mode,targets})=>({mode,state:targets?.length?'prepared':'empty',queue:targets||[]});
 const view=x=>model(x,plan);
 const war={active:true,order:'attack',at:now};
 const retal={...input,targets:{...input.targets,retaliation:[{id:40,ff:2.76}]}};
 const cases=[
 ['shows FF count and target',()=>{const v=view(input);return v.ff===2.84&&v.count===2&&v.targetId===20&&v.canOpen}],
 ['auto war',()=>view({...input,war}).targetId===30],
 ['keeps preferred mode in war',()=>view({...input,war}).preferredMode==='mug'],
 ['restores mug after war',()=>view(input).mode==='mug'],
 ['retaliation priority',()=>view(retal).targetId===40&&view(retal).icon==='hospital'&&view(retal).finishHint==='Hospitalise manually'],
 ['retaliation in war',()=>view({...retal,war}).queueMode==='retaliation'],
 ['war hold blocks retaliation',()=>view({...retal,war:{...war,order:'hold'}}).state==='hold'],
 ['unknown war order blocks',()=>view({...retal,war:{...war,order:null}}).state==='hold'],
 ['stale war context blocks',()=>view({...input,war:{...war,at:now-1001}}).state==='checking'],
 ['fight still prepares but cannot open',()=>{const v=view({...retal,fight:{...input.fight,state:'active'}});return v.state==='fighting'&&v.targetId===40&&!v.canOpen}],
 ['unknown fight blocks open',()=>!view({...input,fight:null}).canOpen],
 ['stale finished fight blocks open',()=>!view({...input,fight:{...input.fight,at:now-1001}}).canOpen],
 ['other account fight blocks open',()=>!view({...input,fight:{...input.fight,actorId:2}}).canOpen],
 ['explicit hide',()=>view({...input,preferences:{...prefs,showTopBar:false}}).state==='hidden'],
 ['unverified actor',()=>view({...input,actor:{...actor,authorized:false}}).state==='locked'],
 ['manual skip next',()=>view({...input,skips:skip(input,view(input),60000)}).targetId===21],
 ['skip priority returns to normal',()=>view({...retal,skips:skip(retal,view(retal),60000)}).targetId===20],
 ['skip expires',()=>view({...input,skips:[{actorId:1,mode:'mug',targetId:20,until:now}]}).targetId===20],
 ['skip account isolation',()=>view({...input,skips:[{actorId:2,mode:'mug',targetId:20,until:now+1}]}).targetId===20],
 ['skip mode isolation',()=>view({...input,skips:[{actorId:1,mode:'chain',targetId:20,until:now+1}]}).targetId===20],
 ['no automatic open for empty queue',()=>!view({...input,targets:{mug:[],retaliation:[]}}).canOpen],
 ['no skip when not ready',()=>skip(input,view({...input,targets:{}}),60000).length===0]
 ];for(const [n,f] of cases)check(n,f);
}
fixtures(topBarModel,skipRecommendation,(n,f)=>test(n,()=>assert.equal(f(),true)));

test('compact strip keeps primary recommendation and exposes separate eligible retaliation only',()=>{
 const now=100000,actor={id:1,authorized:true,authorizationAt:now,energyKnown:true,energy:25,energyAt:now};
 const input={now,actor,separateRetaliation:true,preferences:{enabled:true,showTopBar:true,preferredMode:'mug'},limits:{authorizationMs:1000,orderMs:1000,fightMs:1000,energyMs:1000},war:{active:false,at:now},fight:{actorId:1,state:'idle',at:now},targets:{mug:[{id:20,ff:1.1}],war:[{id:30,ff:1.1}],retaliation:[{id:40,ff:1.05}]}};
 const plan=({mode,targets})=>({mode,state:targets?.length?'prepared':'empty',queue:targets||[]}),view=x=>topBarModel(x,plan);
 assert.equal(view(input).targetId,20);assert.equal(view(input).retaliation.targetId,40);
 assert.equal(view({...input,actor:{...actor,energy:24}}).retaliation,null);
 assert.equal(view({...input,actor:{...actor,energyAt:now-1001}}).retaliation,null);
 assert.equal(view({...input,fight:{...input.fight,state:'active'}}).retaliation,null);
 assert.equal(view({...input,targets:{...input.targets,retaliation:[]}}).retaliation,null);
 assert.equal(view({...input,war:{active:true,order:'hold',at:now}}).retaliation,undefined);
 assert.equal(view({...input,preferences:{...input.preferences,preferredMode:'retaliation'}}).retaliation,undefined);
 assert.equal(view({...input,war:{active:true,order:'attack',at:now}}).targetId,30);
});
