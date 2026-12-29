'use strict';
// Native host action adapter. It opens only the game's ordinary attack page
// after explicit controller verification. No automatic attack or finish action.
const {createAttackPreferencePolicy}=require('./preferences.cjs');
const {adaptExistingFS}=require('./fs-adapter.cjs');
const {outsideTargetEligibility,outsideDifficulty,phaseWindow}=require('./discovery.cjs');
const modes=['war','chain','mug','overseas','retaliation','manual','chain-save'];
const id=n=>Number.isSafeInteger(n)&&n>0&&n<=9999999999;
const fresh=(at,now,age)=>Number.isSafeInteger(at)&&at>0&&at<=now&&Number.isFinite(age)&&age>0&&now-at<=age;
const actionKeys=['actorId','targetId','source','mode','warId','pageToken'];
const sameAction=(a,b)=>!!a&&!!b&&actionKeys.every(k=>a[k]===b[k])&&!!a.navigationOnly===!!b.navigationOnly;
const sameScope=(a,b)=>!!a&&!!b&&['actorId','epoch','pageToken','auth','revision','warId','warGeneration'].every(k=>a[k]===b[k]);
function createNativeAttackActions({runtime,isAdmitted,isHostAvailable,readNative,helpers,openAttackPage,openCombatSettings,recheckPhase,confirmNavigation=()=>false}={}){
 if([runtime?.current,runtime?.snapshot,runtime?.request,runtime?.acceptPreferences,isAdmitted,isHostAvailable,readNative,openAttackPage,openCombatSettings].some(f=>typeof f!=='function'))throw TypeError('Native action dependencies required');
 const policy=createAttackPreferencePolicy();
 let closed=false,proof=null,write=null,skips=[],skipOwner=null;
 function current(){
  if(closed)return null;
  try{
   const s=runtime.current(),r=runtime.snapshot();
   if(!s||!r||isAdmitted()!==true||s.foreground!==true||isHostAvailable(s)!==true||!id(s.actorId)||typeof s.epoch!=='string'||!s.epoch||typeof s.pageToken!=='string'||!s.pageToken||typeof s.auth!=='string'||!/^[a-f0-9]{64}$/.test(s.auth)||!Number.isSafeInteger(s.now)||!fresh(s.authorizationAt,s.now,60000)||r.actorId!==s.actorId||r.epoch!==s.epoch||r.pageToken!==s.pageToken)return null;
   const record=policy.record(r.preferenceRecord,s.actorId),pref=policy.runtime(record.values);
   if(pref.enabled!==true||pref.showTopBar!==true)return null;
   return {...s,revision:record.revision,record,pref,leadership:r.leadership};
  }catch{return null;}
 }
 function ready(s,a){
  try{
   if(!s||a?.actorId!==s.actorId||a.pageToken!==s.pageToken||!id(a.targetId)||a.targetId===s.actorId||!modes.includes(a.mode)||a.source!==(a.mode==='chain-save'?'chain-save':'next')||a.signal?.aborted===true)return false;
   const n=readNative(s),l=n?.limits,evaluated=current();
   if(!sameScope(s,evaluated)||evaluated.now<s.now)return false;
   s=evaluated;
   if(!n||n.actorId!==s.actorId||n.pageToken!==s.pageToken||n.epoch!==s.epoch||n.session?.id!==s.actorId||n.session?.token!==s.auth||n.session.expires<=s.now||n.scope?.actorId!==s.actorId||n.scope.permitted!==true||n.scope.consent!==true||!fresh(n.scope.at,s.now,l?.authorizationMs)||n.location?.actorId!==s.actorId||n.location.verified!==true||n.location.travelling!==false||n.location.availability!=='ready'||!fresh(n.location.at,s.now,l.locationMs))return false;
   const out=adaptExistingFS({...n,now:s.now,session:{authenticated:true,expires:n.session.expires}},helpers),actor=out.actor,war=out.war,fight=out.combat;
   const manualOnly=a.navigationOnly===true&&n.navigationOnly===true&&!n.combat&&!fight&&a.mode!=='retaliation';
   const confirmed=a.navigationOnly!==true&&fight?.actorId===s.actorId&&['idle','finished'].includes(fight.state)&&fresh(fight.at,s.now,l.fightMs)&&(fight.state!=='finished'||id(fight.targetId)&&fight.targetId!==s.actorId&&fight.targetId!==a.targetId);
   // A Chain or Mug page link spends no energy. Other actions retain
   // their existing energy and confirmation requirements.
   const outside=war?.active===false&&['chain','mug'].includes(a.mode);
   if(out.state!=='available'||actor?.id!==s.actorId||!outside&&(actor.energyKnown!==true||actor.energy<25||!fresh(actor.energyAt,s.now,l.energyMs))||(!manualOnly&&!confirmed)||!war||!fresh(war.at,s.now,phaseWindow(war,a.mode,l,s.now))||(war.active?war.id:null)!==a.warId)return false;
   if(war.active&&war.order!=='attack'||!war.active&&['war','chain-save'].includes(a.mode)||war.active&&!['war','retaliation','chain-save'].includes(a.mode))return false;
   if(a.mode==='chain-save'){
    const lead=s.leadership,c=out.chain;
    if(s.pref.chainSave.enabled!==true||!c?.active||c.endsAt<=s.now||lead?.verified!==true||lead.warId!==war.id||lead.mode!=='always'||!fresh(lead.at,s.now,l.orderMs))return false;
   }
   if(!war.active&&a.mode!=='retaliation'&&s.pref.preferredMode!==a.mode)return false;
   const mode=a.mode==='chain-save'?'chain':a.mode,feed=out.feeds?.[mode],ff=out.ffCache;
   if(feed?.verified!==true||feed.actorId!==s.actorId||!fresh(feed.at,s.now,l.discoveryMs)||!Array.isArray(feed.rows)||ff?.verified!==true||ff.actorId!==s.actorId||ff.keyOwnerId!==s.actorId||!(ff.rows instanceof Map))return false;
   const rows=feed.rows.filter(r=>r?.id===a.targetId);if(rows.length!==1)return false;
   const t=rows[0],f=ff.rows.get(t.id),p=a.mode==='chain-save'?s.pref.chainSave:s.pref.modes[mode],difficulty=outsideDifficulty(t,f,s.now,l);
   if(t.relationship!=='opponent'||t.excluded!==false||t.status!=='ready'||t.location!==actor.location||!fresh(t.statusAt,s.now,l.statusMs)||!fresh(t.relationshipAt,s.now,l.relationshipMs)||t.reservation?.blocked!==false||!fresh(t.reservation.at,s.now,l.reservationMs)||!['hard','standard'].includes(difficulty)||difficulty==='hard'&&p.allowHard!==true||outsideTargetEligibility({mode:a.mode,target:t,now:s.now,limits:l,preferences:s.pref})||!f||!fresh(f.at,s.now,l.ffMs)||!Number.isFinite(f.ff)||f.ff<p.minFF||f.ff>p.maxFF||Number.isFinite(f.updatedAt)&&!fresh(f.updatedAt,s.now,l.ffSourceMs))return false;
   if(a.mode==='retaliation'&&(!Number.isFinite(t.retaliationUntil)||t.retaliationUntil<=s.now))return false;
   if(a.mode==='war'&&(t.warEligible!==true||t.warId!==war.id))return false;
   if(a.mode==='overseas'&&actor.location==='Torn')return false;
   return sameScope(s,current());
  }catch{return false;}
 }
 function readSkips(){
  const s=current();if(!s){skips=[];skipOwner=null;return [];}
  const key=JSON.stringify([s.actorId,s.epoch,s.auth]);
  if(skipOwner!==key){skipOwner=key;skips=[];}
  skips=skips.filter(r=>r.until>s.now);
  return skips.map(r=>({...r}));
 }
 function saveSkips(a){
  const s=current();if(!s||a?.actorId!==s.actorId||!Array.isArray(a.skips)||a.skips.length>50)return false;
  readSkips();const seen=new Set(),rows=[];
  for(const r of a.skips){
   if(r?.actorId!==s.actorId||!id(r.targetId)||r.targetId===s.actorId||!modes.includes(r.mode)||!Number.isSafeInteger(r.until)||r.until<=s.now||r.until>s.now+86400000)return false;
   const key=r.mode+':'+r.targetId;if(seen.has(key))return false;seen.add(key);rows.push({actorId:s.actorId,mode:r.mode,targetId:r.targetId,until:r.until});
  }
  if(!sameScope(s,current()))return false;skips=rows;return true;
 }
 async function saveMode(a){
  const s=current();if(!s||a?.actorId!==s.actorId||!modes.slice(0,-1).includes(a.mode)||write)return false;
  if(s.pref.preferredMode===a.mode){
   // Reselecting a mode never saves preferences or opens a target.
   if(a.signal?.aborted===false&&typeof recheckPhase==='function')recheckPhase(s);
   return true;
  }
  const op={};write=op;const live=()=>write===op&&a.signal?.aborted!==true&&sameScope(s,current());
  try{
   if(!live())return false;
   const raw=await runtime.request('attack-preferences','PUT',s.auth,{version:1,expectedRevision:s.revision,patch:{preferredMode:a.mode}},live);
   if(!live())return false;
   const record=policy.record(raw,s.actorId);
   if(record.revision!==s.revision+1||record.values.preferredMode!==a.mode)return false;
   const now=current()?.now;if(!Number.isSafeInteger(now)||!live())return false;
   return runtime.acceptPreferences(record,now)===true;
  }catch{return false;}
  finally{if(write===op)write=null;}
 }
 async function verifyOpen(a,reserve,renew){
  proof=null;const s=current();if(!ready(s,a))return {allowed:false};
  let after=s;
  if(a.navigationOnly===true){
   if(!['chain','mug'].includes(a.mode))try{if(confirmNavigation(a.targetId)!==true)return {allowed:false,reason:'cancelled'};}catch{return {allowed:false};}
   after=current();
   if(!sameScope(s,after)||a.signal?.aborted||after.now<s.now)return {allowed:false};
   if(renew){
    const reason=await renew();
    if(reason)return {allowed:false,reason};
    after=current();
   }
   if(!sameScope(s,after)||!ready(after,a))return {allowed:false};
  }
  // The short, one-use navigation proof starts only after the reservation.
  // Repeat every native check after the asynchronous boundary.
  if(reserve){
   if(!await reserve())return {allowed:false,reason:'claim'};
   after=current();
   if(!sameScope(s,after)||after.now<s.now||!ready(after,a))return {allowed:false};
  }
  const selection={...Object.fromEntries(actionKeys.map(k=>[k,a[k]])),...(a.navigationOnly===true?{navigationOnly:true}:{})};
  proof={scope:after,selection,signal:a.signal,at:after.now};
  return {...selection,allowed:true};
 }
 function navigate(a){
  const p=proof;proof=null;const s=current();
  if(!p||!sameScope(p.scope,s)||!sameAction(p.selection,a)||!fresh(p.at,s.now,5000)||p.signal?.aborted===true||!ready(s,a))return false;
  // Exactly one canonical relative Torn URL for the selected numeric ID.
  try{return openAttackPage('/loader.php?sid=attack&user2ID='+a.targetId)===true;}catch{return false;}
 }
 function openSettings(a){
  const s=current();if(!s||a?.actorId!==s.actorId||!sameScope(s,current()))return false;
  try{return openCombatSettings(a.tab==='ffscouter'?'ffscouter':'attack')===true;}catch{return false;}
 }
 return Object.freeze({verifyOpen,navigate,saveMode,saveSkips,readSkips,openSettings,close(){closed=true;proof=null;write=null;skips=[];skipOwner=null;}});
}
module.exports={createNativeAttackActions};
