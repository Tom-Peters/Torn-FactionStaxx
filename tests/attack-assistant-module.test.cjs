'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {composeSnapshotWithParts,createWithParts}=require('../development/attack-assistant/module.cjs');
const parts=Object.assign({},
 require('../development/attack-assistant/controller.cjs'),
 require('../development/attack-assistant/discovery.cjs'),
 require('../development/attack-assistant/combat-evidence.cjs'),
 require('../development/attack-assistant/preferences.cjs'),
 require('../development/attack-assistant/top-bar.cjs'),
 require('../development/attack-assistant/top-bar-presentation.cjs'),
 require('../development/attack-assistant/chain-save.cjs'),
 require('../development/attack-assistant/plan.cjs'),
 require('../development/attack-assistant/top-bar-renderer.cjs')
);
async function fixtures(compose,create,parts,check){
 const policy=parts.createAttackPreferencePolicy(),now=100000;
 const limits=Object.fromEntries(['authorization','location','discovery','order','relationship','status','reservation','ff','ffSource','chain','fight','energy','history'].map(k=>[k+'Ms',1000]));limits.upcomingMs=60000;limits.maxDemand=2;
 const actor={id:1,authorized:true,authorizationAt:now,location:'Torn',locationAt:now,travelling:false,energy:25,energyAt:now,energyKnown:true};
 const row=(id,factionId,extra={})=>({id,factionId,factionKnown:true,factionAt:now,relationship:'opponent',relationshipAt:now,excluded:false,location:'Torn',status:'ready',statusAt:now,reservation:{blocked:false,at:now},difficulty:'standard',...extra});
 const feed=(rows,extra={})=>({actorId:1,verified:true,complete:true,at:now,rows,...extra});
 const base={now,actor,limits,scope:{actorId:1,permitted:true,consent:true,at:now,pageToken:'p1'},preferenceRecord:{actorId:1,version:1,revision:0,values:{enabled:true}},war:{active:true,id:5,opponentFactionId:10,order:'attack',at:now},chain:{actorId:1,active:true,at:now,endsAt:now+25000},leadership:{verified:true,warId:5,at:now,mode:'always'},combat:{actorId:1,verified:true,at:now,state:'idle'},feeds:{war:feed([row(20,10,{warEligible:true,warId:5}),row(21,10,{warEligible:true,warId:5})],{warId:5}),chain:feed([row(30,11),row(31,11)])},ffCache:{actorId:1,keyOwnerId:1,verified:true,rows:new Map([[20,{ff:2,at:now}],[21,{ff:2.5,at:now}],[30,{ff:1,at:now}],[31,{ff:1,at:now}]])},attackEvidence:{actorId:1,verified:true,at:now,complete:true,records:[]},measurement:{availablePx:250,mainMinPx:80,saveMinPx:44,dropdownMinPx:44,namePx:30}};
 const snap=r=>compose(r,policy,parts),next=r=>parts.topBarModel(snap(r),parts.buildAttackPlan),save=r=>parts.chainSaveModel(snap(r),parts.buildAttackPlan);
 const evidence=(result,targetId=30)=>({...base.attackEvidence,records:[{attackId:100,attackerId:1,defenderId:targetId,result,endedAt:now-10}]});
 const cases=[
 ['war feed through actual planner',()=>next(base).targetId===20],
 ['outside FF1 through actual planner',()=>save(base).targetId===30&&save(base).ff===1],
 ['consent removed',()=>snap({...base,scope:{...base.scope,consent:false}})===null],
 ['permission removed',()=>snap({...base,scope:{...base.scope,permitted:false}})===null],
 ['wrong account scope',()=>snap({...base,scope:{...base.scope,actorId:2}})===null],
 ['stale scope',()=>snap({...base,scope:{...base.scope,at:now-1001}})===null],
 ['private actor fields stripped',()=>!Object.hasOwn(snap({...base,actor:{...actor,key:'secret'}}).actor,'key')],
 ['verified win priority',()=>save({...base,attackEvidence:evidence('Attacked',31)}).targetId===31],
 ['verified loss excludes',()=>save({...base,attackEvidence:evidence('Lost')}).targetId===31],
 ['partial known loss excludes',()=>save({...base,attackEvidence:{...evidence('Lost'),complete:false}}).targetId===31],
 ['partial win does not prioritize',()=>save({...base,attackEvidence:{...evidence('Attacked',31),complete:false}}).targetId===30],
 ['forged feed history ignored',()=>save({...base,feeds:{...base.feeds,chain:feed([row(30,11),row(31,11,{history:{verified:true,actorId:1,targetId:31,lastResult:'win',at:now}})])}}).targetId===30],
 ['active target removed',()=>next({...base,combat:{...base.combat,state:'active',targetId:20}}).targetId===21],
 ['active fight no open',()=>!next({...base,combat:{...base.combat,state:'active',targetId:20}}).canOpen],
 ['unknown combat no ready queue',()=>!next({...base,combat:null}).canOpen],
 ['cross account skip ignored',()=>save({...base,skips:[{actorId:2,mode:'chain-save',targetId:30,until:now+500}]}).targetId===30],
 ['own skip honored',()=>save({...base,skips:[{actorId:1,mode:'chain-save',targetId:30,until:now+500}]}).targetId===31],
 ['disabled preference no recommendation',()=>!next({...base,preferenceRecord:{...base.preferenceRecord,values:{enabled:false}}}).canOpen],
 ['missing FF feed no recommendation',()=>!save({...base,ffCache:null}).canOpen],
 ['no independent provider demand execution',()=>Array.isArray(snap(base).diagnostics.ffDemand)]
 ];
 for(const [n,f] of cases)await check(n,f);
 let raw=base,rendered=null,actions=[],removed=0;
 const module=create({document:{},readServices:()=>raw,verifyOpen:async r=>({...r,allowed:true}),navigate:r=>{actions.push(r);return true},saveSkips(){},saveMode(){},openSettings(){},makeAbort:()=>{const signal={aborted:false};return {signal,abort(){signal.aborted=true;}}}},{...parts,mountAttackBar:()=>({render:m=>rendered=m,destroy:()=>removed++})});
 module.attach({actorId:1,pageToken:'p1'},{});
 await check('composition renders actual war and save models',()=>rendered.view.targetId===20&&rendered.chainSave.targetId===30);
 await check('render does not navigate',()=>actions.length===0);
 await check('manual chain-save dispatch through real controller',async()=>await module.dispatch({actorId:1,kind:'open',source:'chain-save',mode:'chain-save',targetId:30})&&actions[0].targetId===30);
 await check('duplicate dispatch blocked',async()=>!await module.dispatch({actorId:1,kind:'open',source:'next',mode:'war',targetId:20}));
 raw={...base,scope:{...base.scope,consent:false}};module.refresh();
 await check('consent loss clears renderer',()=>rendered===null);
 module.destroy();await check('destroy cleans mount',()=>removed===1);
}
test('unified candidate',async t=>{await fixtures(composeSnapshotWithParts,createWithParts,parts,async(n,f)=>{await t.test(n,async()=>assert.equal(await f(),true));});});
