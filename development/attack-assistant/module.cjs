'use strict';
// Disconnected composition of the candidate; shared services injected by shell.
const parts=Object.assign({},
 require('./controller.cjs'),
 require('./discovery.cjs'),
 require('./historical-seeds.cjs'),
 require('./combat-evidence.cjs'),
 require('./preferences.cjs'),
 require('./top-bar.cjs'),
 require('./top-bar-presentation.cjs'),
 require('./chain-save.cjs'),
 require('./plan.cjs'),
 require('./top-bar-renderer.cjs')
);
function composeSnapshot(raw,policy,parts){
 const {discoverTargets,combatHistory,prepareCombatQueues}=parts;
 const {now,actor,scope,limits}=raw||{};
 const fresh=(at,age)=>Number.isFinite(now)&&Number.isFinite(at)&&Number.isFinite(age)&&age>0&&at<=now&&now-at<=age;
 if(!Number.isSafeInteger(actor?.id)||actor.id<=0||actor.authorized!==true||!fresh(actor.authorizationAt,limits?.authorizationMs)||scope?.actorId!==actor.id||scope.permitted!==true||scope.consent!==true||!fresh(scope.at,limits?.authorizationMs)||typeof scope.pageToken!=='string'||!scope.pageToken)return null;
 const record=policy.record(raw.preferenceRecord,actor.id),preferences=policy.runtime(record.values);
 // No private fields, API keys or arbitrary service objects in the composed snapshot.
 const snapshot={now,actor:{id:actor.id,authorized:true,authorizationAt:actor.authorizationAt,location:actor.location,locationAt:actor.locationAt,travelling:actor.travelling,energy:actor.energy,energyAt:actor.energyAt,energyKnown:actor.energyKnown},pageToken:scope.pageToken,preferences,limits,war:raw.war,...(['stale','waiting','preparing','stacking'].includes(raw.phaseHint)?{phaseHint:raw.phaseHint}:{}),chain:raw.chain,leadership:raw.leadership,coreOutside:raw.coreOutside===true,measurement:raw.measurement,identity:raw.identity,assignment:raw.assignment,skips:Array.isArray(raw.skips)?raw.skips.filter(s=>s?.actorId===actor.id):[]};
 const discovery=discoverTargets({...snapshot,feeds:raw.feeds,ffCache:raw.ffCache});
 const history=combatHistory({now,actorId:actor.id,evidence:raw.attackEvidence,limits});
 // Use normalized verified outcomes, never arbitrary history carried by candidate rows.
 const historical=parts.historicalChainSeeds({...snapshot,seeds:raw.historicalSeeds,current:raw.historicalCurrent,existingIds:Array.isArray(raw.feeds?.chain?.rows)?raw.feeds.chain.rows.map(t=>t?.id):[]});
 const extra=historical.feed?discoverTargets({...snapshot,feeds:{chain:historical.feed},ffCache:raw.ffCache,limits:{...limits,maxDemand:Math.max(0,(limits.maxDemand||0)-discovery.ffDemand.length)}}):null;
 const targets={};
 const enrich=rows=>rows.map(t=>{
  const {history:ignored,...rest}=t;
  const known=history.history[t.id];
  // Partial logs may prove a loss, but cannot certify a prior win or absence of loss.
  const last=history.records.find(r=>r.outgoing&&r.targetId===t.id&&['win','loss'].includes(r.outcome));
  const conservativeLoss=last?.outcome==='loss'?{actorId:actor.id,targetId:t.id,verified:true,lastResult:'loss',at:raw.attackEvidence.at}:null;
  return {...rest,history:known||conservativeLoss||null};
 });
 for(const [mode,rows] of Object.entries(discovery.targets))targets[mode]=enrich(rows);
 const recent=history.records.filter(r=>r.outgoing).map(r=>({actorId:actor.id,targetId:r.targetId,endedAt:r.endedAt,verified:true}));
 const combat=raw.combat&&{...raw.combat,recent:[...(Array.isArray(raw.combat.recent)?raw.combat.recent:[]),...recent]};
 const navigationOnly=raw.navigationOnly===true&&!combat;
 const prepared=prepareCombatQueues({...snapshot,combat,targets,navigationOnly,recent:combat?.recent??recent});
 const savePrepared=extra?prepareCombatQueues({...snapshot,combat,navigationOnly,recent:combat?.recent??recent,targets:{chain:enrich(extra.targets.chain||[])}}):null;
 const chainSaveTargets=historical.feed?[...(prepared.targets.chain||[]),...(savePrepared?.targets.chain||[])]:undefined;
 // Manual navigation only, never verified idle, on recognised ordinary pages.
 return {...snapshot,targets:prepared.targets,chainSaveTargets,fight:prepared.fight,...(prepared.navigationOnly?{navigationOnly:true}:{}),diagnostics:{outsideNeedsFF:!raw.ffCache&&!!raw.feeds?.[preferences.preferredMode]?.rows?.length,coverage:discovery.coverage,history:history.state,combat:prepared.state,upcoming:discovery.upcoming,ffDemand:[...new Set([...discovery.ffDemand,...(extra?.ffDemand||[])])],historicalSeeds:historical.state,statusDemand:historical.statusDemand}};
}
function createUnifiedAttackAssistant(services,parts){
 const {createAttackPreferencePolicy,createAttackController,mountAttackBar,buildAttackPlan,topBarModel,chainSaveModel,presentation,compactLayout,skipRecommendation,skipDurationMs}=parts;
 const {document,readServices,verifyOpen,navigate,saveSkips,saveMode,openSettings,intentTracker,makeAbort,onStatus,canFindOutside,findOutside,savedOpponents,trustedActions=false,commandStrip=false}=services||{};
 if(typeof readServices!=='function')throw TypeError('Shared service snapshot required');
 const policy=createAttackPreferencePolicy();
 const read=()=>composeSnapshot(readServices(),policy,parts);
 const controller=createAttackController({mount:(host,onAction)=>mountAttackBar({document,host,onAction,commandStrip,savedOpponents,trustedActions}),commandStrip,readSnapshot:read,buildPlan:buildAttackPlan,topBarModel,chainSaveModel,presentation,compactLayout,skipRecommendation,skipDurationMs,verifyOpen,navigate,saveSkips,saveMode,openSettings,intentTracker,makeAbort,onStatus,canFindOutside,findOutside,savedOpponents,trustedActions});
 return {attach:controller.attach,refresh:controller.refresh,detach:controller.detach,destroy:controller.destroy,dispatch:controller.dispatch,diagnostics(){try{return read()?.diagnostics??null;}catch{return null;}}};
}
module.exports={composeSnapshot:(raw,policy)=>composeSnapshot(raw,policy,parts),createUnifiedAttackAssistant:services=>createUnifiedAttackAssistant(services,parts),composeSnapshotWithParts:composeSnapshot,createWithParts:createUnifiedAttackAssistant};
