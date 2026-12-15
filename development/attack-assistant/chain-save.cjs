'use strict';
// Pure candidate; no timers, navigation, DOM or requests.
function chainSaveModel(input,buildPlan){
 const {now,actor,preferences,war,chain,fight,limits,targets,skips=[]}=input||{};
 const fresh=(at,age)=>Number.isFinite(now)&&Number.isFinite(at)&&Number.isFinite(age)&&age>0&&at<=now&&now-at<=age;
 const id=v=>Number.isSafeInteger(v)&&v>0;
 const result=(state,extra={})=>({state,visible:state!=='hidden',icon:'link',label:'Save',accessibleLabel:'Chain save: outside ranked war hit',canOpen:false,targetId:null,ff:null,count:0,urgent:false,...extra});
 if(preferences?.enabled!==true||preferences?.showTopBar!==true||preferences?.chainSave?.enabled!==true||!id(actor?.id)||actor.authorized!==true||!fresh(actor.authorizationAt,limits?.authorizationMs))return result('hidden');
 if(!fresh(war?.at,limits?.orderMs)||war.active!==true||!id(war.id)||!id(war.opponentFactionId))return result('hidden');
 if(war.order!=='attack')return result('hold',{reason:'Leadership attack order not confirmed'});
 if(chain?.active!==true||chain.actorId!==actor.id||!fresh(chain.at,limits?.chainMs)||!Number.isFinite(chain.endsAt)||chain.endsAt<=now)return result('checking',{reason:'No confirmed active chain'});
 const remainingMs=chain.endsAt-now;
 const urgentSeconds=preferences.chainSave.urgentSeconds;
 const urgent=Number.isSafeInteger(urgentSeconds)&&urgentSeconds>=1&&urgentSeconds<=300&&remainingMs<=urgentSeconds*1000;
 const extra={urgent,remainingMs};
 if(!Array.isArray(targets?.chain))return result('checking',{...extra,reason:'Outside target evidence unavailable'});
 const filtered=targets.chain.filter(t=>{
   // Explicit faction membership evidence; null faction ID only for confirmed factionless players.
   if(!id(t?.id)||!fresh(t.factionAt,limits?.relationshipMs)||t.factionKnown!==true||!(t.factionId===null||id(t.factionId))||t.factionId===war.opponentFactionId)return false;
   if(t.difficulty!=='standard')return false;
   return !Array.isArray(skips)||!skips.some(s=>s?.actorId===actor.id&&['chain','chain-save'].includes(s.mode)&&s.targetId===t.id&&Number.isFinite(s.until)&&s.until>now);
 });
 // Reuse chain mode limits; this conservative path does not opt in to harder opponents or previous losses.
 const chainPrefs=preferences.modes?.chain;
 const plan=buildPlan({now,actor,war,limits,mode:'chain',preferences:{...preferences,modes:{...preferences.modes,chain:chainPrefs?{...chainPrefs,allowHard:false,allowRecentLoss:false}:undefined}},targets:filtered});
 const first=plan?.queue?.[0];
 if(plan?.state!=='prepared'||!first||!id(first.id)||!filtered.some(t=>t.id===first.id))return result('empty',{...extra,reason:plan?.reason||'No confirmed outside opponent'});
 const fightSafe=fight?.actorId===actor.id&&fresh(fight.at,limits?.fightMs)&&['idle','finished'].includes(fight.state);
 const energySafe=actor.energyKnown===true&&fresh(actor.energyAt,limits?.energyMs)&&Number.isFinite(actor.energy)&&actor.energy>=25;
 return result(!fightSafe?'fighting':!energySafe?'not-ready':'ready',{...extra,targetId:first.id,ff:first.ff,count:plan.queue.length,canOpen:fightSafe&&energySafe,reason:!fightSafe?'Fight state unconfirmed or active':!energySafe?'At least 25 energy must be confirmed':null});
}
function compactLayout(input){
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
module.exports={chainSaveModel,compactLayout};
