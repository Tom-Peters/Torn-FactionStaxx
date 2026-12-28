'use strict';
// Pure candidate; no timers, navigation, DOM or requests.
const {outsideTargetEligibility}=require('./discovery.cjs');
function chainSaveSettings(raw={}){
 if(!raw||typeof raw!=='object')return null;
 const {minFF=1,maxFF=1,amberSeconds=60,redSeconds=30,queueSize=5}=raw;
 if(!Number.isFinite(minFF)||!Number.isFinite(maxFF)||minFF<1||maxFF>3||minFF>maxFF||!Number.isSafeInteger(amberSeconds)||amberSeconds<1||amberSeconds>300||!Number.isSafeInteger(redSeconds)||redSeconds<1||redSeconds>amberSeconds||!Number.isSafeInteger(queueSize)||queueSize<1||queueSize>5)return null;
 return {minFF,maxFF,amberSeconds,redSeconds,queueSize,allowHard:false,allowRecentLoss:false};
}
function outsideHitSummary(input){
 const {actorId,war,records,coverageComplete}=input||{};
 const id=v=>Number.isSafeInteger(v)&&v>0;
 const blank={state:'unavailable',outsideWins:null,chainSaveWins:null,otherOutsideWins:null,unclassifiedOutsideWins:null,rwWins:null};
 if(!id(actorId)||!id(war?.id)||!id(war?.opponentFactionId)||!Number.isFinite(war.startedAt)||!Number.isFinite(war.until)||war.until<=war.startedAt||!Array.isArray(records))return blank;
 const rows=new Map(),conflicts=new Set();
 let incomplete=coverageComplete!==true;
 for(const r of records){
  if(!r||!id(r.attackId)){incomplete=true;continue;}
  if(rows.has(r.attackId)){
   const first=rows.get(r.attackId);
   if(['actorId','targetId','endedAt','verified','result','targetFactionKnown','targetFactionId','matchedIntent','matchedIntentVerified','matchedIntentActorId','matchedIntentTargetId','matchedIntentWarId'].some(k=>first[k]!==r[k])){incomplete=true;conflicts.add(r.attackId);}
  }else rows.set(r.attackId,r);
 }
 let outsideWins=0,chainSaveWins=0,otherOutsideWins=0,unclassifiedOutsideWins=0,rwWins=0;
 for(const [key,r] of rows){
  if(conflicts.has(key))continue;
  if(r.actorId!==actorId)continue;
  if(!Number.isFinite(r.endedAt)){incomplete=true;continue;}
  if(r.endedAt<war.startedAt||r.endedAt>=war.until)continue;
  if(r.verified!==true||!['win','loss','interrupted'].includes(r.result)){incomplete=true;continue;}
  if(r.result!=='win')continue;
  if(!id(r.targetId)||r.targetFactionKnown!==true||!(r.targetFactionId===null||id(r.targetFactionId))){incomplete=true;continue;}
  if(r.targetFactionId===war.opponentFactionId){rwWins++;continue;}
  outsideWins++;
  const matched=r.matchedIntentVerified===true&&r.matchedIntentActorId===actorId&&r.matchedIntentTargetId===r.targetId&&r.matchedIntentWarId===war.id;
  if(matched&&r.matchedIntent==='chain-save')chainSaveWins++;
  else if(matched&&r.matchedIntent==='other')otherOutsideWins++;
  else unclassifiedOutsideWins++;
 }
 return {state:incomplete?'partial':'complete',outsideWins,chainSaveWins,otherOutsideWins,unclassifiedOutsideWins,rwWins};
}
function chainSaveModel(input,buildPlan){
 const {now,actor,preferences,war,chain,fight,limits,targets,leadership,skips=[]}=input||{};
 const fresh=(at,age)=>Number.isFinite(now)&&Number.isFinite(at)&&Number.isFinite(age)&&age>0&&at<=now&&now-at<=age;
 const id=v=>Number.isSafeInteger(v)&&v>0;
 const result=(state,extra={})=>({state,visible:state!=='hidden',icon:'link',label:'Save',accessibleLabel:'Chain save: outside ranked war hit',canOpen:false,targetId:null,ff:null,count:0,urgent:false,...extra});
 if(preferences?.enabled!==true||preferences?.showTopBar!==true||preferences?.chainSave?.enabled!==true||!id(actor?.id)||actor.authorized!==true||!fresh(actor.authorizationAt,limits?.authorizationMs))return result('hidden');
 if(!fresh(war?.at,limits?.orderMs)||war.active!==true||!id(war.id)||!id(war.opponentFactionId))return result('hidden');
 if(war.order!=='attack')return result('hold',{reason:'Leadership attack order not confirmed'});
 if(chain?.active!==true||chain.actorId!==actor.id||!fresh(chain.at,limits?.chainMs)||!Number.isFinite(chain.endsAt)||chain.endsAt<=now)return result('checking',{reason:'No confirmed active chain'});
 const remainingMs=chain.endsAt-now;
 const settings=chainSaveSettings(preferences.chainSave);
 if(!settings)return result('checking',{reason:'Invalid Chain Save settings'});
 const tone=remainingMs<=settings.redSeconds*1000?'red':remainingMs<=settings.amberSeconds*1000?'amber':'normal';
 const extra={urgent:tone!=='normal',tone,remainingMs};
 // Leadership policy is authoritative and war-scoped. Missing data cannot grant permission.
 if(leadership?.verified!==true||leadership.warId!==war.id||!fresh(leadership.at,limits?.orderMs)||!['never','always','below'].includes(leadership.mode))return result('hold',{...extra,reason:'Outside hit policy unconfirmed'});
 if(leadership.mode==='never')return result('hold',{...extra,reason:'Outside hits disabled by leadership'});
 if(leadership.mode==='below'){
  if(!Number.isSafeInteger(leadership.maxSeconds)||leadership.maxSeconds<1||leadership.maxSeconds>300)return result('hold',{...extra,reason:'Invalid leadership threshold'});
  // The live reservation service cannot independently confirm a local timer.
  if(input.coreOutside===true)return result('hold',{...extra,reason:'Save Chain unavailable: countdown cannot be verified',thresholdBlocked:true});
  if(remainingMs>leadership.maxSeconds*1000)return result('hold',{...extra,reason:'Outside hits not yet permitted'});
 }
 const candidates=Array.isArray(input.chainSaveTargets)?input.chainSaveTargets:targets?.chain;
 if(!Array.isArray(candidates))return result('checking',{...extra,reason:'Outside target evidence unavailable'});
 // Reject ambiguous identities before filtering; a conflicting ranked-war row
 // must not disappear and leave an apparently eligible outside duplicate.
 const counts=new Map();for(const t of candidates)if(id(t?.id))counts.set(t.id,(counts.get(t.id)||0)+1);
 const filtered=candidates.filter(t=>{
   // Explicit faction membership evidence; null faction ID only for confirmed factionless players.
   if(!id(t?.id)||counts.get(t.id)!==1||outsideTargetEligibility({mode:'chain-save',target:t,now,limits,preferences}))return false;
   if(t.difficulty!=='standard')return false;
   return !Array.isArray(skips)||!skips.some(s=>s?.actorId===actor.id&&['chain','chain-save'].includes(s.mode)&&s.targetId===t.id&&Number.isFinite(s.until)&&s.until>now);
 });
 // Rank only verified personal previous wins first; all actual eligibility checks remain in the shared engine.
 const win=t=>t.history?.verified===true&&t.history.actorId===actor.id&&t.history.targetId===t.id&&t.history.lastResult==='win'&&fresh(t.history.at,limits?.historyMs);
 const ranked=preferences.outsideTargets?.preferWins===false?filtered:filtered.slice().sort((a,b)=>Number(win(b))-Number(win(a)));
 const plan=buildPlan({now,actor,war,limits,mode:'chain',preferences:{...preferences,modes:{...preferences.modes,chain:settings}},targets:ranked});
 const first=plan?.queue?.[0];
 if(plan?.state!=='prepared'||!first||!id(first.id)||!filtered.some(t=>t.id===first.id))return result('empty',{...extra,reason:plan?.reason||'No confirmed outside opponent'});
 const fightSafe=fight?.actorId===actor.id&&fresh(fight.at,limits?.fightMs)&&['idle','finished'].includes(fight.state);
 const navigationOnly=input.navigationOnly===true&&!fight;
 const energySafe=actor.energyKnown===true&&fresh(actor.energyAt,limits?.energyMs)&&Number.isFinite(actor.energy)&&actor.energy>=25;
 return result(!fightSafe&&!navigationOnly?'fighting':!energySafe?'not-ready':navigationOnly?'confirm':'ready',{...extra,targetId:first.id,ff:first.ff,count:plan.queue.length,canOpen:(fightSafe||navigationOnly)&&energySafe,...(navigationOnly?{navigationOnly:true}:{}),reason:!fightSafe&&!navigationOnly?'Fight state unconfirmed or active':!energySafe?'At least 25 energy must be confirmed':navigationOnly?'Combat unverified; confirm opening attack page':null});
}
function legacyCompactLayout(input){
 const {availablePx,mainMinPx,saveMinPx,dropdownMinPx,gapPx=2,namePx,chainSave}=input||{};
 const valid=[availablePx,mainMinPx,saveMinPx,dropdownMinPx,gapPx].every(v=>Number.isFinite(v)&&v>=0)&&mainMinPx>0&&saveMinPx>0&&dropdownMinPx>0;
 // All dimensions supplied by the real shell after reserving existing controls.
 const save=chainSave?.visible===true;
 const required=mainMinPx+dropdownMinPx+gapPx+(save?saveMinPx+gapPx:0);
 const base={placement:'dropdown',showName:false,inlineSave:false,menuSave:save};
 if(!valid||availablePx<mainMinPx+dropdownMinPx+gapPx)return base;
 if(save&&availablePx<required)return {...base,placement:'split'};
 return {placement:'split',showName:Number.isFinite(namePx)&&namePx>0&&availablePx-required>=namePx,inlineSave:save,menuSave:save};
}
function protectedLayout(input,legacy){
 if(input?.protected!==true)return legacy(input);
 const {availablePx,dropdownMinPx,mainMinPx,saveMinPx,gapPx,namePx}=input;
 if(input.valid!==true||![availablePx,dropdownMinPx,mainMinPx,saveMinPx,gapPx,namePx].every(v=>Number.isFinite(v)&&v>=0)||Math.min(dropdownMinPx,mainMinPx,saveMinPx)<44||availablePx<dropdownMinPx)return {placement:'hidden',showName:false,inlineSave:false,menuSave:false};
 return legacy(input);
}
function compactLayout(input){return protectedLayout(input,legacyCompactLayout);}
module.exports={chainSaveModel,compactLayout,chainSaveSettings,outsideHitSummary};
