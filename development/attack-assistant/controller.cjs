'use strict';
// Disconnected controller; adapters supplied explicitly.
function createAttackController(d){
 const {mount,readSnapshot,buildPlan,topBarModel,chainSaveModel,presentation,compactLayout,skipRecommendation,skipDurationMs,verifyOpen,navigate,saveSkips,saveMode,openSettings,intentTracker,canFindOutside=()=>false,findOutside,savedOpponents,trustedActions=false,commandStrip=false,makeAbort=()=>new AbortController(),onStatus=()=>{}}=d;
 if([mount,readSnapshot,buildPlan,topBarModel,chainSaveModel,presentation,compactLayout,skipRecommendation,skipDurationMs,verifyOpen,navigate,saveSkips,saveMode,openSettings,makeAbort].some(f=>typeof f!=='function'))throw TypeError('Missing attack controller dependency');
 const needsSetup=label=>['FFS off','Wrong FFS key','FFS key error','FFS unverified'].includes(label);
 let undo=null;
 let warming=null,warmAfter=0,omit=null;
 let hint=null,attempted=false,retryAt=0,batch=0;
 let openResult=null,lookup=null,renderer=null,context=null,generation=0,pending=null,committed=false,destroyed=false;
 const id=v=>Number.isSafeInteger(v)&&v>0;
 const report=x=>{try{onStatus(x);}catch{}};
 function read(){if(!context||destroyed)return null;const s=readSnapshot();return s?.actor?.id===context.actorId&&s.pageToken===context.pageToken?s:null;}
 function chainRemaining(s){
  const c=s.chain;
  if(c?.active===true&&c.actorId===s.actor.id&&c.at<=s.now&&s.now-c.at<s.limits?.chainMs&&
   Number.isSafeInteger(c.endsAt)&&c.endsAt>s.now)return (c.endsAt-s.now)/1000;
  try{
   const n=savedOpponents?.nativeChain?.(s.now);
   return n?.source==='native'&&n.count>0&&n.cooldown===0&&Number.isFinite(n.remaining)&&n.remaining>0?n.remaining:null;
  }catch{return false;}
 }
 function model(s){
  const view=topBarModel(commandStrip===true?{...s,separateRetaliation:true}:s,buildPlan),chainSave=chainSaveModel(s,buildPlan),layout=compactLayout({...s.measurement,chainSave});
  const war=commandStrip&&trustedActions&&s.coreOutside?savedOpponents?.warQueue?.view(s.actor.id,s.skips):null;
  if(commandStrip&&trustedActions&&s.coreOutside)view.budget=savedOpponents?.budget?.(s.now);
  if(war){
   const t=war.target;
   if(war.mode==='war'){
    const r=war.retal;
    view.lineup=war.ready.length?war.ready.slice(0,3):t?[t]:[];
    view.retaliation=r?{targetId:r.id,war:war.war,queueMode:'retaliation',canOpen:true,ff:r.ff,remaining:r.remaining,name:r.name}:null;
   }
   Object.assign(view,{warInfo:war,mode:war.mode,queueMode:war.mode,targetId:t?.id??null,
    canOpen:!!t&&war.safe,canSkip:!!t&&!t.until&&(war.preview?war.canVisit:war.safe||war.active),count:war.ready.length,ff:t?.ff??null,
    state:war.active?'fighting':t&&war.safe?'ready':'checking',reason:war.preview&&t?'Open attack page manually':t?'Torn checks availability':war.reason});
  }
  if(commandStrip===true&&id(view.targetId)&&['chain','mug'].includes(view.queueMode)&&view.mode===view.queueMode){
   const target=s.targets?.[view.queueMode]?.find(t=>t.id===view.targetId);
   if(target?.levelKnown===true&&id(target.level)&&target.level<=100&&target.levelAt===target.statusAt&&
      target.activityKnown===true&&id(target.lastActionAt)&&target.lastActionAt<=target.activityAt&&target.activityAt<=s.now){
    const minutes=Math.floor((s.now-target.lastActionAt)/60000);
    view.preview={...(target.name?{name:target.name}:{}),...(target.lastActionStatus?{lastActionStatus:target.lastActionStatus}:{}),level:target.level,age:minutes<1?'<1m':minutes<60?minutes+'m':minutes<1440?Math.floor(minutes/60)+'h':Math.floor(minutes/1440)+'d'};
   }
  }
  if(commandStrip&&trustedActions&&s.coreOutside&&(s.war?.active===false||war)&&['chain','mug'].includes(view.mode)){
   view.queueSort=savedOpponents?.priority?.(s.actor.id,view.mode);
   const left=view.mode==='chain'?chainRemaining(s):null;
   view.timer=view.mode==='chain'?savedOpponents?.timer?.(s.actor.id)??60:null;
   view.remaining=left?Math.ceil(left):null;
   view.urgent=!!left&&left<view.timer;
   if(view.mode==='mug')view.hours=savedOpponents?.activeHours?.(s.actor.id);
   view.stars=savedOpponents?.stars?.(s.actor.id,view.mode);
   const list=savedOpponents?.queue?.(s.actor.id,view.mode,s.skips,s.fight?.targetId,undefined,view.urgent);
   view.queueReport=savedOpponents?.report?.(s.actor.id,view.mode);
   const first=list?.[0];
   if(first){
    hint=null;
    const fight=s.fight;
    const ready=!fight?s.navigationOnly===true:fight.actorId===s.actor.id&&fight.at<=s.now&&
     s.now-fight.at<=s.limits.fightMs&&['idle','finished'].includes(fight.state);
    Object.assign(view,{queued:true,lineup:list.slice(0,3),per25:first.per25,targetId:first.id,queueMode:view.mode,count:list.length,ff:first.value,
     preview:{level:first.level,age:first.activity||(first.days?first.days+'d':'<1d')},canSkip:true,canOpen:ready,
     state:ready?'ready':fight?.state==='active'?'fighting':'checking',reason:'Torn checks availability'});
   }
  }
  if(commandStrip&&trustedActions&&savedOpponents?.results&&['war','chain','mug'].includes(view.mode)){
   view.myStats=savedOpponents.myStats?.(s.actor.id,s.now);
   const {hours,days,cooling,previous,matchup}=savedOpponents.results.policy(s.actor.id,s.now);
   // A fast queue can precede history ranking. Use existing personal results
   // for the display only, without changing ordering or issuing a read.
   if(view.mode!=='war'&&view.lineup?.length){
    view.lineup=view.lineup.map(r=>{
     const sample=matchup?.(r.id);
     const row={...r,beaten:r.regular||r.win===true||r.wins>0||sample?.wins>0};
     if(Number.isFinite(row.chance))return row;
     if(!sample||sample.wins+sample.losses<3){
      const peer=row.similar;
      return peer?{...row,chance:peer.chance,fightsSeen:peer.wins+peer.losses,viaFF:true}:row;
     }
     const {wins,losses}=sample,total=wins+losses;
     if(!Number.isSafeInteger(total)||total<3)return row;
     return {...row,chance:Math.max(1,Math.min(99,Math.round(100*(wins+1)/(total+2)))),wins,fightsSeen:total};
    });
   }
   view.resultOptions={hours,days};
   if(!view.queued&&view.mode!=='war'&&id(view.targetId)&&((view.mode==='mug'&&cooling(view.targetId))||
      (previous(view.targetId)&&!s.preferences?.modes?.[view.mode]?.allowRecentLoss))){
    Object.assign(view,{targetId:null,count:0,canOpen:false,canSkip:false,state:'empty',preview:null});
   }
  }
  const canSelectSaved=!pending&&!committed&&['chain','mug'].includes(view.mode)&&
   (canFindOutside(view.mode)===true||!!hint&&hint.mode===view.mode&&savedOpponents?.canPrepare?.(s.actor.id,view.mode)===true);
  const findNext=canSelectSaved&&!view.targetId;
  // Keep the display separate from eligibility. A cached preview can
  // identify the same saved player, never satisfy selected() or ready().
  if(hint&&(hint.mode!==view.mode||!savedOpponents?.sameViewer?.(hint.viewer)||s.now>=hint.until||hint.targetId===s.fight?.targetId||
     !savedOpponents?.contains(s.actor.id,hint.mode,hint.targetId)))hint=null;
  if(!view.queued&&!pending&&!committed&&view.preview&&savedOpponents?.viewer?.()&&savedOpponents?.contains(s.actor.id,view.mode,view.targetId)){
   const row=s.targets[view.mode].find(t=>t.id===view.targetId);
   hint={targetId:view.targetId,mode:view.mode,until:s.actor.authorizationAt+60000,
    preview:view.preview,ff:view.ff,at:row.statusAt,viewer:savedOpponents.viewer()};
   omit=null;
  }
  if(openResult&&(openResult.mode!==view.mode||view.targetId&&openResult.target!==view.targetId||s.now>=openResult.until))openResult=null;
  if(pending?.opening){view.openStatus='Checking…';view.openBusy=true;}
  else if(openResult)view.openStatus=openResult.message;
  if(undo){
   const entry=s.skips?.find(r=>r.actorId===s.actor.id&&r.mode===undo.mode&&r.targetId===undo.id&&r.until===undo.until);
   if(!entry||entry.until<=s.now||s.pageToken!==undo.page||s.now<undo.at)undo=null;
   else if(view.mode===undo.mode&&(view.mode!=='war'||war?.war===undo.war&&!!war.preview===undo.matched))
    view.undo={id:undo.id,quick:s.now-undo.at<5000};
  }
  // Never carry a lookup message to a new page or mode.
  if(lookup&&(lookup.mode!==view.mode||view.targetId||s.now>=lookup.until))lookup=null;
  if(pending?.finding)view.lookup='Searching';
  else if(findNext&&lookup)view.lookup=!lookup.ok?lookup.label+(lookup.deadline?' '+Math.max(1,Math.ceil((lookup.deadline-s.now)/1000))+'s':''):s.diagnostics?.outsideNeedsFF?'FFS unverified':
   s.diagnostics?.ffDemand?.length?'Checking FF':'No match';
  if(findNext&&lookup?.label==='API budget'&&lookup.deadline>s.now)view.budgetWait=true;
  if(findNext&&needsSetup(view.lookup))view.ffSettings=true;
  if(findNext&&hint&&!lookup&&!openResult&&(s.navigationOnly||['idle','finished'].includes(s.fight?.state))){
   view.recheckId=hint.targetId;
   view.savedPreview=hint;
  }
  const findSave=!pending&&!committed&&!chainSave.targetId&&chainSave.state!=='hold'&&chainSave.visible===true&&canFindOutside('chain-save')===true;
  return {actorId:s.actor.id,view,chainSave,layout,canSelectSaved,...(findNext?{findNext:true}:{}),...(findSave?{findSave:true}:{}),...(commandStrip===true?{retaliation:view.retaliation??null}:{}),presentation:presentation({...s,view,layout:{availableNamePx:layout.showName?s.measurement?.namePx:0,measuredNamePx:s.measurement?.namePx}})};
 }
 // Renew only the displayed saved ID. Core can return the original
 // observation for its entire 15s lifetime. Prepare location first, then
 // request the profile once it can actually be replaced.
 function maintain(s,m){
  if(!hint||warming||pending||committed||lookup||openResult||s.now<warmAfter||
     !s.coreOutside||!trustedActions||!(s.navigationOnly||s.fight)||
     !renderer.canPrepare?.()||!savedOpponents?.canPrepare?.(m.actorId,hint.mode))return;
  const profileDue=!m.view.targetId||s.now-hint.at>15000;
  if(!profileDue&&s.now-s.actor.locationAt<12000)return;
  const {mode,targetId}=hint,op={abort:makeAbort(),mode,targetId,generation};
  warming=op;
  let deadline=0,label='';
  const notice=(message,at)=>{label=message;deadline=Number.isSafeInteger(at)?at:0;};
  op.task=(async()=>{
   let found=false;
   try{
    found=await findOutside({actorId:m.actorId,mode,source:'next',pageToken:context.pageToken,
     signal:op.abort.signal,savedId:targetId,automatic:true,locationOnly:!profileDue,notice});
   }catch{}
   if(warming!==op||generation!==op.generation||op.abort.signal.aborted)return false;
   warming=null;
   const latest=read();
   if(!latest)return false;
   const next=model(latest).view;
   if(!found){
    // A saturated provider must never cause a request on every header tick.
    warmAfter=deadline>latest.now?deadline:latest.now+60000;
    if(needsSetup(label)||/^Core (401|403)$/.test(label)||['In hospital','Abroad','Travelling','In jail','Status unknown'].includes(label)){
     hint=null;lookup={mode,ok:false,label,until:needsSetup(label)?Infinity:latest.now+60000};
    }
   }else if(profileDue&&next.targetId!==targetId&&hint?.targetId===targetId){
    // An empty or excluded result may prepare a different suggestion,
    // but a tap on the old row never follows that replacement.
    hint=null;omit=targetId;retryAt=latest.now+10000;
   }else warmAfter=latest.now+500;
   refresh();
   return found&&next.targetId===targetId;
  })().catch(()=>{if(warming===op)warming=null;report('EVIDENCE_UNAVAILABLE');return false;});
 }
 function refresh(){if(!renderer||destroyed)return;try{const s=read();if(!s){renderer.render(null);return;}const m=model(s);if(pending||committed){if(pending?.mode)m.savingMode=pending.mode;m.view={...m.view,canOpen:false,canSkip:false};m.chainSave={...m.chainSave,canOpen:false,targetId:null};m.presentation={...m.presentation,canOpen:false};if(commandStrip===true)m.retaliation=null;}renderer.render(m);
   const latest=savedOpponents?.batch?.();
   if(latest&&latest!==batch){
    batch=latest;attempted=false;
   }
   maintain(s,m);
   // Use only the existing foreground pulse. The automatic path can
   // dispatch Find. It cannot dispatch an Open or Settings action.
   if(!warming&&(!attempted||retryAt&&s.now>=retryAt)&&m.findNext&&!lookup&&!hint&&!openResult&&s.coreOutside&&trustedActions&&
      (s.navigationOnly||s.fight||savedOpponents?.total?.(m.actorId,m.view.mode)>0)&&renderer.canPrepare?.()&&savedOpponents?.canPrepare?.(m.actorId,m.view.mode)){
    const retry=!!retryAt;attempted=true;retryAt=0;
    void dispatch({kind:'find',automatic:true,retry,actorId:m.actorId,source:'next',mode:m.view.mode});
   }
  }catch{renderer.render(null);report('EVIDENCE_UNAVAILABLE');}}
 function stopWarm(){warming?.abort.abort();warming=null;warmAfter=0;omit=null;}
 function invalidate(){stopWarm();hint=null;attempted=false;retryAt=0;openResult=null;lookup=null;generation++;const p=pending;pending=null;committed=false;if(p)p.abort.abort();}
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
  // Join an in-flight renewal on a trusted tap. Never queue a gesture
  // across a page change or transfer it to a different suggestion.
  if(warming&&a.source==='next'&&['open','recheck'].includes(a.kind)&&
     a.mode===warming.mode&&a.targetId===warming.targetId){
   const job=warming;
   if(job.joined)return false;
   job.joined=true;
   if(!await job.task||job.generation!==generation||job.abort.signal.aborted||pending||committed)return false;
   a={...a,kind:'open'};
  }
  let op=null;openResult=null;
  const current=()=>op&&pending===op&&generation===op.generation&&!destroyed&&!op.abort.signal.aborted;
  try{
   const s=read();if(!s)return false;const m=model(s);if(!m.presentation.visible||m.layout?.placement==='hidden')return false;
   const war=m.view.warInfo;
   if(a.kind==='star'&&a.mode===m.view.mode&&m.view.stars){
    if(!a.remove&&(!m.view.queued||m.view.targetId!==a.targetId))return false;
    const ok=savedOpponents.star(a.actorId,a.mode,a.targetId,a.remove===true);
    refresh();return ok;
   }
   if(a.kind==='mug-hours'&&a.mode==='mug'&&m.view.mode==='mug'&&m.view.queueSort){
    const value=savedOpponents.activeHours(a.actorId,true);refresh();return value!==null;
   }
   if(a.kind==='chain-timer'&&a.mode==='chain'&&m.view.mode==='chain'&&m.view.queueSort){
    const value=savedOpponents.timer(a.actorId,true);refresh();return value!==null;
   }
   if(a.kind==='queue-sort'&&a.mode===m.view.mode&&m.view.queueSort){
    const ok=savedOpponents.priority(a.actorId,a.mode,true);
    refresh();return !!ok;
   }
   if(a.kind==='undo-skip'){
    if(!undo||m.view.undo?.id!==a.targetId||a.mode!==undo.mode)return false;
    const rows=s.skips.filter(r=>!(r.actorId===a.actorId&&r.mode===undo.mode&&r.targetId===undo.id&&r.until===undo.until));
    if(rows.length!==s.skips.length-1||saveSkips({actorId:a.actorId,skips:rows})===false)return false;
    undo=null;refresh();return true;
   }
   if(a.kind==='war-visit'){
    if(!war?.preview||!war.canVisit||war.mode!=='war'||a.mode!=='war'||a.war!==war.war||
       a.opponent!==war.opponentId||a.kickoff!==war.kickoff||!['next','lineup'].includes(a.source)||
       a.source==='next'&&a.slot!==0||war.ready[a.slot]?.id!==a.targetId)return false;
    return savedOpponents.warQueue.visitMatched(a.actorId,a.targetId,s.skips,a.war,a.opponent,a.kickoff,a.slot);
   }
   if(a.kind==='war-cycle'){
    if(!war?.preview||a.war!==war.war||a.mode!=='war'||a.targetId!==war.target?.id)return false;
    const ok=savedOpponents.warQueue.update('cycle',{war:a.war,target:a.targetId,skips:s.skips});
    refresh();return ok;
   }
   if(war&&!war.preview&&a.kind==='mode'&&['war','chain','mug'].includes(a.mode)){
    stopWarm();hint=null;attempted=false;lookup=null;retryAt=0;
    const ok=savedOpponents.warQueue.update('mode',a.mode);refresh();return ok;
   }
   if(war&&a.kind==='war-filter'&&['hide','restore'].includes(a.option)){
    const ok=savedOpponents.warQueue.update(a.option,{war:a.war,target:a.targetId,skips:s.skips});
    refresh();return ok;
   }
   if(war&&a.kind==='war-option'){
    const ok=['strategy','lead','activity','overflow','spread','hospital','wins','efficiency'].includes(a.option)&&savedOpponents.warQueue.update(a.option);
    refresh();return ok;
   }
   if(a.kind==='war-retal'){
    if(!war?.safe||a.war!==war.war||war.mode!=='war'||a.source!=='next'||a.targetId!==war.retal?.id)return false;
    return savedOpponents.warQueue.open(a.actorId,a.targetId,s.skips,a.war,false,true);
   }
   if(a.kind==='war-open'){
    if(!war||a.war!==war.war||a.mode!=='war'||war.mode!=='war'||!war.safe||a.source!=='next')return false;
    return savedOpponents.warQueue.open(a.actorId,a.targetId,s.skips,a.war,a.early===true);
   }
   if(war&&a.kind==='open'&&a.mode==='war')return false;
   if(a.kind==='queued-open'){
    if(!m.view.queued||!m.presentation.canOpen||!m.view.canOpen||a.source!=='next'||
       a.mode!==m.view.mode||a.targetId!==m.view.targetId)return false;
    const opened=savedOpponents.openQueued(a.actorId,a.mode,a.targetId,s.skips,s.fight?.targetId,m.view.urgent);
    if(opened)report('NAVIGATION_DISPATCHED');
    return opened;
   }
   if(a.kind==='open'&&a.source==='next'&&m.view.queued)return false;
   if(a.kind==='mode'){stopWarm();hint=null;attempted=false;retryAt=0;if(!m.presentation.dropdown?.modes?.some(x=>x.id===a.mode))return false;op={generation,abort:makeAbort(),mode:a.mode};pending=op;refresh();if(!current())return false;const saved=await saveMode({actorId:a.actorId,mode:a.mode,...(trustedActions===true?{signal:op.abort.signal}:{})});if(!current())return false;if(saved===false){report('MODE_SAVE_FAILED');return false;}return true;}
   if(a.kind==='settings'){return openSettings({actorId:a.actorId})!==false;}
   if(a.kind==='find'){
    const expected=a.source==='chain-save'?'chain-save':m.view.mode;
    if(typeof findOutside!=='function'||a.mode!==expected||!(a.source==='chain-save'?m.findSave:a.source==='next'&&(m.findNext||id(a.savedId)&&m.canSelectSaved)))return false;
    if(a.source==='next'&&m.view.budgetWait&&!id(a.savedId))return false;
    if(a.source==='next'){if(!a.automatic)stopWarm();attempted=true;hint=null;retryAt=0;}
    if(a.source==='next'&&m.view.ffSettings){
     if(a.automatic)return false;
     lookup=null;
     return openSettings({actorId:a.actorId,tab:'ffscouter'})!==false;
    }
    op={generation,abort:makeAbort(),finding:a.source==='next'};pending=op;refresh();
    if(!current())return false;
    let label='Retry later',deadline=0;
    const notice=(message,at)=>{label=message;deadline=Number.isSafeInteger(at)?at:0;};
    const found=await findOutside({actorId:a.actorId,mode:a.mode,source:a.source,skips:s.skips,pageToken:context.pageToken,signal:op.abort.signal,notice,...(a.automatic?{automatic:true,excludeId:s.fight?.targetId,omit,onPick:target=>{op.pick=target;}}:{}),...(a.savedId!==undefined?{savedId:a.savedId}:{})});
    if(!current())return false;
    const setup=!found&&needsSetup(label);
    if(a.automatic&&found&&op.pick&&!a.retry){
     const latest=read();
     if(latest&&!model(latest).view.targetId&&!latest.diagnostics?.ffDemand?.length){
      omit=op.pick;retryAt=latest.now+10000;
     }
    }
    if(a.automatic&&label==='API budget'){
     // At most one extra offer, only when the local allowance reopens.
     // A user action can still use its separately protected slot.
     if(!a.retry&&deadline>s.now)retryAt=deadline;
    }else if(op.finding)lookup={mode:a.mode,ok:found===true,label,deadline,until:setup?Infinity:!found&&deadline?deadline:retryAt||(read()?.now??s.now)+15000};
    report(found===true?'OUTSIDE_LOOKUP_COMPLETE':'OUTSIDE_LOOKUP_UNAVAILABLE');return found===true;
   }
   // Expiry can occur between the last paint and the pointer event.
   if(a.kind==='open'&&a.source==='next'&&id(a.targetId)&&m.view.recheckId===a.targetId)a={...a,kind:'recheck'};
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
   if(a.kind==='skip'&&a.mode==='war'&&(war||a.war!=null)&&(!war||a.war!==war.war||a.matched!==!!war.preview))return false;
   if(a.kind==='skip'){stopWarm();hint=null;attempted=false;retryAt=0;const duration=skipDurationMs(s.preferences?.skipMinutes);if(!choice.view.canSkip||duration===null)return false;const saved=saveSkips({actorId:a.actorId,skips:skipRecommendation(s,choice.view,duration)});
    if(saved!==false&&a.source==='next')undo={id:a.targetId,mode:a.mode,at:s.now,until:s.now+duration,page:s.pageToken,war:war?.war,matched:!!war?.preview};
    refresh();return saved!==false;}
   if(!ready(s,choice)){report('NOT_READY');refresh();return false;}
   const opening=a.source==='next'&&['chain','mug'].includes(a.mode);
   op={generation,abort:makeAbort(),opening};pending=op;refresh();
   const failed=reason=>{
    if(!opening||!current()||reason==='cancelled')return;
    if(reason==='conflict'){
     hint=null;omit=a.targetId;
     retryAt=(read()?.now??s.now)+10000;
    }
    const messages={conflict:'Target changed',busy:'Server busy',denied:'Access denied',offline:'Server offline',budget:'API budget',claim:'Not reserved',expired:'Check expired',open:'Open failed'};
    openResult={target:a.targetId,mode:a.mode,message:Object.hasOwn(messages,reason)?messages[reason]:'Check failed',until:reason==='conflict'?retryAt:(read()?.now??s.now)+15000};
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
