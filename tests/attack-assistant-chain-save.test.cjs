'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {chainSaveModel,compactLayout}=require('../development/attack-assistant/chain-save.cjs');
function fixtures(model,layout,check){
 const now=2000000000000,actor={id:1,authorized:true,authorizationAt:now,energyKnown:true,energy:25,energyAt:now};
 const prefs={enabled:true,showTopBar:true,chainSave:{enabled:true,amberSeconds:60,redSeconds:30},modes:{chain:{allowHard:true,allowRecentLoss:true}}};
 const row=(id,factionId)=>({id,factionId,factionKnown:true,factionAt:now,activityKnown:true,activityAt:now,lastActionAt:now-28*86400000,difficulty:'standard',ff:2});
 const input={now,actor,preferences:prefs,leadership:{verified:true,warId:5,at:now,mode:'always'},war:{id:5,active:true,opponentFactionId:10,order:'attack',at:now},chain:{actorId:1,active:true,at:now,endsAt:now+30000},fight:{actorId:1,state:'finished',at:now},limits:Object.fromEntries(['authorization','order','chain','fight','energy','relationship'].map(k=>[k+'Ms',1000])),targets:{chain:[row(20,10),row(23,11),row(21,null),row(22,null)]}};
 const stub=({mode,preferences,targets})=>{if(mode!=='chain'||preferences.modes.chain.allowHard!==false||preferences.modes.chain.allowRecentLoss!==false)throw Error('wrong policy');return {state:targets.length?'prepared':'empty',queue:targets};};
 const v=x=>model(x,stub);
 const l={availablePx:200,mainMinPx:90,saveMinPx:44,dropdownMinPx:32,gapPx:2,namePx:25,chainSave:{visible:true}};
 const cases=[
 ['inactive factionless opponent selected and war state unchanged',()=>v(input).targetId===21&&input.war.order==='attack'],
 ['factionless confirmed allowed',()=>v({...input,targets:{chain:[row(22,null)]}}).targetId===22],
 ['unrelated faction excluded',()=>v({...input,targets:{chain:[row(23,11)]}}).state==='empty'],
 ['recently active factionless excluded',()=>v({...input,targets:{chain:[{...row(22,null),lastActionAt:now-1000}]}}).state==='empty'],
 ['unknown activity excluded',()=>v({...input,targets:{chain:[{...row(22,null),activityKnown:false}]}}).state==='empty'],
 ['unknown faction excluded',()=>v({...input,targets:{chain:[{...row(22,null),factionKnown:false}]}}).targetId===null],
 ['stale faction excluded',()=>v({...input,targets:{chain:[{...row(22,null),factionAt:now-1001}]}}).targetId===null],
 ['war opponent only excluded',()=>v({...input,targets:{chain:[row(20,10)]}}).state==='empty'],
 ['hard opponent excluded',()=>v({...input,targets:{chain:[{...row(22,null),difficulty:'hard'}]}}).state==='empty'],
 ['leadership hold blocks',()=>v({...input,war:{...input.war,order:'hold'}}).state==='hold'],
 ['inactive war hidden',()=>!v({...input,war:{...input.war,active:false}}).visible],
 ['stale war hidden',()=>!v({...input,war:{...input.war,at:now-1001}}).visible],
 ['unknown opponent faction hidden',()=>!v({...input,war:{...input.war,opponentFactionId:null}}).visible],
 ['Save visible during a confirmed chain',()=>v(input).visible],
 ['Save hidden for unknown, inactive, expired, stale or foreign chains even during Hold',()=>
  [undefined,{active:false},{endsAt:now},{at:now-1001},{actorId:2}].every(change=>['attack','hold'].every(order=>
   !v({...input,war:{...input.war,order},chain:change&&{...input.chain,...change}}).visible))],
 ['expired chain blocked',()=>!v({...input,chain:{...input.chain,endsAt:now}}).canOpen],
 ['other actor chain blocked',()=>!v({...input,chain:{...input.chain,actorId:2}}).canOpen],
 ['stale chain blocked',()=>!v({...input,chain:{...input.chain,at:now-1001}}).canOpen],
 ['urgent advisory',()=>v(input).urgent],
 ['nonurgent still manual',()=>{let a=v({...input,chain:{...input.chain,endsAt:now+90000}});return a.canOpen&&!a.urgent}],
 ['active fight blocks navigation',()=>!v({...input,fight:{...input.fight,state:'active'}}).canOpen],
 ['insufficient energy blocks navigation',()=>!v({...input,actor:{...actor,energy:24}}).canOpen],
 ['stale energy blocks navigation',()=>!v({...input,actor:{...actor,energyAt:now-1001}}).canOpen],
 ['skip honored',()=>v({...input,skips:[{actorId:1,mode:'chain-save',targetId:21,until:now+1}]}).targetId===22],
 ['other account skip ignored',()=>v({...input,skips:[{actorId:2,mode:'chain-save',targetId:21,until:now+1}]}).targetId===21],
 ['setting disabled hidden',()=>!v({...input,preferences:{...prefs,chainSave:{enabled:false}}}).visible],
 ['wide split',()=>layout(l).inlineSave&&layout(l).showName],
 ['compact hides name first',()=>layout({...l,availablePx:175}).inlineSave&&!layout({...l,availablePx:175}).showName],
 ['narrow moves save to dropdown',()=>!layout({...l,availablePx:130}).inlineSave&&layout({...l,availablePx:130}).menuSave],
 ['extreme narrow collapses control',()=>layout({...l,availablePx:40}).placement==='dropdown'],
 ['inactive save not allocated',()=>!layout({...l,chainSave:{visible:false}}).menuSave],
 ['missing measurement conservative',()=>layout({...l,availablePx:null}).placement==='dropdown']
 ];for(const [n,f] of cases)check(n,f);
}
fixtures(chainSaveModel,compactLayout,(name,fn)=>test(name,()=>assert.equal(fn(),true)));
