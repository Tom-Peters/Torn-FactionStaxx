'use strict';
// Disconnected controller; adapters supplied explicitly.
function createAttackController(d){
 const {mount,readSnapshot,buildPlan,topBarModel,chainSaveModel,presentation,compactLayout,skipRecommendation,skipDurationMs,verifyOpen,navigate,saveSkips,saveMode,openSettings,intentTracker,canFindOutside=()=>false,findOutside,savedOpponents,trustedActions=false,commandStrip=false,makeAbort=()=>new AbortController(),onStatus=()=>{}}=d;
 if([mount,readSnapshot,buildPlan,topBarModel,chainSaveModel,presentation,compactLayout,skipRecommendation,skipDurationMs,verifyOpen,navigate,saveSkips,saveMode,openSettings,makeAbort].some(f=>typeof f!=='function'))throw TypeError('Missing attack controller dependency');
 const needsSetup=label=>['FFS off','Wrong FFS key','FFS key error','FFS unverified'].includes(label);
 let hint=null,attempted=false,retryAt=0;
 let openResult=null,lookup=null,renderer=null,context=null,generation=0,pending=null,committed=false,destroyed=false;
 const id=v=>Number.isSafeInteger(v)&&v>0;
 const report=x=>{try{onStatus(x);}catch{}};
 function read(){if(!context||destroyed)return null;const s=readSnapshot();return s?.actor?.id===context.actorId&&s.pageToken===context.pageToken?s:null;}
 function model(s){
  const view=topBarModel(commandStrip===true?{...s,separateRetaliation:true}:s,buildPlan),chainSave=chainSaveModel(s,buildPlan),layout=compactLayout({...s.measurement,chainSave});
  if(commandStrip===true&&id(view.targetId)&&['chain','mug'].includes(view.queueMode)&&view.mode===view.queueMode){
   const target=s.targets?.[view.queueMode]?.find(t=>t.id===view.targetId);
   if(target?.levelKnown===true&&id(target.level)&&target.level<=100&&target.levelAt===target.statusAt&&
      target.activityKnown===true&&id(target.lastActionAt)&&target.lastActionAt<=target.activityAt&&target.activityAt<=s.now){
    const minutes=Math.floor((s.now-target.lastActionAt)/60000);
    view.preview={level:target.level,age:minutes<1?'<1m':minutes<60?minutes+'m':minutes<1440?Math.floor(minutes/60)+'h':Math.floor(minutes/1440)+'d'};
   }
  }
  const canSelectSaved=!pending&&!committed&&['chain','mug'].includes(view.mode)&&canFindOutside(view.mode)===true;
  const findNext=canSelectSaved&&!view.targetId;
  // A displayed ID can outlive the 15-second live profile. It is a
  // hint only. Require the same saved row and a new check on the tap.
  if(hint&&(hint.mode!==view.mode||s.now>=hint.until||hint.targetId===s.fight?.targetId||
     !savedOpponents?.contains(s.actor.id,hint.mode,hint.targetId)))hint=null;
  if(!pending&&!committed&&view.canOpen&&view.preview&&savedOpponents?.contains(s.actor.id,view.mode,view.targetId)){
   hint={targetId:view.targetId,mode:view.mode,until:s.actor.authorizationAt+60000};
  }
  if(openResult&&(openResult.mode!==view.mode||view.targetId&&openResult.target!==view.targetId||s.now>=openResult.until))openResult=null;
  if(pending?.opening){view.openStatus='Checking…';view.openBusy=true;}
  else if(openResult)view.openStatus=openResult.message;
  // Keep a manual search distinct from opening a target. No automatic
  // retry, and never carry a prior lookup message to a new page or mode.
  if(lookup&&(lookup.mode!==view.mode||view.targetId||s.now>=lookup.until))lookup=null;
  if(pending?.finding)view.lookup='Searching';
  else if(findNext&&lookup)view.lookup=!lookup.ok?lookup.label+(lookup.deadline?' '+Math.max(1,Math.ceil((lookup.deadline-s.now)/1000))+'s':''):s.diagnostics?.outsideNeedsFF?'FFS unverified':
   s.diagnostics?.ffDemand?.length?'Checking FF':'No match';
  if(findNext&&lookup?.label==='API budget'&&lookup.deadline>s.now)view.budgetWait=true;
  if(findNext&&needsSetup(view.lookup))view.ffSettings=true;
  if(findNext&&hint&&!lookup&&!openResult&&(s.navigationOnly||['idle','finished'].includes(s.fight?.state)))view.recheckId=hint.targetId;
  const findSave=!pending&&!committed&&!chainSave.targetId&&chainSave.state!=='hold'&&chainSave.visible===true&&canFindOutside('chain-save')===true;
  return {actorId:s.actor.id,view,chainSave,layout,canSelectSaved,...(findNext?{findNext:true}:{}),...(findSave?{findSave:true}:{}),...(commandStrip===true?{retaliation:view.retaliation??null}:{}),presentation:presentation({...s,view,layout:{availableNamePx:layout.showName?s.measurement?.namePx:0,measuredNamePx:s.measurement?.namePx}})};
 }
 function refresh(){if(!renderer||destroyed)return;try{const s=read();if(!s){renderer.render(null);return;}const m=model(s);if(pending||committed){if(pending?.mode)m.savingMode=pending.mode;m.view={...m.view,canOpen:false,canSkip:false};m.chainSave={...m.chainSave,canOpen:false,targetId:null};m.presentation={...m.presentation,canOpen:false};if(commandStrip===true)m.retaliation=null;}renderer.render(m);
   // Use only the existing foreground pulse. The automatic path can
   // dispatch Find. It cannot dispatch an Open or Settings action.
   if((!attempted||retryAt&&s.now>=retryAt)&&m.findNext&&!lookup&&!hint&&!openResult&&s.coreOutside&&trustedActions&&
      (s.navigationOnly||s.fight)&&renderer.canPrepare?.()&&savedOpponents?.canPrepare?.(m.actorId,m.view.mode)){
    const retry=!!retryAt;attempted=true;retryAt=0;
    void dispatch({kind:'find',automatic:true,retry,actorId:m.actorId,source:'next',mode:m.view.mode});
   }
  }catch{renderer.render(null);report('EVIDENCE_UNAVAILABLE');}}
 function invalidate(){hint=null;attempted=false;retryAt=0;openResult=null;lookup=null;generation++;const p=pending;pending=null;committed=false;if(p)p.abort.abort();}
 function detach(){invalidate();context=null;renderer?.destroy();renderer=null;}
 function attach(c,slot){
  if(destroyed)throw Error('Disposed');
  if(!id(c?.actorId)||typeof c.pageToken!=='string'||!c.pageToken||!slot)throw TypeError('Invalid context');
  if(!context||context.actorId!==c.actorId||context.pageToken!==c.pageToken||context.slot!==slot){detach();context={actorId:c.actorId,pageToken:c.pageToken,slot};try{renderer=mount(slot,dispatch);}catch(e){context=null;throw e;}}
  refresh();
 }
 function selected(s,a){
  const m=model(s);if(!m.presentation.visible||m.layout?.placement==='hidden')return null;
  if(a.source==='chain-save'){if(a.mode!=='chain-save'||m.chainSave.visible!==true||m.chainSave.targetId!==a.targetId)return null;return {view:{...m.chainSave,queueMode:'chain-save',canSkip:true},warId:s.war?.id??null};}
  if(a.source==='next'&&commandStrip===true&&a.mode==='retaliation'&&a.kind==='open'&&m.retaliation?.targetId===a.targetId&&m.retaliation.canOpen===true)return {view:m.retaliation,warId:s.war?.active===true?s.war.id:null};
  if(a.source!=='next'||m.view.queueMode!==a.mode||m.view.targetId!==a.targetId)return null;
  return {view:m.view,warId:s.war?.active===true?s.war.id:null};
 }
 function ready(s,c){const a=s.actor,age=s.limits?.energyMs;if(commandStrip&&c?.view.canOpen&&c.warId===null&&['chain','mug'].includes(c.view.queueMode))return true;return c?.view.canOpen===true&&a.energyKnown===true&&Number.isFinite(a.energy)&&a.energy>=25&&Number.isFinite(s.now)&&Number.isFinite(a.energyAt)&&Number.isFinite(age)&&age>0&&a.energyAt<=s.now&&s.now-a.energyAt<=age;}
 async function dispatch(a){
  if(destroyed||!context||pending||committed||a?.actorId!==context.actorId)return false;
  let op=null;openResult=null;
  const current=()=>op&&pending===op&&generation===op.generation&&!destroyed&&!op.abort.signal.aborted;
  try{
   const s=read();if(!s)return false;const m=model(s);if(!m.presentation.visible||m.layout?.placement==='hidden')return false;
   if(a.kind==='mode'){hint=null;attempted=false;retryAt=0;if(!m.presentation.dropdown?.modes?.some(x=>x.id===a.mode))return false;op={generation,abort:makeAbort(),mode:a.mode};pending=op;refresh();if(!current())return false;const saved=await saveMode({actorId:a.actorId,mode:a.mode,...(trustedActions===true?{signal:op.abort.signal}:{})});if(!current())return false;if(saved===false){report('MODE_SAVE_FAILED');return false;}return true;}
   if(a.kind==='settings'){return openSettings({actorId:a.actorId})!==false;}
   if(a.kind==='find'){
    const expected=a.source==='chain-save'?'chain-save':m.view.mode;
    if(typeof findOutside!=='function'||a.mode!==expected||!(a.source==='chain-save'?m.findSave:a.source==='next'&&(m.findNext||id(a.savedId)&&m.canSelectSaved)))return false;
    if(a.source==='next'&&m.view.budgetWait&&!id(a.savedId))return false;
    if(a.source==='next'){attempted=true;hint=null;retryAt=0;}
    if(a.source==='next'&&m.view.ffSettings){
     if(a.automatic)return false;
     lookup=null;
     return openSettings({actorId:a.actorId,tab:'ffscouter'})!==false;
    }
    op={generation,abort:makeAbort(),finding:a.source==='next'};pending=op;refresh();
    if(!current())return false;
    let label='Retry later',deadline=0;
    const notice=(message,at)=>{label=message;deadline=Number.isSafeInteger(at)?at:0;};
    const found=await findOutside({actorId:a.actorId,mode:a.mode,source:a.source,pageToken:context.pageToken,signal:op.abort.signal,notice,...(a.automatic?{automatic:true,excludeId:s.fight?.targetId}:{}),...(a.savedId!==undefined?{savedId:a.savedId}:{})});
    if(!current())return false;
    const setup=!found&&needsSetup(label);
    if(a.automatic&&label==='API budget'){
     // At most one extra offer, only when the local allowance reopens.
     // A user action can still use its separately protected slot.
     if(!a.retry&&deadline>s.now)retryAt=deadline;
    }else if(op.finding)lookup={mode:a.mode,ok:found===true,label,deadline,until:setup?Infinity:!found&&deadline?deadline:(read()?.now??s.now)+15000};
    report(found===true?'OUTSIDE_LOOKUP_COMPLETE':'OUTSIDE_LOOKUP_UNAVAILABLE');return found===true;
   }
   if(a.kind==='recheck'){
    if(!id(a.targetId)||a.source!=='next'||m.view.recheckId!==a.targetId||a.mode!==m.view.mode||!m.findNext)return false;
    hint=null;attempted=true;
    op={generation,abort:makeAbort(),opening:true};pending=op;refresh();
    let message='Target changed';
    const found=await findOutside({actorId:a.actorId,mode:a.mode,source:'next',pageToken:context.pageToken,
     signal:op.abort.signal,savedId:a.targetId,notice:label=>{message=label;}});
    if(!current())return false;
    const latest=read(),again=latest&&selected(latest,a);
    if(!found||!latest||!ready(latest,again)){
     openResult={target:a.targetId,mode:a.mode,message:found?'Target changed':message,until:s.now+15000};
     return false;
    }
    // Continue the same trusted tap only for this verified player.
    pending=null;
    return dispatch({...a,kind:'open'});
   }
   if(!id(a.targetId)||!['open','skip'].includes(a.kind))return false;
   const choice=selected(s,a);if(!choice){report('TARGET_CHANGED');refresh();return false;}
   if(a.kind==='skip'){hint=null;attempted=false;retryAt=0;const duration=skipDurationMs(s.preferences?.skipMinutes);if(!choice.view.canSkip||duration===null)return false;const saved=saveSkips({actorId:a.actorId,skips:skipRecommendation(s,choice.view,duration)});refresh();return saved!==false;}
   if(!ready(s,choice)){report('NOT_READY');refresh();return false;}
   const opening=a.source==='next'&&['chain','mug'].includes(a.mode);
   op={generation,abort:makeAbort(),opening};pending=op;refresh();
   const failed=reason=>{
    if(!opening||!current()||reason==='cancelled')return;
    const messages={conflict:'Target changed',busy:'Server busy',denied:'Access denied',offline:'Server offline',budget:'API budget',claim:'Not reserved',expired:'Check expired',open:'Open failed'};
    openResult={target:a.targetId,mode:a.mode,message:Object.hasOwn(messages,reason)?messages[reason]:'Check failed',until:(read()?.now??s.now)+15000};
   };
   if(!current())return false;
   const request=Object.freeze({actorId:a.actorId,targetId:a.targetId,source:a.source,mode:a.mode,warId:choice.warId,pageToken:context.pageToken,...(choice.view.navigationOnly===true?{navigationOnly:true}:{})});
   const proof=await verifyOpen({...request,signal:op.abort.signal});
   if(!current())return false;
   const latest=read(),again=latest&&selected(latest,a);
   if(!latest||!again||again.warId!==request.warId||!!again.view.navigationOnly!==!!request.navigationOnly||!!proof?.navigationOnly!==!!request.navigationOnly||!ready(latest,again)||proof?.allowed!==true||['actorId','targetId','source','mode','warId','pageToken'].some(k=>proof[k]!==request[k])){failed(proof?.reason||'expired');report('RECHECK_DENIED');return false;}
   let intentId=null;
   try{intentId=intentTracker?.prepare(request)||null;}catch{report('INTENT_UNAVAILABLE');}
   let navigated=false;
   try{
    // Intent preparation may synchronously change native state or retire the
    // page. Recheck the exact selection after that boundary, without polling.
    if(!current())return false;
    const final=read(),selection=final&&selected(final,a);
    if(!current()||!final||!selection||selection.warId!==request.warId||!!selection.view.navigationOnly!==!!request.navigationOnly||!ready(final,selection)){failed('expired');report('RECHECK_DENIED');return false;}
    committed=true;
    navigated=navigate(request)===true;
   }finally{if(intentId){try{if(navigated)intentTracker.markDispatched(intentId);else intentTracker.cancel(intentId);}catch{report('INTENT_UNAVAILABLE');}}}
   if(!navigated){committed=false;failed('open');report('NAVIGATION_FAILED');return false;}
   report('NAVIGATION_DISPATCHED');return true;
  }catch{if(!op||current()){committed=false;report('ACTION_FAILED');}return false;}
  finally{if(op&&pending===op){pending=null;refresh();}}
 }
 return {attach,refresh,detach,dispatch,destroy(){if(destroyed)return;detach();destroyed=true;}};
}
module.exports={createAttackController};
