'use strict';
// Pure normalized evidence policy; no DOM, API, timers or persistence.
function combatHistory(input){
 const {now,actorId,evidence,limits}=input||{};
 const id=v=>Number.isSafeInteger(v)&&v>0;
 const fresh=(at,age)=>Number.isFinite(now)&&Number.isFinite(at)&&Number.isFinite(age)&&age>0&&at<=now&&now-at<=age;
 const unavailable={state:'unavailable',records:[],history:{},conflicts:[]};
 if(!id(actorId)||evidence?.verified!==true||evidence.actorId!==actorId||!fresh(evidence.at,limits?.historyMs)||!Array.isArray(evidence.records))return unavailable;
 const rows=new Map(),conflicts=new Set();let partial=evidence.complete!==true;
 for(const r of evidence.records){
  if(!id(r?.attackId)||!id(r.attackerId)||!id(r.defenderId)||r.attackerId===r.defenderId||!Number.isFinite(r.endedAt)||r.endedAt<=0||r.endedAt>evidence.at){partial=true;continue;}
  if(r.attackerId!==actorId&&r.defenderId!==actorId)continue;
  const raw=typeof r.result==='string'?r.result.trim().toLowerCase():'';
  const outcome=/^(attacked|mugged|hospitali[sz]ed)$/.test(raw)?'win':raw==='lost'?'loss':raw==='stalemate'?'draw':/^(escape|escaped|assist|assisted|interrupted|timeout|timed out)$/.test(raw)?'interrupted':'unknown';
  const row={attackId:r.attackId,actorId,targetId:r.attackerId===actorId?r.defenderId:r.attackerId,outgoing:r.attackerId===actorId,endedAt:r.endedAt,outcome,finish:outcome==='win'?raw:null};
  if(rows.has(r.attackId)){const old=rows.get(r.attackId);if(Object.keys(row).some(k=>old[k]!==row[k])){conflicts.add(r.attackId);partial=true;}}
  else rows.set(r.attackId,row);
  if(outcome==='unknown')partial=true;
 }
 const records=[...rows.values()].filter(r=>!conflicts.has(r.attackId)).sort((a,b)=>b.endedAt-a.endedAt||b.attackId-a.attackId);
 const history={};
 for(const r of records){
  if(!r.outgoing||!['win','loss'].includes(r.outcome)||history[r.targetId])continue;
  // Do not elevate an older win after contradictory or unknown later evidence.
  // A partial feed can show observed outcomes, but cannot assert latest verified history.
  if(partial)continue;
  history[r.targetId]={actorId,targetId:r.targetId,verified:true,at:evidence.at,lastResult:r.outcome,resultAt:r.endedAt,attackId:r.attackId};
 }
 return {state:partial?'partial':'complete',records,history,conflicts:[...conflicts]};
}
function reconcileCombatIntent(input){
 const {actorId,now,intent,history,link,waitMs}=input||{};
 const id=v=>Number.isSafeInteger(v)&&v>0;
 const blank=state=>({state,record:null,matchedIntent:null});
 if(!id(actorId)||intent?.actorId!==actorId||!id(intent.targetId)||intent.targetId===actorId||!(intent.warId==null||id(intent.warId))||intent.mode==='chain-save'&&!id(intent.warId)||!Number.isSafeInteger(intent.openedAt)||intent.openedAt<=0||!Number.isFinite(now)||intent.openedAt>now||!Number.isFinite(waitMs)||waitMs<=0||waitMs>3600000||!['war','chain','mug','overseas','retaliation','manual','chain-save'].includes(intent.mode))return blank('unavailable');
 if((history?.state==='complete'||history?.state==='partial')&&Array.isArray(history.records)){
  if(link?.verified===true&&link.source==='explicit-combat-id-link'&&link.actorId===actorId&&link.targetId===intent.targetId&&link.intentId===intent.id&&typeof intent.id==='string'&&!!intent.id&&link.warId===(intent.warId??null)&&id(link.attackId)&&Number.isSafeInteger(link.startedAt)&&link.startedAt>=intent.openedAt&&link.startedAt<=Math.min(now,intent.openedAt+waitMs)){
   const matches=history.records.filter(r=>r?.attackId===link.attackId);
   const r=matches[0];
   if(matches.length===1&&!history.conflicts?.includes(link.attackId)&&r.actorId===actorId&&r.outgoing===true&&r.targetId===intent.targetId&&Number.isSafeInteger(r.endedAt)&&r.endedAt>=link.startedAt&&r.endedAt<=intent.openedAt+waitMs&&r.endedAt<=now&&['win','loss','draw','interrupted'].includes(r.outcome))return {state:r.outcome,record:r,matchedIntent:{attackId:r.attackId,actorId,targetId:r.targetId,mode:intent.mode,warId:intent.warId??null}};
  }
 }
 // An opened page, elapsed time, or unlinked matching attack is never a loss or win.
 return blank(now-intent.openedAt>=waitMs?'unconfirmed':'pending');
}
function prepareCombatQueues(input){
 const {now,actor,combat,limits,targets}=input||{};
 const id=v=>Number.isSafeInteger(v)&&v>0;
 const fresh=(at,age)=>Number.isFinite(now)&&Number.isFinite(at)&&Number.isFinite(age)&&age>0&&at<=now&&now-at<=age;
 const navigationOnly=input?.navigationOnly===true&&!combat;
 if(!id(actor?.id)||!targets||typeof targets!=='object'||!navigationOnly&&(combat?.actorId!==actor.id||combat.verified!==true||!fresh(combat.at,limits?.fightMs)||!['active','finished','idle'].includes(combat.state)))return {state:'checking',targets:{},fight:null};
 if(['active','finished'].includes(combat?.state)&&(!id(combat.targetId)||combat.targetId===actor.id))return {state:'checking',targets:{},fight:null};
 const blocked=new Set(['active','finished'].includes(combat?.state)?[combat.targetId]:[]);
 const recent=new Map();
 for(const r of Array.isArray(input.recent)?input.recent:Array.isArray(combat?.recent)?combat.recent:[]){
  if(r?.actorId!==actor.id||r.verified!==true||!id(r.targetId)||!Number.isFinite(r.endedAt)||r.endedAt<=0||r.endedAt>now)continue;
  recent.set(r.targetId,Math.max(recent.get(r.targetId)||0,r.endedAt));
 }
 const out={};
 for(const mode of ['war','chain','mug','overseas','retaliation','manual']){
  if(!Array.isArray(targets[mode]))continue;
  out[mode]=targets[mode].filter(t=>id(t?.id)&&!blocked.has(t.id)&&(!recent.has(t.id)||(Number.isFinite(t.statusAt)&&t.statusAt>recent.get(t.id))));
 }
 if(navigationOnly)return {state:'navigation-only',targets:out,fight:null,navigationOnly:true};
 return {state:combat.state==='active'?'preparing':'ready',targets:out,fight:{actorId:actor.id,state:combat.state,at:combat.at,...(blocked.size?{targetId:combat.targetId}:{})}};
}
module.exports={combatHistory,reconcileCombatIntent,prepareCombatQueues};
