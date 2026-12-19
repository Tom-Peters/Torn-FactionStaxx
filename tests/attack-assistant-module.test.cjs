'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {composeSnapshotWithParts,createWithParts}=require('../development/attack-assistant/module.cjs');
const parts=Object.assign({},
 require('../development/attack-assistant/controller.cjs'),
 require('../development/attack-assistant/discovery.cjs'),
 require('../development/attack-assistant/historical-seeds.cjs'),
 require('../development/attack-assistant/combat-evidence.cjs'),
 require('../development/attack-assistant/preferences.cjs'),
 require('../development/attack-assistant/top-bar.cjs'),
 require('../development/attack-assistant/top-bar-presentation.cjs'),
 require('../development/attack-assistant/chain-save.cjs'),
 require('../development/attack-assistant/plan.cjs'),
 require('../development/attack-assistant/top-bar-renderer.cjs')
);
async function fixtures(compose,create,parts,check){
 const policy=parts.createAttackPreferencePolicy(),now=2000000000000;
 const limits=Object.fromEntries(['authorization','location','discovery','order','relationship','status','reservation','ff','ffSource','chain','fight','energy','history'].map(k=>[k+'Ms',1000]));limits.upcomingMs=60000;limits.maxDemand=2;
 const actor={id:1,authorized:true,authorizationAt:now,location:'Torn',locationAt:now,travelling:false,energy:25,energyAt:now,energyKnown:true};
 const row=(id,factionId,extra={})=>({id,factionId,factionKnown:true,factionAt:now,activityKnown:true,activityAt:now,lastActionAt:now-28*86400000,relationship:'opponent',relationshipAt:now,excluded:false,location:'Torn',status:'ready',statusAt:now,reservation:{blocked:false,at:now},difficulty:'standard',...extra});
 const feed=(rows,extra={})=>({actorId:1,verified:true,complete:true,at:now,rows,...extra});
 const base={now,actor,limits,scope:{actorId:1,permitted:true,consent:true,at:now,pageToken:'p1'},preferenceRecord:{actorId:1,version:1,revision:0,values:{enabled:true}},war:{active:true,id:5,opponentFactionId:10,order:'attack',at:now},chain:{actorId:1,active:true,at:now,endsAt:now+25000},leadership:{verified:true,warId:5,at:now,mode:'always'},combat:{actorId:1,verified:true,at:now,state:'idle'},feeds:{war:feed([row(20,10,{warEligible:true,warId:5}),row(21,10,{warEligible:true,warId:5})],{warId:5}),chain:feed([row(30,null),row(31,null)])},ffCache:{actorId:1,keyOwnerId:1,verified:true,rows:new Map([[20,{ff:2,at:now}],[21,{ff:2.5,at:now}],[30,{ff:1,at:now}],[31,{ff:1,at:now}]])},attackEvidence:{actorId:1,verified:true,at:now,complete:true,records:[]},measurement:{availablePx:250,mainMinPx:80,saveMinPx:44,dropdownMinPx:44,namePx:30}};
 const snap=r=>compose(r,policy,parts),next=r=>parts.topBarModel(snap(r),parts.buildAttackPlan),save=r=>parts.chainSaveModel(snap(r),parts.buildAttackPlan);
 const evidence=(result,targetId=30)=>({...base.attackEvidence,records:[{attackId:100,attackerId:1,defenderId:targetId,result,endedAt:now-10}]});
 const seedRow={id:40,historicalAwardedFF:1,lastObservedAt:now-100,source:'own-outgoing-win',requiresCurrentVerification:true};
 const seeded={...base,limits:{...limits,seedMs:1000,maxStatusDemand:2},feeds:{war:base.feeds.war},historicalSeeds:{actorId:1,verified:true,at:now,value:{state:'available',source:'personal-faction-archive',actionable:false,coverage:'partial',candidates:[seedRow]}},historicalCurrent:{actorId:1,warId:5,verified:true,at:now,rows:new Map([[40,row(40,null)]])},ffCache:{...base.ffCache,rows:new Map([...base.ffCache.rows,[40,{ff:1,at:now}]])}};
 const cases=[
 ['blacklist blocks chain save and demand',()=>{const x={...base,preferenceRecord:{...base.preferenceRecord,values:{enabled:true,'outsideTargets.blacklist':'30,31'}}};return !save(x).canOpen&&snap(x).diagnostics.ffDemand.length===0}],
 ['blacklist applies before historical status demand',()=>{const x={...seeded,preferenceRecord:{...seeded.preferenceRecord,values:{enabled:true,'outsideTargets.blacklist':'40'}},historicalCurrent:null};return !save(x).canOpen&&snap(x).diagnostics.statusDemand.length===0}],
 ['minimum level fails closed before FF demand',()=>{const x={...base,preferenceRecord:{...base.preferenceRecord,values:{enabled:true,'outsideTargets.minLevel':15}}};return !save(x).canOpen&&snap(x).diagnostics.ffDemand.length===0}],
 ['historical seed cannot postdate archive observation',()=>{const x={...seeded,historicalSeeds:{...seeded.historicalSeeds,at:now-200}};return !save(x).canOpen&&snap(x).diagnostics.statusDemand.length===0}],
 ['current observations cannot postdate source snapshot',()=>['statusAt','relationshipAt','factionAt','activityAt','reservation'].every(k=>{const r=row(40,null,{statusAt:now-50,relationshipAt:now-50,factionAt:now-50,activityAt:now-50,reservation:{blocked:false,at:now-50}});if(k==='reservation')r.reservation.at=now;else r[k]=now;const x={...seeded,historicalCurrent:{...seeded.historicalCurrent,at:now-50,rows:new Map([[40,r]])}};return !save(x).canOpen&&snap(x).diagnostics.statusDemand.join()==='40'} )],
 ['historical FF1 never overrides stale current estimate',()=>!save({...seeded,ffCache:{...seeded.ffCache,rows:new Map([[40,{ff:1,at:now-1001}]])}}).canOpen],
 ['historical FF1 never overrides old provider estimate',()=>!save({...seeded,ffCache:{...seeded.ffCache,rows:new Map([[40,{ff:1,at:now,updatedAt:now-1001}]])}}).canOpen],
 ['historical target hospitalised never becomes ready from archive',()=>!save({...seeded,historicalCurrent:{...seeded.historicalCurrent,rows:new Map([[40,row(40,null,{status:'hospital',releaseAt:now+100})]])}}).canOpen],
 ['historical candidate with verified current data reaches save',()=>save(seeded).targetId===40&&save(seeded).canOpen],
 ['historical candidate does not change normal chain queue',()=>!Object.hasOwn(snap(seeded).targets,'chain')],
 ['historical result alone never enables save',()=>!save({...seeded,historicalCurrent:null}).canOpen],
 ['unverified historical current produces status demand only',()=>snap({...seeded,historicalCurrent:null}).diagnostics.statusDemand.join()==='40'],
 ['missing current personal FF excludes seed',()=>!save({...seeded,ffCache:base.ffCache}).canOpen],
 ['verified current status permits FF demand',()=>snap({...seeded,ffCache:base.ffCache}).diagnostics.ffDemand.join()==='40'],
 ['wrong current FF no FF1 recommendation',()=>!save({...seeded,ffCache:{...seeded.ffCache,rows:new Map([[40,{ff:1.01,at:now}]])}}).canOpen],
 ['wrong seed actor excluded',()=>!save({...seeded,historicalSeeds:{...seeded.historicalSeeds,actorId:2}}).canOpen],
 ['wrong current war excluded',()=>!save({...seeded,historicalCurrent:{...seeded.historicalCurrent,warId:6}}).canOpen],
 ['current ranked opponent excluded',()=>!save({...seeded,historicalCurrent:{...seeded.historicalCurrent,rows:new Map([[40,row(40,10)]])}}).canOpen],
 ['historical current unrelated faction excluded',()=>!save({...seeded,historicalCurrent:{...seeded.historicalCurrent,rows:new Map([[40,row(40,12)]])}}).canOpen],
 ['historical current recently active excluded',()=>!save({...seeded,historicalCurrent:{...seeded.historicalCurrent,rows:new Map([[40,row(40,null,{lastActionAt:now-1000})]])}}).canOpen],
 ['historical unknown activity requests verification only',()=>{const x={...seeded,historicalCurrent:{...seeded.historicalCurrent,rows:new Map([[40,row(40,null,{activityKnown:false})]])}};return !save(x).canOpen&&snap(x).diagnostics.statusDemand.join()==='40'}],
 ['current ally excluded',()=>!save({...seeded,historicalCurrent:{...seeded.historicalCurrent,rows:new Map([[40,row(40,null,{relationship:'ally'})]])}}).canOpen],
 ['reservation blocked excluded',()=>!save({...seeded,historicalCurrent:{...seeded.historicalCurrent,rows:new Map([[40,row(40,null,{reservation:{blocked:true,at:now}})]])}}).canOpen],
 ['leadership never blocks demand',()=>snap({...seeded,leadership:{...seeded.leadership,mode:'never'},historicalCurrent:null}).diagnostics.statusDemand.length===0],
 ['threshold blocks premature demand',()=>snap({...seeded,leadership:{...seeded.leadership,mode:'below',maxSeconds:10},historicalCurrent:null}).diagnostics.statusDemand.length===0],
 ['active target not reused',()=>!save({...seeded,combat:{...seeded.combat,state:'active',targetId:40}}).canOpen],
 ['fresh recorded loss excludes historical candidate',()=>!save({...seeded,attackEvidence:evidence('Lost',40)}).canOpen],
 ['stale seed list excluded',()=>!save({...seeded,historicalSeeds:{...seeded.historicalSeeds,at:now-1001}}).canOpen],
 ['duplicate seeds excluded',()=>!save({...seeded,historicalSeeds:{...seeded.historicalSeeds,value:{...seeded.historicalSeeds.value,candidates:[seedRow,seedRow]}}}).canOpen],
 ['normal chain evidence cannot be bypassed by seed',()=>!save({...seeded,feeds:{...seeded.feeds,chain:feed([row(40,null,{excluded:true})])}}).canOpen],
 ['status demand bounded',()=>snap({...seeded,limits:{...seeded.limits,maxStatusDemand:0},historicalCurrent:null}).diagnostics.statusDemand.length===0],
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
 ['forged feed history ignored',()=>save({...base,feeds:{...base.feeds,chain:feed([row(30,null),row(31,null,{history:{verified:true,actorId:1,targetId:31,lastResult:'win',at:now}})])}}).targetId===30],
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
