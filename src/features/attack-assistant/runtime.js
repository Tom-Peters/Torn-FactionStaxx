// Generated Attack Assistant candidate; no automatic activation.
function fsCreateAttackAssistantFactories(){
 const part0=(()=>{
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
  if(pending?.opening){view.openStatus='Checking\u2026';view.openBusy=true;}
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
return {createAttackController};
 })();
 const part1=(()=>{
'use strict';
// Pure existing-feed discovery contract, no network or runtime registration.
// v0.8.1 outside-target policy, independently implemented; inspired by erebos_styx.
const DAY_MS=86400000;
// The schedule is sampled every five minutes. Only an independently
// confirmed future fixture can use that cadence. Never retime a sample.
function agreedKickoff(verified,now){
 const w=verified?.war,positive=n=>Number.isSafeInteger(n)&&n>0;
 return verified?.outsideSchedule===true&&w?.phase==='preparation'&&
  ['preparing','stacking'].includes(w.mode)&&positive(w.warId)&&positive(w.opponentId)&&
  positive(w.startAt)&&w.startAt>now&&positive(w.observed)&&w.observed<=now?w.startAt:null;
}
function phaseWindow(war,mode,limits,now){
 if(war?.active===false&&war.kickoff!=null){
  if(!Number.isSafeInteger(war.kickoff)||war.kickoff<=now)return 0;
  if(['chain','mug'].includes(mode))return limits?.scheduleMs??limits?.orderMs;
 }
 return limits?.orderMs;
}
function outsideTargetEligibility({mode,target:t,now,limits,preferences}){
 if(!['chain','chain-save','mug'].includes(mode))return null;
 const p=preferences?.outsideTargets??{};
 const chainDays=p.chainInactiveDays??21,mugDays=p.mugActiveDays??7,minLevel=p.minLevel??1,blacklist=p.blacklist??'';
 const validBlacklist=v=>typeof v==='string'&&v.length<=600&&(v===''||/^[1-9][0-9]{0,9}(?:, ?[1-9][0-9]{0,9})*$/.test(v)&&v.split(',').length<=50&&new Set(v.split(',').map(x=>x.trim())).size===v.split(',').length);
 if(!Number.isSafeInteger(chainDays)||chainDays<14||chainDays>365||!Number.isSafeInteger(mugDays)||mugDays<1||mugDays>13||!Number.isSafeInteger(minLevel)||minLevel<1||minLevel>100||!validBlacklist(blacklist))return 'Invalid outside-target preferences';
 if(blacklist.split(',').some(x=>x.trim()===String(t?.id)))return 'Personally excluded target';
 const fresh=at=>Number.isSafeInteger(now)&&Number.isSafeInteger(at)&&at>0&&at<=now&&Number.isFinite(limits?.relationshipMs)&&limits.relationshipMs>0&&now-at<=limits.relationshipMs;
 if(t?.factionKnown!==true||t.factionId!==null||!fresh(t.factionAt))return 'Factionless status unconfirmed';
 if(t.activityKnown!==true||!fresh(t.activityAt)||!Number.isSafeInteger(t.lastActionAt)||t.lastActionAt<=0||t.lastActionAt>t.activityAt)return 'Last activity unconfirmed';
 if(minLevel>1&&(t.levelKnown!==true||!fresh(t.levelAt)||!Number.isSafeInteger(t.level)||t.level<minLevel||t.level>100))return 'Minimum target level unconfirmed';
 const age=now-t.lastActionAt;
 if(mode==='mug'&&age>mugDays*DAY_MS)return 'Not active within configured window';
 if(mode!=='mug'&&age<chainDays*DAY_MS)return 'Not inactive for configured period';
 return null;
}
// Automatic outside difficulty is viewer-relative, not a shared policy
// label. Require an actual dated FF estimate; 2.0 is a conservative easy
// cutoff, not a guarantee of winning. Never round or cap the estimate.
function outsideDifficulty(t,f,now,limits){
 if(['standard','hard'].includes(t?.difficulty))return t.difficulty;
 const fresh=(at,age)=>Number.isSafeInteger(at)&&at>0&&at<=now&&Number.isFinite(age)&&age>0&&now-at<=age;
 if(t?.difficulty!=='personal-ff'||t.protectionBasis!=='torn-profile-age-civilian'||t.protectionAt!==t.statusAt||!fresh(t.protectionAt,limits?.statusMs)||!f||!fresh(f.at,limits?.ffMs)||!fresh(f.updatedAt,limits?.ffSourceMs)||f.updatedAt>f.at||!Number.isFinite(f.ff)||f.ff<1)return null;
 return f.ff<=2?'standard':'hard';
}
function discoverTargets(input){
 const {now,actor,war,limits,preferences,feeds,ffCache}=input||{};
 const id=v=>Number.isSafeInteger(v)&&v>0;
 const fresh=(at,age)=>Number.isFinite(now)&&Number.isFinite(at)&&Number.isFinite(age)&&age>0&&at<=now&&now-at<=age;
 const modes=['war','chain','mug','overseas','retaliation','manual'];
 const out={state:'unavailable',targets:{},upcoming:{},coverage:{},ffDemand:[]};
 if(!id(actor?.id)||actor.authorized!==true||!fresh(actor.authorizationAt,limits?.authorizationMs)||preferences?.enabled!==true||!fresh(actor.locationAt,limits?.locationMs)||actor.travelling!==false||typeof actor.location!=='string'||!actor.location)return out;
 const ffValid=ffCache?.verified===true&&ffCache.actorId===actor.id&&ffCache.keyOwnerId===actor.id&&ffCache.rows instanceof Map;
 const demand=new Set(),maxDemand=Number.isSafeInteger(limits?.maxDemand)&&limits.maxDemand>=0&&limits.maxDemand<=50?limits.maxDemand:0;
 for(const mode of modes){
  const feed=feeds?.[mode];
  if(!feed||feed.verified!==true||feed.actorId!==actor.id||!fresh(feed.at,limits?.discoveryMs)||!Array.isArray(feed.rows)){out.coverage[mode]='unavailable';continue;}
  if(mode==='war'&&(!id(war?.id)||war.active!==true||war.order!=='attack'||!fresh(war.at,limits?.orderMs)||feed.warId!==war.id)){out.coverage[mode]='unavailable';continue;}
  out.targets[mode]=[];out.upcoming[mode]=[];
  let partial=feed.complete!==true;
  const counts=new Map();for(const t of feed.rows)if(id(t?.id))counts.set(t.id,(counts.get(t.id)||0)+1);
  for(const t of feed.rows){
   if(!id(t?.id)||counts.get(t.id)!==1){partial=true;continue;}
   if(t.id===actor.id||t.relationship!=='opponent'||!fresh(t.relationshipAt,limits?.relationshipMs)||t.excluded!==false||t.location!==actor.location||!fresh(t.statusAt,limits?.statusMs)||t.reservation?.blocked!==false||!fresh(t.reservation.at,limits?.reservationMs))continue;
   if(outsideTargetEligibility({mode,target:t,now,limits,preferences}))continue;
   if(['chain','mug'].includes(mode)&&[t.factionAt,t.activityAt,...((preferences?.outsideTargets?.minLevel??1)>1?[t.levelAt]:[])].some(at=>at>feed.at)){partial=true;continue;}
   if(mode==='war'&&(t.warEligible!==true||t.warId!==war.id))continue;
   if(mode==='retaliation'&&(!Number.isFinite(t.retaliationUntil)||t.retaliationUntil<=now))continue;
   if(mode==='overseas'&&actor.location==='Torn')continue;
   if(!['ready','hospital'].includes(t.status))continue;
   if(t.status==='hospital'&&(!Number.isFinite(t.releaseAt)||t.releaseAt<=now||!Number.isFinite(limits?.upcomingMs)||limits.upcomingMs<=0||t.releaseAt-now>limits.upcomingMs))continue;
   const f=ffValid?ffCache.rows.get(t.id):null;
   const usable=f&&Number.isFinite(f.ff)&&f.ff>=1&&fresh(f.at,limits?.ffMs)&&(!Number.isFinite(f.updatedAt)||fresh(f.updatedAt,limits?.ffSourceMs));
   const difficulty=outsideDifficulty(t,f,now,limits);
   if(!usable||t.difficulty==='personal-ff'&&!difficulty){
    // Only describe bounded demand to the existing scheduler, never request data here.
    if(ffValid&&demand.size<maxDemand)demand.add(t.id);
    partial=true;continue;
   }
   // Never round an estimate to FF1, or cap an uncapped score at 3.
   const normalized={...t,...(t.difficulty==='personal-ff'?{difficulty}:{}),ff:{actorId:actor.id,value:f.ff,at:f.at}};
   if(t.status==='hospital')out.upcoming[mode].push({id:t.id,releaseAt:t.releaseAt,ff:f.ff,canOpen:false});
   else out.targets[mode].push(normalized);
  }
  out.coverage[mode]=partial?'partial':'complete';
 }
 out.ffDemand=[...demand];
 out.state=Object.values(out.coverage).some(s=>s!=='unavailable')?'available':'unavailable';
 return out;
}
// Search is only a seed source. Documented v2 search does not return exact
// activity timestamps or attack availability; public profile evidence is mandatory.
function outsideSearchPath(mode,cursor=null){
 if(!['chain','mug'].includes(mode)||cursor!==null&&(typeof cursor!=='string'||!cursor||cursor.length>512||/[\x00-\x20\x7f]/.test(cursor)))return null;
 return '/v2/user/search?filters=notInFaction&sortby=last_action&sort='+(mode==='chain'?'ASC':'DESC')+(cursor===null?'':'&cursor='+encodeURIComponent(cursor));
}
function outsideNextCursor(body,mode){
 const link=body?._metadata?.links?.next;
 if(typeof link!=='string'||link.length>2048)return null;
 try{
  const u=new URL(link);
  if(u.origin!=='https://api.torn.com'||u.pathname!=='/v2/user/search'||u.username||u.password||u.hash||u.searchParams.getAll('cursor').length!==1)return null;
  const cursor=u.searchParams.get('cursor');
  return cursor&&outsideSearchPath(mode,cursor)?cursor:null;
 }catch{return null;}
}
function outsideProfilePath(id,now){
 return Number.isSafeInteger(id)&&id>0&&Number.isSafeInteger(now)&&now>0?'/v2/user/'+id+'/profile?timestamp='+Math.floor(now/1000):null;
}
function outsideProfileObservation(body,id,at){
 const p=body?.profile;
 if(body?.error||p?.id!==id||!Number.isSafeInteger(at)||at<=0||p.faction_id!==null||!Number.isSafeInteger(p.level)||p.level<1||p.level>100||p.status?.state!=='Okay'||!Number.isSafeInteger(p.last_action?.timestamp)||p.last_action.timestamp<=0||p.last_action.timestamp*1000>at||!['Online','Idle','Offline'].includes(p.last_action.status))return null;
 return {id,level:p.level,levelKnown:true,levelAt:at,factionId:null,factionKnown:true,factionAt:at,activityKnown:true,activityAt:at,lastActionAt:p.last_action.timestamp*1000,lastActionStatus:p.last_action.status,status:'ready',statusAt:at,location:'Torn'};
}
// Only a separate account-scoped policy source can grant relationship,
// exclusions, difficulty and reservation. No inference from public status.
function projectOutsideFeeds({scope,now,limits,profiles,policy}={}){
 const out={};
 const id=n=>Number.isSafeInteger(n)&&n>0;
 const fresh=(at,age)=>Number.isSafeInteger(at)&&at>0&&at<=now&&Number.isFinite(age)&&age>0&&now-at<=age;
 const scoped=x=>x?.verified===true&&x.actorId===scope?.actorId&&x.epoch===scope?.epoch&&x.pageToken===scope?.pageToken&&fresh(x.at,limits?.discoveryMs);
 if(!id(scope?.actorId)||typeof scope.epoch!=='string'||typeof scope.pageToken!=='string'||!scoped(profiles)||profiles.source!=='torn-outside-profiles'||!scoped(policy)||policy.source!=='verified-outside-target-policy'||!(policy.rows instanceof Map)||policy.rows.size>100)return out;
 for(const mode of ['chain','mug']){
  if(!Array.isArray(profiles.rows?.[mode])||profiles.rows[mode].length>25)continue;
  const counts=new Map(),rows=[];
  for(const p of profiles.rows[mode])if(id(p?.id))counts.set(p.id,(counts.get(p.id)||0)+1);
  for(const p of profiles.rows[mode]){
   const r=policy.rows.get(p?.id);
   if(!id(p?.id)||p.id===scope.actorId||counts.get(p.id)!==1)continue;
   if(!fresh(p.statusAt,limits.statusMs)||p.statusAt>profiles.at||p.factionAt!==p.statusAt||p.activityAt!==p.statusAt||p.levelAt!==p.statusAt||p.factionKnown!==true||p.factionId!==null||p.location!=='Torn'||p.status!=='ready'||mode==='chain'&&p.lastActionStatus!=='Offline')continue;
   if(r?.relationship!=='opponent'||r.excluded!==false||!fresh(r.relationshipAt,limits.relationshipMs)||r.relationshipAt>policy.at||!['standard','hard','personal-ff'].includes(r.difficulty)||r.difficulty==='personal-ff'&&(r.basis!=='torn-profile-protection'||p.protectionBasis!=='torn-profile-age-civilian'||p.protectionAt!==p.statusAt)||r.reservation?.blocked!==false||!fresh(r.reservation.at,limits.reservationMs)||r.reservation.at>policy.at)continue;
   rows.push({id:p.id,...(typeof p.name==='string'&&/^[A-Za-z0-9_ -]{1,24}$/.test(p.name)?{name:p.name.trim()}:{}),level:p.level,levelKnown:p.levelKnown,levelAt:p.levelAt,factionId:null,factionKnown:true,factionAt:p.factionAt,activityKnown:p.activityKnown,activityAt:p.activityAt,lastActionAt:p.lastActionAt,lastActionStatus:p.lastActionStatus,status:'ready',statusAt:p.statusAt,location:'Torn',relationship:'opponent',excluded:false,relationshipAt:r.relationshipAt,difficulty:r.difficulty,...(r.difficulty==='personal-ff'?{protectionBasis:p.protectionBasis,protectionAt:p.protectionAt}:{}),reservation:{blocked:false,at:r.reservation.at}});
  }
  out[mode]={actorId:scope.actorId,verified:true,complete:false,at:Math.max(profiles.at,policy.at),rows};
 }
 return out;
}
// Existing shell pulse calls tick. One request per pulse, no timer, no
// background scanning; cached profile observations never have timestamps renewed.
function createOutsideDiscovery({readContext,request}={}){
 if(typeof readContext!=='function'||typeof request!=='function')throw TypeError('Outside discovery services required');
 const modes=['chain','mug'],id=n=>Number.isSafeInteger(n)&&n>0;
 let owner=null,busy=false,closed=false,lastDispatch=0,attempts=[],cooldownUntil=0,lastClock=0;
 const pools=()=>Object.fromEntries(modes.map(m=>[m,{ids:[],rows:new Map(),tried:new Map(),cursor:null,pages:0,searchAt:0}]));
 let pool=pools();
 const same=(a,b)=>!!a&&!!b&&['actorId','epoch','pageToken','auth','revision','mode'].every(k=>a[k]===b[k]);
 function context(){
  if(closed)return null;
  const s=readContext();
  if(!s||!id(s.actorId)||typeof s.epoch!=='string'||!s.epoch||typeof s.pageToken!=='string'||!s.pageToken||typeof s.auth!=='string'||!s.auth||!Number.isSafeInteger(s.now)||s.now<=0||s.now<lastClock||s.foreground!==true||s.enabled!==true||s.location!=='Torn'||s.travelling!==false||!modes.includes(s.mode)||!Number.isSafeInteger(s.revision)||!Number.isSafeInteger(s.authorizationAt)||s.authorizationAt<=0||s.authorizationAt>s.now||s.now-s.authorizationAt>60000)return null;
  lastClock=s.now;
  return s;
 }
 function reconcile(){const s=context();if(!same(s,owner)){pool=pools();owner=s;}return s;}
 function snapshot(){
  const s=reconcile();if(!s)return null;
  const p=pool[s.mode],rows=[...p.rows.values()].filter(r=>r.statusAt<=s.now&&s.now-r.statusAt<=15000);
  return rows.length?{actorId:s.actorId,epoch:s.epoch,pageToken:s.pageToken,source:'torn-outside-profiles',verified:true,at:Math.max(...rows.map(r=>r.statusAt)),rows:{[s.mode]:rows}}:null;
 }
 async function tick(){
  const s=reconcile();if(!s||busy||s.now<cooldownUntil)return false;
  attempts=attempts.filter(at=>s.now-at<60000);
  if(attempts.length>=6||s.now-lastDispatch<5000)return false;
  const p=pool[s.mode],prefs=s.preferences?.outsideTargets??{},blacklist=new Set(String(prefs.blacklist??'').split(',').map(x=>x.trim()));
  const min=prefs.minLevel??1;
  const available=[...p.rows.values()].filter(r=>s.now-r.statusAt<=15000&&!outsideTargetEligibility({mode:s.mode,target:r,now:s.now,limits:{relationshipMs:15000},preferences:s.preferences}));
  if(available.length>=3)return false;
  const target=p.ids.find(n=>!blacklist.has(String(n))&&!p.tried.has(n));
  const searching=!target;
  if(searching&&p.searchAt&&s.now-p.searchAt<60000)return false;
  const path=searching?outsideSearchPath(s.mode,p.cursor):outsideProfilePath(target,s.now);
  if(!path)return false;
  busy=true;lastDispatch=s.now;attempts.push(s.now);
  if(searching)p.searchAt=s.now;else p.tried.set(target,s.now);
  const live=()=>same(s,context())&&owner===sOwner;
  const sOwner=owner;
  try{
   const res=await request(path,live);
   const after=context();
   if(!live()||!after)return false;
   if(!res||res.status!==200||res.original!==true||!Number.isSafeInteger(res.at)||res.at<s.now||res.at>after.now||after.now-res.at>15000||res.body?.error){
    cooldownUntil=after.now+Math.max(60000,Math.min(300000,Number(res?.retryAfterMs)||60000));return false;
   }
   if(searching){
    if(!Array.isArray(res.body?.search)||res.body.search.length>25){cooldownUntil=after.now+60000;return false;}
    const found=new Set();
    for(const r of res.body.search)if(id(r?.id)&&r.id!==s.actorId&&(r.faction_id===0||r.faction_id===null)&&Number.isSafeInteger(r.level)&&r.level>=min&&r.level<=100&&!blacklist.has(String(r.id)))found.add(r.id);
    p.ids=[...found];p.tried.clear();p.pages++;const next=outsideNextCursor(res.body,s.mode);p.cursor=p.pages<5&&next&&next!==p.cursor?next:null;if(!p.cursor)p.pages=0;
   }else{
    p.rows.delete(target);
    const row=outsideProfileObservation(res.body,target,res.at);
    if(row&&(s.mode!=='chain'||row.lastActionStatus==='Offline')&&!outsideTargetEligibility({mode:s.mode,target:row,now:after.now,limits:{relationshipMs:15000},preferences:s.preferences}))p.rows.set(target,row);
    for(const [key,r] of p.rows)if(after.now-r.statusAt>15000)p.rows.delete(key);
   }
   return true;
  }catch{const after=context();if(after)cooldownUntil=after.now+60000;return false;}
  finally{busy=false;}
 }
 return {tick,snapshot,close(){closed=true;owner=null;pool=pools();}};
}
return {agreedKickoff,phaseWindow,outsideDifficulty,discoverTargets,outsideTargetEligibility,outsideSearchPath,outsideNextCursor,outsideProfilePath,outsideProfileObservation,projectOutsideFeeds,createOutsideDiscovery};
 })();
 const part2=(()=>{
'use strict';
// Historical seeds are non-actionable until independently verified.
const {outsideTargetEligibility}=part1;
function historicalChainSeeds(input){
 const {now,actor,war,chain,leadership,preferences,limits,seeds,current,existingIds=[]}=input||{};
 const id=v=>Number.isSafeInteger(v)&&v>0;
 const fresh=(at,age)=>Number.isFinite(now)&&Number.isFinite(at)&&Number.isFinite(age)&&age>0&&at>0&&at<=now&&now-at<=age;
 const result={state:'unavailable',feed:null,statusDemand:[]};
 if(!id(actor?.id)||actor.authorized!==true||!fresh(actor.authorizationAt,limits?.authorizationMs)||!fresh(actor.locationAt,limits?.locationMs)||actor.travelling!==false||typeof actor.location!=='string'||!actor.location||preferences?.enabled!==true||preferences.showTopBar!==true||preferences.chainSave?.enabled!==true)return result;
 if(war?.active!==true||war.order!=='attack'||!id(war.id)||!id(war.opponentFactionId)||!fresh(war.at,limits?.orderMs)||chain?.actorId!==actor.id||chain.active!==true||!fresh(chain.at,limits?.chainMs)||!Number.isFinite(chain.endsAt)||chain.endsAt<=now)return result;
 if(leadership?.verified!==true||leadership.warId!==war.id||!fresh(leadership.at,limits?.orderMs)||!['always','below'].includes(leadership.mode)||leadership.mode==='below'&&(!Number.isSafeInteger(leadership.maxSeconds)||leadership.maxSeconds<1||leadership.maxSeconds>300||chain.endsAt-now>leadership.maxSeconds*1000))return result;
 if(seeds?.verified!==true||seeds.actorId!==actor.id||!fresh(seeds.at,limits?.seedMs)||seeds.value?.state!=='available'||seeds.value.source!=='personal-faction-archive'||seeds.value.actionable!==false||seeds.value.coverage!=='partial'||!Array.isArray(seeds.value.candidates)||seeds.value.candidates.length>50)return result;
 const budget=Number.isSafeInteger(limits?.maxStatusDemand)&&limits.maxStatusDemand>=0&&limits.maxStatusDemand<=50?limits.maxStatusDemand:0;
 const counts=new Map(),existing=new Set(existingIds),rows=[];
 for(const s of seeds.value.candidates)if(id(s?.id))counts.set(s.id,(counts.get(s.id)||0)+1);
 const validCurrent=current?.verified===true&&current.actorId===actor.id&&current.warId===war.id&&fresh(current.at,limits?.discoveryMs)&&current.rows instanceof Map;
 for(const s of seeds.value.candidates){
  if(!id(s?.id)||s.id===actor.id||existing.has(s.id)||counts.get(s.id)!==1||s.source!=='own-outgoing-win'||s.historicalAwardedFF!==1||s.requiresCurrentVerification!==true||!fresh(s.lastObservedAt,30*86400000)||s.lastObservedAt>seeds.at)continue;
  if(typeof preferences.outsideTargets?.blacklist==='string'&&preferences.outsideTargets.blacklist.split(',').some(x=>x.trim()===String(s.id)))continue;
  const t=validCurrent?current.rows.get(s.id):null;
  if(!t||t.id!==s.id||!fresh(t.statusAt,limits?.statusMs)||!fresh(t.relationshipAt,limits?.relationshipMs)||!fresh(t.factionAt,limits?.relationshipMs)||!fresh(t.activityAt,limits?.relationshipMs)||t.activityKnown!==true||!Number.isSafeInteger(t.lastActionAt)||t.lastActionAt<=0||t.lastActionAt>t.activityAt||((preferences.outsideTargets?.minLevel??1)>1&&(t.levelKnown!==true||!fresh(t.levelAt,limits?.relationshipMs)||t.levelAt>current.at))||!fresh(t.reservation?.at,limits?.reservationMs)||[t.statusAt,t.relationshipAt,t.factionAt,t.activityAt,t.reservation?.at].some(at=>at>current.at)){
   if(result.statusDemand.length<budget)result.statusDemand.push(s.id);continue;
  }
  if(t.relationship!=='opponent'||t.excluded!==false||outsideTargetEligibility({mode:'chain-save',target:t,now,limits,preferences})||t.reservation.blocked!==false||t.location!==actor.location||t.difficulty!=='standard'||!['ready','hospital'].includes(t.status)||t.statusAt<=s.lastObservedAt)continue;
  rows.push({id:t.id,relationship:t.relationship,relationshipAt:t.relationshipAt,excluded:false,factionKnown:true,factionId:t.factionId,factionAt:t.factionAt,activityKnown:true,activityAt:t.activityAt,lastActionAt:t.lastActionAt,levelKnown:t.levelKnown,levelAt:t.levelAt,level:t.level,reservation:{blocked:false,at:t.reservation.at},location:t.location,status:t.status,statusAt:t.statusAt,releaseAt:t.releaseAt,difficulty:'standard'});
 }
 return {...result,state:'available',feed:{actorId:actor.id,verified:true,at:validCurrent?current.at:seeds.at,complete:false,rows}};
}
return {historicalChainSeeds};
 })();
 const part3=(()=>{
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
return {combatHistory,reconcileCombatIntent,prepareCombatQueues};
 })();
 const part4=(()=>{
'use strict';
// Typed, disconnected preference policy.
function createAttackPreferencePolicy({memberDefaults=false}={}){
 const modes=['war','chain','mug','overseas','retaliation','manual'];
 const fields=new Map();
 const boolean=(key,label,value)=>fields.set(key,{key,label,type:'boolean',value});
 const number=(key,label,value,min,max,step=1)=>fields.set(key,{key,label,type:'number',value,min,max,step});
 boolean('enabled','Enable Attack Assistant',false);
 boolean('showTopBar','Show in FS top bar',true);
 boolean('vibrateRetaliation','Vibrate for new retaliation',false);
 number('skipMinutes','Skipped opponent cooldown (minutes)',15,1,1440);
 boolean('chainSave.enabled','Show Chain Save during ranked war',true);
 number('chainSave.minFF','Chain Save minimum FF',1,1,3,.01);
 number('chainSave.maxFF','Chain Save maximum FF',1,1,3,.01);
 number('chainSave.amberSeconds','Amber warning (seconds)',60,1,300);
 number('chainSave.redSeconds','Red warning (seconds)',30,1,300);
 number('chainSave.queueSize','Chain Save queue size',5,1,5);
 fields.set('preferredMode',{key:'preferredMode',label:'Preferred attack mode',type:'select',value:'chain',options:modes});
 for(const m of modes){
  number('modes.'+m+'.minFF','Minimum FF',1,1,3,.01);
  number('modes.'+m+'.maxFF','Maximum FF',3,1,3,.01);
  const outside=m==='chain'||m==='mug';
  number('modes.'+m+'.queueSize','Prepared targets',outside?20:5,1,outside?50:5);
  boolean('modes.'+m+'.allowHard','Allow hard targets',false);
  boolean('modes.'+m+'.allowRecentLoss','Allow previous losses',false);
 }
 number('outsideTargets.chainInactiveDays','Chain: minimum inactive days',21,14,365);
 number('outsideTargets.mugActiveDays','Mug: maximum days since last action',7,1,13);
 number('outsideTargets.minLevel','Minimum target level',1,1,100);
 boolean('outsideTargets.preferWins','Prioritise verified previous wins',true);
 fields.set('outsideTargets.blacklist',{key:'outsideTargets.blacklist',label:'Excluded player IDs (comma-separated, max 50)',type:'text',value:'',maxLength:600});
 const validBlacklist=v=>typeof v==='string'&&v.length<=600&&(v===''||/^[1-9][0-9]{0,9}(?:, ?[1-9][0-9]{0,9})*$/.test(v)&&v.split(',').length<=50&&new Set(v.split(',').map(x=>x.trim())).size===v.split(',').length);
 const own=(o,k)=>Object.hasOwn(o,k);
 function validateValue(f,v){
  if(f.type==='boolean')return typeof v==='boolean';
  if(f.type==='text')return validBlacklist(v);
  if(f.type==='select')return f.options.includes(v);
  return typeof v==='number'&&Number.isFinite(v)&&v>=f.min&&v<=f.max&&Math.abs((v-f.min)/f.step-Math.round((v-f.min)/f.step))<1e-7;
 }
 function resolve(values={}){
  if(!values||typeof values!=='object'||Array.isArray(values))throw Error('Invalid preferences');
  const out=Object.create(null);
  for(const [k,f] of fields){const v=own(values,k)?values[k]:f.value;if(!validateValue(f,v))throw Error('Invalid field: '+k);out[k]=v;}
  for(const key of ['chainSave',...modes.map(m=>'modes.'+m)])if(out[key+'.minFF']>out[key+'.maxFF'])throw Error('Minimum FF exceeds maximum');
  if(out['chainSave.redSeconds']>out['chainSave.amberSeconds'])throw Error('Red threshold exceeds amber');
  return out;
 }
 function record(raw,actorId){
  if(!Number.isSafeInteger(actorId)||actorId<=0||raw?.actorId!==actorId||raw.version!==1||!Number.isSafeInteger(raw.revision)||raw.revision<0||!raw.values||typeof raw.values!=='object'||Array.isArray(raw.values))throw Error('Invalid account record');
  const values=Object.create(null);
  for(const k of fields.keys())if(own(raw.values,k))values[k]=raw.values[k];
  // A confirmed owner record may omit the preference. Never enable from
  // a missing response, or replace an explicit false with the default.
  if(memberDefaults&&!own(values,'enabled'))values.enabled=true;
  resolve(values);return {actorId,version:1,revision:raw.revision,values};
 }
 function prepare(base,latest,edits,actorId){
  const a=record(base,actorId),b=record(latest,actorId);
  if(b.revision<a.revision||!edits||typeof edits!=='object'||Array.isArray(edits))throw Error('Invalid revision or edits');
  const patch=Object.create(null),conflicts=[];
  for(const [k,v] of Object.entries(edits)){
   const f=fields.get(k);if(!f||!validateValue(f,v))throw Error('Unknown or invalid preference: '+k);
   if((b.values[k]??f.value)===v)continue;
   if((a.values[k]??f.value)!==(b.values[k]??f.value))conflicts.push(k);
   else patch[k]=v;
  }
  if(conflicts.length)return {status:'CONFLICT',conflicts,write:null};
  if(!Object.keys(patch).length)return {status:'UNCHANGED',conflicts:[],write:null};
  resolve({...b.values,...patch});
  return {status:'READY',conflicts:[],write:{actorId,version:1,expectedRevision:b.revision,patch}};
 }
 function runtime(values){
  const f=resolve(values),out={modes:{},chainSave:{},outsideTargets:{}};
  for(const [k,v] of Object.entries(f)){
   const parts=k.split('.');
   if(parts[0]==='modes'){out.modes[parts[1]]??={};out.modes[parts[1]][parts[2]]=v;}
   else if(parts[0]==='outsideTargets')out.outsideTargets[parts[1]]=v;
   else if(parts[0]==='chainSave')out.chainSave[parts[1]]=v;
   else out[k]=v;
  }
  // Selecting a range starting in the hard band is itself the member's
  // choice. Never change saved switches, explicit ceilings or Chain Save.
  for(const m of ['war','chain','mug']){
   if(out.modes[m].minFF>=2)out.modes[m].allowHard=true;
  }
  return out;
 }
 return {fields:()=>[...fields.values()].map(f=>({...f,options:f.options?.slice()})),record,resolve,prepare,runtime};
}
return {createAttackPreferencePolicy};
 })();
 const part5=(()=>{
'use strict';
const {phaseWindow}=part1;
// Isolated candidate, no DOM, navigation, storage or network.
function topBarModel(input,buildPlan){
 const modes=['war','chain','mug','overseas','retaliation','manual'];
 const {now,actor,preferences,war,limits,fight,targets,skips=[]}=input||{};
 const preferred=preferences?.preferredMode;
 const fresh=(at,age)=>Number.isFinite(now)&&Number.isFinite(at)&&Number.isFinite(age)&&age>0&&at<=now&&now-at<=age;
 const make=(state,extra={})=>({state,mode:null,preferredMode:preferred||null,count:0,ff:null,targetId:null,canOpen:false,icon:'swords',...extra});
 if(!actor||!Number.isSafeInteger(actor.id)||actor.id<=0||actor.authorized!==true||!fresh(actor.authorizationAt,limits?.authorizationMs))return make('locked');
 if(preferences?.enabled!==true||preferences?.showTopBar!==true)return make('hidden');
 if(!modes.includes(preferred)||!fresh(war?.at,phaseWindow(war,preferred,limits,now))||typeof war.active!=='boolean')return make('checking',['stale','waiting','preparing','stacking'].includes(input.phaseHint)?{phaseHint:input.phaseHint}:{});
 // The war queue is unavailable before kickoff. Keep all action gates
 // intact, including the user's independently selected non-war modes.
 if(!war.active&&preferred==='war'&&['preparing','stacking'].includes(input.phaseHint))
  return make('checking',{phaseHint:input.phaseHint});
 const mode=war.active?'war':preferred;
 if(war.active&&war.order!=='attack')return make('hold',{mode});
 // War hold cannot be bypassed by a priority retaliation.
 const isSkipped=(t,m)=>Array.isArray(skips)&&skips.some(s=>s?.actorId===actor.id&&s.mode===m&&s.targetId===t?.id&&Number.isFinite(s.until)&&s.until>now);
 const plan=m=>buildPlan({now,actor,preferences,war,limits,mode:m,targets:Array.isArray(targets?.[m])?targets[m].filter(t=>!isSkipped(t,m)):undefined});
 const normal=plan(mode);
 const retal=mode==='retaliation'?normal:plan('retaliation');
 const separate=input.separateRetaliation===true&&mode!=='retaliation';
 const selected=!separate&&retal.state==='prepared'?retal:normal;
 const first=selected.queue?.[0],priority=selected.mode==='retaliation'&&!!first;
 const fightSafe=fight?.actorId===actor.id&&fresh(fight.at,limits?.fightMs)&&['idle','finished'].includes(fight.state);
 const navigationOnly=input.navigationOnly===true&&!fight&&selected.mode!=='retaliation';
 const outside=!war.active&&['chain','mug'].includes(selected.mode);
 const navigationEnergy=outside||actor.energyKnown===true&&Number.isFinite(actor.energy)&&actor.energy>=25&&fresh(actor.energyAt,limits?.energyMs);
 const view=make(!fightSafe&&!navigationOnly?(fight?.actorId===actor.id&&fight.state==='active'?'fighting':'checking'):first?(navigationOnly&&!outside?'confirm':'ready'):selected.state,{mode,queueMode:selected.mode,count:selected.queue?.length||0,ff:first?.ff??null,targetId:first?.id??null,icon:priority?'hospital':'swords',finishHint:priority?'Hospitalise manually':null,canOpen:!!first&&(fightSafe||navigationOnly&&navigationEnergy),...(navigationOnly&&first?{navigationOnly:true}:{}),canSkip:!!first,reason:navigationOnly&&first?(outside?'Start the fight manually':'Combat unverified; confirm opening attack page'):selected.reason||null});
 // An empty outside queue must not discard a verified upcoming match.
 // Carry the label only. Keep mode, actions, targets and retaliation gates.
 if(!war.active&&!first&&['preparing','stacking'].includes(input.phaseHint))view.phaseHint=input.phaseHint;
 if(separate){
  const r=retal?.state==='prepared'&&retal.mode==='retaliation'?retal.queue?.[0]:null;
  const energySafe=actor.energyKnown===true&&Number.isFinite(actor.energy)&&actor.energy>=25&&fresh(actor.energyAt,limits?.energyMs);
  view.retaliation=r&&Number.isSafeInteger(r.id)&&r.id>0&&Number.isFinite(r.ff)&&fightSafe&&energySafe?{state:'ready',targetId:r.id,queueMode:'retaliation',ff:r.ff,count:retal.queue.length,canOpen:true,canSkip:false,icon:'hospital'}:null;
 }
 return view;
}
function skipRecommendation(input,view,durationMs){
 const {now,actor,skips=[]}=input||{};
 if(!view?.canSkip||!Number.isSafeInteger(view.targetId)||view.targetId<=0||!Number.isSafeInteger(actor?.id)||actor.id<=0||!Number.isFinite(now)||!Number.isFinite(durationMs)||durationMs<=0||durationMs>86400000||!Number.isFinite(now+durationMs))return Array.isArray(skips)?skips.slice():[];
 const existing=(Array.isArray(skips)?skips:[]).filter(s=>s?.actorId===actor.id&&Number.isFinite(s.until)&&s.until>now&&!(s.mode===view.queueMode&&s.targetId===view.targetId));
 return [...existing.slice(-49),{actorId:actor.id,mode:view.queueMode,targetId:view.targetId,until:now+durationMs}];
}
return {topBarModel,skipRecommendation};
 })();
 const part6=(()=>{
'use strict';
// Pure preparation policy, no DOM, persistence or device effects.
function presentation(input){
 const {now,actor,view,layout,identity,assignment,preferences,limits}=input||{};
 const fresh=(at,age)=>Number.isFinite(now)&&Number.isFinite(at)&&Number.isFinite(age)&&age>0&&at<=now&&now-at<=age;
 const visible=!!view&&!['hidden','locked'].includes(view.state);
 const valid=visible&&Number.isSafeInteger(actor?.id)&&actor.id>0&&actor.authorized===true&&fresh(actor.authorizationAt,limits?.authorizationMs)&&Number.isSafeInteger(view.targetId)&&view.targetId>0;
 const name=valid&&identity?.targetId===view.targetId&&typeof identity.name==='string'?identity.name.trim().slice(0,80):'';
 const fits=Number.isFinite(layout?.availableNamePx)&&Number.isFinite(layout?.measuredNamePx)&&layout.measuredNamePx>0&&layout.availableNamePx>=layout.measuredNamePx;
 const ordered=valid&&assignment?.verified===true&&assignment.actorId===actor.id&&assignment.targetId===view.targetId&&assignment.warId===input.war?.id&&input.war?.active===true&&Number.isSafeInteger(input.war.id)&&input.war.id>0&&fresh(assignment.at,limits?.orderMs)&&Number.isFinite(assignment.expiresAt)&&assignment.expiresAt>now;
 const retal=valid&&view.queueMode==='retaliation'&&view.icon==='hospital';
 const modes=['war','chain','mug','overseas','retaliation','manual'];
 return {visible,showName:!!name&&fits,name:name&&fits?name:null,accessibleName:name||null,icon:retal?'hospital':'swords',tone:retal?'retaliation':view?.mode==='war'?'war':'normal',orderIcon:ordered?'clipboard-list':null,orderLabel:ordered?'Leadership-assigned target':null,ff:valid&&Number.isFinite(view.ff)?view.ff:null,count:visible&&Number.isSafeInteger(view.count)&&view.count>=0?view.count:0,canOpen:valid&&view.canOpen===true,dropdown:visible?{separateControl:true,label:'Attack modes and settings',modes:modes.map(id=>({id,preferred:id===preferences?.preferredMode,active:id===view.mode}))}:null};
}
function skipDurationMs(value){
 return Number.isSafeInteger(value)&&value>=1&&value<=1440?value*60000:null;
}
function retaliationHaptic(input){
 const {now,actor,view,opportunity,preferences,limits,capability,previous}=input||{};
 const none={effect:null,state:previous||null};
 const fresh=(at,age)=>Number.isFinite(now)&&Number.isFinite(at)&&Number.isFinite(age)&&age>0&&at<=now&&now-at<=age;
 if(!Number.isSafeInteger(actor?.id)||actor.id<=0||actor.authorized!==true||!fresh(actor.authorizationAt,limits?.authorizationMs))return {effect:null,state:null};
 const current=previous?.actorId===actor.id&&Array.isArray(previous.seen)?previous.seen.filter(e=>typeof e?.id==='string'&&Number.isFinite(e.until)&&e.until>now):[];
 const empty={effect:null,state:{actorId:actor.id,seen:current.slice(-100)}};
 if(preferences?.enabled!==true||preferences?.showTopBar!==true||!view||!['ready','fighting'].includes(view.state)||view.queueMode!=='retaliation'||view.icon!=='hospital'||!Number.isSafeInteger(view.targetId)||view.targetId<=0)return empty;
 if(opportunity?.verified!==true||opportunity.actorId!==actor.id||opportunity.targetId!==view.targetId||typeof opportunity.id!=='string'||!opportunity.id.trim()||opportunity.id.length>128||!fresh(opportunity.at,limits?.retaliationMs)||!Number.isFinite(opportunity.until)||opportunity.until<=now)return empty;
 if(current.some(e=>e.id===opportunity.id))return empty;
 // Fail closed when the bounded dedup store is full rather than re-alerting.
 if(current.length>=100)return empty;
 const state={actorId:actor.id,seen:[...current,{id:opportunity.id,until:opportunity.until}]};
 // Baseline or unsupported/disabled vibration still records the opportunity.
 // The eventual adapter must persist state before executing the optional effect.
 return {state,effect:preferences.vibrateRetaliation===true&&capability?.vibration===true&&capability?.foreground===true&&input.baseline!==true?{type:'vibrate',pattern:[120,70,120]}:null};
}
return {presentation,skipDurationMs,retaliationHaptic};
 })();
 const part7=(()=>{
'use strict';
// Pure candidate; no timers, navigation, DOM or requests.
const {outsideTargetEligibility}=part1;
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
 if(chain?.active!==true||chain.actorId!==actor.id||!fresh(chain.at,limits?.chainMs)||!Number.isFinite(chain.endsAt)||chain.endsAt<=now)return result('hidden',{reason:'No confirmed active chain'});
 if(war.order!=='attack')return result('hold',{reason:'Leadership attack order not confirmed'});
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
return {chainSaveModel,compactLayout,chainSaveSettings,outsideHitSummary};
 })();
 const part8=(()=>{
'use strict';
// Independent v0.8 candidate; inspired by erebos_styx. No runtime integration.
const {outsideTargetEligibility}=part1;
function buildAttackPlan(input) {
  const modes=['war','chain','mug','overseas','retaliation','manual'];
  const {now,actor,mode,preferences,targets,war,limits}=input||{};
  const rejected=[],queue=[],wins=new Set();
  const finish=(state,reason)=>({state,reason,mode,queue:[],rejected});
  const positiveId=v=>Number.isSafeInteger(v)&&v>0;
  const fresh=(at,age)=>Number.isFinite(at)&&Number.isFinite(age)&&age>0&&at<=now&&now-at<=age;
  if(!Number.isFinite(now)||!actor||!positiveId(actor.id)||actor.authorized!==true||!fresh(actor.authorizationAt,limits?.authorizationMs))return finish('locked','Membership or permission unconfirmed');
  if(!modes.includes(mode)||!preferences||preferences.enabled!==true)return finish('disabled','Assistant not enabled');
  const p=preferences.modes?.[mode];
  if(!p||!Number.isFinite(p.minFF)||!Number.isFinite(p.maxFF)||p.minFF<1||p.maxFF>3||p.minFF>p.maxFF||!Number.isSafeInteger(p.queueSize)||p.queueSize<1||p.queueSize>(['chain','mug'].includes(mode)?50:5))return finish('unavailable','Mode preferences invalid');
  if(!fresh(actor.locationAt,limits?.locationMs)||typeof actor.location!=='string'||!actor.location||actor.travelling!==false)return finish('unavailable','Current location unconfirmed');
  if(mode==='war'&&(!war||war.active!==true||war.order!=='attack'||!fresh(war.at,limits?.orderMs)))return finish('hold','War attack order not confirmed');
  if(!Array.isArray(targets))return finish('unavailable','Target evidence unavailable');
  const counts=new Map();
  for(const t of targets)if(positiveId(t?.id))counts.set(t.id,(counts.get(t.id)||0)+1);
  for(const t of targets){
    const id=t?.id;
    const deny=reason=>rejected.push({id:positiveId(id)?id:null,reason});
    if(!positiveId(id)||id===actor.id||counts.get(id)!==1){deny('Invalid, self or duplicate target');continue;}
    if(t.relationship!=='opponent'||!fresh(t.relationshipAt,limits?.relationshipMs)){deny('Opponent relationship unconfirmed');continue;}
    const outsideReason=outsideTargetEligibility({mode,target:t,now,limits,preferences});
    if(outsideReason){deny(outsideReason);continue;}
    if(t.location!==actor.location||!fresh(t.statusAt,limits?.statusMs)||t.status!=='ready'){deny('Not confirmed available in current location');continue;}
    if(mode==='war'&&(t.warEligible!==true||t.warId!==war.id||!positiveId(war.id))){deny('Not in eligible war queue');continue;}
    if(mode==='retaliation'&&(!Number.isFinite(t.retaliationUntil)||t.retaliationUntil<=now)){deny('Retaliation opportunity expired or unconfirmed');continue;}
    if(mode==='overseas'&&actor.location==='Torn'){deny('Not overseas');continue;}
    if(t.reservation?.blocked!==false||!fresh(t.reservation.at,limits?.reservationMs)){deny('Reservation unavailable or blocked');continue;}
    if(t.ff?.actorId!==actor.id||!fresh(t.ff.at,limits?.ffMs)||!Number.isFinite(t.ff.value)||t.ff.value<p.minFF||t.ff.value>p.maxFF){deny('Personal FF outside range or unconfirmed');continue;}
    if(t.excluded!==false){deny('Excluded or exclusion status unknown');continue;}
    const h=t.history;
    const verified=h?.actorId===actor.id&&h?.targetId===id&&h.verified===true&&fresh(h.at,limits?.historyMs);
    const priorWin=verified&&h.lastResult==='win',priorLoss=verified&&h.lastResult==='loss';
    if(priorLoss&&p.allowRecentLoss!==true){deny('Verified recent loss');continue;}
    if(t.difficulty!=='standard'&&t.difficulty!=='hard'){deny('Difficulty unconfirmed');continue;}
    if(t.difficulty==='hard'&&p.allowHard!==true&&!priorWin){deny('Hard target; no verified prior win');continue;}
    // Input order comes from existing FS scheduling / mode ranking, not a second ranking engine.
    if(priorWin)wins.add(id);
    queue.push({id,ff:t.ff.value,warning:priorLoss?'Previous loss':t.difficulty==='hard'?(priorWin?'Hard target; previous win is not a guarantee':'Hard target; opt-in') : null});
  }
  // Preserve provider order within each group; never change war or retaliation ranking.
  if(['chain','mug'].includes(mode)&&preferences.outsideTargets?.preferWins!==false)queue.sort((a,b)=>Number(wins.has(b.id))-Number(wins.has(a.id)));
  return {state:queue.length?'prepared':'empty',reason:queue.length?null:'No confirmed eligible targets',mode,queue:queue.slice(0,p.queueSize),rejected};
}
return {buildAttackPlan};
 })();
 const part9=(()=>{
'use strict';
// Disconnected native DOM renderer; emits explicit intents only.
function mountAttackBar({document,host,onAction,savedOpponents,commandStrip=false,trustedActions=false}={}){
 if(!document?.createElement||!host?.append||typeof onAction!=='function')throw TypeError('Attack bar requires a host and action dispatcher');
 const root=document.createElement('div');root.className=commandStrip===true?'fs-aa-bar fs-aa-compact':'fs-aa-bar';root.setAttribute('role','group');root.setAttribute('aria-label','Attack Assistant');
 const group=document.createElement('div');group.className='fs-aa-group';root.append(group);
 const menu=document.createElement('div');menu.className='fs-aa-menu';menu.hidden=true;menu.setAttribute('role','group');menu.setAttribute('aria-label','Attack Assistant options');root.append(menu);
 const paths={skip:'M4 12h12 M10 6l6 6-6 6 M20 5v14',swords:'M3 3l14 14 M3 3v5l5-5 M21 3L7 17 M21 3v5l-5-5 M14 14l6 6 M4 20l6-6 M16 20l4-4 M4 16l4 4',hospital:'M12 4v16 M4 12h16',link:'M10 13l4-4 M8 16l-2 2a4 4 0 01-6-6l5-5a4 4 0 016 0 M16 8l2-2a4 4 0 016 6l-5 5a4 4 0 01-6 0',orders:'M5 4h14v17H5z M9 8h6 M9 12h6 M9 16h6',down:'M5 9l7 7 7-7'};
 function node(tag,cls,parent){const n=document.createElement(tag);n.className=cls;parent.append(n);return n;}
 function icon(parent,key){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');svg.setAttribute('class','fs-aa-icon');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');path.setAttribute('d',paths[key]||paths.swords);path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','1.8');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');svg.append(path);parent.replaceChildren(svg);}
 function button(parent,cls,label){const n=node('button',cls,parent);n.type='button';n.setAttribute('aria-label',label);return n;}
 const next=button(group,'fs-aa-next','Next opponent'),nextIcon=node('span','fs-aa-icon-wrap',next),nextText=node('span','fs-aa-text',next),name=node('span','fs-aa-name',nextText),label=node('span','fs-aa-label',nextText),meta=node('span','fs-aa-meta',nextText),order=node('span','fs-aa-order',next);
 const pick=commandStrip?node('span','fs-aa-pick-info',nextText):null;
 if(pick)pick.hidden=true;
 const skipNow=commandStrip?button(group,'fs-aa-skip','Skip opponent'):null;
 if(skipNow)skipNow.hidden=true;
 const targets=commandStrip&&savedOpponents?button(group,'fs-aa-targets','Targets'):null;
 const count=targets?node('strong','fs-aa-total',targets):null;
 if(targets){
  targets.hidden=true;targets.setAttribute('aria-expanded','false');
  node('span','fs-aa-target-caption',targets).textContent='Targets';
 }
 const save=button(group,'fs-aa-save','Chain Save: outside ranked war hit');icon(save,'link');const saveText=node('span','fs-aa-save-label',save);saveText.textContent=commandStrip===true?'Save Chain':'Save';
 const retaliation=commandStrip===true?button(group,'fs-aa-retal','Retaliation'):null;let retalLabel;if(retaliation){icon(retaliation,'hospital');retalLabel=node('span','fs-aa-retal-label',retaliation);retalLabel.textContent='Retal';retaliation.hidden=true;retaliation.disabled=true;}
 const drop=button(group,'fs-aa-drop','Attack modes and settings');icon(drop,'down');drop.setAttribute('aria-expanded','false');const dropMode=commandStrip===true?node('span','fs-aa-current-mode',drop):null;
 const warCount=dropMode?node('span','fs-aa-war-count',drop):null;
 if(warCount)warCount.hidden=true;
 const warClock=dropMode?node('span','fs-aa-war-clock',drop):null;
 if(warClock)warClock.hidden=true;
 const warLine=node('div','fs-aa-war-line',commandStrip?menu:root);warLine.hidden=true;
 const usage=node('span','fs-aa-usage',warLine);
 usage.hidden=true;
 const notice=node('span','fs-aa-war-warning',warLine);
 const identity=node('span','fs-aa-war-person',warLine);
 const eligible=node('span','fs-aa-eligible',warLine);
 const detail=node('span','fs-aa-war-detail',warLine);
 const conflict=node('span','fs-aa-war-conflict',warLine);
 conflict.hidden=true;conflict.setAttribute('role','status');
 const early=button(warLine,'fs-aa-war-early','Open releasing opponent');
 const lineup=node('div','fs-aa-lineup',menu);
 lineup.hidden=true;lineup.setAttribute('role','list');lineup.setAttribute('aria-label','Next opponents');
 const heading=node('div','fs-aa-lineup-head',lineup);
 node('span','',heading).textContent='Up next';
 const available=node('span','fs-aa-ready-count',heading);
 const cycle=button(heading,'fs-aa-cycle','Show next opponent');cycle.textContent='Show next';cycle.hidden=true;
 function player(t){return t.name&&t.name!=='#'+t.id?t.name+' #'+t.id:'#'+t.id;}
 function hospitalTime(seconds){return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');}
 const places=Array.from({length:3},(_,i)=>{
  const row=node('div','fs-aa-lineup-row',lineup);row.setAttribute('role','listitem');
  const rank=node('span','fs-aa-rank',row);
  const person=node('strong','fs-aa-person',row);
  const status=node('span','fs-aa-status',row),ff=node('span','fs-aa-estimate',row),note=node('span','fs-aa-hint',row);
  const visit=button(row,'fs-aa-visit','Open attack page');visit.hidden=true;visit.textContent='Open';
  visit.addEventListener('click',e=>{
   if(!trusted(e)||destroyed||!opened||root.hidden||lineup.hidden||row.hidden||visit.hidden||visit.disabled)return;
   visitMatched(firstRow+i,'lineup');
  });
  const forecast=node('div','fs-aa-forecast',row);
  const chance=node('span','fs-aa-chance',forecast),respect=node('span','fs-aa-return',forecast);
  const stats=node('span','fs-aa-stats',forecast);
  return {row,rank,person,status,ff,note,visit,forecast,chance,respect,stats};
 });
 const pager=node('div','fs-aa-pager',lineup);pager.hidden=true;
 const back=button(pager,'fs-aa-page-back','Previous War opponents');
 const range=node('span','fs-aa-page-range',pager);range.setAttribute('aria-live','polite');
 const forward=button(pager,'fs-aa-page-forward','More War opponents');
 back.textContent='Previous';forward.textContent='More';
 let firstRow=0,browseScope=null;
 for(const [control,step] of [[back,-1],[forward,1]])control.addEventListener('click',e=>{
  if(!trusted(e)||destroyed||!opened||root.hidden||lineup.hidden||pager.hidden||control.disabled||!current)return;
  firstRow+=step*places.length;
  fillLineup(current.view);
 });
 function battleStats(value){
  if(!Number.isFinite(value)||value<=0)return '';
  for(const [n,unit] of [[1e12,'T'],[1e9,'B'],[1e6,'M'],[1e3,'K']])
   if(value>=n)return 'Est. stats '+Number((value/n).toPrecision(3))+unit;
  return 'Est. stats '+Math.round(value);
 }
 function probability(t,war){
  const pct=war?t?.estimate?.chance:t?.fightsSeen>=3?t.chance:null;
  return Number.isSafeInteger(pct)&&pct>0&&pct<100?pct:null;
 }
 function strengthWarning(t,own){
  if(!t)return '';
  if(Number.isFinite(own)&&own>0&&Number.isFinite(t.total)&&t.total>0)
   return t.total>=2*own?'Estimated stats at least twice yours':'';
  return (t.ff??t.value)>=2.5?'High Fair Fight rating':'';
 }
 function difficulty(element,pct){
  element.dataset.strongWin=String(pct>80);
  element.dataset.difficulty=pct===null?'unknown':pct>80?'easy':pct>=50?'even':'hard';
 }
 function fillLineup(v){
  const war=v.mode==='war',w=war?v.warInfo:null;
  const scope=w?[current.actorId,w.war,!!w.preview,w.kickoff,w.config.strategy,w.config.activity].join('/'):null;
  const list=w?.ready?.length?w.ready:v.lineup||[];
  if(!opened||!scope||scope!==browseScope)firstRow=0;
  browseScope=scope;
  firstRow=Math.max(0,Math.min(firstRow,Math.floor((list.length-1)/places.length)*places.length));
  const rows=list.slice(firstRow,firstRow+places.length);
  pager.hidden=!w||list.length<=places.length;
  back.disabled=firstRow===0;forward.disabled=firstRow+rows.length>=list.length;
  const caption=pager.hidden?'':(firstRow+1)+'\u2013'+(firstRow+rows.length)+' of '+list.length;
  if(range.textContent!==caption)range.textContent=caption;
  lineup.hidden=!commandStrip||!rows.length;
  const matched=war&&v.warInfo?.preview;
  cycle.hidden=!matched||list.length<2;
  available.textContent=v.urgent?'Under '+v.timer+'s \u00b7 Fastest':v.count+' '+(war?'eligible':'queued');
  for(const [i,place] of places.entries()){
   const {row,person,status,ff,note,forecast,chance,respect}=place,t=rows[i];
   place.rank.textContent=String(firstRow+i+1);
   place.visit.hidden=!matched||!t;
   place.visit.disabled=!matched||!v.warInfo.canVisit||!t;
   if(matched&&t)place.visit.setAttribute('aria-label','Open attack page for '+player(t));
   note.hidden=!!matched;
   const e=war&&t?.estimate;
   const pct=probability(t,war);
   difficulty(row,pct);
   const warn=strengthWarning(t,v.myStats);
   place.stats.textContent=[warn?'\u26a0 '+warn:'',t?.regular?'\u2713\u2713 Repeat wins':t?.beaten?'\u2713 Beaten before':'',battleStats(t?.total)].filter(Boolean).join(' \u00b7 ');
   row.dataset.beaten=String(t?.beaten===true);
   place.stats.hidden=!place.stats.textContent;
   forecast.hidden=!e&&pct===null&&place.stats.hidden;
   chance.textContent=pct===null?(e?'Win \u00b7 need 3 results':''):
    'Win ~'+pct+'% \u00b7 '+(e?.viaFF||t?.viaFF?'similar FF \u00b7 '+(e?e.wins+e.losses:t.fightsSeen)+' results':
     e?e.wins+'W '+e.losses+'L'+(e.past?' \u00b7 90d':''):t.fightsSeen+' results');
   respect.textContent=!e?'':e.respect===null?'R/attack \u2014':'~'+e.respect.toFixed(2)+' R/attack \u00b7 '+(e.respect/25).toFixed(3)+' R/E';
   row.hidden=!t;
   if(!t){for(const cell of [person,status,ff,note])cell.textContent='';continue;}
   const starred=v.stars?.includes(t.id);
   person.textContent=war?player(t):(starred?'\u2605 ':'')+'#'+t.id;
   person.title=war?t.name+' ['+t.id+']':'Level '+t.level;
   status.textContent=war?t.until?'Soon':t.activityKnown===false?'Unknown':t.online?'Online':'Offline':'L'+t.level;
   status.dataset.online=String(war&&t.online&&!t.until);
   ff.textContent='FF '+(war?t.ff:t.value).toFixed(2);
   note.textContent=war?t.finish:v.mode==='mug'&&Number.isFinite(t.per25)?'$'+t.per25.toLocaleString('en-US')+'/25E':t.activity?t.activity+' ago':(t.days?t.days+'d':'<1d')+' ago';
  }
 }
 const warOptions=node('div','fs-aa-menu-heading fs-aa-war-options',menu);warOptions.hidden=true;
 const options=new Map(['strategy','activity','wins','efficiency','hospital','lead','overflow','spread'].map(k=>[k,button(warOptions,'fs-aa-menu-action',k)]));
 const summary=node('div','fs-aa-menu-note fs-aa-war-summary',warOptions);
 const dashboard=node('div','fs-aa-lineup-head',summary);
 node('span','',dashboard).textContent='My war';
 const attempts=node('span','fs-aa-ready-count',dashboard);
 const stats=node('div','fs-aa-stats',summary);
 const values=['Wins / losses','Respect','R / energy \u00b7 est.','Retals won'].map(title=>{
  const item=node('div','fs-aa-metric',stats),v=node('strong','',item);
  node('span','',item).textContent=title;
  return v;
 });
 const coverage=node('div','fs-aa-coverage',summary);
 const departures=node('div','fs-aa-releases',menu);departures.hidden=true;
 const caption=node('div','fs-aa-lineup-head',departures);
 node('span','',caption).textContent='Leaving hospital';
 const releaseCount=node('span','fs-aa-ready-count',caption);
 const clockRows=node('div','fs-aa-release-list',departures);
 let clockKey='';
 function countdown(w){
  const rows=w?.mode==='war'?w.releases||[]:[];
  departures.hidden=!rows.length;
  const key=JSON.stringify(rows);
  if(clockKey===key)return;
  clockKey=key;releaseCount.textContent=rows.length+' within 30s';
  // Update in place to avoid moving a scrolled list every second.
  if(clockRows.children?.length!==rows.length){
   clockRows.replaceChildren();
   for(const t of rows){
    const line=node('div','fs-aa-release-row',clockRows);
    node('strong','fs-aa-person',line);node('span','fs-aa-estimate',line);node('b','',line);
   }
  }
  rows.forEach((t,i)=>{
   const [name,estimate,time]=clockRows.children[i].children;
   name.textContent=t.name;name.title=t.name+' ['+t.id+']';
   estimate.textContent='FF '+t.ff.toFixed(2);time.textContent=hospitalTime(t.seconds);
  });
 }
 const reserved=node('div','fs-aa-reservations',menu);reserved.hidden=true;
 const reservedHead=node('div','fs-aa-lineup-head',reserved);
 node('span','',reservedHead).textContent='Teammate reservations';
 const totalHeld=node('span','fs-aa-ready-count',reservedHead);
 const timers=node('div','fs-aa-holds',reserved);
 let heldKey='';
 function renderHolds(w){
  const holds=w?.reservations||[],key=JSON.stringify(holds);
  reserved.hidden=!holds.length;
  if(key===heldKey)return;
  heldKey=key;totalHeld.textContent=String(holds.length);
  if(timers.children?.length!==holds.length){
   timers.replaceChildren();
   for(const item of holds)node('span','fs-aa-lease',timers);
  }
  holds.forEach((t,i)=>{timers.children[i].textContent='#'+t.id+' \u00b7 '+t.seconds+'s';});
 }
 const hide=button(warOptions,'fs-aa-menu-action fs-aa-war-hide','Hide for this war');
 const restore=button(warOptions,'fs-aa-menu-action fs-aa-war-restore','Restore hidden opponents');
 const warHelp=node('div','fs-aa-menu-note',warOptions);
 const previous=node('div','fs-aa-menu-note fs-aa-previous',warOptions);previous.hidden=true;
 const preview=node('div','fs-aa-menu-heading fs-aa-preview',menu);preview.hidden=true;
 const menuNext=button(menu,'fs-aa-menu-action','Next opponent');menuNext.textContent='Next opponent';
 const menuSave=button(menu,'fs-aa-menu-action','Chain Save: outside ranked war hit');menuSave.textContent='Chain Save';
 const menuSkip=button(menu,'fs-aa-menu-action','Skip next opponent');menuSkip.textContent='Skip next opponent';
 const menuSkipSave=button(menu,'fs-aa-menu-action','Skip Chain Save opponent');menuSkipSave.textContent='Skip Chain Save opponent';
 const undoSkip=button(menu,'fs-aa-menu-action fs-aa-undo','Undo skip');undoSkip.hidden=true;
 const queueDetails=node('div','fs-aa-queue-overview',menu);queueDetails.hidden=true;
 const queueHead=node('div','fs-aa-lineup-head',queueDetails);
 const queueTitle=node('span','',queueHead),queueStat=node('span','fs-aa-ready-count',queueHead);
 const queueReason=node('div','fs-aa-queue-reason',queueDetails);
 const queueCounts=node('div','fs-aa-coverage',queueDetails);
 const timerOption=button(menu,'fs-aa-menu-action fs-aa-chain-threshold','Fastest timer');
 timerOption.hidden=true;
 timerOption.addEventListener('click',e=>{
  if(!trusted(e)||destroyed||!opened||root.hidden||timerOption.hidden||current?.view?.mode!=='chain')return;
  onAction({kind:'chain-timer',actorId:current.actorId,mode:'chain'});
 });
 const results=savedOpponents?.results;
 const recent=button(menu,'fs-aa-menu-action fs-aa-results','Last 10 fights');
 const cooldown=button(menu,'fs-aa-menu-action fs-aa-cooldown','Mug cooldown');
 const demotion=button(menu,'fs-aa-menu-action fs-aa-demotion','Move recent losses down');
 const historyPanel=node('div','fs-aa-history',menu);
 historyPanel.setAttribute('role','status');
 recent.hidden=cooldown.hidden=demotion.hidden=historyPanel.hidden=true;
 let historyJob=null;
 function clearHistory(){
  historyJob=null;historyPanel.hidden=true;historyPanel.textContent='';
  recent.textContent='Last 10 fights';recent.setAttribute('aria-expanded','false');
 }
 function showOptions(v){
  const o=v.resultOptions;
  recent.hidden=demotion.hidden=!results||!o;
  cooldown.hidden=recent.hidden||v.mode!=='mug';
  if(recent.hidden){clearHistory();return;}
  if(historyJob&&!historyPanel.hidden){
   const latest=results.snapshot?.(current.actorId);
   if(latest&&latest.checked>historyJob.checked)paintResults(latest);
  }
  cooldown.textContent='Mug cooldown \u00b7 '+(o.hours?o.hours+'h':'Off');
  demotion.textContent='Loss priority \u00b7 '+(o.days?'Lower for '+o.days+'d':'Off');
  for(const b of [cooldown,demotion])b.setAttribute('aria-label',b.textContent);
 }
 for(const [b,key] of [[cooldown,'hours'],[demotion,'days']])b.addEventListener('click',e=>{
  if(trusted(e)&&opened&&!destroyed&&!root.hidden&&!b.hidden&&current)results.cycle(current.actorId,key);
 });
 recent.addEventListener('click',async e=>{
  if(!trusted(e)||!opened||destroyed||root.hidden||recent.hidden||!current)return;
  if(!historyPanel.hidden){clearHistory();return;}
  const actor=current.actorId,task={};historyJob=task;
  const live=()=>historyJob===task&&opened&&!destroyed&&!root.hidden&&current?.actorId===actor;
  recent.textContent='Hide fights';recent.setAttribute('aria-expanded','true');
  historyPanel.hidden=false;historyPanel.textContent='Checking your fights\u2026';
  let data;
  try{data=await results.read(actor,live);}catch{}
  if(!live())return;
  paintResults(data);
 });
 function paintResults(data){
  historyJob.checked=data?.checked??0;
  if(!data?.checked){historyPanel.textContent='History unavailable \u00b7 retry in 1 min';return;}
  historyPanel.textContent='';
  const stamp=t=>new Date(t).toISOString().slice(5,16).replace('T',' ');
  node('div','fs-aa-menu-note',historyPanel).textContent=(data.stale?'Saved \u00b7 ':'Checked \u00b7 ')+stamp(data.checked)+' TCT';
  if(!data.rows.length)node('div','fs-aa-menu-note',historyPanel).textContent='No recent outgoing fights found';
  for(const r of data.rows){
   const row=node('div','fs-aa-result',historyPanel);
   node('span','',row).textContent='#'+r.target;
   node('strong','',row).textContent=r.result;
   node('span','',row).textContent=stamp(r.at);
  }
 }
 const activeWithin=button(menu,'fs-aa-menu-action fs-aa-active-hours','Recent activity filter');
 const earnings=button(menu,'fs-aa-menu-action fs-aa-earnings','Rank by my history');
 activeWithin.hidden=earnings.hidden=true;
 let readingLog=null;
 activeWithin.addEventListener('click',e=>{
  if(!trusted(e)||destroyed||!opened||root.hidden||activeWithin.hidden||current?.view?.mode!=='mug')return;
  onAction({kind:'mug-hours',actorId:current.actorId,mode:'mug'});
 });
 earnings.addEventListener('click',async e=>{
  if(!trusted(e)||destroyed||!opened||root.hidden||earnings.hidden||earnings.disabled||readingLog||current?.view?.mode!=='mug')return;
  const actor=current.actorId,job={};readingLog=job;earnings.disabled=true;
  earnings.textContent='Checking history\u2026';
  const live=()=>!destroyed&&opened&&!root.hidden&&readingLog===job&&current?.actorId===actor&&current.view.mode==='mug';
  try{
   const ok=await savedOpponents.rank(actor,'mug',live,()=>{});
   if(ok&&live())updateList();
  }finally{if(readingLog===job){readingLog=null;earnings.disabled=false;earnings.textContent='Rank by my history';}}
 });
 function queueInfo(v){
  const summary=v.queueReport,t=v.lineup?.[0],chain=v.mode==='chain';
  timerOption.hidden=!chain||!v.queueSort;
  activeWithin.hidden=v.mode!=='mug'||!v.hours;
  activeWithin.textContent='Active within '+(v.hours>=24?v.hours/24+'d':v.hours+'h');
  activeWithin.setAttribute('aria-label',activeWithin.textContent);
  earnings.hidden=v.mode!=='mug'||!summary||!savedOpponents?.rank;
  if(!readingLog){
   earnings.textContent=summary?.proceeds?'History loaded':'Rank by my history';
   earnings.disabled=!!summary?.proceeds;
  }
  timerOption.textContent=v.timer?'Fastest below '+v.timer+'s':'Timer override off';
  timerOption.setAttribute('aria-label',timerOption.textContent);
  queueDetails.hidden=!summary||!v.queueSort;
  if(queueDetails.hidden)return;
  queueTitle.textContent=chain?'Chain':'Mug';
  queueDetails.dataset.urgent=String(!!v.urgent);
  const seconds=v.remaining;
  queueStat.textContent=chain&&seconds?Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')+' left':summary.eligible+' eligible';
  queueCounts.textContent=summary.reviewed+' checked \u00b7 '+summary.missing+' need FF \u00b7 '+summary.excluded+' filtered'+(summary.cooling?' \u00b7 '+summary.cooling+' on cooldown':'');
  if(!t){
   const range=!Number.isFinite(summary.minFF)||!Number.isFinite(summary.maxFF)?'FF unavailable':summary.minFF===summary.maxFF?'FF '+summary.minFF.toFixed(2)+' only':'FF '+summary.minFF.toFixed(2)+'\u2013'+summary.maxFF.toFixed(2);
   queueReason.textContent=range+' \u00b7 '+(summary.rangeMiss??0)+' outside range \u00b7 Refresh in '+summary.refreshIn+'s';
   return;
  }
  if(chain){
   queueReason.textContent=(v.urgent?'Fastest':v.queueSort==='Fastest'?'Fastest \u00b7 Low stats within 0.25 FF bands':v.queueSort)+' \u00b7 '+t.days+'d inactive \u00b7 Minimum '+summary.inactive+'d';
  }else{
   const paid=t.mugCount?t.paid+'/'+t.mugCount+' paid':'No payout history';
   const estimate=Number.isFinite(t.per25)?'Est. $'+t.per25.toLocaleString('en-US')+' / 25E':'Too few samples';
   queueReason.textContent=t.activity+' ago \u00b7 '+(summary.proceeds?paid+' \u00b7 '+estimate:
    v.queueSort==='Payout'?'Easy wins until history is loaded':'FF '+t.value.toFixed(2)+' \u00b7 '+v.queueSort);
  }
 }
 const sortOutside=button(menu,'fs-aa-menu-action fs-aa-queue-sort','Queue priority');
 sortOutside.hidden=true;
 const star=button(menu,'fs-aa-menu-action fs-aa-star','Favourite opponent');
 const favourites=button(menu,'fs-aa-menu-action fs-aa-favourites','Personal favourites');
 const savedStars=node('div','fs-aa-menu-heading fs-aa-stars',menu);
 let starsOpen=false,starKey='';
 star.hidden=favourites.hidden=savedStars.hidden=true;
 function renderStars(view,actor){
  const list=view.stars||[];
  star.hidden=!view.queued||!view.stars;
  const chosen=list.includes(view.targetId);
  star.textContent=(chosen?'\u2605 Remove #':'\u2606 Save #')+view.targetId;
  star.setAttribute('aria-label',star.textContent+' '+(chosen?'from':'to')+' favourites');
  star.disabled=!chosen&&list.length>=100;
  favourites.hidden=!view.stars;
  favourites.textContent='Favourites ('+list.length+')';
  savedStars.hidden=!starsOpen||!view.stars;
  favourites.setAttribute('aria-expanded',String(!savedStars.hidden));
  const key=actor+'|'+view.mode+'|'+list.join(',');
  if(key===starKey)return;
  starKey=key;savedStars.replaceChildren();
  node('div','fs-aa-menu-note',savedStars).textContent='On this device \u00b7 Choose Favourites priority to put eligible saved players first. Up to 100.';
  for(const targetId of list){
   const b=button(savedStars,'fs-aa-menu-action','Remove #'+targetId+' from favourites');
   b.textContent='Remove #'+targetId;
   b.addEventListener('click',e=>{
    if(trusted(e)&&!destroyed&&opened&&!root.hidden&&!savedStars.hidden&&key===starKey&&actor===current?.actorId)
     onAction({kind:'star',actorId:actor,mode:view.mode,targetId,remove:true});
   });
  }
 }
 star.addEventListener('click',e=>{
  if(!trusted(e)||destroyed||!opened||root.hidden||star.hidden||star.disabled||!current?.view?.queued)return;
  const v=current.view;
  onAction({kind:'star',actorId:current.actorId,mode:v.mode,targetId:v.targetId,remove:v.stars.includes(v.targetId)});
 });
 favourites.addEventListener('click',e=>{
  if(!trusted(e)||destroyed||!opened||root.hidden||favourites.hidden||!current)return;
  starsOpen=!starsOpen;renderStars(current.view,current.actorId);
 });
 const saved=savedOpponents?button(menu,'fs-aa-menu-action fs-aa-enemies','Saved enemies'):null;
 const panel=saved?node('div','fs-aa-menu-heading fs-aa-enemy-list',menu):null;
 let showing=null,painted;
 function showTotal(mode,value){
  if(!targets)return;
  const known=Number.isSafeInteger(value)&&value>=0;
  const text=known?String(value):'\u2014',name=mode==='chain'?'Chain':'Mug';
  if(count.textContent!==text)count.textContent=text;
  const label=name+' targets \u00b7 '+(known?value+' eligible in the last 24 hours':'count unavailable');
  if(targets.title!==label){targets.title=label;targets.setAttribute('aria-label',label);}
 }
 function updateTotal(actor,mode){
  if(!targets)return;
  targets.hidden=saved.hidden;
  targets.disabled=!!current?.savingMode;
  if(targets.hidden){count.textContent='';targets.title='';targets.setAttribute('aria-label','Targets');return;}
  // Combat hides Targets. The visible disabled next button still owns the backup queue.
  const live=()=>!destroyed&&!root.hidden&&(!targets.hidden||root.dataset.fighting==='true'&&!next.hidden)&&current?.actorId===actor&&current?.view?.mode===mode;
  showTotal(mode,savedOpponents.total(actor,mode));
  if(showing||targets.disabled)return;
  const task=savedOpponents.warm(actor,mode,live);
  if(task)task.then(()=>{
   if(!live())return;
   showTotal(mode,savedOpponents.total(actor,mode));
   if(showing)updateList();
  }).catch(()=>{if(live())showTotal(mode,null);});
 }
 let cooldownRows=[];
 function updateCooldowns(actor,mode){
  if(mode!=='mug'||!results||!cooldownRows.length)return;
  const tips=results.policy(actor,Date.now());
  for(const {row,b,label} of cooldownRows){
   const mins=Math.ceil(tips.remaining(row.id)/60000);
   const left=mins>=60?Math.floor(mins/60)+'h '+mins%60+'m':mins+'m';
   const text=label+(mins?' \u00b7 Mug cooldown \u00b7 '+left+' left':'');
   if(b.textContent!==text){b.textContent=text;b.setAttribute('aria-label','Check '+text);}
   b.disabled=row.outside===true||mins>0;
  }
 }
 function hideList(){
  cooldownRows=[];
  if(!panel)return;
  menu.className='fs-aa-menu';showing=null;painted=undefined;panel.hidden=true;panel.replaceChildren();
  targets?.setAttribute('aria-expanded','false');
  saved.textContent='Saved enemies';saved.setAttribute('aria-expanded','false');
 }
 function updateList(requested){
  if(!saved)return;
  const actor=current?.actorId,mode=current?.view?.mode;
  saved.hidden=!savedOpponents.available(actor,mode);
  updateTotal(actor,mode);
  if(saved.hidden||!opened||showing?.mode!==mode||showing?.actor!==actor){if(showing)hideList();return;}
  const ticket=showing;
  const live=()=>!destroyed&&opened&&!root.hidden&&!menu.hidden&&!panel.hidden&&showing===ticket;
  savedOpponents.poll(actor,mode,live,(rows,ranked,pool)=>{
   if(!live())return;
   showTotal(mode,pool?.total);
   if(painted===rows){updateCooldowns(actor,mode);return;}
   cooldownRows=[];
   painted=rows;panel.replaceChildren();panel.scrollTop=0;
   if(pool){
    const dash=node('div','fs-aa-pool',panel);
    dash.setAttribute('aria-label','Enemy intelligence');
    const stat=(value,caption)=>{
     const box=node('div','fs-aa-stat',dash);
     node('strong','',box).textContent=String(value);
     node('span','',box).textContent=caption;
    };
    stat(pool.total,mode==='chain'?'Chain pool':'Mug pool');
    stat(pool.recent,'Last 15 min');
    stat(ranked?rows.filter(r=>r.tier===0).length:'\u2014','FF fits here');
    node('div','fs-aa-menu-note',panel).textContent='Eligible targets checked in the last 24 hours. Recent checks include repeat visits.';
    if(pool.total){
     const pages=Math.min(40,Math.ceil(pool.total/25)),controls=node('div','fs-aa-pages',panel);
     const end=pool.scanned??Math.min(pages,pool.page+(pool.wide?2:1));
     for(const delta of [-1,1]){
      if(delta===1)node('span','',controls).textContent=(pool.page+1)+(end>pool.page+1?'\u2013'+end:'')+' / '+pages;
      const b=button(controls,'fs-aa-menu-action',delta<0?'Previous enemies':'More enemies');
      b.textContent=delta<0?'Previous':'Next';
      const nextPage=delta>0?end:pool.page-1;
      b.disabled=nextPage<0||nextPage>=pages;
      b.hidden=pages===1;
      b.addEventListener('click',e=>{
       if(!trusted(e)||!live()||b.disabled||painted!==rows)return;
       updateList(nextPage);
      });
     }
     controls.hidden=pages===1;
     node('div','fs-aa-menu-note',panel).textContent='Newest check '+(pool.latest?pool.latest+'m':'<1m')+' ago \u00b7 Torn checks availability';
    }
   }
   const head=node('div','fs-aa-menu-note',panel);
   head.textContent=!rows?'List unavailable \u00b7 use Find targets':!rows.length?'None saved yet \u00b7 use Find targets':(mode==='chain'?'Chain':'Mug')+' \u00b7 '+rows.length+' saved \u00b7 tap to select';
   if(rows?.length){
    if(ranked&&!ranked.quick){
     head.textContent='Your FF \u00b7 '+(ranked.history?'recent fights':'fight history unavailable')+
      (mode==='mug'?(ranked.proceeds?' \u00b7 average mug':' \u00b7 mug log unavailable'):'')+
      (rows.some(r=>r.value===null)?' \u00b7 missing FF needs a check':'');
     if(ranked.history)node('div','fs-aa-menu-note',panel).textContent='Win estimate from 3+ personal fights in 90 days.'+
      (mode==='mug'?' Per 25E uses your average payout including zeroes \u00d7 estimated win chance. Needs 3+ fights and 3+ mugs. Repeat payout means at least 2 in 3 paid.':'');
    }else{
     const order=button(panel,'fs-aa-menu-action fs-aa-enemy-rank','Rank for me');
     order.textContent='Rank for me';
     const note=node('div','fs-aa-menu-note',panel);
     note.textContent='Attack Next uses your FF. Rank for me adds recent fights'+(mode==='mug'?' and mug history':'')+'. Private to you.';
     order.addEventListener('click',async event=>{
      if(!trusted(event)||!live()||painted!==rows||order.disabled)return;
      order.disabled=true;order.textContent='Checking your FF\u2026';
      let message='';
      const ok=await savedOpponents.rank(actor,mode,live,m=>{message=m;});
      if(!live())return;
      if(ok){painted=undefined;updateList();}
      else{order.disabled=false;order.textContent='Rank for me';note.textContent=message||'Check your FFScouter key or try again later';}
     });
    }
   }
   for(const row of rows||[]){
    const detail=ranked?' \u00b7 '+(row.value===null?'FF pending':'FF '+row.value.toFixed(2))+(row.outside?' \u00b7 outside filters':'')+
     (row.win?' \u00b7 won':'')+(row.average!==null?' \u00b7 avg $'+row.average.toLocaleString('en-US'):'')+
     (row.chance!=null?' \u00b7 Est. '+row.chance+'% win ('+row.wins+'/'+row.fightsSeen+')':ranked.history?' \u00b7 Too few fights':'')+
     (Number.isFinite(row.per25)?' \u00b7 Est. $'+row.per25.toLocaleString('en-US')+' / 25E':'')+
     (row.mugCount?' \u00b7 '+row.paid+'/'+row.mugCount+' paid'+(row.repeat?' \u00b7 Repeat payout \u00b7 typical $'+row.typical.toLocaleString('en-US'):''):''):' \u00b7 checked '+(row.minutes?row.minutes+'m':'<1m')+' ago';
    const label='#'+row.id+' \u00b7 L'+row.level+' \u00b7 '+(row.days?row.days+'d':'<1d')+' inactive'+detail;
    const b=button(panel,'fs-aa-menu-action fs-aa-enemy','Check '+label);b.textContent=label;b.disabled=row.outside===true;
    if(mode==='mug'&&results)cooldownRows.push({row,b,label});
    b.addEventListener('click',event=>{
     if(!trusted(event)||b.disabled||!live()||painted!==rows||!current?.canSelectSaved||!savedOpponents.contains(actor,mode,row.id))return;
     close(false);onAction({kind:'find',source:'next',actorId:actor,mode,savedId:row.id});
    });
   }
   updateCooldowns(actor,mode);
  },requested);
 }
 function openList(event){
  if(!trusted(event)||destroyed||!opened||root.hidden||saved.hidden||!savedOpponents.available(current.actorId,current.view.mode))return;
  if(showing){hideList();return;}
  const direct=event.currentTarget===targets;
  if(direct)menu.className='fs-aa-menu fs-aa-list-only';
  showing={actor:current.actorId,mode:current.view.mode,direct};
  targets?.setAttribute('aria-expanded','true');
  panel.hidden=false;panel.textContent='Loading saved enemies\u2026';saved.textContent='Hide enemies';saved.setAttribute('aria-expanded','true');updateList();
 }
 saved?.addEventListener('click',openList);
 targets?.addEventListener('click',event=>{
  if(!trusted(event)||destroyed||root.hidden||targets.hidden||targets.disabled||!current)return;
  if(showing){close(false);return;}
  opened=true;menu.hidden=false;drop.setAttribute('aria-expanded','false');
  openList(event);
 });
 hideList();
 const modeLabel=node('div','fs-aa-menu-heading fs-aa-mode-caption',menu);modeLabel.textContent='Attack mode';
 const modes=['war','chain','mug','overseas','retaliation','manual'];
 const modeButtons=new Map(modes.map(m=>{const b=button(menu,'fs-aa-mode',m);b.textContent=m[0].toUpperCase()+m.slice(1);return [m,b];}));
 const settings=button(menu,'fs-aa-menu-action fs-aa-configure','Attack Assistant settings');settings.textContent='Settings';
 const note=node('div','fs-aa-menu-note',menu);note.textContent='With appreciation to erebos_styx';
 let current=null,destroyed=false,opened=false;
 const trusted=e=>trustedActions!==true||e?.isTrusted===true;
 const positive=v=>Number.isSafeInteger(v)&&v>0;
 function close(restore=false){firstRow=0;clearHistory();starsOpen=false;savedStars.hidden=true;hideList();opened=false;menu.hidden=true;drop.setAttribute('aria-expanded','false');if(restore&&!root.hidden)drop.focus();}
 function toggle(){if(destroyed||root.hidden)return;if(showing?.direct)close(false);if(opened){close(true);return;}opened=true;fillLineup(current.view);menu.hidden=false;menu.scrollTop=0;drop.setAttribute('aria-expanded','true');const first=[...modeButtons.values(),saved,menuNext,menuSave,menuSkip,menuSkipSave,settings].find(b=>b&&!b.hidden&&!b.disabled);first?.focus({preventScroll:true});}
 function visitMatched(slot,source){
  const w=current?.view?.warInfo,t=w?.ready[slot];
  if(!w?.preview||!w.canVisit||!t||current.savingMode)return;
  close(false);
  onAction({kind:'war-visit',actorId:current.actorId,mode:'war',war:w.war,opponent:w.opponentId,kickoff:w.kickoff,targetId:t.id,slot,source});
 }
 cycle.addEventListener('click',e=>{
  const w=current?.view?.warInfo;
  if(!trusted(e)||destroyed||!opened||root.hidden||lineup.hidden||cycle.hidden||!w?.preview||w.ready.length<2)return;
  firstRow=0;onAction({kind:'war-cycle',actorId:current.actorId,mode:'war',war:w.war,targetId:w.target.id});
 });
 function emit(kind,source,button,event){
  if(!trusted(event))return;
  if(destroyed||root.hidden||!current||button?.hidden||button?.disabled||menu.contains(button)&&!opened)return;
  const {actorId,view,presentation,chainSave,findNext,findSave}=current;
  if(!positive(actorId))return;
  const chosen=source==='chain-save'?chainSave:view;
  if(kind==='open'&&source==='next'&&view.warInfo?.preview){
   visitMatched(0,'next');return;
  }
  if(kind==='open'&&source==='next'&&view.recheckId&&findNext){
   close(false);onAction({kind:'recheck',source,actorId,mode:view.mode,targetId:view.recheckId});return;
  }
  if(kind==='open'&&(source==='chain-save'?findSave===true:findNext===true)){close(false);onAction({kind:'find',source,actorId,mode:source==='chain-save'?'chain-save':view.mode});return;}
  if(kind==='open'&&(!(source==='chain-save'?chainSave?.visible===true&&chainSave.canOpen===true:chosen?.canOpen===true&&presentation?.canOpen===true)||!positive(chosen?.targetId)))return;
  if(kind==='skip'&&(!(source==='chain-save'?chainSave?.visible===true&&positive(chainSave.targetId):chosen?.canSkip===true&&positive(chosen.targetId))))return;
  close(false);
  if(kind==='skip'&&source==='next'&&view.warInfo?.mode==='war'){
   onAction({kind,source,actorId,mode:'war',war:view.warInfo.war,matched:!!view.warInfo.preview,targetId:chosen.targetId});return;
  }
  if(kind==='open'&&source==='next'&&view.warInfo?.mode==='war'){
   onAction({kind:'war-open',actorId,source,mode:'war',war:view.warInfo.war,targetId:chosen.targetId});return;
  }
  onAction({kind:kind==='open'&&chosen.queued?'queued-open':kind,source,actorId,targetId:chosen.targetId,mode:source==='chain-save'?'chain-save':chosen.queueMode});
 }
 for(const [option,b] of [['hide',hide],['restore',restore]])b.addEventListener('click',e=>{
  const w=current?.view?.warInfo;
  if(!trusted(e)||destroyed||root.hidden||!opened||warOptions.hidden||b.hidden||!w)return;
  onAction({kind:'war-filter',actorId:current.actorId,option,war:w.war,targetId:w.target?.id});
 });
 sortOutside.addEventListener('click',e=>{
  if(!trusted(e)||destroyed||!opened||root.hidden||sortOutside.hidden||!current)return;
  onAction({kind:'queue-sort',actorId:current.actorId,mode:current.view.mode});
 });
 early.addEventListener('click',e=>{
  const w=current?.view?.warInfo;
  if(!trusted(e)||destroyed||root.hidden||commandStrip&&!opened||early.hidden||early.disabled||!w?.early||!w.safe)return;
  close(false);onAction({kind:'war-open',source:'next',mode:'war',actorId:current.actorId,war:w.war,targetId:w.early.id,early:true});
 });
 for(const [option,b] of options)b.addEventListener('click',e=>{
  if(!trusted(e)||destroyed||root.hidden||!opened||warOptions.hidden||b.disabled||!current?.view?.warInfo)return;
  onAction({kind:'war-option',actorId:current.actorId,option});
 });
 function undoLast(e,b){
  if(!trusted(e)||destroyed||root.hidden||b.hidden||b.disabled||!current?.view?.undo||b===undoSkip&&!opened)return;
  onAction({kind:'undo-skip',actorId:current.actorId,mode:current.view.mode,targetId:current.view.undo.id});
 }
 undoSkip.addEventListener('click',e=>undoLast(e,undoSkip));
 skipNow?.addEventListener('click',e=>current?.view?.undo?.quick?undoLast(e,skipNow):emit('skip','next',skipNow,e));
 next.addEventListener('click',e=>emit('open','next',next,e));
 save.addEventListener('click',e=>emit('open','chain-save',save,e));
 retaliation?.addEventListener('click',e=>{if(!trusted(e))return;const r=current?.retaliation;if(destroyed||root.hidden||retaliation.hidden||retaliation.disabled||!positive(current?.actorId)||r?.canOpen!==true||r.queueMode!=='retaliation'||!positive(r.targetId))return;close(false);onAction({...(r.war?{kind:'war-retal',war:r.war}:{kind:'open'}),source:'next',actorId:current.actorId,targetId:r.targetId,mode:'retaliation'});});
 drop.addEventListener('click',toggle);
 menuNext.addEventListener('click',e=>emit('open','next',menuNext,e));
 menuSave.addEventListener('click',e=>emit('open','chain-save',menuSave,e));
 menuSkip.addEventListener('click',e=>emit('skip','next',menuSkip,e));
 menuSkipSave.addEventListener('click',e=>emit('skip','chain-save',menuSkipSave,e));
 for(const [m,b] of modeButtons)b.addEventListener('click',e=>{if(!trusted(e)||destroyed||root.hidden||!opened||!positive(current?.actorId))return;close(true);onAction({kind:'mode',actorId:current.actorId,mode:m});});
 settings.addEventListener('click',e=>{if(!trusted(e)||destroyed||root.hidden||!opened||!positive(current?.actorId))return;close(true);onAction({kind:'settings',actorId:current.actorId});});
 const key=e=>{if(e.key==='Escape'&&opened){e.preventDefault();e.stopPropagation();close(true);}};
 const outside=e=>{if(opened&&!root.contains(e.target))close(false);};
 root.addEventListener('keydown',key);document.addEventListener('pointerdown',outside,true);
 function render(model){
  if(destroyed)return;
  const previousActor=current?.actorId;current=model||null;
  const {actorId,view,presentation:p,chainSave:cs,layout:l,retaliation:r,findNext,findSave}=current||{};
  root.hidden=!positive(actorId)||p?.visible!==true||l?.placement==='hidden';
  if(root.hidden||previousActor!==actorId)close(false);
  if(root.hidden)lineup.hidden=true;
  preview.hidden=true;preview.textContent='';
  if(root.hidden)return;
  updateList();
  const split=l?.placement==='split';next.hidden=!split;save.hidden=!split||cs?.visible!==true||commandStrip!==true&&l?.inlineSave!==true;
  if(retaliation){const available=split&&r?.canOpen===true&&r.queueMode==='retaliation'&&positive(r.targetId)&&Number.isFinite(r.ff);retaliation.hidden=!available;retaliation.disabled=!available;retaliation.title=available?'Retaliation, FF '+r.ff.toFixed(2)+'; hospitalise manually':'Retaliation unavailable';retalLabel.textContent=available&&r.war?'Retal '+r.remaining+'s':'Retal';
   if(available&&r.war)retaliation.title='Possible retaliation \u00b7 '+r.name+' \u00b7 FF '+r.ff.toFixed(2)+' \u00b7 '+r.remaining+'s \u00b7 Hospitalise manually';
   retaliation.setAttribute('aria-label',retaliation.title);}
  const validNext=positive(view?.targetId)&&view?.canOpen===true&&p.canOpen===true;
  const validSave=cs?.visible===true&&positive(cs.targetId)&&cs.canOpen===true;
  next.disabled=menuNext.disabled=!validNext&&findNext!==true;save.disabled=menuSave.disabled=!validSave&&findSave!==true;
  menuNext.hidden=split;menuSkip.hidden=false;menuSave.hidden=cs?.visible!==true;menuSkip.disabled=view?.canSkip!==true||!positive(view?.targetId);menuSkipSave.hidden=cs?.visible!==true;menuSkipSave.disabled=!positive(cs?.targetId);
  const n=Number.isSafeInteger(p.count)&&p.count>=0?p.count:0;
  const tone=['war','normal','retaliation'].includes(p.tone)?p.tone:'normal';
  next.dataset.tone=tone;save.dataset.tone=['red','amber','normal'].includes(cs?.tone)?cs.tone:'normal';
  icon(nextIcon,p.icon==='hospital'?'hospital':'swords');order.hidden=!p.orderIcon;if(p.orderIcon)icon(order,'orders');
  const state=view?.state;
  const saving=!!current?.savingMode;
  modeLabel.textContent=commandStrip===true&&view.phaseHint==='stale'?'Reselect the current mode to check phase':'Attack mode';
  drop.disabled=saving;drop.setAttribute('aria-busy',String(saving));
  const scheduled=view.phaseHint==='preparing'?'Preparing':view.phaseHint==='stacking'?'Stacking':null;
  const text=view.recheckId?'Open attack page for #'+view.recheckId+' after availability check':saving?'Saving '+current.savingMode:view.lookup?view.lookup:findNext===true?'Find targets':state==='fighting'?'Fighting':state==='hold'?'Hold':scheduled&&!n?scheduled:state==='checking'?(view.mode?'Checking':view.phaseHint==='stale'?'Phase stale':view.phaseHint==='waiting'?'Still stale':'Phase unknown'):n>0?(tone==='retaliation'?'Retal ':'Next ')+n:'No target';
  const safeName=typeof p.name==='string'?p.name:'';
  name.hidden=commandStrip===true||!(l?.showName===true&&p.showName===true&&safeName);name.textContent=name.hidden?'':safeName;
  label.textContent=commandStrip===true?'Attack Next':text;meta.textContent=Number.isFinite(p.ff)?'FF '+p.ff.toFixed(2):commandStrip===true?text:'FF --';
  const fallbackName=view.mode==='mug'?'Mug target':view.mode==='chain'?'Chain target':'Opponent';
  const info=validNext&&positive(view.targetId)&&Number.isFinite(p.ff)&&view.preview;
  if(view.recheckId&&findNext){
   const cached=view.savedPreview;
   label.textContent=fallbackName;
   meta.textContent=cached?'L'+cached.preview.level+' \u00b7 FF '+cached.ff.toFixed(2)+' \u00b7 '+cached.preview.age:'Check availability';
   preview.hidden=false;preview.textContent='Last preview \u00b7 '+meta.textContent;
  }
  if(view.ffSettings)label.textContent='FFS settings';
  if(view.budgetWait){
   label.textContent='API budget';
   meta.textContent=text.replace(/^API budget /,'Retry in ');
   next.disabled=menuNext.disabled=true;
  }
  nextIcon.hidden=!!info||!!view.ffSettings||!!view.recheckId;
  if(info){
   if(validNext&&['chain','mug'].includes(view.mode))label.textContent=fallbackName;
   preview.hidden=false;
   preview.textContent='Level '+info.level+' \u00b7 '+meta.textContent+' \u00b7 Last active '+info.age+' ago';
   meta.textContent='L'+info.level+' \u00b7 '+meta.textContent+' \u00b7 '+info.age;
  }
  if(view.queued){
   if(info)preview.textContent+=' \u00b7 '+n+' queued';
   else if(!view.openBusy){label.textContent=state==='fighting'?'Fighting':'Checking';meta.textContent=n+' queued';}
  }
  if(view.openStatus){
   meta.textContent=view.openStatus;
   if(!validNext)label.textContent=view.openBusy?'Opening\u2026':'Find targets';
  }
  if(dropMode){const modes=p.dropdown?.modes||[],m=modes.find(x=>x.active===true)?.id||modes.find(x=>x.preferred===true)?.id;const short={war:'War',chain:'Chain',mug:'Mug',overseas:'Overseas',retaliation:'Retal',manual:'Manual'};dropMode.textContent=Object.hasOwn(short,m)?short[m]:'Mode';drop.setAttribute('aria-label','Attack mode: '+dropMode.textContent+'; options and settings');}
  const w=view.warInfo,t=w?.target;
  fillLineup(view);queueInfo(view);showOptions(view);
  undoSkip.hidden=!view.undo;
  if(view.undo)undoSkip.textContent='Undo skip \u00b7 #'+view.undo.id;
  if(skipNow){
   const quick=!!view.undo?.quick;
   skipNow.hidden=!split||!quick&&(!view.canSkip||!positive(view.targetId)||!(view.queued||w?.mode==='war'));
   if(skipNow.dataset.undo!==String(quick)){
    skipNow.dataset.undo=String(quick);
    if(quick)skipNow.textContent='Undo';
    else icon(skipNow,'skip');
   }
   skipNow.disabled=skipNow.hidden||saving;
   skipNow.setAttribute('aria-label',quick?'Undo skip #'+view.undo.id:skipNow.hidden?'Skip opponent':'Skip opponent #'+view.targetId);
   if(!skipNow.hidden)menuSkip.hidden=true;
  }
  const outsidePick=view.queued&&view.lineup?.[0]?.id===view.targetId?view.lineup[0]:null;
  const pct=w?.mode==='war'?!w.prepared&&!w.previous&&!w.contested?probability(t,true):null:
   validNext&&!view.openStatus?probability(outsidePick,false):null;
  difficulty(next,pct);
  if(outsidePick&&pct!==null){
   meta.textContent='FF '+outsidePick.value.toFixed(2)+' \u00b7 '+(outsidePick.viaFF?'\u2248':'~')+pct+'%';
  }
  root.setAttribute('data-war',w?.preview?'preview':w?'active':'none');
  if(commandStrip)renderStars(view,actorId);
  if(view.queued&&view.urgent){label.textContent=view.canOpen?'Fastest':label.textContent;preview.textContent+=' \u00b7 Under '+view.timer+'s \u00b7 Fastest';}
  if(view.queued&&view.mode==='mug'&&Number.isFinite(view.per25))preview.textContent+=' \u00b7 Est. $'+view.per25.toLocaleString('en-US')+' / 25E';
  sortOutside.hidden=!view.queueSort;
  sortOutside.textContent=view.queueSort?'Priority \u00b7 '+view.queueSort:'';
  sortOutside.setAttribute('aria-label',sortOutside.textContent||'Queue priority');
  countdown(w);renderHolds(w);
  warOptions.hidden=!w||w.mode!=='war';
  const budget=view.budget;
  usage.hidden=!Number.isSafeInteger(budget?.used)||!Number.isSafeInteger(budget.limit);
  usage.textContent=usage.hidden?'':'API '+budget.used+'/'+budget.limit;
  usage.setAttribute('aria-label',usage.hidden?'':'Local Torn requests in the last 60 seconds, '+budget.used+' of '+budget.limit);
  previous.hidden=!w?.previous;
  previous.textContent=w?.previous?'Last verified '+w.age+'s ago \u00b7 Viewing only \u00b7 '+w.previous.map(t=>t.name+' (FF '+t.ff.toFixed(2)+')').join(' \u00b7 '):'';
  warLine.hidden=usage.hidden&&(!w||!(w.warning||w.current||w.mode==='war'&&w.soon.length));
  notice.hidden=!w?.warning;notice.textContent=w?.warning||'';
  early.hidden=!w?.early||!w.ready.length;early.disabled=!w?.safe;
  early.textContent=w?.early?'Open '+hospitalTime(w.seconds):'';
  const inWar=w?.mode==='war';
  identity.hidden=!inWar||!t;identity.textContent=identity.hidden?'':player(t);
  eligible.hidden=!inWar||!w.ffRange||!!w.previous;
  eligible.textContent=eligible.hidden?'':w.ready.length+' eligible';
  detail.textContent=w?.current?'Suggest '+w.current:w?.soon[0]?'Release '+hospitalTime(w.seconds)+' \u00b7 '+w.soon[0].name:w?.warning?'Order advisory':'';
  const risk=w?.mode==='war'?w.risk:view.queueReport?.risk;
  conflict.hidden=!(w?.contested||risk);
  if(risk)warLine.hidden=false;
  const warningText=w?.contested?'Teammate reserved #'+w.contested+' \u00b7 '+w.claimSeconds+'s':risk||'';
  drop.dataset.alert=String(!!(warningText||w?.warning));
  if(warCount){
   // A missing or stale roster cannot establish a zero count.
   const known=inWar&&!w.previous&&(!!w.ffRange||w.total===0);
   warCount.hidden=!known;
   warCount.textContent=known?String(w.ready.length):'';
   const remaining=known&&w.soon?.length&&w.seconds>0?w.seconds:0;
   warClock.hidden=!remaining;
   warClock.textContent=remaining?hospitalTime(remaining):'';
   if(inWar)drop.setAttribute('aria-label',['War options',known?w.ready.length+' eligible':'',remaining?'Next hospital release '+warClock.textContent:'',warningText||w.warning].filter(Boolean).join(', '));
  }
  if(conflict.textContent!==warningText)conflict.textContent=warningText;
  detail.hidden=!!(w?.contested||risk)||!detail.textContent;
  if(w?.mode==='war'){
   if(w.contested||w.risk){warLine.hidden=false;early.hidden=true;}
   if(w.retal&&!w.current){warLine.hidden=false;detail.hidden=!!(w.contested||risk);detail.textContent='Retal \u00b7 '+w.retal.name+' \u00b7 FF '+w.retal.ff.toFixed(2)+' \u00b7 '+w.retal.remaining+'s';}
   nextIcon.hidden=true;
   const switchTarget=w.contested||w.risk&&w.current;
   label.textContent=w.active?'Fighting':!w.safe?'Checking fight':t?switchTarget?'Switch target':t.until?'Open in advance':'Attack Next':switchTarget?'No alternative':'War';
   meta.textContent=t?'FF '+t.ff.toFixed(2)+' \u00b7 '+(t.online?'Online':'Offline'):w.reason;
   preview.hidden=false;
   preview.textContent=t?t.name+' \u00b7 '+w.ready.length+' ready \u00b7 '+t.wins+'W / '+t.losses+'L \u00b7 '+t.finish:w.reason;
   if(w.contested&&t)meta.textContent=(t.name||'Opponent')+' \u00b7 FF '+t.ff.toFixed(2);
   const wins=options.get('wins');
   wins.disabled=w.config.strategy!=='Balanced';
   wins.textContent=wins.disabled?'Win priority \u00b7 Balanced only':'Win priority \u00b7 '+w.config.wins;
   wins.setAttribute('aria-pressed',String(!wins.disabled&&w.config.wins==='On'));
   const efficiency=options.get('efficiency');
   efficiency.disabled=w.config.strategy!=='Balanced';
   efficiency.textContent='Respect / E \u00b7 '+(efficiency.disabled?w.config.strategy==='Respect'?'On':'Off':w.config.efficiency);
   efficiency.setAttribute('aria-pressed',String(efficiency.disabled?w.config.strategy==='Respect':w.config.efficiency==='On'));
   options.get('hospital').textContent='Release vibration \u00b7 '+w.config.hospital;
   options.get('hospital').setAttribute('aria-pressed',String(w.config.hospital==='On'));
   options.get('strategy').textContent=w.config.strategy;
   options.get('activity').textContent=w.config.activity;
   const overflow=options.get('overflow');
   overflow.disabled=w.config.activity!=='Online first'||w.config.strategy!=='Balanced';
   overflow.textContent=overflow.disabled?'Fallback inactive':w.config.overflow==='Auto'?'Auto fallback':'Fallback off';
   overflow.title='Balanced \u00b7 Online first. Allow an offline alternative when members outnumber online targets.';
   const spread=options.get('spread');
   spread.disabled=overflow.disabled||w.config.overflow!=='Auto';
   spread.textContent=spread.disabled?'Spread inactive':'Spread targets \u00b7 '+w.config.spread;
   spread.title='Share repeat threats across teammates in Balanced with Online first and Auto fallback.';
   spread.setAttribute('aria-pressed',String(!spread.disabled&&w.config.spread==='On'));
   options.get('lead').textContent=w.config.lead?'Open '+w.config.lead+'s early':'Early open off';
   for(const [k,b] of options)b.setAttribute('aria-label',k+' \u00b7 '+b.textContent+(b===overflow?' \u00b7 '+overflow.title:''));
   for(const key of ['lead','spread','overflow'])options.get(key).hidden=!!w.preview;
   hide.hidden=!!w.preview||!t;hide.textContent=t?'Hide '+t.name+' this war':'';
   restore.hidden=!!w.preview||!w.hidden;restore.textContent='Restore hidden ('+w.hidden+')';
   const r=w.summary;
   const valid=r&&[r.wins,r.losses,r.attempts,r.measured].every(x=>Number.isSafeInteger(x)&&x>=0)&&
     r.measured<=r.attempts&&r.wins+r.losses<=r.attempts&&Number.isFinite(r.earned)&&r.earned>=0;
   summary.hidden=!valid;
   if(valid){
    const known=Number.isSafeInteger(r.retalMeasured)&&r.retalMeasured>=0&&r.retalMeasured<=r.wins&&
     Number.isSafeInteger(r.retals)&&r.retals>=0&&r.retals<=r.retalMeasured;
    const complete=r.measured===r.attempts;
    const partial=r.wins>0&&(!known||r.retalMeasured<r.wins);
    attempts.textContent=r.attempts+(r.attempts===1?' attack':' attacks');
    values[0].textContent=r.wins+'W / '+r.losses+'L';
    values[1].textContent=r.measured||!r.attempts?r.earned.toFixed(2)+(complete?'':'+'):'\u2014';
    values[2].textContent=complete&&r.attempts?(r.earned/(25*r.attempts)).toFixed(3):'\u2014';
    values[3].textContent=!r.wins?'0':known&&r.retalMeasured?r.retals+(partial?'+':''):'\u2014';
    coverage.textContent=[complete&&r.attempts?'Average '+(r.earned/r.attempts).toFixed(2)+' R/attack':'','Assumes 25E per attack',complete?'':'Partial respect',partial?'Retal data incomplete':''].filter(Boolean).join(' \u00b7 ');
   }
   warHelp.textContent=(w.ffRange||'Checking FF')+' \u00b7 Fight manually.';
   if(t?.estimate?.chance!=null)preview.textContent+=' \u00b7 Est. win '+t.estimate.chance+'%';
   if(t?.estimate?.respect!=null)preview.textContent+=' \u00b7 Est. '+t.estimate.respect.toFixed(2)+' respect per attack';
   if(t?.hits>=2)preview.textContent+=' \u00b7 '+t.hits+' hits in 5m';
  }
  if(commandStrip){
   root.dataset.queue=view.mode||'none';
   root.dataset.urgent=String(!!view.urgent);
   if(view.lineup?.length){
    preview.hidden=true;
    if(w?.mode==='war'){
     warHelp.textContent=t.name+' \u00b7 '+t.wins+'W / '+t.losses+'L'+(t.hits?' \u00b7 '+t.hits+(t.hits===1?' hit':' hits')+' in 5m':'')+(w.summary?.attempts?' \u00b7 Est. 25E per hit':'');
    }
   }
   if(w?.mode==='war'&&!options.get('overflow').disabled&&w.config.overflow==='Auto'){
    warHelp.textContent=t?.fallback?'Busy \u00b7 Offline alternative selected':warHelp.textContent+' \u00b7 Auto fallback allows offline picks when busy.';
   }
   if(split)menuSave.hidden=true;
   if(!validSave)menuSkipSave.hidden=true;
   if(view.queued&&view.urgent)order.hidden=true;
   if(w?.mode==='war'&&t&&w.safe){nextIcon.hidden=false;icon(nextIcon,'swords');}
  }
  if(w?.preview){
   next.disabled=menuNext.disabled=saving||!w.canVisit;
   label.textContent=w.active?'Fighting':w.canVisit?'Opponent':'War';
   menuSkip.hidden=split||!view.canSkip;
   meta.textContent=t?'FF '+t.ff.toFixed(2):w.reason;
   preview.textContent=t?t.name+' \u00b7 '+w.ready.length+' matched':w.reason;
   preview.hidden=!!t;
   warHelp.textContent='Faction #'+w.opponentId+(Number.isSafeInteger(w.total)?' \u00b7 '+w.total+' members':'')+
    ' \u00b7 '+(w.ffRange||w.reason)+(w.retry?' \u00b7 More FF in '+w.retry+'s':'')+' \u00b7 Before kickoff. Open a page and decide whether to fight in Torn.';
  }
  if(inWar&&pct!==null){
   meta.textContent='FF '+t.ff.toFixed(2)+' \u00b7 '+(t.estimate.viaFF?'\u2248':'Win ~')+pct+'%';
   nextIcon.hidden=true;
  }
  if(w?.prepared){
   meta.textContent=(w.prepared.name||'Backup')+' \u00b7 FF '+w.prepared.ff.toFixed(2);
   nextIcon.hidden=true;
  }
  if(w?.previous){
   next.disabled=menuNext.disabled=true;
   label.textContent='Last verified';
   meta.textContent=(w.previous[0].name||'Opponent')+' \u00b7 FF '+w.previous[0].ff.toFixed(2);
   detail.hidden=false;detail.textContent=w.reason+' \u00b7 '+w.age+'s old';warLine.hidden=false;
   preview.hidden=true;
  }
  // Status comes from the roster, never an inference from a score or age.
  // Keep warnings and combat state ahead of actionable names.
  function opponentLabel(person,activity){
   label.replaceChildren();
   node('span','fs-aa-pick-name',label).textContent=person;
   if(activity){
    const status=node('span','fs-aa-activity',label);
    status.dataset.activity=activity;status.textContent=activity;
   }
  }
  const direct=inWar&&t&&!w.active&&!w.prepared&&!w.previous&&!w.contested&&
   !(w.risk&&w.current)&&!t.until&&(w.preview?w.canVisit:w.safe);
  if(commandStrip&&direct){
   const activity=t.activityKnown===false||typeof t.online!=='boolean'?'Unknown':
    t.online?'Online':t.idle?'Idle':'Offline';
   nextIcon.hidden=true;
   opponentLabel(t.name&&!/^#\d+$/.test(t.name)?t.name.trim():'Opponent',activity);
   meta.replaceChildren();
   node('span','fs-aa-pick-stat',meta).textContent='FF '+t.ff.toFixed(2)+
    (pct===null?'':' \u00b7 '+(t.estimate.viaFF?'\u2248':'Win ~')+pct+'%');
  }else if(commandStrip&&!inWar&&info&&!view.urgent&&!view.openStatus){
   const who=outsidePick?.name||info.name;
   if(who)opponentLabel(who,outsidePick?.lastActionStatus||info.lastActionStatus);
   else label.textContent=fallbackName;
  }
  const shown=inWar?(w.previous||w.contested?null:w.prepared||t):validNext&&!view.openStatus?outsidePick:null;
  if(pick){
   const total=battleStats(shown?.total);
   const warning=strengthWarning(shown,view.myStats),respect=inWar?shown?.estimate?.respect:null;
   const earned=Number.isFinite(respect)&&respect>=0?'~'+Number(respect.toFixed(2))+'R':'';
   const wins=shown?.regular?'\u2713\u2713':shown?.beaten?'\u2713':'';
   const compact=earned||warning;
   const amount=total?total.replace('Est. stats ','~')+(compact||shown.regular?'':' BS'):'';
   pick.textContent=[warning?'\u26a0':'',amount,earned,wins].filter(Boolean).join(' ');
   pick.hidden=!pick.textContent;
   next.dataset.stronger=String(!!warning);
   pick.title=[warning,total,earned?'Estimated respect per attack '+respect.toFixed(2):'',
    shown?.regular?'Three consecutive wins, low FF now':shown?.beaten?'Previously beaten':''].filter(Boolean).join(' \u00b7 ');
   next.dataset.beaten=String(shown?.beaten===true);
  }
  // Only a positively observed active fight collapses actions. Keep the
  // backup, chain clock and orders. Do not collapse on Start Fight or error.
  const fighting=commandStrip&&(w?.active===true||view.state==='fighting');
  root.dataset.fighting=String(fighting);
  if(fighting){
   if(opened)close(false);
   for(const b of [skipNow,save,targets,retaliation])if(b)b.hidden=true;
   next.disabled=true;
   drop.disabled=true;
  }
  const reason=view.lookup||findNext?null:view.reason;
  const accessible=[...new Set([label.textContent,view.openStatus,pick?.title,outsidePick?.viaFF?'Similar FF results':null,pct!==null?'Estimated win '+pct+'%':null,info&&validNext?'Open attack page for #'+view.targetId:null,view.ffSettings?label.textContent:null,text,p.accessibleName,preview.textContent||meta.textContent,p.orderLabel,tone==='retaliation'?'Hospitalise manually':null,reason].filter(Boolean))].join(', ');
  next.setAttribute('aria-label',w?.mode==='war'?[label.textContent,identity.textContent,meta.textContent,pick?.title,t?.estimate?.viaFF?'Similar FF results':null,w.preview&&pct!==null?'Estimated win '+pct+'%':null,eligible.textContent,w.warning,warningText,preview.textContent].filter(Boolean).join(', '):accessible);
  // PDA can keep a native tooltip visible after the button has changed.
  if(commandStrip&&(w||info||view.recheckId||findNext||view.openBusy))next.removeAttribute?.('title');
  else next.title=w?.preview?warHelp.textContent:accessible;
  const saveLabel=[findSave===true?'Find Chain Save targets':'Chain Save: outside ranked war hit',Number.isFinite(cs?.ff)?'FF '+cs.ff.toFixed(2):null,cs?.urgent?'Chain time low':null,cs?.reason||((commandStrip===true&&cs?.visible!==true)?'Available during an eligible ranked-war chain':null)].filter(Boolean).join(', ');
  save.setAttribute('aria-label',saveLabel);save.title=saveLabel;menuSave.title=saveLabel;menuSave.textContent=cs?.thresholdBlocked?'Save Chain unavailable: unverified timer':findSave===true?'Find Chain Save targets':Number.isFinite(cs?.ff)?'Chain Save \u00b7 FF '+cs.ff.toFixed(2):'Chain Save';
  menuNext.textContent=text===meta.textContent?text:text+' \u00b7 '+meta.textContent;
  if(w?.preview)menuNext.textContent=label.textContent+' \u00b7 '+meta.textContent;
  menuNext.setAttribute('aria-label',w?.preview?menuNext.textContent:accessible);
  for(const [m,b] of modeButtons){const state=p.dropdown?.modes?.find(x=>x.id===m);b.hidden=!!w&&!['war','chain','mug'].includes(m);b.setAttribute('aria-pressed',String(w?m===w.mode:state?.preferred===true));b.dataset.active=String(state?.active===true);b.disabled=!state;}
 }
 root.hidden=true;host.append(root);
 return {root,render,canPrepare:()=>!destroyed&&!opened&&!root.hidden&&!next.hidden,destroy(){if(destroyed)return;destroyed=true;current=null;close(false);document.removeEventListener('pointerdown',outside,true);root.removeEventListener('keydown',key);root.remove();}};
}
return {mountAttackBar};
 })();
 const part10=(()=>{
'use strict';
// Disconnected composition of the candidate; shared services injected by shell.
const parts=Object.assign({},
 part0,
 part1,
 part2,
 part3,
 part4,
 part5,
 part6,
 part7,
 part8,
 part9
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
return {composeSnapshot:(raw,policy)=>composeSnapshot(raw,policy,parts),createUnifiedAttackAssistant:services=>createUnifiedAttackAssistant(services,parts),composeSnapshotWithParts:composeSnapshot,createWithParts:createUnifiedAttackAssistant};
 })();
 const part11=(()=>{
'use strict';
const {agreedKickoff}=part1;
// Explicit native observation projection; no live producer or provider calls.
function projectNativeObservations(input,helpers){
 const {now,actorId,epoch,pageToken,identity,verified,session,scope,limits,skips,sources={}}=input||{};
 const id=x=>Number.isSafeInteger(x)&&x>0;
 const fresh=(at,age)=>Number.isFinite(now)&&Number.isFinite(at)&&Number.isFinite(age)&&age>0&&at>0&&at<=now&&now-at<age;
 if(!id(actorId)||identity?.id!==actorId||identity.member!==true||verified?.id!==actorId||session?.id!==actorId||typeof session.token!=='string'||!session.token||session.expires<=now||!Number.isFinite(session.expires)||typeof epoch!=='string'||!epoch||typeof pageToken!=='string'||!pageToken||scope?.actorId!==actorId||scope.epoch!==epoch||scope.pageToken!==pageToken||scope.permitted!==true||scope.consent!==true||!fresh(scope.at,limits?.authorizationMs))return null;
 const out={actorId,epoch,pageToken,identity:{id:actorId,member:true},verified,session,scope,limits,observations:new Map(),diagnostics:[]};
 // Skips are local account preferences, never evidence or cross-account state.
 const modes=['war','chain','mug','overseas','retaliation','manual','chain-save'];
 out.skips=(Array.isArray(skips)?skips:[]).filter(s=>s?.actorId===actorId&&modes.includes(s.mode)&&id(s.targetId)&&s.targetId!==actorId&&Number.isFinite(s.until)&&s.until>now).map(({mode,targetId,until})=>({actorId,mode,targetId,until}));
 const admitted=(s,age)=>s?.actorId===actorId&&s.epoch===epoch&&s.verified===true&&fresh(s.at,age);
 const warId=verified.war?.warId,opponent=verified.war?.opponentId;
 const warActive=verified.war?.mode==='war'&&id(warId)&&id(opponent);
 const future=agreedKickoff(verified,now);
 if(fresh(verified.war?.observed,future?(limits.scheduleMs??limits.orderMs):limits.orderMs)&&['war','peace','preparing','stacking','recovery'].includes(verified.war?.mode)&&(verified.war.mode!=='war'||warActive)){
  out.warActive=warActive;out.scope={...scope,warAt:verified.war.observed};
 }
 const e=sources.energy;
 // Source timestamp must represent the actual native observation/API result,
 // never the render time or a timestamp added by a cached-response parser.
 if(admitted(e,limits.energyMs)&&['native-energy','torn-bars'].includes(e.source)&&Number.isSafeInteger(e.value?.current)&&e.value.current>=0)out.energy={actorId,verified:true,at:e.at,value:e.value.current};
 const loc=sources.friendly;
 const own=admitted(loc,limits.locationMs)&&loc.warId===warId&&loc.rows instanceof Map?loc.rows.get(actorId):null;
 if(warActive&&own&&fresh(own.observedAt,limits.locationMs)&&typeof helpers.place==='function'){
  const p=helpers.place(own),at=Math.min(loc.at,own.observedAt,Number.isFinite(own.placeObservedAt)?own.placeObservedAt:own.observedAt);
  if(fresh(at,limits.locationMs)&&p?.country&&p.country!=='Unknown'&&['present','flight'].includes(p.phase)){
   out.location={actorId,verified:true,at,name:p.country,travelling:p.phase==='flight',availability:p.phase==='flight'?'travelling':own.status==='ready'?'ready':own.status==='hospital'?'hospital':'unknown'};
  }
 }
 // The owner sample also supports an agreed future match. Never displace a
 // ranked-war roster or infer a country from travelling/abroad/hospital.
 const self=sources.ownLocation;
 if(out.warActive===false&&(verified.war?.mode==='peace'||future)&&self?.source==='torn-own-basic'&&admitted(self,limits.locationMs)&&self.state==='ready'){
  out.location={actorId,verified:true,at:self.at,name:'Torn',travelling:false,availability:'ready'};
 }
 const c=sources.chain;
 if(admitted(c,limits.chainMs)&&c.warId===warId&&['native','api'].includes(c.value?.source)&&Number.isSafeInteger(c.value.count)&&c.value.count>0&&c.value.cooldown===0&&Number.isFinite(c.value.remaining)&&c.value.remaining>0)out.chain={actorId,verified:true,at:c.at,value:{count:c.value.count,cooldown:0,remaining:c.value.remaining,source:c.value.source}};
 const ff=sources.ff;
 if(admitted(ff,limits.authorizationMs)&&ff.keyOwnerId===actorId&&ff.ownerVerified===true&&ff.keyGenerationVerified===true&&ff.rows instanceof Map){
  const rows=new Map();
  for(const [target,r] of ff.rows){
   if(!id(target)||target===actorId||!Number.isFinite(r?.ff)||r.ff<1||!fresh(r.at,limits.ffMs)||r.updatedAt!=null&&r.updatedAt!==0&&!fresh(r.updatedAt,limits.ffSourceMs))continue;
   rows.set(target,{ff:r.ff,at:r.at,updatedAt:r.updatedAt||undefined});
  }
  out.ff={actorId,keyOwnerId:actorId,ownerVerified:true,ownerAt:ff.at,rows};
 }else out.diagnostics.push('FF_OWNER_UNVERIFIED');
 const fight=sources.combat;
 if(admitted(fight,limits.fightMs)&&fight.pageToken===pageToken&&fight.source==='explicit-native-combat-state'&&['active','idle','finished'].includes(fight.state)&&(fight.state!=='active'||id(fight.targetId)))out.combat={actorId,verified:true,at:fight.at,state:fight.state,targetId:fight.targetId};
 else out.diagnostics.push('COMBAT_STATE_UNVERIFIED');
 const history=sources.history;
 if(admitted(history,limits.historyMs)&&history.source==='torn-personal-attacks-raw'&&Array.isArray(history.records)){
  const records=[];let complete=history.complete===true;
  for(const r of history.records){
   if(!id(r?.attackId)||!id(r.attackerId)||!id(r.defenderId)||r.attackerId===r.defenderId||!Number.isFinite(r.endedAt)||r.endedAt<=0||r.endedAt>history.at||typeof r.result!=='string'){complete=false;continue;}
   if(r.attackerId===actorId||r.defenderId===actorId)records.push({attackId:r.attackId,attackerId:r.attackerId,defenderId:r.defenderId,endedAt:r.endedAt,result:r.result});
  }
  out.attackEvidence={actorId,verified:true,at:history.at,complete,records};
 }
 const advice=sources.advice,decision=sources.decision,enemies=sources.enemies,reservations=sources.reservations;
 if(!warActive||out.warActive!==true||!admitted(advice,limits.orderMs)||advice.warId!==warId||advice.data?.receivedAt!==advice.at)return out;
 out.warAdvice={actorId,warId,verified:true,data:advice.data};
 if(!admitted(decision,3000)||decision.warId!==warId||decision.pageToken!==pageToken||decision.value?.advice!==advice.data||decision.value?.at!==decision.at||!(decision.personalRows instanceof Map)||!admitted(enemies,limits.statusMs)||enemies.warId!==warId||!(enemies.rows instanceof Map)||!admitted(reservations,limits.reservationMs)||reservations.warId!==warId||!(reservations.rows instanceof Map)||!out.location)return out;
 out.localDecision=decision.value;out.personalRows=new Map();
 for(const [target,p] of decision.personalRows){
  const row=enemies.rows.get(target),r=reservations.rows.get(target);
  if(!id(target)||target===actorId||p?.status!=='ready'||p.match?.recommended!==true||p.reservation?.blocked!==false||row?.status!=='ready'||row.factionId!==opponent||row.excluded!==false||!['standard','hard'].includes(row.difficulty)||!fresh(row.observedAt,limits.statusMs)||!fresh(row.relationshipAt,limits.relationshipMs)||r?.blocked!==false||!fresh(r.at,limits.reservationMs))continue;
  const place=helpers.place(row);if(place?.phase!=='present'||place.country!==out.location.name)continue;
  const at=Math.min(enemies.at,row.observedAt,Number.isFinite(row.placeObservedAt)?row.placeObservedAt:row.observedAt);
  if(!fresh(at,limits.statusMs))continue;
  out.personalRows.set(target,{status:'ready',match:{recommended:true},reservation:{blocked:false}});
  out.observations.set(target,{verified:true,actorId,warId,factionId:opponent,at,relationshipAt:Math.min(enemies.at,row.relationshipAt),reservationAt:Math.min(reservations.at,r.at),location:place.country,excluded:false,difficulty:row.difficulty});
 }
 return out;
}
return {projectNativeObservations};
 })();
 const part12=(()=>{
'use strict';
// Read-only projection of existing, explicitly scoped roster/policy/FF evidence.
// The shell must supply original provider observations, never display-only rows.
function projectOpponentSources({scope,now,limits,roster,policy,reservations,ff}={}){
 const id=v=>Number.isSafeInteger(v)&&v>0;
 const out={diagnostics:[]};
 if(!id(scope?.actorId)||typeof scope.epoch!=='string'||!scope.epoch||!Number.isFinite(now))return out;
 const fresh=(at,age)=>Number.isFinite(at)&&Number.isFinite(age)&&age>0&&at>0&&at<=now&&now-at<age;
 const matches=(v,age)=>id(scope.warId)&&id(scope.opponentId)&&v?.verified===true&&v.actorId===scope.actorId&&v.epoch===scope.epoch&&v.warId===scope.warId&&fresh(v.at,age)&&v.rows instanceof Map;
 const meta=v=>({actorId:scope.actorId,epoch:scope.epoch,warId:scope.warId,verified:true,at:v.at});
 const rows=new Map(),claims=new Map();
 if(matches(roster,limits?.statusMs)&&roster.factionId===scope.opponentId&&['official-war-roster','core-war-roster'].includes(roster.source)&&matches(policy,limits?.relationshipMs)&&policy.opponentId===scope.opponentId&&policy.source==='verified-war-target-policy'){
  for(const [target,r] of roster.rows){
   const p=policy.rows.get(target);
   if(!id(target)||target===scope.actorId||r?.status!=='ready'||r.locationProvisional===true||r.placeCached===true||!fresh(r.observedAt,limits.statusMs)||r.observedAt>roster.at||p?.excluded!==false||!['standard','hard'].includes(p.difficulty)||p.factionId!==scope.opponentId||!fresh(p.relationshipAt,limits.relationshipMs)||p.relationshipAt>policy.at)continue;
   const placeAt=r.placeObservedAt??r.observedAt;
   if(!fresh(placeAt,limits.statusMs)||placeAt>roster.at)continue;
   rows.set(target,{status:r.status,rawState:r.rawState,description:r.description,details:r.details,location:r.location,destination:r.destination,observedAt:r.observedAt,placeObservedAt:placeAt,factionId:p.factionId,excluded:false,difficulty:p.difficulty,relationshipAt:p.relationshipAt});
  }
  out.enemies={...meta(roster),rows};
 }else out.diagnostics.push('OPPONENT_EVIDENCE_UNAVAILABLE');
 if(matches(reservations,limits?.reservationMs)&&reservations.source==='verified-personal-reservations'&&reservations.ownerId===scope.actorId&&reservations.opponentId===scope.opponentId){
  for(const [target,r] of reservations.rows){
   if(!id(target)||target===scope.actorId||typeof r?.blocked!=='boolean'||!fresh(r.at,limits.reservationMs)||r.at>reservations.at)continue;
   // A claim expiry does not prove a reservation has cleared.
   claims.set(target,{blocked:r.blocked,at:r.at});
  }
  out.reservations={...meta(reservations),rows:claims};
 }else out.diagnostics.push('RESERVATION_EVIDENCE_UNAVAILABLE');
 // A registered key, device-cache slot or current account alone does not
 // establish actual FF key ownership. Require independently verified owner
 // and the same opaque key generation as the cache; never expose the key.
 if(ff?.verified===true&&ff.actorId===scope.actorId&&ff.epoch===scope.epoch&&ff.keyOwnerId===scope.actorId&&ff.ownerVerified===true&&typeof scope.ffGeneration==='string'&&scope.ffGeneration&&ff.ownerGeneration===scope.ffGeneration&&ff.cacheGeneration===scope.ffGeneration&&fresh(ff.at,limits?.authorizationMs)&&ff.rows instanceof Map){
  const estimates=new Map();
  for(const [target,r] of ff.rows){
   if(!id(target)||target===scope.actorId||!Number.isFinite(r?.ff)||r.ff<1||!fresh(r.at,limits.ffMs)||r.updatedAt!=null&&r.updatedAt!==0&&!fresh(r.updatedAt,limits.ffSourceMs))continue;
   estimates.set(target,{ff:r.ff,at:r.at,updatedAt:r.updatedAt||undefined});
  }
  out.ff={actorId:scope.actorId,epoch:scope.epoch,verified:true,at:ff.at,keyOwnerId:scope.actorId,ownerVerified:true,keyGenerationVerified:true,rows:estimates};
 }else out.diagnostics.push('FF_OWNER_UNVERIFIED');
 return out;
}
return {projectOpponentSources};
 })();
 const part13=(()=>{
'use strict';
// Candidate source adapter: caller supplies independently verified opportunity,
// target status and explicit native combat evidence. Never polls or clicks.
function projectCombatSources({scope,now,limits,combat,retaliation,targets}={}){
 const id=v=>Number.isSafeInteger(v)&&v>0;
 const out={diagnostics:[]};
 if(!id(scope?.actorId)||!id(scope.factionId)||typeof scope.epoch!=='string'||!scope.epoch||typeof scope.pageToken!=='string'||!scope.pageToken||!Number.isFinite(now))return out;
 const fresh=(at,age)=>Number.isFinite(at)&&Number.isFinite(age)&&age>0&&at>0&&at<=now&&now-at<age;
 const matches=(x,age)=>x?.verified===true&&x.actorId===scope.actorId&&x.epoch===scope.epoch&&fresh(x.at,age);
 const meta=x=>({actorId:scope.actorId,epoch:scope.epoch,verified:true,at:x.at});
 if(matches(combat,limits?.fightMs)&&combat.pageToken===scope.pageToken&&combat.source==='explicit-native-combat-state'&&['idle','active','finished'].includes(combat.state)&&(combat.state==='idle'||id(combat.targetId)&&combat.targetId!==scope.actorId)){
  out.combat={...meta(combat),pageToken:scope.pageToken,source:combat.source,state:combat.state,targetId:combat.state==='idle'?undefined:combat.targetId};
 }else out.diagnostics.push('COMBAT_STATE_UNVERIFIED');
 if(!matches(retaliation,limits?.discoveryMs)||retaliation.factionId!==scope.factionId||retaliation.source!=='verified-faction-retaliation'||!Array.isArray(retaliation.rows)||!matches(targets,limits?.statusMs)||targets.source!=='verified-retaliation-targets'||!(targets.rows instanceof Map)){
  out.diagnostics.push('RETALIATION_EVIDENCE_UNAVAILABLE');return out;
 }
 const rows=[],counts=new Map();
 for(const r of retaliation.rows)if(id(r?.targetId))counts.set(r.targetId,(counts.get(r.targetId)||0)+1);
 for(const r of retaliation.rows){
  const target=r?.targetId,t=targets.rows.get(target);
  if(!id(target)||target===scope.actorId||counts.get(target)!==1||!id(r.opportunityId)||r.eligible!==true||!fresh(r.at,limits.discoveryMs)||r.at>retaliation.at||!Number.isFinite(r.until)||r.until<=now||r.until<=r.at||t?.relationship!=='opponent'||t.excluded!==false||!fresh(t.relationshipAt,limits.relationshipMs)||t.relationshipAt>targets.at||!fresh(t.statusAt,limits.statusMs)||t.statusAt>targets.at||t.status!=='ready'||typeof t.location!=='string'||!t.location||t.location==='Unknown'||t.reservation?.blocked!==false||!fresh(t.reservation.at,limits.reservationMs)||t.reservation.at>targets.at||!['standard','hard'].includes(t.difficulty))continue;
  rows.push({id:target,relationship:'opponent',relationshipAt:t.relationshipAt,excluded:false,location:t.location,status:'ready',statusAt:t.statusAt,reservation:{blocked:false,at:t.reservation.at},difficulty:t.difficulty,retaliationUntil:r.until,opportunityId:r.opportunityId});
 }
 out.retaliation={...meta(retaliation),factionId:scope.factionId,source:retaliation.source,complete:false,rows};
 return out;
}
return {projectCombatSources};
 })();
 const part14=(()=>{
'use strict';
// Compose existing source projections into the shell's native input contract.
// No native producer registration, requests, timers or DOM access.
const {projectNativeObservations}=part11;
const {projectOpponentSources}=part12;
const {projectCombatSources}=part13;
const {projectOutsideFeeds}=part1;
function projectRuntimeInput(input,helpers){
 const {now,actorId,epoch,pageToken,identity,verified,session,scope,limits,sources={},opponentEvidence={},combatEvidence={},outsideEvidence,skips,sourceScope}=input||{};
 // Source scope must be explicitly established by the admitted caller.
 // Do not take actor, war or page identity from individual provider records.
 if(!sourceScope||sourceScope.actorId!==actorId||sourceScope.epoch!==epoch||sourceScope.pageToken!==pageToken||!Number.isSafeInteger(sourceScope.factionId)||sourceScope.factionId<=0)return null;
 const s={actorId,epoch,pageToken,factionId:sourceScope.factionId,warId:verified?.war?.mode==='war'?verified.war.warId:null,opponentId:verified?.war?.mode==='war'?verified.war.opponentId:null,ffGeneration:sourceScope.ffGeneration};
 const opponent=projectOpponentSources({...opponentEvidence,scope:s,now,limits});
 const combat=projectCombatSources({...combatEvidence,scope:s,now,limits});
 // Explicit whitelist: raw FF, reservations, opponents and combat from
 // unrelated input fields cannot bypass their dedicated source projections.
 const out=projectNativeObservations({now,actorId,epoch,pageToken,identity,verified,session,scope,limits,skips,sources:{ownLocation:sources.ownLocation,energy:sources.energy,chain:sources.chain,friendly:sources.friendly,history:sources.history,advice:sources.advice,decision:sources.decision,enemies:opponent.enemies,reservations:opponent.reservations,ff:opponent.ff,combat:combat.combat}},helpers);
 if(!out)return null;
 if(input.navigationOnly===true&&!out.combat)out.navigationOnly=true;
 if(combat.retaliation)out.retaliation=combat.retaliation;
 if(input.coreOutside===true)out.coreOutside=true;
 out.outsideFeeds=projectOutsideFeeds({scope:s,now,limits,profiles:outsideEvidence?.profiles,policy:outsideEvidence?.policy});
 out.diagnostics=[...new Set([...out.diagnostics,...opponent.diagnostics,...combat.diagnostics])];
 return out;
}
return {projectRuntimeInput};
 })();
 const part15=(()=>{
'use strict';
// Candidate producer adapters for existing FS reads. No requests or DOM reads.
// A producer must capture scope before the original observation/transport.
function ownProfile(body){
 // The identity reader supports both wrappers. Never combine records.
 if(!body||body.error||body.profile!=null&&body.basic!=null)return null;
 return body.profile??body.basic;
}
function createNativeProducerAdapters({current}={}){
 if(typeof current!=='function')throw TypeError('Native producer scope required');
 const id=v=>Number.isSafeInteger(v)&&v>0;
 const same=(a,b)=>!!a&&!!b&&a.actorId===b.actorId&&a.epoch===b.epoch&&a.pageToken===b.pageToken&&a.auth===b.auth&&a.warId===b.warId;
 function capture(){
  const s=current();
  return s?.foreground===true&&id(s.actorId)&&typeof s.epoch==='string'&&s.epoch&&typeof s.pageToken==='string'&&s.pageToken&&typeof s.auth==='string'&&s.auth&&Number.isFinite(s.now)?{actorId:s.actorId,epoch:s.epoch,pageToken:s.pageToken,auth:s.auth,warId:s.warId,now:s.now}:null;
 }
 // Match the existing official/shared telemetry freshness window. Only chain
 // and roster adapters may accept provider observations predating capture.
 const LIVE_PROVIDER_MS=15000;
 function admit(scope,at,providerAge=0){
  const s=capture();
  if(!same(s,scope)||!Number.isFinite(scope.now)||s.now<scope.now||!Number.isFinite(at)||at<=0||at>s.now)return null;
  if(providerAge>0?s.now-at>=providerAge:at<scope.now)return null;
  return {actorId:s.actorId,epoch:s.epoch,verified:true,at};
 }
 // Use only a fresh, explicitly scoped read of the existing native energy
 // observer or uncached Torn bars result, not the merged war display value.
 function energy(scope,{at,source,value}={}){
  const m=admit(scope,at);
  return m&&['native-energy','torn-bars'].includes(source)&&Number.isSafeInteger(value?.current)&&value.current>=0?{...m,source,value:{current:value.current}}:null;
 }
 // Own account only: stable v2 basic response, captured at an original
 // cache-bypassing dispatch. Never use profile links, DOM or player name.
 function ownLocation(scope,{at,body,original}={}){
  const m=admit(scope,at,LIVE_PROVIDER_MS);
  if(!m||scope.warId!==null)return null;
  const unknown={...m,verified:false,source:'torn-own-basic',state:'unknown'};
  const p=ownProfile(body),status=p?.status;
  if(original!==true||body?.error||p?.id!==scope.actorId||!status||typeof status.state!=='string')return unknown;
  const states={Okay:'ready',Hospital:'hospital',Traveling:'travelling',Abroad:'abroad',Jail:'jail',Federal:'unavailable',Fallen:'unavailable'};
  const state=Object.hasOwn(states,status.state)?states[status.state]:'unknown';
  // A ready status with a positive timeout is contradictory; no inference.
  if(state==='ready'&&![null,0].includes(status.until))return unknown;
  return state==='unknown'?unknown:{...m,source:'torn-own-basic',state};
 }
 // fsLiveReads.chain.value.timeout is the original API timeout.
 // Never use fsChainSnapshot(now).remaining with an earlier timestamp.
 function apiChain(scope,{at,value}={}){
  const m=admit(scope,at,LIVE_PROVIDER_MS);
  if(!m||!id(scope.warId)||!Number.isSafeInteger(value?.count)||value.count<0||!Number.isFinite(value.cooldown)||value.cooldown<0||!Number.isFinite(value.timeout)||value.timeout<0)return null;
  return {...m,warId:scope.warId,value:{source:'api',count:value.count,cooldown:value.cooldown,remaining:value.timeout}};
 }
 // Raw personal attack response, prior to the legacy compact history parser.
 // Bounded/delta pages do not establish complete historical coverage.
 function personalHistory(scope,{at,body}={}){
  const m=admit(scope,at);
  if(!m||!Array.isArray(body?.attacks)||body.attacks.length>1000)return null;
  const records=[],number=v=>typeof v==='number'?v:typeof v==='string'&&/^\d+$/.test(v)?Number(v):NaN;
  for(const a of body.attacks){
   const attackId=number(a?.id??a?.attack_id),attackerId=number(a?.attacker?.id??a?.attacker_id),defenderId=number(a?.defender?.id??a?.defender_id);
   const raw=number(a?.timestamp_ended??a?.ended),endedAt=raw<1e12?raw*1000:raw;
   if(!id(attackId)||!id(attackerId)||!id(defenderId)||attackerId===defenderId||!(attackerId===scope.actorId||defenderId===scope.actorId)||!Number.isSafeInteger(endedAt)||endedAt<=0||endedAt>at||typeof a?.result!=='string'||!a.result.trim())continue;
   // Preserve duplicate records for downstream conflict detection; never
   // silently choose a result or infer a completed attack from started time.
   records.push({attackId,attackerId,defenderId,endedAt,result:a.result.trim()});
  }
  return {...m,source:'torn-personal-attacks-raw',complete:false,records};
 }
 // Roster is availability evidence only; never infer relationship, FF or claims.
 function roster(scope,{at,source,factionId,rows}={}){
  const m=admit(scope,at,LIVE_PROVIDER_MS);
  if(!m||!id(scope.warId)||!id(factionId)||!['official-war-roster','core-war-roster'].includes(source)||!(rows instanceof Map)||rows.size>250)return null;
  const clean=[];
  for(const [target,r] of rows){
   if(!id(target)||!r||!['ready','hospital','away','jail','unknown','unavailable'].includes(r.status)||r.placeCached===true||r.locationProvisional===true)continue;
   // An explicitly dated row may be older than the response envelope.
   // Keep that age; never renew cached status or location on delivery.
   const observedAt=Object.hasOwn(r,'observedAt')?r.observedAt:at;
   const placeObservedAt=Object.hasOwn(r,'placeObservedAt')?r.placeObservedAt:observedAt;
   if(![observedAt,placeObservedAt].every(t=>Number.isSafeInteger(t)&&t>0&&t<=at))continue;
   const text=k=>typeof r[k]==='string'?r[k].slice(0,250):'';
   clean.push([target,{status:r.status,rawState:text('rawState'),description:text('description'),details:text('details'),location:text('location'),destination:text('destination'),until:Number.isSafeInteger(r.until)&&r.until>0?r.until:null,observedAt,placeObservedAt}]);
  }
  return {...m,warId:scope.warId,factionId,source,rows:clean};
 }
 // The authenticated member-safe CoreStaxx route supplies viewer-relative
 // reservations. Null means unknown, including ordinary unassigned opponents.
 function reservations(scope,{at,body,opponentId}={}){
  const m=admit(scope,at);
  if(!m||!id(scope.warId)||!id(opponentId)||body?.asOf!==at||body?.phase?.mode!=='war'||body.phase.warId!==scope.warId||body.phase.opponentId!==opponentId||!Array.isArray(body?.roster?.rows)||body.roster.rows.length>250)return null;
  const rows=[],seen=new Set(),duplicates=new Set();
  if(body.roster.rosterFresh===true&&body.roster.planAvailable===true)for(const r of body.roster.rows){
   const target=r?.id;if(!id(target)||target===scope.actorId)continue;
   if(seen.has(target)){duplicates.add(target);continue;}seen.add(target);
   if(typeof r.reservation!=='boolean')continue;
   const claim=r.claim,role=r.assignmentRole;
   const hasClaim=claim!==null&&claim!==undefined;
   if(hasClaim&&(typeof claim.mine!=='boolean'||!Number.isSafeInteger(claim.expires)||claim.expires<=at))continue;
   const blocked=r.reservation===true||hasClaim&&claim.mine===false||role==='backup';
   if(!blocked&&role!=='primary'&&!(hasClaim&&claim.mine===true))continue;
   rows.push([target,{blocked,at,validUntil:hasClaim?claim.expires:null}]);
  }
  return {...m,warId:scope.warId,opponentId,source:'verified-personal-reservations',ownerId:scope.actorId,rows:rows.filter(([target])=>!duplicates.has(target))};
 }
 // Explicit current authenticated advice, not a display timestamp. Only
 // bounded fields used by the existing decision/queue adapter are retained.
 function advice(scope,{at,body,opponentId}={}){
  const m=admit(scope,at);
  if(!m||!id(scope.warId)||!id(opponentId)||body?.phase?.warId!==scope.warId||body.phase.opponentId!==opponentId||Object.hasOwn(body.phase,'mode')&&body.phase.mode!=='war'||!['attack','hold','travel','turtle','unknown'].includes(body.order)||!Array.isArray(body.targets)||body.targets.length>250||!Array.isArray(body.upcoming)||body.upcoming.length>250)return null;
  const targets=body.targets.filter(t=>id(t?.id)&&t.id!==scope.actorId).map(t=>({id:t.id}));
  if(new Set(targets.map(t=>t.id)).size!==targets.length)return null;
  const plan=body.allocation;
  let allocation=null;
  if(plan!=null){
   if(!['coordinated','personal'].includes(plan.source)||!Number.isSafeInteger(plan.asOf)||plan.asOf<=0||plan.asOf>capture().now||!Array.isArray(plan.backups)||plan.backups.length>250)return null;
   allocation={source:plan.source,asOf:plan.asOf,primary:id(plan.primary?.id)?{id:plan.primary.id}:null,backups:plan.backups.filter(t=>id(t?.id)).map(t=>({id:t.id}))};
  }
  const enemyAt=Number.isSafeInteger(body.enemyAt)&&body.enemyAt>0&&body.enemyAt<=capture().now?body.enemyAt:null;
  const policyBody=body.attackTargetPolicy,s=capture(),allowed=new Set(targets.map(t=>t.id));
  let targetPolicy=null;
  // Versions, identity and original provider observation must all agree.
  // Legacy advice, estimates and priority tiers cannot establish eligibility.
  if(s&&body.order==='attack'&&body.phase.mode==='war'&&policyBody?.version===1&&policyBody.source==='verified-war-target-policy'&&policyBody.actorId===scope.actorId&&policyBody.warId===scope.warId&&policyBody.opponentId===opponentId&&Number.isSafeInteger(enemyAt)&&policyBody.at===enemyAt&&s.now-enemyAt<LIVE_PROVIDER_MS&&Number.isSafeInteger(body.asOf)&&enemyAt<=body.asOf&&body.asOf<=s.now&&Array.isArray(policyBody.rows)&&policyBody.rows.length<=250){
   const rows=[],seen=new Set();let valid=true;
   for(const r of policyBody.rows){
    if(!id(r?.id)||!allowed.has(r.id)||seen.has(r.id)||r.factionId!==opponentId||r.excluded!==false||r.relationshipAt!==enemyAt||!['standard','hard'].includes(r.difficulty)||r.basis!==(r.difficulty==='standard'?'estimated-weaker':'observed-win-close')){valid=false;break;}
    seen.add(r.id);rows.push([r.id,{factionId:opponentId,excluded:false,difficulty:r.difficulty,relationshipAt:enemyAt}]);
   }
   if(valid)targetPolicy={actorId:scope.actorId,epoch:scope.epoch,warId:scope.warId,opponentId,verified:true,at:enemyAt,source:'verified-war-target-policy',rows};
  }
  return {...m,warId:scope.warId,opponentId,data:{receivedAt:at,order:body.order==='attack'&&enemyAt===null?'unknown':body.order,enemyAt,targets,allocation},targetPolicy};
 }
 function decision(scope,{at,value,personalRows}={}){
  const m=admit(scope,at);
  if(!m||!id(scope.warId)||value?.at!==at||!Array.isArray(value.eligibleIds)||!Array.isArray(value.queueIds)||value.eligibleIds.length>250||value.queueIds.length>250||!(personalRows instanceof Map)||personalRows.size>250)return null;
  const ids=xs=>[...new Set(xs.filter(v=>id(v)&&v!==scope.actorId))];
  const rows=[];
  for(const [target,r] of personalRows)if(id(target)&&target!==scope.actorId&&r?.status==='ready'&&r.match?.recommended===true&&r.reservation?.blocked===false)rows.push([target,{status:'ready',match:{recommended:true},reservation:{blocked:false}}]);
  return {...m,warId:scope.warId,pageToken:scope.pageToken,value:{at,eligibleIds:ids(value.eligibleIds),queueIds:ids(value.queueIds)},personalRows:rows};
 }
 // A future verified native reader must capture before examining the focused
 // page. No URL, history, timer or click can establish this evidence.
 function combat(scope,{at,source,actorId,pageToken,state,targetId,marker}={}){
  const m=admit(scope,at);
  if(!m||!Number.isSafeInteger(at)||source!=='explicit-native-combat-state'||actorId!==scope.actorId||pageToken!==scope.pageToken)return null;
  const unknown={...m,verified:false,pageToken,source,state:'unknown'};
  if(state==='unknown')return unknown;
  // State markers describe an explicit native observation contract; the
  // installed caller must not supply a marker without verified native proof.
  const markers={idle:'native-idle-confirmed',active:'native-active-confirmed',finished:'native-finished-confirmed'};
  if(!Object.hasOwn(markers,state)||marker!==markers[state]||state==='idle'&&targetId!=null||state!=='idle'&&(!id(targetId)||targetId===actorId))return unknown;
  return {...m,pageToken,source,state,...(state==='idle'?{}:{targetId})};
 }
 return Object.freeze({capture,energy,ownLocation,apiChain,personalHistory,roster,reservations,advice,decision,combat});
}
// Reuses the existing shell pulse and request governor; no timer or polling
// loop of its own. The candidate stays dark until the host is admitted.
function createOwnLocationSampler({current,capture,record,offer}={}){
 if([current,capture,record,offer].some(f=>typeof f!=='function'))throw TypeError('Own location dependencies required');
 let closed=false,busy=null,last=-Infinity,cooldown=0;
 const same=(a,b)=>!!a&&!!b&&['actorId','epoch','pageToken','auth','warId','revision','mode','phase','schedule'].every(k=>a[k]===b[k]);
 const read=()=>{try{const s=closed?null:current();return s?.foreground===true&&s.enabled===true&&s.warId===null&&(s.phase==='peace'||['preparing','stacking'].includes(s.phase)&&Number.isSafeInteger(s.schedule)&&s.schedule>0)&&Number.isSafeInteger(s.now)&&s.now>0&&Number.isSafeInteger(s.actorId)&&s.actorId>0?s:null;}catch{return null;}};
 async function tick(manualMode=null,notice=()=>{},verifyOwner=false,automatic=false){
  const s=read();if(!s||s.phase!=='peace'&&s.mode!==manualMode||busy)return false;
  if(s.now<cooldown||s.now-last<12000){notice('Wait',Math.max(cooldown,last+12000));return false;}
  const ticket=capture();if(!ticket||!same(s,read()))return false;
  const op={},previous=last;busy=op;last=s.now;
  const live=()=>busy===op&&same(s,read());
  try{
   const r=await offer('/v2/user/basic?timestamp='+Math.floor(s.now/1000),live,manualMode===s.mode,manualMode===s.mode&&verifyOwner,automatic);
   const after=read();if(!live()||!after||after.now<s.now)return false;
   if(r?.status!==200||r.original!==true||!Number.isSafeInteger(r.at)||r.at<s.now||r.at>after.now||after.now-r.at>=15000){
    // A denied local reservation made no call. A transport fallback
    // denied after dispatch still owes the regular spacing.
    const budget=r?.reason==='API budget',setup=['Wrong FFS key','FFS unverified','FFS key error'].includes(r?.reason);
    if(budget&&r.dispatched===false)last=previous;
    // Passive reads have a smaller allowance. An undispatched preview
    // must not delay a subsequent user lookup with its own budget.
    if(automatic&&budget&&r.dispatched===false){
     notice('API budget',after.now+Math.max(1000,Number(r.retryAfterMs)||60000));
     return false;
    }
    cooldown=setup?0:Math.max(last+12000,after.now+Math.min(600000,Math.max(budget?1000:60000,Number(r?.retryAfterMs)||0)));
    notice(r?.reason||'Location failed',cooldown||undefined);
    return record('ownLocation',ticket,{at:after.now,original:false})===true;
   }
   // Optional timestamp may make a result older, never newer.
   let at=r.at,body=r.body;
   if(Object.hasOwn(body||{},'timestamp')){
    const ts=body.timestamp,provider=Number.isSafeInteger(ts)&&ts>0?(ts<1e12?ts*1000:ts):0;
    if(!provider||provider>after.now||after.now-provider>=15000)body=null;
    else at=Math.min(at,provider);
   }
   const accepted=record('ownLocation',ticket,{at,body,original:true})===true;
   const p=ownProfile(body),state=p?.status?.state;
   if(!accepted||p?.id!==s.actorId)notice('Status unknown');
   else if(state!=='Okay'||![null,0].includes(p.status.until)){
    const label={Hospital:'In hospital',Abroad:'Abroad',Traveling:'Travelling',Jail:'In jail'};
    notice(Object.hasOwn(label,state)?label[state]:'Status unknown');
   }
   return accepted;
  }catch{
   const after=read();if(!live()||!after)return false;
   cooldown=after.now+60000;notice('Status failed',cooldown);return record('ownLocation',ticket,{at:after.now,original:false})===true;
  }finally{if(busy===op)busy=null;}
 }
 return Object.freeze({tick,close(){closed=true;busy=null;}});
}
return {createNativeProducerAdapters,createOwnLocationSampler};
 })();
 const part16=(()=>{
'use strict';
// Candidate adapter for existing authenticated v3Request; no shell registration.
function createAttackRuntimeServices({readState,request,policy,clock=Date.now,onChange=()=>{}}={}){
 if([readState,request,clock].some(f=>typeof f!=='function')||typeof policy?.record!=='function')throw TypeError('Runtime services required');
 let owner=null,generation=0,warGeneration=0,warScope=null,records={},failures={},pending=new Map(),closed=false;
 const id=v=>Number.isSafeInteger(v)&&v>0;
 const routes=Object.freeze({'attack-preferences':['GET','PUT'],'attack-war-policy':['GET','PUT'],'attack-receipt-consent':['GET','PUT'],'attack-receipts':['POST'],'attack-discovery':['GET'],'attack-outside-targets':['POST'],'attack-contribution':['GET'],'attack-contribution?scope=all':['GET']});
 const denied=()=>Object.assign(Error('Attack Assistant scope unavailable'),{status:403});
 function capture(){
  const s=readState(),now=clock(),a=s?.identity,v=s?.verified,t=s?.session;
  if(closed||s?.pilotEnabled!==true||!id(s.pilotPlayerId)||a?.id!==s.pilotPlayerId||a.member!==true||v?.id!==a.id||t?.id!==a.id||typeof t.token!=='string'||!/^[a-f0-9]{64}$/.test(t.token)||!Number.isFinite(t.expires)||t.expires<=now||s.connectionConsent!==true||s.featureConsent!==true||!Number.isSafeInteger(s.connectionEpoch)||s.connectionEpoch<0||!Number.isSafeInteger(s.consentEpoch)||s.consentEpoch<0||!Array.isArray(v.permissions)||!['personal','status_bar','war'].every(p=>v.permissions.includes(p)))return null;
  return {actorId:a.id,auth:t.token,connectionEpoch:s.connectionEpoch,consentEpoch:s.consentEpoch,permissions:v.permissions.slice().sort().join(','),foreground:s.foreground===true,pageToken:s.pageToken,authorizationAt:s.authorizationAt,warId:v.war?.mode==='war'&&id(v.war.warId)?v.war.warId:null,warAt:v.war?.observed,now};
 }
 const same=(a,b)=>!!a&&!!b&&['actorId','auth','connectionEpoch','consentEpoch','permissions'].every(k=>a[k]===b[k]);
 function current(){
  const s=capture();
  if(!same(s,owner)){if(s||owner){generation++;records={};failures={};pending.clear();}owner=s;}
  const nextWar=s?.warId??null;
  if(nextWar!==warScope){warScope=nextWar;warGeneration++;for(const kind of ['policy','seeds','contribution']){delete records[kind];delete failures[kind];pending.delete(kind);}}
  return s?{...s,epoch:String(generation),warGeneration}:null;
 }
 const notify=()=>{try{onChange();}catch{}};
 function fresh(at,now,age){return Number.isSafeInteger(at)&&at>0&&at<=now&&now-at<=age;}
 async function guardedRequest(route,method,auth,body,beforeSend=()=>true){
  const s=current();if(!s||auth!==s.auth||!s.foreground||!Object.hasOwn(routes,route)||!routes[route].includes(method))throw denied();
  const outsideScoped=route==='attack-outside-targets';
  if(outsideScoped&&(!body||body.version!==1||!['read','refresh','claim','list','queue','recheck','war-board','war-pick','war-finish'].includes(body.action)||typeof beforeSend!=='function'||typeof s.pageToken!=='string'||!s.pageToken))throw denied();
  const warAction=outsideScoped&&body.action.startsWith('war-');
  if(warAction&&(s.warId!==body.warId||!fresh(s.authorizationAt,s.now,60000)))throw denied();
  const warScoped=warAction||outsideScoped&&body?.action==='claim'&&body.mode==='chain-save'||route==='attack-war-policy'||route==='attack-discovery'||route.startsWith('attack-contribution');
  if(warScoped&&(!s.warId||!fresh(s.warAt,s.now,600000)))throw denied();
  if(route==='attack-contribution?scope=all'&&!['stats_all','reports'].every(p=>s.permissions.split(',').includes(p)))throw denied();
  const stillAuthorized=()=>{const t=current();return beforeSend()===true&&!!t&&same(s,t)&&s.epoch===t.epoch&&t.foreground&&(!outsideScoped||t.pageToken===s.pageToken)&&(!warScoped||s.warId===t.warId&&s.warGeneration===t.warGeneration&&fresh(t.warAt,t.now,600000));};
  if(!stillAuthorized())throw denied();
  const result=await request(route,method,auth,body,stillAuthorized);
  if(!stillAuthorized())throw denied();
  const after=current();if(!after||!same(s,after)||s.epoch!==after.epoch||!after.foreground||warScoped&&(s.warId!==after.warId||s.warGeneration!==after.warGeneration||!fresh(after.warAt,after.now,600000)))throw denied();
  return result;
 }
 async function load(kind){
  const s=current();if(!s||!s.foreground)return false;
  const route={preferences:'attack-preferences',policy:'attack-war-policy',seeds:'attack-discovery',contribution:'attack-contribution'}[kind];
  if(!route||pending.has(kind))return false;
  const op={warId:kind==='preferences'?null:s.warId};pending.set(kind,op);delete failures[kind];
  try{
   const raw=await guardedRequest(route,'GET',s.auth,null),latest=current();
   if(!latest||latest.epoch!==s.epoch||pending.get(kind)!==op)return false;
   if(kind==='preferences'){
    const record=policy.record(raw,s.actorId),prior=records.preferences;
    // A navigation refresh can finish after a new explicit selection.
    if(prior&&!prior.provisional&&prior.record.revision>record.revision)return false;
    records.preferences={record,at:s.now};
   }
   else if(kind==='policy'){
    const p=raw?.policy;
    if(raw?.warId!==s.warId||!Number.isSafeInteger(raw.revision)||raw.revision<0||typeof raw.canEdit!=='boolean'||(raw.revision===0)!==(p===null)||p!==null&&(!['never','always','below'].includes(p?.mode)||p.mode==='below'&&(!Number.isSafeInteger(p.maxSeconds)||p.maxSeconds<1||p.maxSeconds>300)))throw Error('Invalid policy');
    records.policy={warId:s.warId,at:s.now,policy:p===null?null:p.mode==='below'?{mode:p.mode,maxSeconds:p.maxSeconds}:{mode:p.mode}};
   }else if(kind==='seeds'){
    const v=raw?.value;
    if(raw?.actorId!==s.actorId||raw.warId!==s.warId||!fresh(raw.at,latest.now,600000)||v?.state!=='available'||v.source!=='personal-faction-archive'||v.actionable!==false||v.coverage!=='partial'||!Array.isArray(v.candidates)||v.candidates.length>25)throw Error('Invalid seeds');
    records.seeds={verified:true,actorId:s.actorId,warId:s.warId,at:Math.min(s.now,raw.at),value:v};
   }else{
    if(raw?.warId!==s.warId||raw.scope!=='mine'||raw.intentAttribution!=='unavailable'||!fresh(raw.at,latest.now,600000)||!Array.isArray(raw.rows)||raw.rows.some(r=>r.player!==s.actorId))throw Error('Invalid report');
    records.contribution={...raw,at:Math.min(s.now,raw.at)};
   }
   return true;
  }catch(e){if(pending.get(kind)===op){
   const status=[401,403].includes(e?.status)?'access-required':[404,503].includes(e?.status)?'unavailable':'failed';
   // Only a temporary outage may retain a previously verified preference
   // record. Never extend its original lifetime or retain tactical evidence.
   if(kind!=='preferences'||records.preferences?.provisional||![429,502,503,504].includes(e?.status))delete records[kind];
   failures[kind]={warId:op.warId,status};
  }return false;}
  finally{if(pending.get(kind)===op){pending.delete(kind);notify();}}
 }
 function acceptPreferences(raw,at,provisional=false){
  const s=current();if(!s||!s.foreground||!fresh(at,s.now,300000))return false;
  try{
   const record=policy.record(raw,s.actorId),prior=records.preferences;
   if(provisional&&(prior||!fresh(at,s.now,30000)))return false;
   if(prior&&(at<prior.at||record.revision<prior.record.revision))return false;
   if(prior&&record.revision===prior.record.revision){
    const a=policy.resolve(prior.record.values),b=policy.resolve(record.values);
    if(Object.keys(a).some(k=>a[k]!==b[k]))return false;
   }
   const next=current();if(!same(s,next)||next.epoch!==s.epoch||!next.foreground)return false;
   records.preferences={record,at,provisional};delete failures.preferences;notify();return true;
  }catch{return false;}
 }
 function snapshot(){
  const s=current();if(!s)return null;
  if(records.preferences?.provisional&&!fresh(records.preferences.at,s.now,30000))delete records.preferences;
  const pref=records.preferences,p=records.policy,seed=records.seeds,report=records.contribution;
  const diagnostic=(kind,entry,age,usable=true)=>{
   const warId=kind==='preferences'?null:s.warId,op=pending.get(kind),failure=failures[kind];
   if(kind!=='preferences'&&!warId)return {status:'not-applicable',ageMs:null};
   if(op?.warId===warId)return {status:'loading',ageMs:null};
   if(failure?.warId===warId){const retained=kind==='preferences'&&fresh(entry?.at,s.now,age);return {status:failure.status,ageMs:retained?s.now-entry.at:null,retained};}
   if(!entry)return {status:'not-loaded',ageMs:null};
   const ageMs=Number.isSafeInteger(entry.at)&&entry.at>0&&entry.at<=s.now?s.now-entry.at:null;
   return {status:!fresh(entry.at,s.now,age)||!usable?'stale':'ready',ageMs};
  };
  const diagnostics={actorId:s.actorId,epoch:s.epoch,at:s.now,sources:{preferences:diagnostic('preferences',pref,300000),policy:diagnostic('policy',p,90000,fresh(s.warAt,s.now,600000)),seeds:diagnostic('seeds',seed,300000),contribution:diagnostic('contribution',report,90000)}};
  return {actorId:s.actorId,epoch:s.epoch,pageToken:s.pageToken,diagnostics,preferenceRecord:pref&&fresh(pref.at,s.now,300000)?pref.record:null,leadership:p?.policy&&fresh(p.at,s.now,90000)&&fresh(s.warAt,s.now,600000)?{verified:true,warId:p.warId,at:Math.min(p.at,s.warAt),...p.policy}:null,historicalSeeds:seed&&fresh(seed.at,s.now,300000)?seed:null,contribution:report&&fresh(report.at,s.now,90000)?report:null};
 }
 return {current,request:guardedRequest,load,acceptPreferences,snapshot,invalidate(){records={};failures={};pending.clear();generation++;notify();},dispose(){closed=true;owner=null;records={};failures={};pending.clear();}};
}
return {createAttackRuntimeServices};
 })();
 const part17=(()=>{
'use strict';
// Measurement adapter; no observers, timers or global DOM reads.
function measureProtectedBar({bar,slot,main,readStyle,viewportWidth,minimumMainPx,mainMinPx,saveMinPx,dropdownMinPx,namePx=0,gapPx=2,commandStrip=false,commandHost,barHost}={}){
 const invalid={protected:true,valid:false,availablePx:0,mainMinPx:0,saveMinPx:0,dropdownMinPx:0,namePx:0,gapPx:2};
 const num=v=>Number.isFinite(v)&&v>=0;
 if(commandStrip===true){
  // Measure the guaranteed flex basis rather than a hidden or previously rendered slot.
  // The row may be display:none before an authorized model has been painted.
  const row=commandHost?.parentElement;
  if(!barHost?.isConnected||barHost.hidden||barHost.id!=='factionstaxx-status-host'||!bar?.isConnected||bar.parentElement!==barHost||main?.parentElement!==bar||!commandHost?.isConnected||commandHost.hidden||!commandHost.classList?.contains('fs-command-actions')||slot?.parentElement!==commandHost||!row?.isConnected||row.hidden||!row.classList?.contains('fs-command-strip')||row.parentElement!==barHost||typeof readStyle!=='function'||!num(viewportWidth))return invalid;
  try{
   const px=v=>typeof v==='string'&&/^\d+(?:\.\d+)?px$/.test(v)?parseFloat(v):v==='0'?0:null;
   const hostStyle=readStyle(barHost),rs=readStyle(row),cs=readStyle(commandHost),ss=readStyle(slot),rect=barHost.getBoundingClientRect();
   const stacked=rs.display==='grid'&&['compact','minimal'].includes(barHost.dataset?.headerDisplay);
   if(!rect||!Number.isFinite(rect.left)||!Number.isFinite(rect.right)||rect.left<0||rect.right>viewportWidth||rect.right<=rect.left||!num(barHost.clientWidth)||rs.flexWrap!=='wrap'||rs.flexDirection!=='row'||cs.flexBasis!=='280px'||!stacked&&!['flex','none'].includes(rs.display)||!['block','none'].includes(cs.display))return invalid;
   const deductions=[hostStyle.paddingLeft,hostStyle.paddingRight,rs.marginLeft,rs.marginRight,rs.paddingLeft,rs.paddingRight,rs.borderLeftWidth,rs.borderRightWidth,cs.marginLeft,cs.marginRight,cs.paddingLeft,cs.paddingRight,cs.borderLeftWidth,cs.borderRightWidth,ss.marginLeft,ss.marginRight,ss.paddingLeft,ss.paddingRight,ss.borderLeftWidth,ss.borderRightWidth].map(px);
   if(deductions.some(v=>v===null))return invalid;
   const availablePx=Math.max(0,Math.min(280,Math.floor(barHost.clientWidth-deductions.reduce((a,b)=>a+b,0)-2)));
   // In the two-row Compact/Minimal grid the actions span both rows.
   // Measure their own track, excluding the drug and energy column.
   if(stacked){
    const width=Math.min(availablePx,commandHost.clientWidth);
    if(!num(width)||width<212)return invalid;
    return {protected:true,valid:true,availablePx:width,mainMinPx:82,saveMinPx:46,dropdownMinPx:46,namePx:0,gapPx:2};
   }
   // All four controls can be present; the CSS grid's explicit minimums total 257px.
   if(availablePx<257)return invalid;
   return {protected:true,valid:true,availablePx,mainMinPx:84,saveMinPx:65,dropdownMinPx:60,namePx:0,gapPx:4};
  }catch{return invalid;}
 }
 if(!bar?.isConnected||slot?.parentElement!==bar||main?.parentElement!==bar||typeof readStyle!=='function'||![viewportWidth,minimumMainPx,mainMinPx,saveMinPx,dropdownMinPx,namePx,gapPx].every(num)||minimumMainPx<=0||Math.min(mainMinPx,saveMinPx,dropdownMinPx)<44)return invalid;
 try{
  const px=v=>typeof v==='string'&&/^\d+(?:\.\d+)?px$/.test(v)?parseFloat(v):v==='0'?0:null;
  const style=readStyle(bar),rect=bar.getBoundingClientRect();
  if(style?.display!=='flex'||style.flexWrap!=='nowrap'||!['row','row-reverse'].includes(style.flexDirection)||!num(bar.clientWidth)||!Number.isFinite(rect.left)||!Number.isFinite(rect.right)||rect.right<=rect.left||rect.left<0||rect.right>viewportWidth)return invalid;
  const pad=[px(style.paddingLeft),px(style.paddingRight)],gap=style.columnGap==='normal'?0:px(style.columnGap);
  if(pad.some(v=>v===null)||gap===null)return invalid;
  let used=0,count=0,mainSeen=false;
  for(const child of Array.from(bar.children)){
   if(child===slot)continue;
   const cs=readStyle(child);
   if(child.hidden||cs?.display==='none'){if(child===main)return invalid;continue;}
   if(!cs||['absolute','fixed'].includes(cs.position))return invalid;
   const margins=[px(cs.marginLeft),px(cs.marginRight)],w=child.getBoundingClientRect().width;
   if(margins.some(v=>v===null)||!num(w))return invalid;
   const intrinsic=Number.isFinite(child.scrollWidth)?child.scrollWidth:0;
   used+=(child===main?Math.max(minimumMainPx,intrinsic):Math.max(w,intrinsic))+margins[0]+margins[1];
   mainSeen ||= child===main;count++;
  }
  if(!mainSeen)return invalid;
  const ss=readStyle(slot),sm=[px(ss?.marginLeft),px(ss?.marginRight)];
  if(sm.some(v=>v===null))return invalid;
  return {protected:true,valid:true,availablePx:Math.max(0,Math.floor(bar.clientWidth-pad[0]-pad[1]-used-count*gap-sm[0]-sm[1]-2)),mainMinPx,saveMinPx,dropdownMinPx,namePx,gapPx};
 }catch{return invalid;}
}
function menuBounds({anchor,viewport,menuWidth,menuHeight,margin=8,gap=4}={}){
 const valid=r=>r&&['left','right','top','bottom'].every(k=>Number.isFinite(r[k]))&&r.right>r.left&&r.bottom>r.top;
 if(!valid(anchor)||!valid(viewport)||![menuWidth,menuHeight,margin,gap].every(v=>Number.isFinite(v)&&v>=0)||anchor.left<viewport.left||anchor.right>viewport.right||anchor.top<viewport.top||anchor.bottom>viewport.bottom)return null;
 const width=Math.min(menuWidth,viewport.right-viewport.left-2*margin),below=viewport.bottom-margin-anchor.bottom-gap,above=anchor.top-viewport.top-margin-gap,up=below<Math.min(menuHeight,132)&&above>below,height=Math.min(menuHeight,up?above:below);
 if(width<44||height<44)return null;
 const left=Math.max(viewport.left+margin,Math.min(anchor.right-width,viewport.right-margin-width));
 return {left,top:up?anchor.top-gap-height:anchor.bottom+gap,width,maxHeight:height,up};
}
return {measureProtectedBar,menuBounds};
 })();
 const part18=(()=>{
'use strict';
const {agreedKickoff}=part1;
// Existing FS helper-shape adapter, no direct shell access or network.
function adaptExistingFS(input,helpers){
 const {now,identity,verified,session,scope,limits,warActive,warAdvice,localDecision,personalRows,observations,energy,location,chain,ff,combat,retaliation,outsideFeeds}=input||{};
 const id=v=>Number.isSafeInteger(v)&&v>0;
 const fresh=(at,age)=>Number.isFinite(now)&&Number.isFinite(at)&&Number.isFinite(age)&&age>0&&at<=now&&now-at<=age;
 const actorId=Number(identity?.id);
 const result={state:'unavailable',actor:null,war:null,chain:null,feeds:{},ffCache:null,combat:null,diagnostics:[]};
 const auth=scope?.actorId===actorId&&scope.permitted===true&&scope.consent===true&&fresh(scope.at,limits?.authorizationMs)&&typeof scope.pageToken==='string'&&scope.pageToken&&identity?.member===true&&id(actorId)&&Number(verified?.id)===actorId&&session?.authenticated===true&&Number.isFinite(session.expires)&&session.expires>now&&Array.isArray(verified.permissions)&&verified.permissions.includes('personal');
 if(!auth)return result;
 result.state='available';
 const actor={id:actorId,authorized:true,authorizationAt:scope.at,energyKnown:false};
 if(energy?.actorId===actorId&&energy.verified===true&&fresh(energy.at,limits?.energyMs)&&Number.isSafeInteger(energy.value)&&energy.value>=0){actor.energy=energy.value;actor.energyKnown=true;actor.energyAt=energy.at;}
 if(location?.actorId===actorId&&location.verified===true&&fresh(location.at,limits?.locationMs)&&typeof location.name==='string'&&location.name&&typeof location.travelling==='boolean'){actor.location=location.name;actor.locationAt=location.at;actor.travelling=location.travelling;}
 result.actor=actor;
 result.scope={actorId,permitted:true,consent:true,at:scope.at,pageToken:scope.pageToken};
 if(combat?.actorId===actorId&&combat.verified===true&&fresh(combat.at,limits?.fightMs)&&['active','idle','finished'].includes(combat.state)&&(combat.state!=='active'||id(combat.targetId)))result.combat={actorId,verified:true,at:combat.at,state:combat.state,targetId:combat.targetId};
 if(chain?.actorId===actorId&&chain.verified===true&&fresh(chain.at,limits?.chainMs)){
  const c=chain.value;
  if(['native','api'].includes(c?.source)&&Number.isSafeInteger(c.count)&&c.count>0&&c.cooldown===0&&Number.isFinite(c.remaining)&&c.remaining>0){
   // Snapshot remaining was calculated at capture, never reset expiry at read time.
   const endsAt=chain.at+Math.max(0,c.remaining-1)*1000;
   if(endsAt>now)result.chain={actorId,active:true,at:chain.at,endsAt};
  }
 }
 // Verify the actual FF key owner, not just the device slot/active member.
 if(ff?.actorId===actorId&&ff.keyOwnerId===actorId&&ff.ownerVerified===true&&fresh(ff.ownerAt,limits?.authorizationMs)&&ff.rows instanceof Map){
  const rows=new Map();
  for(const [target,v] of ff.rows)if(id(target)&&target!==actorId&&Number.isFinite(v?.ff)&&v.ff>=1&&fresh(v.at,limits?.ffMs)&&(!Number.isFinite(v.updatedAt)||fresh(v.updatedAt,limits?.ffSourceMs)))rows.set(target,{ff:v.ff,at:v.at,updatedAt:v.updatedAt});
  result.ffCache={actorId,keyOwnerId:actorId,verified:true,rows};
 }
 if(retaliation?.actorId===actorId&&retaliation.verified===true&&retaliation.source==='verified-faction-retaliation'&&fresh(retaliation.at,limits?.discoveryMs)&&Array.isArray(retaliation.rows))result.feeds.retaliation={actorId,verified:true,at:retaliation.at,complete:false,rows:retaliation.rows};
 for(const mode of ['chain','mug']){const f=outsideFeeds?.[mode];if(f?.verified===true&&f.actorId===actorId&&fresh(f.at,limits?.discoveryMs)&&Array.isArray(f.rows))result.feeds[mode]=f;}
 const w=verified.war;
 const kickoff=warActive===false&&w?.observed===scope.warAt?agreedKickoff(verified,now):null;
 if(typeof warActive!=='boolean'||!fresh(scope.warAt,kickoff?(limits?.scheduleMs??limits?.orderMs):limits?.orderMs)||
    verified.outsideSchedule===true&&!kickoff){
  if(['stale','waiting','preparing','stacking'].includes(verified.phaseHint))result.phaseHint=verified.phaseHint;
  result.diagnostics.push('WAR_PHASE_UNCONFIRMED');return result;
 }
 if(!warActive&&['preparing','stacking'].includes(verified.phaseHint))result.phaseHint=verified.phaseHint;
 if(!warActive){result.war={active:false,at:scope.warAt,...(kickoff?{kickoff}:{})};return result;}
 if(!verified.permissions.includes('war')||!id(Number(w?.warId))||!id(Number(w?.opponentId))){result.diagnostics.push('WAR_SCOPE_UNAVAILABLE');return result;}
 const warId=Number(w.warId),opponentFactionId=Number(w.opponentId);
 const adviceFresh=warAdvice?.actorId===actorId&&warAdvice.warId===warId&&warAdvice.verified===true&&fresh(warAdvice.data?.receivedAt,limits?.orderMs);
 const data=warAdvice?.data;
 const order=adviceFresh&&['attack','hold','travel','turtle'].includes(data.order)?data.order:'unknown';
 // Effective base decision includes own status/energy; final queue hold is separate.
 const base=adviceFresh?helpers.baseDecision(data,actor.energyKnown?actor.energy:null,location?.availability):null;
 result.war={active:true,id:warId,opponentFactionId,at:adviceFresh?Math.min(scope.warAt,data.receivedAt):scope.warAt,order:order==='attack'&&base?.order==='attack'?'attack':order==='attack'?'hold':order};
 if(result.war.order!=='attack')return result;
 const live=localDecision?.advice===data&&fresh(localDecision.at,3000)&&Array.isArray(localDecision.eligibleIds)&&Array.isArray(localDecision.queueIds)?localDecision:null;
 // Existing coordinated primary/backup ordering must remain authoritative.
 const queue=helpers.personalQueue(data,now,live);
 if(!queue?.fresh||!Array.isArray(queue.primary)||!(personalRows instanceof Map)||!(observations instanceof Map)||!live){result.diagnostics.push('LIVE_WAR_ROWS_UNAVAILABLE');return result;}
 const allowed=new Set(live.eligibleIds),seen=new Set(),rows=[];
 for(const t of queue.primary){
  if(!id(t?.id)||seen.has(t.id)||!allowed.has(t.id))continue;seen.add(t.id);
  const p=personalRows.get(t.id),o=observations.get(t.id);
  if(p?.match?.recommended!==true||p.status!=='ready'||p.reservation?.blocked!==false||o?.verified!==true||o.actorId!==actorId||o.warId!==warId||o.factionId!==opponentFactionId||!fresh(o.at,limits?.statusMs)||!fresh(o.relationshipAt,limits?.relationshipMs)||!fresh(o.reservationAt,limits?.reservationMs)||o.location!==actor.location||o.excluded!==false||!['standard','hard'].includes(o.difficulty))continue;
  rows.push({id:t.id,relationship:'opponent',relationshipAt:o.relationshipAt,excluded:false,location:o.location,status:'ready',statusAt:o.at,reservation:{blocked:false,at:o.reservationAt},difficulty:o.difficulty,factionKnown:true,factionId:opponentFactionId,factionAt:o.relationshipAt,warEligible:true,warId});
 }
 result.feeds.war={actorId,warId,verified:true,at:Math.min(localDecision.at,data.receivedAt),complete:false,rows};
 return result;
}
return {adaptExistingFS};
 })();
 const part19=(()=>{
'use strict';
// Shared scheduler offer bridge; no provider transport, timers or cache writes.
function createVerificationBridge({read,readDemand,offerStatus,offerFF,onRefresh=()=>{},onStatus=()=>{}}={}){
 if([read,readDemand,offerStatus,offerFF].some(f=>typeof f!=='function'))throw TypeError('Shared verification services required');
 let active=null,disposed=false,scopeKey=null;
 const attempted=new Map(),MAX_TRACKED=1000;
 const id=v=>Number.isSafeInteger(v)&&v>0;
 const fresh=(now,at,age)=>Number.isFinite(now)&&Number.isFinite(at)&&Number.isFinite(age)&&age>0&&at<=now&&now-at<=age;
 const notify=s=>{try{onStatus(s);}catch{}};
 function context(){
  const s=read();
  if(!s||!id(s.actorId)||typeof s.epoch!=='string'||!s.epoch||s.epoch.length>128||s.permitted!==true||s.consent!==true||s.enabled!==true||s.foreground!==true||!fresh(s.now,s.authorizationAt,s.authorizationMs))return null;
  return s;
 }
 function scope(s){return s.actorId+':'+s.epoch;}
 function demand(s,kind){
  const d=readDemand(s.now);
  if(!d||d.actorId!==s.actorId||d.epoch!==s.epoch||!fresh(s.now,d.at,s.demandMs))return [];
  const raw=kind==='status'?d.statusDemand:d.ffDemand;
  const limit=kind==='status'?s.maxStatus:s.maxFF;
  if(!Array.isArray(raw)||!Number.isSafeInteger(limit)||limit<1||limit>50)return [];
  return [...new Set(raw.filter(v=>id(v)&&v!==s.actorId))].slice(0,limit);
 }
 function prune(now){for(const [k,until] of attempted)if(until<=now)attempted.delete(k);}
 function usable(s,kind){
  const p=s.providers?.[kind];
  if(p?.available!==true||p.ownerVerified!==true||p.actorId!==s.actorId||p.busy!==false||!Number.isFinite(p.cooldownUntil)||p.cooldownUntil>s.now)return false;
  if(kind==='ff'&&s.ffEnabled!==true)return false;
  return Number.isSafeInteger(p.retryMs)&&p.retryMs>=60000&&p.retryMs<=3600000;
 }
 async function tick(){
  if(disposed||active)return {state:'idle'};
  let s;try{s=context();}catch{return {state:'unavailable'};}
  if(!s)return {state:'unavailable'};
  const key=scope(s);
  if(scopeKey!==key){scopeKey=key;} // retain attempt deadlines for other scopes until they expire
  prune(s.now);
  if(attempted.size>=MAX_TRACKED)return {state:'deferred'};
  const candidates=['status','ff'];
  let op=null;
  try{
   for(const kind of candidates){
    if(!usable(s,kind))continue;
    const keys=v=>key+':'+kind+':'+v;
    const requested=demand(s,kind).filter(v=>!attempted.has(keys(v)));
    if(!requested.length)continue;
    const latest=context();
    if(!latest||scope(latest)!==key||!usable(latest,kind))return {state:'unavailable'};
    const still=new Set(demand(latest,kind));
    const ids=requested.filter(v=>still.has(v)).slice(0,MAX_TRACKED-attempted.size);
    if(!ids.length)continue;
    // Record attempted offers before dispatch. A shared governor can decline the
    // offer; never retry every render frame or interpret a resolved void as success.
    const until=latest.now+latest.providers[kind].retryMs;
    for(const v of ids)attempted.set(keys(v),until);
    op={key,kind,ids};active=op;
    const offer=kind==='status'?offerStatus:offerFF;
    const reply=await offer({actorId:latest.actorId,epoch:latest.epoch,ids:ids.slice(),priority:'normal'});
    if(disposed)return {state:'discarded'};
    const after=context();
    if(!after||scope(after)!==key)return {state:'discarded'};
    if(reply?.status==='deferred'&&Number.isFinite(reply.retryAfterMs)&&reply.retryAfterMs>0){
     const retry=after.now+Math.min(3600000,Math.max(60000,reply.retryAfterMs));
     for(const v of ids)attempted.set(keys(v),Math.max(attempted.get(keys(v))||0,retry));
    }
    // A completion merely asks the existing renderer to reread shared caches.
    // No response rows are accepted by this bridge.
    if(reply?.status==='completed'){try{onRefresh();}catch{}}
    const state=reply?.status==='completed'?'offered':reply?.status==='deferred'?'deferred':'unknown';
    notify(state);return {state,kind,count:ids.length};
   }
   return {state:'idle'};
  }catch{notify('unavailable');return {state:'unavailable'};}
  finally{if(active===op)active=null;}
 }
 return {tick,dispose(){disposed=true;attempted.clear();},snapshot(){return {busy:!!active,tracked:attempted.size,disposed};}};
}
return {createVerificationBridge};
 })();
 const part20=(()=>{
'use strict';
// Candidate registration adapter, not registered in installer.
function createAttackLifecycleAdapter({document,readShell,subscribe,subscribeTick,createModule,createBridge,installStyles,required=[]}={}){
 if(!document||[readShell,subscribe,subscribeTick,createModule,createBridge,installStyles].some(f=>typeof f!=='function')||!Array.isArray(required)||new Set(required).size!==required.length)throw TypeError('Missing lifecycle services');
 const id=v=>Number.isSafeInteger(v)&&v>0;
 return {id:'feature.attack-assistant',required:required.slice(),initialize(){},activate(scope){
  let current=null;
  function clear(){
   const previous=current;current=null;
   if(!previous)return;
   try{previous.bridge?.dispose();}finally{try{previous.module?.destroy();}finally{previous.slot.remove();}}
  }
  scope.own(clear);
  const releaseStyles=installStyles();
  if(typeof releaseStyles!=='function')throw Error('Style cleanup required');
  scope.own(releaseStyles);
  function shell(){
   if(!scope.isCurrent())return null;
   const s=readShell();
   if(s?.enabled!==true||s.permitted!==true||s.consent!==true||s.foreground!==true||!id(s.actorId)||typeof s.epoch!=='string'||!s.epoch||typeof s.pageToken!=='string'||!s.pageToken||!s.barHost?.isConnected||s.barHost.hidden||s.barHost.id!=='factionstaxx-status-host'||!s.bar?.isConnected||s.bar.parentElement!==s.barHost||!s.bar.classList?.contains('sx-bar')||!s.barMain||s.barMain.parentElement!==s.bar)return null;
   if(s.commandStrip===true){const c=s.commandHost,r=c?.parentElement;if(!c?.isConnected||c.hidden||!c.classList?.contains('fs-command-actions')||!r?.isConnected||r.hidden||!r.classList?.contains('fs-command-strip')||r.parentElement!==s.barHost)return null;}
   return s;
  }
  function same(s,p){return !!s&&!!p&&s.actorId===p.actorId&&s.epoch===p.epoch&&s.pageToken===p.pageToken&&s.bar===p.bar&&s.barMain===p.barMain&&s.commandStrip===p.commandStrip&&s.commandHost===p.commandHost&&p.slot.parentElement===(s.commandStrip===true?s.commandHost:s.bar);}
  const sync=scope.guard(()=>{
   try{
    const s=shell();if(!s){clear();return;}
    if(same(s,current)){current.module.refresh();return;}
    clear();
    const slot=document.createElement('div');slot.className=s.commandStrip===true?'fs-aa-command-slot':'fs-aa-shell-slot';slot.setAttribute('data-fs-aa-owned','1');
    // Preserve existing mandatory controls and their order; append directly after main phase/plan group.
    if(s.commandStrip===true)s.commandHost.insertBefore(slot,null);else s.bar.insertBefore(slot,s.barMain.nextSibling);
    const p={actorId:s.actorId,epoch:s.epoch,pageToken:s.pageToken,bar:s.bar,barMain:s.barMain,commandStrip:s.commandStrip,commandHost:s.commandHost,slot,module:null,bridge:null};current=p;
    const isCurrent=()=>current===p&&same(shell(),p);
    p.module=createModule({context:{actorId:p.actorId,epoch:p.epoch,pageToken:p.pageToken},slot,isCurrent,commandStrip:s.commandStrip===true});
    p.bridge=createBridge({context:{actorId:p.actorId,epoch:p.epoch,pageToken:p.pageToken},isCurrent,onRefresh:()=>{if(isCurrent())p.module.refresh();}});
    p.module.attach({actorId:p.actorId,pageToken:p.pageToken},slot);
   }catch{clear();}
  });
  const tick=scope.guard(async()=>{
   const p=current;
   try{const s=shell();if(!same(s,p)){sync();return;}await p.bridge.tick();}catch{if(current===p)clear();}
  });
  // Subscribe only to existing shell signals and scheduler; no additional observers or timers.
  const unsubscribe=subscribe(sync);if(typeof unsubscribe!=='function')throw Error('Shell subscription cleanup required');scope.own(unsubscribe);
  const unsubscribeTick=subscribeTick(tick);if(typeof unsubscribeTick!=='function')throw Error('Scheduler subscription cleanup required');scope.own(unsubscribeTick);
  sync();
 }};
}
return {createAttackLifecycleAdapter};
 })();
 const part21=(()=>{
'use strict';
// Candidate handoff for existing FS shell tick and native tactical refresh.
// This module owns no timer, observer, request, navigation or native producer.
function createNativeHandoff({runtime,signals,readInput,helpers,project}={}){
 if([runtime?.current,signals?.publish,signals?.pulse,readInput,project].some(f=>typeof f!=='function'))throw TypeError('Native handoff dependencies required');
 let closed=false,busy=false;
 const same=(a,b)=>!!a&&!!b&&a.actorId===b.actorId&&a.epoch===b.epoch&&a.pageToken===b.pageToken&&a.auth===b.auth;
 const current=()=>{if(closed)return null;const s=runtime.current();return s?.foreground===true&&Number.isSafeInteger(s.actorId)&&s.actorId>0&&typeof s.epoch==='string'&&s.epoch&&typeof s.pageToken==='string'&&s.pageToken&&typeof s.auth==='string'&&s.auth&&Number.isFinite(s.now)?s:null;};
 function readObservations(){
  const s=current();if(!s)return null;
  try{
   const input=readInput(s);
   if(!input||input.actorId!==s.actorId||input.epoch!==s.epoch||input.pageToken!==s.pageToken||input.session?.token!==s.auth)return null;
   // Only the evaluation clock comes from the current runtime. Evidence
   // timestamps remain the original producer timestamps, including on redraw.
   const evaluated=current();if(!same(s,evaluated)||evaluated.now<s.now)return null;
   const value=project({...input,now:evaluated.now},helpers);
   const after=current();
   return same(evaluated,after)&&value?.actorId===s.actorId&&value.epoch===s.epoch&&value.pageToken===s.pageToken?value:null;
  }catch{return null;}
 }
 function onNativeRefresh(){
  if(closed)return false;
  // Publish even when admission was lost so the existing lifecycle detaches.
  signals.publish();return true;
 }
 async function onShellTick(){
  if(closed)return false;
  if(!current()||busy){signals.publish();return false;}
  busy=true;
  try{return (await signals.pulse())===true&&!closed;}finally{busy=false;}
 }
 return {readObservations,onNativeRefresh,onShellTick,dispose(){closed=true;}};
}
return {createNativeHandoff};
 })();
 const part22=(()=>{
'use strict';
// Candidate composition: externally supplied shell signals, no installer activation.
function createAttackShellSignals(){
 const listeners=new Set(),ticks=new Set();let closed=false,busy=false;
 function subscribe(set,fn){if(closed||typeof fn!=='function')throw Error('Signal unavailable');set.add(fn);return ()=>set.delete(fn);}
 function publish(){if(closed)return;for(const f of [...listeners])if(listeners.has(f))try{f();}catch{}}
 async function pulse(){
  if(closed)return false;publish();if(busy)return false;
  busy=true;try{for(const f of [...ticks]){if(closed)break;if(ticks.has(f))try{await f();}catch{}}return !closed;}finally{busy=false;}
 }
 return {subscribe:f=>subscribe(listeners,f),subscribeTick:f=>subscribe(ticks,f),publish,pulse,dispose(){closed=true;listeners.clear();ticks.clear();}};
}
function createAttackShellRegistration({document,runtime,signals,readHost,readObservations,helpers,readGeometry,readProviders,offerStatus,offerFF,installStyles,verifyOpen,navigate,saveSkips,saveMode,openSettings,intentTracker,onStatus,canFindOutside,findOutside,savedOpponents,trustedActions=false,parts}={}){
 const {createAttackLifecycleAdapter,createUnifiedAttackAssistant,createVerificationBridge,adaptExistingFS,measureProtectedBar}=parts||{};
 if(!document||typeof runtime?.current!=='function'||typeof runtime?.snapshot!=='function'||typeof signals?.subscribe!=='function'||typeof signals?.subscribeTick!=='function'||[readHost,readObservations,readGeometry,readProviders,offerStatus,offerFF,installStyles,verifyOpen,navigate,saveSkips,saveMode,openSettings,createAttackLifecycleAdapter,createUnifiedAttackAssistant,createVerificationBridge,adaptExistingFS,measureProtectedBar].some(f=>typeof f!=='function'))throw TypeError('Attack shell dependencies required');
 const id=v=>Number.isSafeInteger(v)&&v>0;
 const fresh=(now,at,age)=>Number.isFinite(now)&&Number.isFinite(at)&&Number.isFinite(age)&&age>0&&at>0&&at<=now&&now-at<=age;
 const key=(s,c)=>!!s&&s.actorId===c.actorId&&s.epoch===c.epoch&&s.pageToken===c.pageToken;
 function readShell(){
  const s=runtime.current(),r=runtime.snapshot(),h=readHost();
  if(!s||!r||!key(s,r)||!id(s.actorId)||!h||h.actorId!==s.actorId||h.epoch!==s.epoch||h.pageToken!==s.pageToken||h.verified!==true||h.resuming===true||s.foreground!==true)return null;
  const enabled=r.preferenceRecord?.actorId===s.actorId&&r.preferenceRecord.values?.enabled===true;
  return {...h,actorId:s.actorId,epoch:s.epoch,pageToken:s.pageToken,enabled,permitted:true,consent:true,foreground:true};
 }
 function input(context,slot,isCurrent){
  if(!isCurrent())return null;
  const before=runtime.current(),h=readShell(),o=readObservations(),s=runtime.current(),r=runtime.snapshot();
  if(!key(before,context)||!key(s,context)||before.auth!==s.auth||s.now<before.now||!key(r,context)||!key(h,context)||!key(o,context)||o.identity?.id!==s.actorId||o.verified?.id!==s.actorId||o.scope?.actorId!==s.actorId||o.scope?.pageToken!==s.pageToken||o.session?.id!==s.actorId||o.session?.token!==s.auth||!fresh(s.now,o.scope?.at,o.limits?.authorizationMs))return null;
  // Never infer combat state, country, owner, energy freshness or eligibility
  // from page URLs, DOM repaint time, cached recommendations or old fight logs.
  const verifiedLocation=o.location?.verified===true&&o.location.actorId===s.actorId&&fresh(s.now,o.location.at,o.limits?.locationMs);
  const raw=adaptExistingFS({...o,now:s.now,session:{authenticated:true,expires:o.session.expires},location:verifiedLocation?o.location:null},helpers);
  if(raw?.state!=='available'||raw.actor?.id!==s.actorId)return null;
  const command=h.commandStrip===true?{commandStrip:true,commandHost:h.commandHost,barHost:h.barHost}:{};
  const g=readGeometry({bar:h.bar,slot,main:h.barMain,...command});
  const measurement=measureProtectedBar({...g,bar:h.bar,slot,main:h.barMain,...command});
  const warId=raw.war?.active===true?raw.war.id:null;
  return {...raw,coreOutside:o.coreOutside===true,...(o.navigationOnly===true&&!o.combat?{navigationOnly:true}:{}),now:s.now,limits:o.limits,preferenceRecord:r.preferenceRecord,leadership:r.leadership?.warId===warId?r.leadership:null,historicalSeeds:o.coreOutside!==true&&r.historicalSeeds?.warId===warId?r.historicalSeeds:null,historicalCurrent:o.coreOutside!==true&&o.historicalCurrent?.actorId===s.actorId&&o.historicalCurrent.warId===warId?o.historicalCurrent:null,attackEvidence:o.attackEvidence?.actorId===s.actorId?o.attackEvidence:null,measurement,skips:Array.isArray(o.skips)?o.skips.filter(v=>v?.actorId===s.actorId):[]};
 }
 let mount=null;
 return createAttackLifecycleAdapter({document,readShell,subscribe:signals.subscribe,subscribeTick:signals.subscribeTick,installStyles,required:['core.registry'],createModule({context,slot,isCurrent,commandStrip}){
  const read=()=>input(context,slot,isCurrent);
  const module=createUnifiedAttackAssistant({document,readServices:read,verifyOpen,navigate,saveSkips,saveMode,openSettings,intentTracker,onStatus,commandStrip,canFindOutside,findOutside,savedOpponents,trustedActions});
  mount={context,module,read,isCurrent};return module;
 },createBridge({context,isCurrent,onRefresh}){
  const p=mount;if(!p||!key(p.context,context))throw Error('Missing module mount');
  const read=()=>{
   if(!isCurrent())return null;
   const raw=p.read(),s=runtime.current(),v=readProviders();
   if(!raw||!key(s,context)||!key(v,context))return null;
   return {actorId:context.actorId,epoch:context.epoch,now:s.now,permitted:true,consent:true,enabled:true,foreground:s.foreground,authorizationAt:raw.actor.authorizationAt,authorizationMs:raw.limits.authorizationMs,demandMs:3000,maxStatus:v.maxStatus,maxFF:v.maxFF,ffEnabled:v.ffEnabled,providers:v.providers};
  };
  // Diagnostics can cross a millisecond boundary during a render. Date
  // this demand at the start of the same check, never after its cutoff.
  return createVerificationBridge({read,readDemand:sampleAt=>{if(!isCurrent())return null;const s=runtime.current(),d=p.module.diagnostics();return key(s,context)&&d&&sampleAt<=s.now&&s.now-sampleAt<3000?{actorId:context.actorId,epoch:context.epoch,at:sampleAt,statusDemand:d.statusDemand,ffDemand:d.ffDemand}:null;},offerStatus,offerFF,onRefresh,onStatus});
 }});
}
return {createAttackShellSignals,createAttackShellRegistration};
 })();
 const part23=(()=>{
'use strict';
// Candidate registry binding; invokes no independent native observer or timer.
function createAttackShellBinding({runtime,document,readInput,readStatusHost,helpers,services,parts}={}){
 const {createAttackShellSignals,createAttackShellRegistration,createNativeHandoff,projectNativeObservations}=parts||{};
 if(!document||typeof runtime?.current!=='function'||typeof runtime?.snapshot!=='function'||[readInput,readStatusHost,createAttackShellSignals,createAttackShellRegistration,createNativeHandoff,projectNativeObservations].some(f=>typeof f!=='function'))throw TypeError('Attack shell binding dependencies required');
 let active=null;
 const match=(a,b)=>!!a&&!!b&&a.actorId===b.actorId&&a.epoch===b.epoch&&a.pageToken===b.pageToken&&a.auth===b.auth;
 function readHost(){
  const before=runtime.current(),h=readStatusHost(before);
  if(!before||before.foreground!==true||h?.verified!==true||h.resuming!==false||h.actorId!==before.actorId||h.epoch!==before.epoch||h.pageToken!==before.pageToken||h.barHost?.id!=='factionstaxx-status-host'||h.barHost.hidden||!h.barHost.isConnected||!h.bar?.isConnected||h.bar.parentElement!==h.barHost||!h.bar.classList?.contains('sx-bar')||h.barMain?.parentElement!==h.bar||!match(before,runtime.current()))return null;
  if(h.commandStrip===true){const c=h.commandHost,r=c?.parentElement;if(!c?.isConnected||c.hidden||!c.classList?.contains('fs-command-actions')||!r?.isConnected||r.hidden||!r.classList?.contains('fs-command-strip')||r.parentElement!==h.barHost)return null;}
  return {actorId:before.actorId,epoch:before.epoch,pageToken:before.pageToken,verified:true,resuming:false,barHost:h.barHost,bar:h.bar,barMain:h.barMain,...(h.commandStrip===true?{commandStrip:true,commandHost:h.commandHost}:{})};
 }
 function activate(scope){
  if(active||!scope?.isCurrent()||typeof scope.own!=='function')throw Error('Attack shell binding unavailable');
  const signals=createAttackShellSignals();
  const handoff=createNativeHandoff({runtime,signals,readInput,helpers,project:projectNativeObservations});
  const instance={signals,handoff,scope};
  active=instance;
  // Registered before module activation: scope LIFO removes mounted controls
  // and subscriptions before disposing the shared signal transport.
  try{
   scope.own(()=>{handoff.dispose();signals.dispose();if(active===instance)active=null;});
   const registration=createAttackShellRegistration({...services,document,runtime,signals,readHost,readObservations:handoff.readObservations,helpers,parts});
   registration.activate(scope);
  }catch(e){handoff.dispose();signals.dispose();if(active===instance)active=null;throw e;}
 }
 function admitted(){return active?.scope.isCurrent()?active:null;}
 return {id:'feature.attack-assistant',required:['core.registry'],initialize(){},activate,
  onShellTick(){return admitted()?.handoff.onShellTick()??Promise.resolve(false);},
  onNativeRefresh(){return admitted()?.handoff.onNativeRefresh()??false;}};
}
return {createAttackShellBinding};
 })();
 const part24=(()=>{
'use strict';
// Candidate global status-bar context for the existing coordinator.
// No extra observer, scheduler, permission grant or production registration.
const ID='feature.attack-assistant',CONTEXT='status-bar';
function createAttackRegistryEntry({binding,manager,runtime,isAdmitted,isHostAvailable}={}){
 if(binding?.id!==ID||[binding.initialize,binding.activate,binding.onShellTick,binding.onNativeRefresh,manager?.snapshot,manager?.subscribe,runtime?.current,runtime?.snapshot,isAdmitted,isHostAvailable].some(f=>typeof f!=='function'))throw TypeError('Attack registration dependencies required');
 function eligibility(){
  try{
   if(isAdmitted()!==true)return {permitted:false,enabled:false,available:false};
   const a=runtime.current(),r=runtime.snapshot();
   if(!a||a.foreground!==true||!r||!Number.isSafeInteger(a.actorId)||a.actorId<=0||a.actorId!==r.actorId||a.epoch!==r.epoch||a.pageToken!==r.pageToken)return {permitted:false,enabled:false,available:false};
   const enabled=r.preferenceRecord?.actorId===a.actorId&&r.preferenceRecord.values?.enabled===true;
   return {permitted:true,enabled,available:enabled&&isHostAvailable(a)===true};
  }catch{return {permitted:false,enabled:false,available:false};}
 }
 const allowed=()=>{const e=eligibility();return e.permitted&&e.enabled&&e.available;};
 // The source-only core.registry catalog is not an executable lifecycle
 // adapter. Its contract is supplied by the caller, not a dummy service.
 const adapter=Object.freeze({id:ID,required:Object.freeze([]),initialize:scope=>binding.initialize(scope),activate(scope){if(!allowed())throw Error('Attack admission lost');return binding.activate(scope);}});
 // The shared page classifier intentionally returns [] on ordinary Torn
 // pages. Add the global context only with a verified available shell.
 const contextManager=Object.freeze({
  snapshot(){const s=manager.snapshot();if(!s||!Array.isArray(s.contexts)||typeof s.foreground!=='boolean')throw Error('Invalid shared context');
   const contexts=s.contexts.filter(c=>c!==CONTEXT);
   if(s.foreground&&allowed())contexts.push(CONTEXT);
   return Object.freeze({...s,contexts:Object.freeze(contexts)});},
  subscribe:fn=>manager.subscribe(fn)
 });
 function readPlan(){return Object.freeze({mounts:Object.freeze([Object.freeze({id:ID,contexts:Object.freeze([CONTEXT]),requires:Object.freeze([]),...eligibility()})]),services:Object.freeze([])});}
 return Object.freeze({adapter,contextManager,readPlan,onShellTick:()=>allowed()?binding.onShellTick():Promise.resolve(false),onNativeRefresh:()=>binding.onNativeRefresh()});
}
return {createAttackRegistryEntry};
 })();
 const part25=(()=>{
'use strict';
// Development-only evidence handoff for existing read boundaries.
// No transport, polling, storage, DOM or gameplay actions.
const {createNativeProducerAdapters}=part15;
function createNativeEvidenceBuffer({current}={}){
 if(typeof current!=='function')throw TypeError('Native evidence scope required');
 const producer=createNativeProducerAdapters({current});
 let active=null,issued=new WeakMap(),records=Object.create(null),settled=Object.create(null),sequence=0,closed=false,adviceReference=null,decisionReference=null;
 const same=(a,b)=>!!a&&!!b&&a.actorId===b.actorId&&a.epoch===b.epoch&&a.pageToken===b.pageToken&&a.auth===b.auth&&a.warId===b.warId;
 function clear(){active=null;issued=new WeakMap();records=Object.create(null);settled=Object.create(null);sequence=0;adviceReference=null;decisionReference=null;}
 function scope(){
  if(closed)return null;
  let next=null;try{next=producer.capture();}catch{}
  if(!next){clear();return null;}
  if(!same(active,next)){clear();active=next;}
  return next;
 }
 function capture(){
  const s=scope();if(!s)return null;
  const ticket=Object.freeze({});issued.set(ticket,{...s,sequence:++sequence});return ticket;
 }
 const methods={ownLocation:'ownLocation',energy:'energy',chain:'apiChain',history:'personalHistory',roster:'roster',friendly:'roster',reservations:'reservations',advice:'advice',decision:'decision',combat:'combat'};
 function record(kind,ticket,input){
  const s=scope(),original=issued.get(ticket);
  if(!s||!same(s,original)||!Object.hasOwn(methods,kind))return false;
  if(kind==='advice'&&(!input?.reference||typeof input.reference!=='object')||kind==='decision'&&(!adviceReference||input?.value?.advice!==adviceReference))return false;
  let value;try{value=producer[methods[kind]](original,input);}catch{return false;}
  if(!value||!same(s,scope()))return false;
  const prior=records[kind];
  // A delayed dispatch must not overwrite a newer accepted reservation,
  // even if its response envelope has a later timestamp.
  if(original.sequence<=(settled[kind]||0))return false;
  if(prior&&value.at<prior.at)return false;
  if(prior&&value.at===prior.at){
   if(kind!=='reservations'&&kind!=='combat')return false;
   settled[kind]=original.sequence;
   if(JSON.stringify(value)===JSON.stringify(prior))return false;
   // Conflicting decisions with the same provider timestamp cannot be
   // ordered reliably. Withdraw eligibility until a newer observation.
   records[kind]=kind==='combat'?{actorId:value.actorId,epoch:value.epoch,pageToken:value.pageToken,source:value.source,at:value.at,verified:false,state:'unknown'}:{...value,rows:[]};return true;
  }
  settled[kind]=original.sequence;
  if(kind==='advice'){adviceReference=input.reference;decisionReference=null;delete records.decision;}
  if(kind==='decision')decisionReference=input.value;
  records[kind]=value;return true;
 }
 function snapshot(reference,decision){
  const s=scope();if(!s)return {};
  // Producer output is normalized plain data. Never return credentials,
  // capture tickets, mutable internal references or render timestamps.
  const out=JSON.parse(JSON.stringify(records));
  for(const kind of ['roster','friendly'])if(out[kind])out[kind].rows=new Map(out[kind].rows);
  if(out.reservations)out.reservations.rows=new Map(out.reservations.rows.filter(([,r])=>r.validUntil===null||r.validUntil>s.now).map(([id,r])=>[id,{blocked:r.blocked,at:r.at}]));
  if(!reference||reference!==adviceReference){delete out.advice;delete out.decision;}
  else if(decision!==decisionReference)delete out.decision;
  else if(out.decision&&out.advice){out.decision.value.advice=out.advice.data;out.decision.personalRows=new Map(out.decision.personalRows);}
  if(out.advice?.targetPolicy)out.advice.targetPolicy.rows=new Map(out.advice.targetPolicy.rows);
  return out;
 }
 return Object.freeze({capture,record,snapshot,transition:clear,close(){closed=true;clear();}});
}

// The admitted browser candidate owns this handoff. Only captured producer
// evidence may supply energy, chain or personal history to its projection.
function createNativeEvidenceInput({runtime,isAdmitted,readInput}={}){
 if([runtime?.current,isAdmitted,readInput].some(f=>typeof f!=='function'))throw TypeError('Native evidence input dependencies required');
 const current=()=>{try{return isAdmitted()===true?runtime.current():null;}catch{return null;}};
 const buffer=createNativeEvidenceBuffer({current});
 const same=(a,b)=>!!a&&!!b&&a.actorId===b.actorId&&a.epoch===b.epoch&&a.pageToken===b.pageToken&&a.auth===b.auth&&a.warId===b.warId&&b.foreground===true;
 function read(s){
  if(!same(s,current())){buffer.snapshot();return null;}
  const raw=readInput(s);
  const evidence=buffer.snapshot(raw?.adviceReference,raw?.decisionReference);
  if(!raw||!same(s,current()))return null;
  const {ownLocation,energy,chain,history,friendly,advice,decision,...other}=raw.sources||{};
  const {roster,ff,policy,reservations,...remaining}=raw.opponentEvidence||{};
  const {roster:capturedRoster,friendly:capturedFriendly,reservations:capturedReservations,advice:capturedAdvice,decision:capturedDecision,combat:capturedCombat,...personal}=evidence;
  const {combat,...otherCombat}=raw.combatEvidence||{};
  const own=raw.sourceScope?.factionId,opponent=raw.verified?.war?.opponentId;
  const {adviceReference,decisionReference,...safe}=raw;
  const currentAdvice=capturedAdvice?.opponentId===opponent?capturedAdvice:undefined;
  return {...safe,combatEvidence:{...otherCombat,combat:capturedCombat?.verified===true?capturedCombat:undefined},sources:{...other,...personal,advice:currentAdvice,decision:currentAdvice?capturedDecision:undefined,friendly:capturedFriendly?.factionId===own?capturedFriendly:undefined},opponentEvidence:{...remaining,ff,policy:currentAdvice?.targetPolicy??undefined,reservations:capturedReservations?.opponentId===opponent?capturedReservations:undefined,roster:capturedRoster?.factionId===opponent?capturedRoster:undefined}};
 }
 return Object.freeze({read,capture:buffer.capture,record:buffer.record,transition:buffer.transition,close:buffer.close});
}
return {createNativeEvidenceBuffer,createNativeEvidenceInput};
 })();
 const part26=(()=>{
'use strict';
// Read-only handoff for the existing FFScouter cache and Torn identity proof.
// No key storage, provider requests, timers, or inferred key ownership.
function createFFEvidenceBridge({current,maxOwnerAgeMs=300000}={}){
 if(typeof current!=='function'||!Number.isSafeInteger(maxOwnerAgeMs)||maxOwnerAgeMs<=0)throw TypeError('FF evidence dependencies required');
 const id=v=>Number.isSafeInteger(v)&&v>0;
 let active=null,proof=null,generation=0,closed=false,tickets=new WeakMap(),issued=0,settled=0;
 function clear(){active=null;proof=null;tickets=new WeakMap();issued=0;settled=0;}
 function same(a,b){return !!a&&!!b&&a.actorId===b.actorId&&a.epoch===b.epoch&&a.auth===b.auth&&a.key===b.key&&a.cacheScope===b.cacheScope&&a.combatEpoch===b.combatEpoch;}
 function scope(){
  if(closed)return null;
  let s;try{s=current();}catch{clear();return null;}
  if(!id(s?.actorId)||s.foreground!==true||s.consent!==true||s.enabled!==true||typeof s.epoch!=='string'||!s.epoch||typeof s.auth!=='string'||!s.auth||typeof s.key!=='string'||!s.key||typeof s.cacheScope!=='string'||!s.cacheScope||!Number.isSafeInteger(s.combatEpoch)||!Number.isSafeInteger(s.now)||s.now<=0){clear();return null;}
  if(!same(active,s)){clear();active={...s};generation++;}
  return s;
 }
 function capture(){
  const s=scope();if(!s)return null;
  const ticket=Object.freeze({});tickets.set(ticket,{...s,sequence:++issued});return ticket;
 }
 function confirmOwner(ticket,{playerId,at,source}={}){
  const s=scope(),before=tickets.get(ticket);if(!s||!same(s,before))return false;
  tickets.delete(ticket);
  // Only the latest settled dispatch may establish or revoke ownership.
  if(before.sequence<=settled)return false;
  settled=before.sequence;
  if(source!=='torn-basic'||playerId!==s.actorId||!Number.isSafeInteger(at)||at<before.now||at>s.now||s.now-at>=maxOwnerAgeMs){proof=null;return false;}
  proof={at,generation:'ff-'+generation};return true;
 }
 function ownerProof(){const s=scope();return s&&proof&&proof.at<=s.now&&s.now-proof.at<maxOwnerAgeMs?{actorId:s.actorId,epoch:s.epoch,at:proof.at,ownerGeneration:proof.generation}:null;}
 function snapshot(rows){
  const s=scope();if(!s||!proof||s.now-proof.at>=maxOwnerAgeMs||proof.at>s.now||!(rows instanceof Map))return null;
  const clean=new Map();
  for(const [target,r] of rows){
   if(clean.size>=1500)break;
   if(!id(target)||target===s.actorId||!Number.isFinite(r?.ff)||r.ff<1||!Number.isSafeInteger(r.at)||r.at<=0||r.at>s.now||r.updatedAt!=null&&(!Number.isSafeInteger(r.updatedAt)||r.updatedAt<=0||r.updatedAt>s.now))continue;
   clean.set(target,{ff:r.ff,at:r.at,updatedAt:r.updatedAt??undefined});
  }
  return {verified:true,actorId:s.actorId,epoch:s.epoch,keyOwnerId:s.actorId,ownerVerified:true,at:proof.at,ownerGeneration:proof.generation,cacheGeneration:proof.generation,rows:clean};
 }
 // Caller must pass the exact currently loaded cache, not a display merge.
 return Object.freeze({capture,confirmOwner,ownerProof,snapshot,transition:clear,close(){closed=true;clear();}});
}
return {createFFEvidenceBridge};
 })();
 const part27=(()=>{
'use strict';
// Disconnected existing Settings combat-category adapter, no live registration.
function createAttackSettingsSession({policy,request,readScope,onChange=()=>{}}){
 if(!policy||typeof request!=='function'||typeof readScope!=='function')throw TypeError('Settings services required');
 let owner=null,record=null,state='IDLE',pending=null,closed=false;
 const capture=()=>{const s=readScope();return !closed&&s?.available===true&&s.permitted===true&&s.consent===true&&Number.isSafeInteger(s.actorId)&&s.actorId>0&&typeof s.epoch==='string'&&s.epoch&&typeof s.auth==='string'&&s.auth?{actorId:s.actorId,epoch:s.epoch,auth:s.auth}:null;};
 const same=(a,b)=>!!a&&!!b&&a.actorId===b.actorId&&a.epoch===b.epoch&&a.auth===b.auth;
 function reconcile(){const s=capture();if(!same(owner,s)){owner=s;record=null;pending=null;state=s?'IDLE':'UNAVAILABLE';}return s;}
 function snapshot(){const s=reconcile();return {permitted:!!s,actorId:s?.actorId??null,record,busy:!!pending,status:state};}
 const notify=()=>{try{onChange(snapshot());}catch{}};
 const live=(s,op)=>pending===op&&same(s,reconcile());
 async function run(action,edit){
  const s=reconcile();if(!s||pending||action==='save'&&!record)return snapshot();
  const base=record;
  if(action==='save'&&(edit?.actorId!==s.actorId||edit.expectedRevision!==base.revision)){state='CONFLICT';notify();return snapshot();}
  const op={};pending=op;state=action==='load'?'LOADING':'SAVING';notify();
  const get=async()=>policy.record(await request('attack-preferences','GET',s.auth,null),s.actorId);
  try{
   if(!live(s,op))return snapshot();
   const latest=await get();if(!live(s,op))return snapshot();
   if(action==='load'){record=latest;state='READY';return snapshot();}
   let plan;try{plan=policy.prepare(base,latest,edit.edits,s.actorId);}catch{record=latest;state='INVALID';return snapshot();}
   if(plan.status!=='READY'){record=latest;state=plan.status;return snapshot();}
   if(!live(s,op))return snapshot();
   // Backend derives account from session. Never transmit actorId in body.
   const {version,expectedRevision,patch}=plan.write;
   try{
    const raw=await request('attack-preferences','PUT',s.auth,{version,expectedRevision,patch});
    if(!live(s,op))return snapshot();
    const saved=policy.record(raw,s.actorId);
    if(saved.revision<=latest.revision||Object.entries(patch).some(([k,v])=>saved.values[k]!==v))throw Error('Unverified save');
    record=saved;state='SAVED';
   }catch(e){
    if(!live(s,op))return snapshot();
    if(e?.status!==409)throw e;
    const newer=await get();if(!live(s,op))return snapshot();
    record=newer;state='CONFLICT';
   }
  }catch(e){if(live(s,op)){record=null;state=e?.status===401||e?.status===403?'ACCESS_REQUIRED':e?.status===404||e?.status===503?'UNAVAILABLE':'FAILED';}}
  finally{if(pending===op){pending=null;notify();}}
  return snapshot();
 }
 return {snapshot,load:()=>run('load'),save:edit=>run('save',edit),dispose(){closed=true;owner=null;record=null;pending=null;state='UNAVAILABLE';}};
}
// Read-only diagnostic presentation. Accept only the current account/epoch
// and fixed status vocabulary; never display raw provider errors or secrets.
function attackDiagnosticRows(scope,diagnostics,sync){
 const matches=v=>scope?.permitted===true&&scope.consent===true&&Number.isSafeInteger(scope.actorId)&&scope.actorId>0&&typeof scope.epoch==='string'&&!!scope.epoch&&v?.actorId===scope.actorId&&v.epoch===scope.epoch;
 const labels={preferences:'Preferences',policy:'War policy',seeds:'Historical targets',contribution:'Contribution report'};
 const states={'ready':'Ready','loading':'Loading','not-loaded':'Not loaded','stale':'Refresh required','access-required':'Reconnect account','unavailable':'Provider unavailable','failed':'Refresh failed','not-applicable':'Not applicable'};
 const age=ms=>Number.isSafeInteger(ms)&&ms>=0?ms<60000?Math.floor(ms/1000)+'s old':Math.floor(ms/60000)+'m old':null;
 const rows=Object.entries(labels).map(([key,label])=>{
  const r=matches(diagnostics)?diagnostics.sources?.[key]:null;
  const state=Object.hasOwn(states,r?.status)?states[r.status]:'Unknown';
  const details=age(r?.ageMs);
  const retained=key==='preferences'&&r?.retained===true&&['failed','unavailable'].includes(r.status)&&details!==null;
  return {label,value:state+(retained?' - using last verified preferences':'')+(details?' ('+details+')':'')};
 });
 const receipt=matches(sync)?sync:null;
 const sharing=receipt?.shareReceipts===true?'Enabled':receipt?.shareReceipts===false?'Disabled':'Unknown';
 const count=receipt?.shareReceipts===true&&Number.isSafeInteger(receipt.pendingReceipts)&&receipt.pendingReceipts>=0&&receipt.pendingReceipts<=100?String(receipt.pendingReceipts):'Unknown';
 rows.push({label:'Receipt sharing',value:sharing},{label:'Pending receipts',value:count});
 const native=matches(diagnostics)?diagnostics.native:null;
 const combat={idle:'Idle verified',active:'Active fight verified',finished:'Finished fight verified'};
 rows.push({label:'Live combat state',value:Object.hasOwn(combat,native?.combat)?combat[native.combat]:'Unknown'},
  {label:'Current war advice',value:native?.warAdvice==='verified'?'Verified':'Unknown'},
  {label:'Current target evidence',value:native?.targetEvidence==='verified'?'Verified':'Unknown'});
 if(native?.combatPage) {
  const reasons={'not-focused':'Not focused','outside-attack-page':'Not on attack page','native-root-unavailable':'Native attack panel unavailable','ambiguous-controls':'Combat controls ambiguous','fight-or-finish-pending':'Fight or finish pending','current-page-preflight':'Current page: ready to start','native-terminal-confirmed':'Current page: fight finished','native-state-unconfirmed':'Native state unconfirmed'};
  if(Object.hasOwn(reasons,native.combatPage))rows.push({label:'Combat page observation',value:reasons[native.combatPage]});
 }
 return rows;
}
// Optional wiring for an admitted settings owner and existing receipt services.
function createAttackDiagnosticReaders({owner,readScope,consent,journal}={}){
 if(typeof readScope!=='function')throw TypeError('Diagnostic scope required');
 function capture(){
  const s=readScope();
  return s?.available===true&&s.permitted===true&&s.consent===true&&Number.isSafeInteger(s.actorId)&&s.actorId>0&&typeof s.epoch==='string'&&s.epoch&&typeof s.auth==='string'&&s.auth?{actorId:s.actorId,epoch:s.epoch,auth:s.auth,deviceScope:s.deviceScope}:null;
 }
 const same=(a,b)=>!!a&&!!b&&['actorId','epoch','auth','deviceScope'].every(k=>a[k]===b[k]);
 function readDiagnostics(){
  try{const s=capture();if(!s)return null;const d=owner?.diagnosticSnapshot?.();return d?.actorId===s.actorId&&d.epoch===s.epoch&&same(s,capture())?d:null;}catch{return null;}
 }
 function readSyncStatus(){
  try{
   const s=capture();if(!s||typeof s.deviceScope!=='string'||!/^[A-Za-z0-9_-]{1,128}$/.test(s.deviceScope))return null;
   const c={...consent?.snapshot?.()};if(c?.permitted!==true||typeof c.shareReceipts!=='boolean'||!same(s,capture()))return null;
   const enabled=c.shareReceipts===true;
   if(enabled&&(!Number.isSafeInteger(c.sharingRevision)||c.sharingRevision<=0||!Number.isSafeInteger(c.sharingEnabledAt)||c.sharingEnabledAt<=0))return null;
   const count=enabled?journal?.count?.(s.actorId,s.deviceScope):null;
   const latest=consent?.snapshot?.();
   if(!same(s,capture())||latest?.permitted!==true||['shareReceipts','sharingRevision','sharingEnabledAt'].some(k=>latest[k]!==c[k]))return null;
   return {actorId:s.actorId,epoch:s.epoch,shareReceipts:enabled,pendingReceipts:enabled&&Number.isSafeInteger(count)&&count>=0&&count<=100?count:null};
  }catch{return null;}
 }
 return Object.freeze({readDiagnostics,readSyncStatus});
}
function mountAttackSettingsEntry({document,settingsRoot,readContext,subscribe,createSession,mountForm,policy,openCombatSettings,diagnosticServices,readDiagnostics,readSyncStatus,automatic=false}={}){
 if(!document||!settingsRoot||[readContext,subscribe,createSession,mountForm,openCombatSettings].some(f=>typeof f!=='function'))throw TypeError('Missing settings entry services');
 const readers=diagnosticServices?createAttackDiagnosticReaders(diagnosticServices):null;
 readDiagnostics=readDiagnostics??readers?.readDiagnostics??(()=>null);
 readSyncStatus=readSyncStatus??readers?.readSyncStatus??(()=>null);
 if([readDiagnostics,readSyncStatus].some(f=>typeof f!=='function'))throw TypeError('Invalid diagnostic readers');
 let current=null,disposed=false;
 function clear(){const p=current;current=null;if(p){try{p.session?.dispose();}finally{try{p.form?.destroy();}finally{p.root.remove();}}}}
 const messages={IDLE:'Load your Attack Assistant preferences.',LOADING:'Loading preferences\u2026',SAVING:'Saving preferences\u2026',READY:'Preferences loaded.',SAVED:'Preferences saved.',UNCHANGED:'No changes.',CONFLICT:'Settings changed elsewhere. Review the latest values before saving again.',INVALID:'Check your settings.',ACCESS_REQUIRED:'Reconnect your account.',UNAVAILABLE:'Attack Assistant settings are unavailable.',FAILED:'Could not verify settings. Reload to try again.'};
 function context(){const c=readContext();return !disposed&&c?.available===true&&c.permitted===true&&c.consent===true&&Number.isSafeInteger(c.actorId)&&c.actorId>0&&typeof c.epoch==='string'&&c.epoch?c:null;}
 function sync(){
  const c=context();if(!c||c.settingsVisible!==true||c.category!=='combat'){clear();return;}
  if(current?.actorId===c.actorId&&current?.epoch===c.epoch){current.paint();return;}
  clear();
  const root=document.createElement('section');root.className='fs-aa-settings-entry';root.dataset.fsSettingsGroup='combat';
  const heading=document.createElement('h3');heading.textContent='Attack Assistant preferences';
  const status=document.createElement('p');status.setAttribute('role','status');
  const load=document.createElement('button');load.type='button';load.setAttribute('data-fs-ui','button');load.textContent=automatic?'Retry preferences':'Load / reload preferences';
  const diagnostics=document.createElement('details');diagnostics.className='fs-aa-diagnostics';diagnostics.setAttribute('data-fs-ui','disclosure');
  const summary=document.createElement('summary');summary.textContent='Connection and data status';
  const list=document.createElement('dl');diagnostics.append(summary,list);
  // A current combat-page observation adds a row and can disappear on the next refresh.
  const diagnosticNodes=[];
  function paintDiagnostics(rows){
   while(diagnosticNodes.length>rows.length){const {dt,dd}=diagnosticNodes.pop();dt.remove();dd.remove();}
   rows.forEach(({label,value},i)=>{
    if(!diagnosticNodes[i]){
     const dt=document.createElement('dt'),dd=document.createElement('dd');
     list.append(dt,dd);diagnosticNodes.push({dt,dd});
    }
    const {dt,dd}=diagnosticNodes[i];
    if(dt.textContent!==label)dt.textContent=label;
    if(dd.textContent!==value)dd.textContent=value;
   });
  }
  const host=document.createElement('div');root.append(heading,status,load,diagnostics,host);settingsRoot.append(root);
  const p={actorId:c.actorId,epoch:c.epoch,root,session:null,form:null};current=p;
  const valid=()=>{const t=context();return current===p&&t?.actorId===p.actorId&&t.epoch===p.epoch&&t.settingsVisible===true&&t.category==='combat';};
  p.paint=()=>{if(!valid()||!p.session||!p.form)return;const s=p.session.snapshot();status.textContent=automatic&&['IDLE','READY','SAVED','UNCHANGED'].includes(s.status)?(s.status==='READY'?'Your saved preferences':s.status==='IDLE'?'Checking saved preferences\u2026':messages[s.status]):messages[s.status]||messages.FAILED;load.disabled=s.busy||!s.permitted;load.hidden=automatic&&!['FAILED','ACCESS_REQUIRED','UNAVAILABLE'].includes(s.status);p.form.render({...s,permitted:s.permitted&&!!s.record,message:''});
   let d=null,r=null;try{d=readDiagnostics();}catch{}try{r=readSyncStatus();}catch{}
   if(!valid())return;
   paintDiagnostics(attackDiagnosticRows(c,d,r));
  };
  try{
   p.session=createSession({onChange:p.paint});
   p.form=mountForm({document,host,policy,showDefaults:automatic,onSave:edit=>{if(valid())return p.session.save(edit);}});
   load.addEventListener('click',event=>{if(event.isTrusted===true&&valid()&&!load.disabled)void p.session.load();});
   p.paint();if(automatic&&valid())void p.session.load();
  }catch{clear();}
 }
 const unsubscribe=subscribe(sync);if(typeof unsubscribe!=='function')throw Error('Settings cleanup required');sync();
 return {refresh:sync,open(){const c=context();if(!c)return false;openCombatSettings();return true;},dispose(){if(disposed)return;disposed=true;try{unsubscribe();}finally{clear();}}};
}
return {createAttackSettingsSession,mountAttackSettingsEntry,attackDiagnosticRows,createAttackDiagnosticReaders};
 })();
 const part28=(()=>{
'use strict';
// Explicit save intents only; no persistence or network.
function mountAttackSettings({document,host,policy,onSave,showDefaults=false}){
 const root=document.createElement('section');root.className='fs-aa-settings';root.hidden=true;host.append(root);
 const add=(parent,tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;parent.append(n);return n;};
 const note=add(root,'p','War defaults to Balanced and online first. Orders are advisory. Chain Save follows faction policy.');note.className='sx-caption';
 const status=add(root,'p','');status.setAttribute('role','status');
 const form=add(root,'form'),sections=new Map(),controls=new Map();
 function section(key,title){if(sections.has(key))return sections.get(key);const box=add(form,'fieldset');add(box,'legend',title);const fields=add(box,'div');fields.className='fs-aa-fields';sections.set(key,fields);return fields;}
 for(const f of policy.fields()){
  const parts=f.key.split('.'),g=parts[0]==='modes'?'mode-'+parts[1]:parts[0]==='chainSave'?'save':parts[0]==='outsideTargets'?'outside':'general';
  const parent=section(g,g==='general'?'General':g==='save'?'Chain Save':g==='outside'?'Outside targets (Chain, Save Chain and Mug)':parts[1][0].toUpperCase()+parts[1].slice(1));
  const label=add(parent,'label');label.className=f.type==='boolean'?'fs-aa-toggle':'fs-aa-field';add(label,'span',f.label);
  const input=add(label,f.type==='select'?'select':'input');
  if(f.type!=='boolean')input.setAttribute('data-fs-ui','field');
  if(f.type==='select'){for(const value of f.options){const option=add(input,'option',value[0].toUpperCase()+value.slice(1));option.value=value;}}
  else if(f.type==='boolean')input.type='checkbox';
  else if(f.type==='text'){input.type='text';input.maxLength=f.maxLength;input.placeholder='12345, 67890';}
  else{input.type='number';input.min=String(f.min);input.max=String(f.max);input.step=String(f.step);input.required=true;}
  controls.set(f.key,{f,input});
 }
 // Do not write a derived default as a user edit. The hard-target switch
 // resumes its saved value if the member later lowers the minimum.
 let implicitWar=false,warUnset=false;
 const ranges=['war','chain','mug'].map(m=>{
  const field=k=>controls.get('modes.'+m+'.'+k)?.input;
  const min=field('minFF'),max=field('maxFF'),hard=field('allowHard');
  if(!min||!max||!hard)return null;
  const hint=add(sections.get('mode-'+m),'small','');hint.className='sx-caption';
  let savedHard;
  const update=(reset=false)=>{
   if(reset===true)savedHard=undefined;
   const low=Number(min.value);
   const forced=low>=2&&low<=3;
   if(m==='war'&&implicitWar)max.value=forced?'3':'2';
   const high=Number(max.value);
   if(!forced&&savedHard!==undefined){hard.checked=savedHard;savedHard=undefined;}
   hint.textContent=low>high?'Minimum exceeds maximum':low===high?'Only exact FF '+high.toFixed(2)+' matches':
    forced?'FF '+low.toFixed(2)+' to '+high.toFixed(2)+' includes hard targets':!hard.checked&&high>2?'Allow hard targets to include FF over 2.00':'';
   hint.hidden=!hint.textContent;
   if(forced){
    if(savedHard===undefined)savedHard=hard.checked;
    hard.checked=true;
   }
   controls.get('modes.'+m+'.allowHard').saved=savedHard;
   hard.disabled=busy||!baseline||forced;
  };
  min.addEventListener('input',update);
  max.addEventListener('input',()=>{if(m==='war')implicitWar=false;update();});
  hard.addEventListener('change',update);
  return update;
 }).filter(Boolean);
 const save=add(form,'button','Save settings');save.type='submit';save.setAttribute('data-fs-ui','button');save.setAttribute('data-fs-tone','primary');
 let baseline=null,actorId=null,revision=null,destroyed=false,busy=false;
 function setDisabled(value){save.disabled=value;for(const {input,saved} of controls.values())input.disabled=value||saved!==undefined;}
 function render(view){
  if(destroyed)return;
  try{
   if(view?.permitted!==true||!Number.isSafeInteger(view.actorId)||view.actorId<=0)throw Error();
   const rec=policy.record(view.record,view.actorId),same=actorId===rec.actorId&&revision===rec.revision;
   actorId=rec.actorId;revision=rec.revision;busy=view.busy===true;root.hidden=false;
   if(!same||!baseline){baseline=policy.resolve(rec.values);implicitWar=warUnset=rec.values['modes.war.maxFF']===undefined;if(implicitWar)baseline['modes.war.maxFF']=baseline['modes.war.minFF']>=2?3:2;for(const [k,{f,input}] of controls){if(f.type==='boolean')input.checked=baseline[k];else input.value=String(baseline[k]);}}
   status.textContent=typeof view.message==='string'?view.message:'';
   setDisabled(busy);for(const update of ranges)update(!same);
  }catch{
   root.hidden=!showDefaults;baseline=null;actorId=null;revision=null;busy=false;setDisabled(true);
   if(showDefaults){const defaults=policy.resolve({});defaults['modes.war.maxFF']=2;for(const [k,{f,input}] of controls){if(f.type==='boolean')input.checked=defaults[k];else input.value=String(defaults[k]);}status.textContent=typeof view?.message==='string'&&view.message?view.message:'Default values shown until your saved preferences are verified.';}
  }
 }
 function submit(event){
  event.preventDefault();if(event.isTrusted!==true||destroyed||root.hidden||busy||!baseline)return;
  const edits=Object.create(null);
  for(const [k,{f,input,saved}] of controls){const v=f.type==='boolean'?(saved??input.checked):f.type==='number'?(input.value.trim()===''?NaN:Number(input.value)):input.value;if(k==='modes.war.maxFF'&&implicitWar)continue;
   const explicitLimit=k==='modes.war.maxFF'&&warUnset&&v===2;
   if(v!==baseline[k]||explicitLimit)edits[k]=v;
  }
  try{const next={...baseline,...edits};if(implicitWar)delete next['modes.war.maxFF'];policy.resolve(next);if(!Object.keys(edits).length){status.textContent='No changes';return;}busy=true;setDisabled(true);const task=onSave({actorId,expectedRevision:revision,edits});if(task&&typeof task.then==='function')void Promise.resolve(task).catch(()=>{if(!destroyed){busy=false;setDisabled(false);status.textContent='Could not save settings. Reload to try again.';}});else{busy=false;setDisabled(false);}}catch{busy=false;setDisabled(false);status.textContent='Check FF ranges, thresholds, level and excluded player IDs.';}
 }
 form.addEventListener('submit',submit);setDisabled(true);
 return {root,render,destroy(){if(destroyed)return;destroyed=true;baseline=null;actorId=null;form.removeEventListener('submit',submit);root.remove();}};
}
return {mountAttackSettings};
 })();
 const part29=(()=>{
'use strict';
// Settings composition. Advertisement is only a visibility hint. A fresh
// transport admission independently gates all preference reads and writes.
const {createAttackPreferencePolicy}=part4;
const {createAttackSettingsSession,mountAttackSettingsEntry}=part27;
const {mountAttackSettings}=part28;
function createAttackSettingsPreview({document,host,make,policy=createAttackPreferencePolicy()}){
 const root=make('section',null,host,'fs-aa-default-preview');make('h3','Attack Assistant preferences',root);
 const form=mountAttackSettings({document,host:root,policy,showDefaults:true,onSave:()=>{}});
 form.render({permitted:false,message:'Default values shown. Verify access to view and edit your saved preferences.'});
 return {destroy(){form.destroy();root.remove();}};
}
function createAttackSettingsShell({document,host,make,makeSwitch,readAdvertised,readAdmitted,account,request,openCombatSettings,verifyAccess=()=>Promise.resolve(false),onVerifiedRecord=()=>{},clock=Date.now,readDiagnostics=()=>null,automatic=false}={}){
 if(!document||!host||[make,makeSwitch,readAdvertised,readAdmitted,request,openCombatSettings,verifyAccess,readDiagnostics,onVerifiedRecord,clock,account?.open,account?.close,account?.snapshot,account?.choose].some(f=>typeof f!=='function'))throw TypeError('Attack Settings dependencies required');
 let view=null,closed=false;
 const policy=createAttackPreferencePolicy({memberDefaults:automatic});
 const valid=s=>s&&Number.isSafeInteger(s.actorId)&&s.actorId>0&&typeof s.auth==='string'&&/^[a-f0-9]{64}$/.test(s.auth)&&Number.isSafeInteger(s.connectionEpoch)&&s.connectionEpoch>=0;
 const same=(a,b)=>valid(a)&&valid(b)&&a.actorId===b.actorId&&a.auth===b.auth&&a.connectionEpoch===b.connectionEpoch;
 function advertised(){try{const s=readAdvertised();return !closed&&valid(s)?s:null;}catch{return null;}}
 function drop(){
  const p=view;view=null;if(!p)return;
  try{account.close(p.ticket);}finally{try{p.entry?.dispose();p.preview?.destroy();}finally{p.root.remove();}}
 }
 function scope(p){
  try{
   const a=advertised(),s=readAdmitted();
   if(view!==p||!same(a,p.owner)||!same(s,a)||s.featureConsent!==true||s.attackDeveloperOptIn!==true||!Number.isSafeInteger(s.consentEpoch)||s.consentEpoch<0||!Number.isSafeInteger(s.admissionEpoch)||s.admissionEpoch<0)return null;
   return {actorId:a.actorId,auth:a.auth,epoch:JSON.stringify([a.connectionEpoch,s.consentEpoch,s.admissionEpoch]),available:true,permitted:true,consent:true,settingsVisible:true,category:'combat'};
  }catch{return null;}
 }
 function paint(p){
  if(view!==p)return;
  const s=account.snapshot();
  if(!same(advertised(),p.owner)||!s.available||s.actorId!==p.owner.actorId){drop();return;}
  p.feature.checked=s.featureConsent===true;p.developer.checked=s.attackDeveloperOptIn===true;
  const admitted=scope(p);
  p.verify.hidden=!!admitted;p.verify.disabled=p.verifying||!p.feature.checked||!p.developer.checked;
  p.status.textContent=admitted?(automatic?'Attack Assistant access verified.':'Verified Attack Assistant access. Load preferences to make changes.'):p.feature.checked&&p.developer.checked?(p.verifyFailed?'Attack Assistant access could not be verified. Try again.':p.verifying?'Verifying access...':'Verify access to load preferences.'):'Both optional choices are needed to enable the assistant.';
  p.entry?.refresh();
  if(automatic&&!admitted&&p.feature.checked&&p.developer.checked&&!p.verifying&&!p.verifyFailed&&!p.autoAttempted){
   p.autoAttempted=true;void Promise.resolve().then(()=>verify(p));
  }
  if(automatic&&p.formHost){if(admitted){p.preview?.destroy();p.preview=null;}else if(!p.preview){p.preview=createAttackSettingsPreview({document,host:p.formHost,make,policy});}}
 }
 async function verify(p){
  if(view!==p||p.verifying||p.verify.hidden||p.verify.disabled||!same(advertised(),p.owner))return;
  p.verifying=true;p.verifyFailed=false;paint(p);
  try{p.verifyFailed=await verifyAccess()!==true;}catch{p.verifyFailed=true;}
  finally{p.verifying=false;if(view===p)paint(p);}
 }
 function refresh(){
  const a=advertised();if(!a){drop();return;}
  if(view&&same(a,view.owner)){paint(view);return;}
  drop();
  const ticket=account.open();if(!ticket)return;
  const s=account.snapshot();if(!same(a,advertised())||!s.available||s.actorId!==a.actorId){account.close(ticket);return;}
  const root=make('section',null,host,'fs-settings-section');const p={root,owner:a,ticket,entry:null};view=p;
  try{
   make('h3','Attack Assistant access',root);
   const controls=make('div',null,root,'fs-ds-switch-group');
   p.feature=makeSwitch(controls,{label:'Allow Attack Assistant data access',hint:automatic?'Optional. Enables manual recommendations on first consent. Both switches are remembered for this account on this device.':'Optional, retained across navigation in this verified browser session only.',checked:s.featureConsent===true});
   p.developer=makeSwitch(controls,{label:'Use Attack Assistant',hint:'Enable manual recommendations for this account. Membership and permissions are verified.',checked:s.attackDeveloperOptIn===true});
   p.status=make('p','',root,'sx-caption');p.status.setAttribute('role','status');
   p.verify=make('button','Verify access',root,'sx-primary');p.verify.type='button';p.verifying=false;p.verifyFailed=false;
   p.verify.addEventListener('click',event=>{if(event.isTrusted===true)void verify(p);});
   const edit=(key,control)=>event=>{
    if(event.isTrusted!==true||view!==p||!same(advertised(),p.owner)){if(view===p)paint(p);return;}
    p.verifyFailed=false;p.autoAttempted=false;const applied=account.choose(p.ticket,key,control.checked===true);
    if(view!==p){refresh();return;}
    if(applied){account.close(p.ticket);p.ticket=account.open();if(!p.ticket){drop();return;}}
    paint(p);
   };
   p.feature.addEventListener('change',edit('featureConsent',p.feature));
   p.developer.addEventListener('change',edit('attackDeveloperOptIn',p.developer));
   const formHost=make('div',null,root);p.formHost=formHost;
   p.entry=mountAttackSettingsEntry({document,settingsRoot:formHost,readContext:()=>scope(p),subscribe:()=>()=>{},policy,
    createSession:({onChange})=>createAttackSettingsSession({policy,onChange,readScope:()=>scope(p),request:(route,method,auth,body)=>{
     const current=scope(p);if(!current||auth!==current.auth||route!=='attack-preferences'||!['GET','PUT'].includes(method))throw Error('Unverified Attack Assistant settings');
     const at=clock(),guard=()=>{const next=scope(p);return !!next&&next.actorId===current.actorId&&next.auth===current.auth&&next.epoch===current.epoch;};
     return Promise.resolve(request(route,method,auth,body,guard)).then(raw=>{
      if(guard())try{
       const record=policy.record(raw,current.actorId);
       if(method==='GET'||body&&record.revision>body.expectedRevision&&Object.entries(body.patch||{}).every(([k,v])=>record.values[k]===v))onVerifiedRecord(record,at,current);
      }catch{}
      return raw;
     });
    }}),mountForm:mountAttackSettings,openCombatSettings,readDiagnostics,automatic});
   paint(p);
  }catch{drop();}
 }
 return Object.freeze({refresh,drop,dispose(){closed=true;drop();}});
}
return {createAttackSettingsShell,createAttackSettingsPreview};
 })();
 const part30=(()=>{
'use strict';
// Explicit adapters for shared v3 transport; no automatic registration.
function suiteDefaultDecision({acceptedPolicy,activityConsent,localChoice,serverRecord}={}){
 // Current version must be explicitly accepted through the shared onboarding flow.
 // This decision does not imply consent for new categories outside that notice.
 if(acceptedPolicy!=='staxx-shared-data-v1'||activityConsent!==true)return 'blocked';
 if(localChoice!==null)return 'preserve-local';
 if(!serverRecord||typeof serverRecord.enabled!=='boolean'||!Number.isSafeInteger(serverRecord.revision)||serverRecord.revision<0)return 'blocked';
 if(serverRecord.enabled===true&&serverRecord.revision>0&&Number.isSafeInteger(serverRecord.enabledAt)&&serverRecord.enabledAt>0)return 'adopt';
 if(serverRecord.enabled===false&&serverRecord.revision===0&&serverRecord.enabledAt===null)return 'initialize';
 // A disabled record at any positive revision is an opt-out/tombstone.
 return 'preserve-server';
}
function createReceiptConsentClient({readScope,readChoice,writeChoice,eraseJournal,request,readWithdrawalScope=readScope,requestWithdrawal=request,onChange=()=>{}}={}){
 if([readScope,readChoice,writeChoice,eraseJournal,request,readWithdrawalScope,requestWithdrawal].some(f=>typeof f!=='function'))throw TypeError('Receipt consent services required');
 let owner=null,record=null,observedAt=null,pending=null,blocked=false,status='IDLE',disposed=false,withdrawOp=null;
 const id=v=>Number.isSafeInteger(v)&&v>0;
 function capture(){
  const s=readScope();
  if(disposed||s?.available!==true||s.permitted!==true||s.consent!==true||!id(s.actorId)||typeof s.deviceScope!=='string'||!/^[A-Za-z0-9_-]{1,128}$/.test(s.deviceScope)||typeof s.epoch!=='string'||!s.epoch||typeof s.auth!=='string'||!s.auth||!id(s.now)||!id(s.maxConsentAgeMs))return null;
  return {...s};
 }
 function privacy(){
  if(readWithdrawalScope===readScope)return capture();
  const s=readWithdrawalScope();
  return !disposed&&s?.withdrawalPermitted===true&&s.foreground===true&&id(s.actorId)&&typeof s.deviceScope==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(s.deviceScope)&&typeof s.epoch==='string'&&!!s.epoch&&typeof s.auth==='string'&&!!s.auth&&id(s.now)?{...s}:null;
 }
 const same=(a,b)=>!!a&&!!b&&a.actorId===b.actorId&&a.deviceScope===b.deviceScope&&a.epoch===b.epoch&&a.auth===b.auth;
 function reconcile(){
  const s=capture();
  if((s||owner)&&!same(s,owner)){owner=s;record=null;observedAt=null;pending=null;blocked=false;status=s?'IDLE':'UNAVAILABLE';}
  // Privacy authority is independent of pilot authority. Retire only when its own owner changes.
  if(withdrawOp&&!same(withdrawOp.owner,privacy())){withdrawOp=null;record=null;observedAt=null;status=s?'IDLE':'UNAVAILABLE';}
  return s;
 }
 function decode(r,s){
  if(!r||!Number.isSafeInteger(r.revision)||r.revision<0||typeof r.enabled!=='boolean'||(r.enabled?!(r.revision>0&&id(r.enabledAt)&&r.enabledAt<=s.now):r.enabledAt!==null))throw Error('Invalid server consent');
  return {revision:r.revision,enabled:r.enabled,enabledAt:r.enabledAt};
 }
 function choice(s){try{return s?readChoice(s.actorId,s.deviceScope):null;}catch{return null;}}
 function snapshot(){
  const s=reconcile(),c=choice(s??privacy()),fresh=!!s&&!!record&&id(observedAt)&&observedAt<=s.now&&s.now-observedAt<=s.maxConsentAgeMs;
  const enabled=!!s&&!blocked&&!pending&&!withdrawOp&&fresh&&s.activityConsent===true&&record.enabled===true&&c?.enabled===true&&c.revision===record.revision&&c.enabledAt===record.enabledAt;
  return {permitted:!!s,record:fresh?{...record}:null,shareReceipts:enabled,sharingEnabledAt:enabled?record.enabledAt:null,sharingRevision:enabled?record.revision:null,busy:!!pending||!!withdrawOp,status:record&&!fresh?'STALE':status,withdrawalPending:blocked||c?.withdrawalPending===true};
 }
 const notify=()=>{try{onChange(snapshot());}catch{}};
 const live=(s,op)=>pending===op&&same(s,reconcile());
 function localOff(s,withdrawalPending=true){
  blocked=true;
  let stored=false,erased=false;
  try{stored=writeChoice(s.actorId,s.deviceScope,{enabled:false,withdrawalPending})===true;}catch{}
  try{erased=eraseJournal(s.actorId,s.deviceScope)===true;}catch{}
  return stored&&erased;
 }
 async function run(kind,edit){
  const s=reconcile();if(!s)return snapshot();
  if(pending||withdrawOp)return snapshot();
  if(kind==='default'&&(s.suiteSharingPolicy!=='staxx-shared-data-v1'||s.activityConsent!==true||choice(s)!==null||blocked))return snapshot();
  if(kind==='enable'&&(edit?.confirmed!==true||s.activityConsent!==true||choice(s)?.withdrawalPending===true||!record||edit.expectedRevision!==record.revision)){status='CONFIRM_REQUIRED';notify();return snapshot();}
  const base=record,op={};pending=op;status=kind==='load'?'LOADING':'SAVING';notify();
  async function get(){const at=capture()?.now;const raw=await request('attack-receipt-consent','GET',s.auth,null,()=>live(s,op));if(!live(s,op))return null;return {record:decode(raw,capture()),at};}
  try{
   const latest=await get();if(!latest||!live(s,op))return snapshot();
   record=latest.record;observedAt=latest.at;
   if(kind==='load'){status='READY';return snapshot();}
   if(kind==='default'){
    const current=capture(),decision=suiteDefaultDecision({acceptedPolicy:current?.suiteSharingPolicy,activityConsent:current?.activityConsent,localChoice:choice(current),serverRecord:record});
    if(decision==='adopt'){
     if(eraseJournal(s.actorId,s.deviceScope)===true&&writeChoice(s.actorId,s.deviceScope,{enabled:true,revision:record.revision,enabledAt:record.enabledAt,withdrawalPending:false})===true){blocked=false;status='READY';}else{localOff(s);status='LOCAL_CLEANUP_REQUIRED';}return snapshot();
    }
    if(decision!=='initialize'){status='READY';return snapshot();}
   }
   if(kind==='enable'&&(base?.revision!==record.revision||capture()?.activityConsent!==true)){status='CONFLICT';return snapshot();}
   if(!live(s,op))return snapshot();
   const at=capture()?.now;
   try{
    const desired=true;
    const raw=await request('attack-receipt-consent','PUT',s.auth,{enabled:desired,expectedRevision:record.revision},()=>live(s,op)&&capture()?.activityConsent===true&&(kind!=='default'||capture()?.suiteSharingPolicy==='staxx-shared-data-v1'));
    if(!live(s,op))return snapshot();
    const next=decode(raw,capture());
    if(next.enabled!==desired||next.revision<record.revision||!desired&&next.revision<=record.revision||desired&&(!record.enabled&&next.revision<=record.revision))throw Error('Unconfirmed consent change');
    record=next;observedAt=at;
    if(desired){
     if(capture()?.activityConsent!==true||kind==='default'&&capture()?.suiteSharingPolicy!=='staxx-shared-data-v1'||!eraseJournal(s.actorId,s.deviceScope)||writeChoice(s.actorId,s.deviceScope,{enabled:true,revision:next.revision,enabledAt:next.enabledAt,withdrawalPending:false})!==true){localOff(s);status='WITHDRAWAL_PENDING';return snapshot();}
     blocked=false;status='SAVED';
    }
   }catch(e){
    if(!live(s,op))return snapshot();
    if(e?.status!==409)throw e;
    const newer=await get();if(!newer||!live(s,op))return snapshot();
    record=newer.record;observedAt=newer.at;status='CONFLICT';
   }
  }catch(e){if(live(s,op)){record=null;observedAt=null;status=[401,403].includes(e?.status)?'ACCESS_REQUIRED':[404,503].includes(e?.status)?'UNAVAILABLE':'FAILED';}}
  finally{if(pending===op){pending=null;notify();}}
  return snapshot();
 }
 async function withdraw(){
  reconcile();
  const s=privacy();if(!s||withdrawOp)return snapshot();
  const op={owner:s};withdrawOp=op;pending=null;record=null;observedAt=null;
  localOff(s);status='WITHDRAWAL_PENDING';notify();
  const stillCurrent=()=>withdrawOp===op&&same(s,privacy());
  try{
   const result=await requestWithdrawal('attack-receipt-withdrawal','PUT',s.auth,{enabled:false},stillCurrent);
   if(!stillCurrent())return snapshot();
   if(result?.withdrawn!==true)throw Error('Unconfirmed withdrawal');
   if(localOff(s,false)){blocked=false;status='WITHDRAWN';}
   else {localOff(s);status='LOCAL_CLEANUP_REQUIRED';}
  }catch{if(stillCurrent())status='WITHDRAWAL_PENDING';}
  finally{if(withdrawOp===op){withdrawOp=null;notify();}}
  return snapshot();
 }
 return {snapshot,load:()=>run('load'),initializeDefault:()=>run('default'),enable:edit=>run('enable',edit),withdraw,dispose(){disposed=true;record=null;pending=null;withdrawOp=null;}};
}
function createReceiptOffer({readScope,consent,request}={}){
 if(typeof readScope!=='function'||typeof consent?.snapshot!=='function'||typeof request!=='function')throw TypeError('Receipt offer services required');
 const id=v=>Number.isSafeInteger(v)&&v>0;
 const token=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(v);
 const modes=['war','chain','mug','overseas','retaliation','manual','chain-save'];
 function capture(){
  const s=readScope(),c=consent.snapshot();
  if(s?.available!==true||s.permitted!==true||s.consent!==true||s.activityConsent!==true||s.foreground!==true||s.providerAvailable!==true||c.shareReceipts!==true||!id(s.actorId)||!token(s.deviceScope)||typeof s.epoch!=='string'||!s.epoch||typeof s.auth!=='string'||!s.auth||!id(s.now)||!id(c.sharingRevision)||!id(c.sharingEnabledAt)||c.sharingEnabledAt>s.now)return null;
  return {...s,sharingRevision:c.sharingRevision,sharingEnabledAt:c.sharingEnabledAt};
 }
 const same=(a,b)=>!!a&&!!b&&['actorId','deviceScope','epoch','auth','sharingRevision','sharingEnabledAt'].every(k=>a[k]===b[k]);
 return async ({receipt,epoch,priority}={})=>{
  const s=capture();
  if(!s||epoch!==s.epoch||priority!=='normal'||receipt?.actorId!==s.actorId||receipt.consentRevision!==s.sharingRevision||!token(receipt.intentId)||!id(receipt.attackId)||!id(receipt.targetId)||receipt.targetId===s.actorId||!modes.includes(receipt.mode)||!(receipt.warId===null||id(receipt.warId))||['war','chain-save'].includes(receipt.mode)&&!id(receipt.warId)||!['win','loss','draw','interrupted'].includes(receipt.outcome)||!id(receipt.startedAt)||receipt.startedAt<s.sharingEnabledAt||!id(receipt.endedAt)||receipt.endedAt<receipt.startedAt||receipt.endedAt>s.now||receipt.endedAt-receipt.startedAt>3600000||s.now-receipt.endedAt>=86400000)return null;
  const fields=['intentId','attackId','actorId','targetId','mode','warId','startedAt','endedAt','outcome','consentRevision'];
  if(fields.some(k=>!Object.hasOwn(receipt,k)))return null;
  const body=Object.fromEntries(fields.map(k=>[k,receipt[k]]));
  const r=await request('attack-receipts','POST',s.auth,body,()=>same(s,capture()));
  if(!same(s,capture())||r?.status!=='durably-recorded'||r.actorId!==body.actorId||r.attackId!==body.attackId||r.intentId!==body.intentId||r.intentVerified!==false||!['awaiting-archive','combat-confirmed','combat-mismatch'].includes(r.combatState))return null;
  // Delivery acknowledgment only. Never turn client intent into confirmed credit.
  return {status:r.status,actorId:r.actorId,attackId:r.attackId,intentId:r.intentId};
 };
}
return {suiteDefaultDecision,createReceiptConsentClient,createReceiptOffer};
 })();
 const part31=(()=>{
'use strict';
// Single-writer tab-session storage candidate. No transport or scheduler registration.
function createIntentJournal({storage,readScope,receiptRetentionMs=86400000,maxReceipts=50}={}){
 if(!storage||typeof readScope!=='function'||!Number.isSafeInteger(receiptRetentionMs)||receiptRetentionMs<60000||receiptRetentionMs>7*86400000||!Number.isSafeInteger(maxReceipts)||maxReceipts<1||maxReceipts>100)throw TypeError('Invalid journal services');
 const id=x=>Number.isSafeInteger(x)&&x>0;
 const token=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(x);
 const modes=['war','chain','mug','overseas','retaliation','manual','chain-save'];
 const outcomes=['win','loss','draw','interrupted'];
 const key=(a,d)=>'fs-aa-intents-v1:'+a+':'+d;
 function scope(a,d,sharing=false){
  const s=readScope();
  return s?.permitted===true&&s.consent===true&&(!sharing||s.shareReceipts===true&&id(s.sharingRevision)&&id(s.sharingEnabledAt)&&s.sharingEnabledAt<=s.now)&&id(s.actorId)&&token(s.deviceScope)&&s.actorId===a&&s.deviceScope===d&&Number.isSafeInteger(s.now)&&s.now>0?s:null;
 }
 function cleanRecord(r,a,d){
  if(!r||r.actorId!==a||r.deviceScope!==d||!token(r.id)||!id(r.targetId)||r.targetId===a||!modes.includes(r.mode)||!['prepared','dispatched','bound','resolved','cancelled','unconfirmed'].includes(r.state)||!Number.isSafeInteger(r.openedAt)||r.openedAt<=0||!Number.isSafeInteger(r.expiresAt)||r.expiresAt<=r.openedAt||r.expiresAt-r.openedAt>3600000||!(r.warId===null||id(r.warId))||r.mode==='chain-save'&&!id(r.warId)||typeof r.pageToken!=='string'||!r.pageToken||r.pageToken.length>128)throw Error('Invalid record');
  const out={id:r.id,actorId:a,deviceScope:d,targetId:r.targetId,mode:r.mode,warId:r.warId,openedAt:r.openedAt,expiresAt:r.expiresAt,state:r.state,pageToken:r.pageToken,consentRevision:id(r.consentRevision)?r.consentRevision:null};
  if(['bound','resolved'].includes(r.state)){
   if(!id(r.attackId)||!Number.isSafeInteger(r.startedAt)||r.startedAt<r.openedAt||r.startedAt>r.expiresAt)throw Error('Invalid bound record');
   Object.assign(out,{attackId:r.attackId,startedAt:r.startedAt});
  }
  if(r.state==='resolved'){
   if(!outcomes.includes(r.outcome)||!Number.isSafeInteger(r.endedAt)||r.endedAt<r.startedAt||r.endedAt>r.expiresAt)throw Error('Invalid resolved record');
   Object.assign(out,{endedAt:r.endedAt,outcome:r.outcome});
  }
  return out;
 }
 function cleanReceipt(r,a){
  if(!r||!id(r.consentRevision)||r.actorId!==a||!token(r.intentId)||!id(r.attackId)||!id(r.targetId)||r.targetId===a||!modes.includes(r.mode)||!(r.warId===null||id(r.warId))||r.mode==='chain-save'&&!id(r.warId)||!Number.isSafeInteger(r.startedAt)||r.startedAt<=0||!Number.isSafeInteger(r.endedAt)||r.endedAt<r.startedAt||!outcomes.includes(r.outcome))throw Error('Invalid receipt');
  return {intentId:r.intentId,attackId:r.attackId,actorId:a,targetId:r.targetId,mode:r.mode,warId:r.warId,startedAt:r.startedAt,endedAt:r.endedAt,outcome:r.outcome,consentRevision:r.consentRevision};
 }
 function decode(raw,a,d){
  if(raw===null)return {version:1,actorId:a,deviceScope:d,revision:0,record:null,outbox:[]};
  if(typeof raw!=='string'||raw.length>100000)throw Error('Invalid journal');
  const j=JSON.parse(raw);
  if(j?.version!==1||j.actorId!==a||j.deviceScope!==d||!Number.isSafeInteger(j.revision)||j.revision<1||!Array.isArray(j.outbox)||j.outbox.length>maxReceipts)throw Error('Invalid journal');
  const outbox=j.outbox.map(e=>{
   if(!Number.isSafeInteger(e?.attempts)||e.attempts<0||!Number.isSafeInteger(e.nextAt)||e.nextAt<0||!Number.isSafeInteger(e.expiresAt))throw Error('Invalid delivery metadata');
   const receipt=cleanReceipt(e.receipt,a);
   if(e.expiresAt!==receipt.endedAt+receiptRetentionMs)throw Error('Invalid retention');
   return {receipt,attempts:e.attempts,nextAt:e.nextAt,expiresAt:e.expiresAt};
  });
  if(new Set(outbox.map(e=>e.receipt.intentId)).size!==outbox.length||new Set(outbox.map(e=>e.receipt.attackId)).size!==outbox.length)throw Error('Duplicate receipt');
  return {...j,record:j.record===null?null:cleanRecord(j.record,a,d),outbox};
 }
 function normalize(j,now){
  j.outbox=j.outbox.filter(e=>e.expiresAt>now);
  if(j.record&&j.record.expiresAt+receiptRetentionMs<=now)j.record=null;
  return j;
 }
 function transact(a,d,fn,sharing=false){
  try{
   const s=scope(a,d,sharing);if(!s)return null;
   const k=key(a,d),raw=storage.getItem(k),j=normalize(decode(raw,a,d),s.now);
   const result=fn(j,s);if(!result)return null;
   if(!scope(a,d,sharing)||storage.getItem(k)!==raw||j.revision>=Number.MAX_SAFE_INTEGER)return null;
   const next=JSON.stringify({version:1,actorId:a,deviceScope:d,revision:j.revision+1,record:j.record,outbox:j.outbox});
   storage.setItem(k,next);
   return result;
  }catch{return null;}
 }
 function readRecord(a,d){
  try{const s=scope(a,d);return s?normalize(decode(storage.getItem(key(a,d)),a,d),s.now).record:null;}catch{return null;}
 }
 function writeRecord({actorId:a,deviceScope:d,expected,next}){
  return transact(a,d,(j,s)=>{
   const same=JSON.stringify(j.record)===JSON.stringify(expected);
   if(!same)return null;
   const r=cleanRecord(next,a,d);
   if(r.id!==j.record?.id){r.consentRevision=s.shareReceipts===true&&id(s.sharingRevision)&&id(s.sharingEnabledAt)&&r.openedAt>=s.sharingEnabledAt?s.sharingRevision:null;}
   else if(r.consentRevision!==j.record.consentRevision)return null;
   if(r.openedAt>s.now||r.state==='resolved'&&r.endedAt>s.now)return null;
   if(r.state==='resolved'&&j.record?.state!=='resolved'){
    if(j.record?.state!=='bound'||j.record.id!==r.id||j.record.attackId!==r.attackId||j.record.targetId!==r.targetId||j.record.mode!==r.mode||j.record.warId!==r.warId||j.record.startedAt!==r.startedAt)return null;
    if(s.shareReceipts===true&&id(s.sharingRevision)&&r.consentRevision===s.sharingRevision&&id(s.sharingEnabledAt)&&r.startedAt>=s.sharingEnabledAt&&r.endedAt+receiptRetentionMs>s.now){
     const receipt=cleanReceipt({intentId:r.id,...r},a);
     if(j.outbox.some(e=>e.receipt.intentId===receipt.intentId||e.receipt.attackId===receipt.attackId)||j.outbox.length>=maxReceipts)return null;
     j.outbox.push({receipt,attempts:0,nextAt:s.now,expiresAt:receipt.endedAt+receiptRetentionMs});
    }
   }
   j.record=r;return true;
  })===true;
 }
 function claim(a,d){
  return transact(a,d,(j,s)=>{
   const e=j.outbox.find(e=>e.receipt.consentRevision===s.sharingRevision&&e.receipt.startedAt>=s.sharingEnabledAt&&e.nextAt<=s.now);
   if(!e)return null;
   e.attempts++;e.nextAt=s.now+Math.min(3600000,60000*2**Math.min(6,e.attempts-1));
   return {receipt:e.receipt,attempt:e.attempts};
  },true);
 }
 function acknowledge(a,d,claim,ack){
  return transact(a,d,(j,s)=>{
   if(!Number.isSafeInteger(claim?.attempt)||claim.attempt<1)return null;
   const receipt=cleanReceipt(claim.receipt,a);
   if(receipt.consentRevision!==s.sharingRevision||receipt.startedAt<s.sharingEnabledAt)return null;
   const i=j.outbox.findIndex(e=>e.attempts===claim.attempt&&JSON.stringify(e.receipt)===JSON.stringify(receipt));
   if(i<0||ack?.status!=='durably-recorded'||ack.intentId!==j.outbox[i].receipt.intentId||ack.attackId!==j.outbox[i].receipt.attackId||ack.actorId!==a)return null;
   j.outbox.splice(i,1);return true;
  },true)===true;
 }
 function count(a,d){
  try{const s=scope(a,d,true);return s?decode(storage.getItem(key(a,d)),a,d).outbox.filter(e=>e.expiresAt>s.now&&e.receipt.consentRevision===s.sharingRevision&&e.receipt.startedAt>=s.sharingEnabledAt).length:null;}catch{return null;}
 }
 // Privacy withdrawal must be callable even after permission/consent was revoked;
 // trusted shell supplies the exact former account/device scope.
 function erase(a,d){try{if(!id(a)||!token(d))return false;storage.removeItem(key(a,d));return storage.getItem(key(a,d))===null;}catch{return false;}}
 return {readRecord,writeRecord,claim,acknowledge,count,erase};
}
function createReceiptDelivery({journal,readScope,offer}={}){
 if(!journal||typeof readScope!=='function'||typeof offer!=='function')throw TypeError('Delivery services required');
 let busy=false,disposed=false;
 function scope(){
  const s=readScope();
  return !disposed&&s?.permitted===true&&s.consent===true&&s.shareReceipts===true&&Number.isSafeInteger(s.sharingRevision)&&s.sharingRevision>0&&Number.isSafeInteger(s.sharingEnabledAt)&&s.sharingEnabledAt>0&&s.sharingEnabledAt<=s.now&&s.foreground===true&&s.providerAvailable===true&&Number.isSafeInteger(s.actorId)&&s.actorId>0&&typeof s.deviceScope==='string'&&typeof s.epoch==='string'&&s.epoch?{...s}:null;
 }
 const same=(a,b)=>!!a&&!!b&&a.actorId===b.actorId&&a.deviceScope===b.deviceScope&&a.epoch===b.epoch&&a.auth===b.auth&&a.sharingRevision===b.sharingRevision&&a.sharingEnabledAt===b.sharingEnabledAt;
 async function tick(){
  if(busy||disposed)return 'idle';
  try{
   const s=scope();if(!s)return 'unavailable';
   busy=true;
   const claim=journal.claim(s.actorId,s.deviceScope);if(!claim)return 'idle';
   if(!same(s,scope()))return 'deferred';
   const reply=await offer({receipt:claim.receipt,epoch:s.epoch,priority:'normal'});
   if(!same(s,scope()))return 'deferred';
   return journal.acknowledge(s.actorId,s.deviceScope,claim,reply)?'recorded':'deferred';
  }catch{return 'deferred';}finally{busy=false;}
 }
 return {tick,dispose(){disposed=true;}};
}
return {createIntentJournal,createReceiptDelivery};
 })();
 const part32=(()=>{
'use strict';
// Explicit Settings-only consent controls. No receipt producer or delivery owner.
const {createReceiptConsentClient}=part30;
const {createIntentJournal}=part31;
function createReceiptSettingsShell({host,make,readScope,readWithdrawalScope,request,storage}={}){
 if(!host||!storage||[make,readScope,readWithdrawalScope,request].some(f=>typeof f!=='function'))throw TypeError('Receipt settings dependencies required');
 let view=null,closed=false;
 const safeRead=fn=>{try{return !closed?fn():null;}catch{return null;}};
 const privacy=()=>safeRead(readWithdrawalScope);
 const normal=()=>safeRead(readScope);
 const same=(a,b)=>!!a&&!!b&&['actorId','auth','epoch','deviceScope'].every(k=>a[k]===b[k]);
 const valid=s=>s?.withdrawalPermitted===true&&s.foreground===true&&Number.isSafeInteger(s.actorId)&&s.actorId>0&&typeof s.auth==='string'&&/^[a-f0-9]{64}$/.test(s.auth)&&typeof s.epoch==='string'&&!!s.epoch&&typeof s.deviceScope==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(s.deviceScope);
 const choiceKey=(a,d)=>'fs-aa-receipt-choice-v1:'+a+':'+d;
 const readChoice=(a,d)=>{const raw=storage.getItem(choiceKey(a,d));if(raw===null)return null;const c=JSON.parse(raw);if(typeof c?.enabled!=='boolean'||typeof c.withdrawalPending!=='boolean')throw Error('Invalid choice');return c;};
 const writeChoice=(a,d,c)=>{const key=choiceKey(a,d),raw=JSON.stringify(c);storage.setItem(key,raw);return storage.getItem(key)===raw;};
 function drop(){const p=view;view=null;if(p){p.client?.dispose();p.root.remove();}}
 function current(p){const s=privacy();return view===p&&valid(s)&&same(s,p.owner)?s:null;}
 function admitted(p){
  const a=current(p),s=normal();
  return a&&s?.available===true&&s.permitted===true&&s.consent===true&&s.foreground===true&&s.actorId===a.actorId&&s.auth===a.auth&&s.deviceScope===a.deviceScope?s:null;
 }
 function paint(p){
  if(!current(p)){if(view===p)drop();return;}
  const s=p.client.snapshot(),a=admitted(p);
  p.load.hidden=!a;p.enable.hidden=!a;
  p.load.disabled=s.busy||!a;
  p.enable.disabled=s.busy||!a||a.activityConsent!==true||!s.record||s.withdrawalPending||s.shareReceipts;
  // A normal load or enable must not prevent a privacy withdrawal.
  p.withdraw.disabled=p.withdrawing;
  const states={LOADING:'Loading consent...',SAVING:'Saving consent...',CONFLICT:'Consent changed. Reload before enabling.',ACCESS_REQUIRED:'Reconnect to verify access.',UNAVAILABLE:'Consent service unavailable.',FAILED:'Could not load or save consent.',WITHDRAWN:'Sharing withdrawn and stored receipts erased.',WITHDRAWAL_PENDING:'Withdrawal not yet confirmed. Retry to finish.',LOCAL_CLEANUP_REQUIRED:'Server or local cleanup requires attention. Retry withdrawal.',STALE:'Consent is stale. Reload before enabling.',CONFIRM_REQUIRED:'Load current consent before enabling.'};
  p.status.textContent=p.withdrawing?'Withdrawing sharing...':s.withdrawalPending?(states[s.status]||states.WITHDRAWAL_PENDING):s.status==='WITHDRAWN'?states.WITHDRAWN:s.shareReceipts?'Consent enabled. Receipt collection is not active.':states[s.status]||(s.record?'Receipt sharing is not enabled in this session.':a?'Load current consent to change sharing.':'You can withdraw sharing without pilot access.');
 }
 function refresh(){
  const s=privacy();if(!valid(s)){drop();return;}
  if(view&&same(s,view.owner)){paint(view);return;}
  drop();const root=make('section',null,host,'fs-settings-section');root.dataset.fsSettingsGroup='combat';
  const p={root,owner:{...s},client:null,withdrawing:false};view=p;
  try{
   make('h3','Attack Assistant receipt privacy',root);
   make('p','Optional sharing of verified attack receipts with CoreStaxx. Withdrawal disables sharing and deletes stored receipts. No attack receipts are collected by this release.',root,'sx-caption');
   p.status=make('p','',root,'sx-caption');p.status.setAttribute('role','status');
   const actions=make('div',null,root,'sx-tabs fs-aa-receipt-actions');
   const makeButton=(label,call)=>{const b=make('button',label,actions);b.type='button';b.setAttribute('data-fs-ui','button');b.addEventListener('click',async event=>{if(event.isTrusted!==true||b.disabled||b.hidden||!current(p))return;try{await call();}finally{if(view===p)paint(p);}});return b;};
   const journal=createIntentJournal({storage,readScope:()=>admitted(p)});
   p.client=createReceiptConsentClient({readScope:()=>admitted(p),readWithdrawalScope:()=>current(p),readChoice,writeChoice,eraseJournal:journal.erase,request,requestWithdrawal:request,onChange:()=>{if(view===p)paint(p);}});
   p.load=makeButton('Load receipt consent',()=>p.client.load());
   p.enable=makeButton('Enable receipt sharing',()=>{const a=admitted(p),c=p.client.snapshot();if(a?.activityConsent!==true||!c.record||c.busy||c.withdrawalPending)return;return p.client.enable({confirmed:true,expectedRevision:c.record.revision});});
   p.withdraw=makeButton('Withdraw and erase receipts',async()=>{if(p.withdrawing)return;p.withdrawing=true;paint(p);try{await p.client.withdraw();}finally{p.withdrawing=false;}});p.withdraw.setAttribute('data-fs-tone','danger');
   paint(p);
  }catch{drop();}
 }
 return Object.freeze({refresh,drop,dispose(){closed=true;drop();}});
}
return {createReceiptSettingsShell};
 })();
 const part33=(()=>{
'use strict';
// Unregistered leadership/member war policy session and view.
function createWarPolicySession({readScope,request,onChange=()=>{}}={}){
 if(typeof readScope!=='function'||typeof request!=='function')throw TypeError('War policy services required');
 let owner=null,record=null,watermark=null,observedAt=null,pending=null,status='IDLE',disposed=false;
 const retire=()=>{owner=null;record=null;watermark=null;observedAt=null;pending=null;status='UNAVAILABLE';};
 const id=v=>Number.isSafeInteger(v)&&v>0;
 function capture(){
  const s=readScope();
  if(disposed||s?.available!==true||s.permitted!==true||s.consent!==true||!id(s.actorId)||!id(s.factionId)||!id(s.warId)||s.activeWar!==true||typeof s.auth!=='string'||!s.auth||typeof s.epoch!=='string'||!s.epoch||!Number.isFinite(s.now)||!Number.isFinite(s.warAt)||s.warAt<=0||!Number.isFinite(s.maxAge)||s.maxAge<=0||s.warAt>s.now||s.now-s.warAt>s.maxAge)return null;
  const canEdit=!!s.groups?.some(g=>g==='inner_circle'||g==='leadership')&&['war','orders','stats_all','activity_all','reports','review'].every(p=>s.permissions?.includes(p));
  if(!s.permissions?.includes('war'))return null;
  return {actorId:s.actorId,factionId:s.factionId,warId:s.warId,auth:s.auth,epoch:s.epoch,now:s.now,maxAge:s.maxAge,warAt:s.warAt,canEdit};
 }
 const same=(a,b)=>!!a&&!!b&&a.actorId===b.actorId&&a.factionId===b.factionId&&a.warId===b.warId&&a.auth===b.auth&&a.epoch===b.epoch&&a.canEdit===b.canEdit;
 function reconcile(){
  const s=capture();
  if(!same(owner,s)){owner=s;record=null;watermark=null;observedAt=null;pending=null;status=s?'IDLE':'UNAVAILABLE';}
  return s;
 }
 function cleanPolicy(p){
  if(!p||typeof p!=='object'||Array.isArray(p)||!['never','always','below'].includes(p.mode))throw Error('Invalid policy');
  if(p.mode==='below'){if(Object.keys(p).length!==2||!Number.isSafeInteger(p.maxSeconds)||p.maxSeconds<1||p.maxSeconds>300)throw Error('Invalid threshold');return {mode:p.mode,maxSeconds:p.maxSeconds};}
  if(Object.keys(p).length!==1)throw Error('Invalid policy fields');
  return {mode:p.mode};
 }
 function decode(r,s){
  if(r?.warId!==s.warId||!Number.isSafeInteger(r.revision)||r.revision<0||typeof r.canEdit!=='boolean'||(r.revision===0)!==(r.policy===null))throw Error('Invalid policy record');
  return {warId:r.warId,revision:r.revision,policy:r.policy===null?null:cleanPolicy(r.policy),canEdit:r.canEdit===true&&s.canEdit};
 }
 function snapshot(){
  const s=reconcile();
  const fresh=!!s&&!!record&&Number.isFinite(observedAt)&&observedAt<=s.now&&s.now-observedAt<=s.maxAge;
  return {permitted:!!s,warId:s?.warId??null,record:fresh?{...record,policy:record.policy&&{...record.policy}}:null,busy:!!pending,status:record&&!fresh?'STALE':status,canEdit:fresh&&record.canEdit===true,projection:fresh&&!pending&&record.policy&&['READY','SAVED','CONFLICT','UNCHANGED'].includes(status)?{verified:true,warId:s.warId,at:Math.min(observedAt,s.warAt),...record.policy}:null};
 }
 const notify=()=>{try{onChange(snapshot());}catch{}};
 const live=(s,op)=>pending===op&&same(s,reconcile());
 async function run(kind,edit){
  const s=reconcile(),view=snapshot();
  if(!s||pending||kind==='save'&&!view.canEdit)return snapshot();
  let desired;
  if(kind==='save'){
   try{if(edit?.warId!==s.warId||edit.expectedRevision!==record.revision)throw Error();desired=cleanPolicy(edit.policy);}
   catch{status='INVALID';notify();return snapshot();}
  }
  const op={},base=record;pending=op;status=kind==='load'?'LOADING':'SAVING';notify();
  try{
   // The eventual shared scheduler must call this fence at actual dispatch.
   // It also guards response acceptance; queued callers must not bypass it.
   const fence=()=>live(s,op);
   const get=async()=>{const at=capture()?.now;if(!fence())return null;const r=await request('attack-war-policy','GET',s.auth,null,fence);if(!fence())return null;const current=capture();if(!current||!Number.isFinite(at)||at>current.now||current.now-at>current.maxAge)throw Error('Stale policy response');const next=decode(r,s);if(watermark&&(next.revision<watermark.revision||next.revision===watermark.revision&&JSON.stringify(next.policy)!==JSON.stringify(watermark.policy)))throw Error('Conflicting policy revision');return {record:next,at};};
   const latest=await get();if(!latest||!live(s,op))return snapshot();
   record=latest.record;watermark=record;observedAt=latest.at;
   if(kind==='load'){status='READY';return snapshot();}
   if(!record.canEdit){status='ACCESS_REQUIRED';return snapshot();}
   if(record.revision!==base.revision){status='CONFLICT';return snapshot();}
   if(JSON.stringify(record.policy)===JSON.stringify(desired)){status='UNCHANGED';return snapshot();}
   const at=capture()?.now;if(!live(s,op))return snapshot();
   try{
    const expectedRevision=record.revision;
    if(expectedRevision>=Number.MAX_SAFE_INTEGER)throw Error('Policy revision exhausted');
    const saved=await request('attack-war-policy','PUT',s.auth,{warId:s.warId,expectedRevision,policy:desired},fence);
    if(!live(s,op))return snapshot();
    const verified=decode(saved,s);
    const current=capture();
    if(!current||!Number.isFinite(at)||at>current.now||current.now-at>current.maxAge||!verified.canEdit||verified.revision!==expectedRevision+1||JSON.stringify(verified.policy)!==JSON.stringify(desired))throw Error('Unverified policy save');
    record=verified;watermark=record;observedAt=at;status='SAVED';
   }catch(e){
    if(!live(s,op))return snapshot();
    if(e?.status!==409)throw e;
    const latest=await get();if(!latest||!live(s,op))return snapshot();
    record=latest.record;watermark=record;observedAt=latest.at;status='CONFLICT';
   }
  }catch(e){if(live(s,op)){record=null;observedAt=null;status=[401,403].includes(e?.status)?'ACCESS_REQUIRED':[404,503].includes(e?.status)?'UNAVAILABLE':'FAILED';}}
  finally{if(pending===op){pending=null;notify();}}
  return snapshot();
 }
 return {snapshot,load:()=>run('load'),save:e=>run('save',e),transition(){retire();},dispose(){disposed=true;retire();}};
}
function mountWarPolicyPanel({document,host,session}={}){
 if(!document?.createElement||!host?.append||typeof session?.snapshot!=='function')throw TypeError('Policy view services required');
 const add=(p,tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;p.append(n);return n;};
 const root=add(host,'section');root.className='sx-card fs-aa-war-policy';
 add(root,'h3','Chain Save policy');
 add(root,'p','Controls outside-ranked-war hits for this war. Current attack orders and target eligibility still apply.');
 const status=add(root,'p');status.setAttribute('role','status');
 const effective=add(root,'p');
 const reload=add(root,'button','Load / refresh policy');reload.type='button';reload.setAttribute('data-fs-ui','button');
 const form=add(root,'form'),modeWrap=add(form,'label','Policy'),mode=add(modeWrap,'select');
 modeWrap.className='fs-aa-field';mode.setAttribute('data-fs-ui','field');
 for(const [v,t] of [['','Choose policy'],['never','Never permit'],['always','Permit during war'],['below','Threshold (unavailable)']]){const o=add(mode,'option',t);o.value=v;}
 const threshold=add(form,'label','Remaining chain time (seconds)'),seconds=add(threshold,'input');seconds.type='number';seconds.min='1';seconds.max='300';seconds.step='1';threshold.className='fs-aa-field';seconds.setAttribute('data-fs-ui','field');
 const warning=add(form,'p','Threshold saving is unavailable. A saved limit cannot authorise an outside hit until the countdown can be verified.');
 warning.setAttribute('role','status');
 const confirmWrap=add(form,'label'),confirm=add(confirmWrap,'input');confirm.type='checkbox';confirmWrap.className='fs-aa-toggle';add(confirmWrap,'span',' Confirm change for this ranked war');
 const save=add(form,'button','Save policy');save.type='submit';save.setAttribute('data-fs-ui','button');save.setAttribute('data-fs-tone','primary');
 let key=null,disposed=false,busy=false;
 const messages={IDLE:'Load current policy.',LOADING:'Loading policy\u2026',SAVING:'Saving policy\u2026',READY:'Policy loaded.',SAVED:'Policy saved.',CONFLICT:'Policy changed elsewhere. Review latest policy.',UNCHANGED:'No changes.',INVALID:'Check the selected policy.',STALE:'Policy expired. Refresh before editing.',ACCESS_REQUIRED:'Permission required.',UNAVAILABLE:'Policy unavailable.',FAILED:'Could not verify policy.'};
 function update(){
  threshold.hidden=mode.value!=='below';warning.hidden=threshold.hidden;seconds.required=!threshold.hidden;
  save.disabled=busy||!confirm.checked||!['always','never','below'].includes(mode.value)||mode.value==='below'&&(!Number.isInteger(Number(seconds.value))||Number(seconds.value)<1||Number(seconds.value)>300);
 }
 function render(){
  if(disposed)return;
  const s=session.snapshot(),r=s.record;
  root.hidden=!s.permitted;status.textContent=messages[s.status]||messages.FAILED;busy=s.busy;
  reload.disabled=busy||!s.permitted;
  effective.textContent=!r||!r.policy?'No verified policy \u2014 Chain Save not authorised.':r.policy.mode==='never'?'Outside hits disabled.':r.policy.mode==='always'?'Outside hits permitted, subject to orders.':'Saved limit '+r.policy.maxSeconds+' s. Save Chain unavailable: countdown cannot be verified.';
  const nextKey=r?s.warId+':'+r.revision+':'+r.canEdit:null;
  if(key!==nextKey){key=nextKey;mode.value=r?.policy?.mode||'';seconds.value=String(r?.policy?.maxSeconds??60);confirm.checked=false;}
  if(busy||!s.canEdit)confirm.checked=false;
  form.hidden=!s.canEdit;mode.disabled=seconds.disabled=confirm.disabled=busy||!s.canEdit;update();if(!s.canEdit)save.disabled=true;
 }
 async function perform(fn){if(disposed||busy)return;busy=true;try{const task=fn();render();await task;}catch{}finally{if(!disposed){busy=false;render();}}}
 const change=()=>{confirm.checked=false;update();};
 const load=e=>{if(e?.isTrusted===true&&!reload.disabled)void perform(()=>session.load());};
 const submit=e=>{e.preventDefault();const s=session.snapshot();if(e.isTrusted!==true||disposed||save.disabled||!s.canEdit||!s.record||!confirm.checked)return;const policy=mode.value==='below'?{mode:'below',maxSeconds:Number(seconds.value)}:{mode:mode.value};confirm.checked=false;void perform(()=>session.save({warId:s.warId,expectedRevision:s.record.revision,policy}));};
 reload.addEventListener('click',load);form.addEventListener('submit',submit);mode.addEventListener('change',change);seconds.addEventListener('input',change);confirm.addEventListener('change',update);
 render();
 return {root,refresh:render,destroy(){if(disposed)return;disposed=true;reload.removeEventListener('click',load);form.removeEventListener('submit',submit);mode.removeEventListener('change',change);seconds.removeEventListener('input',change);confirm.removeEventListener('change',update);root.remove();}};
}
return {createWarPolicySession,mountWarPolicyPanel};
 })();
 const part34=(()=>{
'use strict';
// Composes the verified runtime transport and native Settings panel. The
// installer owner will own this bridge per admitted generation; no startup read.
const {createWarPolicySession,mountWarPolicyPanel}=part33;
function createWarPolicyBridge({runtime,readAuthority,readVisible,document,host,mount=mountWarPolicyPanel}={}){
 if(!runtime||[runtime.current,runtime.request,readAuthority,readVisible,mount].some(f=>typeof f!=='function'))throw TypeError('War policy bridge dependencies required');
 let view=null,viewEpoch=0,closed=false,opened=false;
 const id=x=>Number.isSafeInteger(x)&&x>0;
 const visible=()=>{try{return !closed&&readVisible()===true;}catch{return false;}};
 function scope(){
  try{
   const r=runtime.current(),a=readAuthority(),v=a?.verified,w=v?.war,t=a?.session;
   if(closed||!r?.foreground||a?.pilotEnabled!==true||a.pilotPlayerId!==r.actorId||a.featureConsent!==true||a.attackDeveloperOptIn!==true||a.connectionConsent!==true||a.identity?.member!==true||a.identity.id!==r.actorId||v?.id!==r.actorId||t?.id!==r.actorId||r.auth!==t.token||!id(a.factionId)||!Number.isSafeInteger(r.warGeneration)||!Number.isSafeInteger(r.now)||typeof r.epoch!=='string'||!r.epoch||!id(r.warId)||w?.mode!=='war'||w.warId!==r.warId||w.observed!==r.warAt||!id(w.opponentId)||w.opponentId===a.factionId||!Number.isSafeInteger(r.warAt)||r.warAt<=0||r.warAt>r.now||r.now-r.warAt>90000||!Array.isArray(v.permissions)||!Array.isArray(v.groups)||!v.groups.every(g=>typeof g==='string')||!v.permissions.every(p=>typeof p==='string')||!['personal','status_bar','war'].every(p=>v.permissions.includes(p))||r.permissions!==v.permissions.slice().sort().join(','))return null;
   return {actorId:r.actorId,factionId:a.factionId,warId:r.warId,auth:r.auth,epoch:JSON.stringify([r.epoch,r.warGeneration,r.connectionEpoch,r.consentEpoch,w.opponentId,v.groups.slice().sort()]),now:r.now,warAt:r.warAt,maxAge:90000,activeWar:true,available:true,permitted:true,consent:true,groups:v.groups.slice(),permissions:v.permissions.slice()};
  }catch{return null;}
 }
 const same=(a,b)=>!!a&&!!b&&['actorId','factionId','warId','auth','epoch'].every(k=>a[k]===b[k]);
 const session=createWarPolicySession({readScope:scope,request:(route,method,auth,body,fence)=>{
  const a=scope(),epoch=viewEpoch;
  const allowed=()=>opened&&visible()&&viewEpoch===epoch&&same(a,scope())&&fence()===true;
  if(route!=='attack-war-policy'||!['GET','PUT'].includes(method)||auth!==a?.auth||!allowed())throw Object.assign(Error('Policy Settings no longer active'),{status:403});
  // Pass the original operation fence all the way through runtime.request to
  // the existing scheduler; no direct fetch, alternate transport or polling.
  return runtime.request(route,method,auth,body,allowed);
 },onChange:()=>view?.refresh()});
 function drop(){
  if(!opened&&!view)return;
  const pending=session.snapshot().busy;
  opened=false;viewEpoch++;
  const old=view;view=null;try{old?.destroy();}finally{if(pending)session.transition();}
 }
 function refresh(){
  if(!scope()){drop();session.transition();return false;}
  if(!visible()){drop();return false;}
  if(!view){opened=true;viewEpoch++;try{view=mount({document,host,session});}catch{drop();return false;}}
  view.refresh();return true;
 }
 // The same admitted owner can read the last verified policy after leaving
 // Settings. A pending/canceled/error/stale/foreign-war policy never projects.
 function state(){
  const a=scope();
  if(!a){session.transition();return {projection:null,diagnostic:{status:'not-applicable',ageMs:null}};}
  const s=session.snapshot(),projection=s.projection?{...s.projection}:null;
  const status=s.busy?'loading':({READY:'ready',SAVED:'ready',CONFLICT:'ready',UNCHANGED:'ready',STALE:'stale',ACCESS_REQUIRED:'access-required',UNAVAILABLE:'unavailable',FAILED:'failed',INVALID:'failed'}[s.status]||'not-loaded');
  return {projection,diagnostic:{status,ageMs:projection&&Number.isSafeInteger(projection.at)?a.now-projection.at:null}};
 }
 function projection(){return state().projection;}
 return Object.freeze({refresh,drop,projection,state,dispose(){drop();closed=true;session.dispose();}});
}
return {createWarPolicyBridge};
 })();
 const part35=(()=>{
'use strict';
// Preview-only client boundary for the shared outside-target service.
// No timer, automatic refresh, attack execution or permission grant.
const {projectOutsideFeeds,outsideSearchPath,outsideNextCursor,outsideDifficulty}=part1;
const route='attack-outside-targets',modeList=['chain','mug'];
const id=n=>Number.isSafeInteger(n)&&n>0&&n<=9999999999;
const fresh=(at,now,age)=>Number.isSafeInteger(at)&&at>0&&at<=now&&now-at<=age;
const modes=v=>Array.isArray(v)&&v.length>0&&v.length<=2&&new Set(v).size===v.length&&v.every(m=>modeList.includes(m));
const unique=(rows,limit)=>Array.isArray(rows)&&rows.length<=limit&&rows.every(r=>id(r?.id))&&new Set(rows.map(r=>r.id)).size===rows.length;
const scopeKeys=['actorId','epoch','pageToken','auth','revision','mode','warId'];
const same=(a,b)=>!!a&&!!b&&scopeKeys.every(k=>a[k]===b[k]);
const validIds=(ids,actor)=>Array.isArray(ids)&&ids.length>=1&&ids.length<=25&&ids.every(n=>id(n)&&n!==actor)&&new Set(ids).size===ids.length;
// Optional display fields only. Do not make an extra lookup for a name.
function opponentDisplay(r){
 const name=typeof r?.name==='string'&&/^[A-Za-z0-9_ -]{1,24}$/.test(r.name)?r.name.trim():'';
 const status=r?.lastActionStatus;
 return {...(name?{name}:{}),...(['Online','Offline','Idle'].includes(status)?{lastActionStatus:status}:{})};
}
function projectCoreOutsideResponse(raw,scope,requested){
 const now=scope?.now;
 if(!id(scope?.actorId)||!Number.isSafeInteger(now)||!validIds(requested,scope.actorId)||raw?.actorId!==scope.actorId||!fresh(raw.at,now,15000)||!unique(raw.profiles,requested.length)||!unique(raw.policy,requested.length))return null;
 const ids=new Set(requested),profiles=new Map(),policies=new Map();
 for(const r of raw.profiles){
  if(!ids.has(r.id)||!fresh(r.observedAt,now,15000)||r.observedAt>raw.at||!Number.isSafeInteger(r.level)||r.level<1||r.level>100||!Number.isSafeInteger(r.lastActionAt)||r.lastActionAt<=0||r.lastActionAt>r.observedAt||!['Online','Idle','Offline'].includes(r.lastActionStatus)||!modes(r.modes)||r.modes.includes('chain')&&r.lastActionStatus!=='Offline')return null;
  profiles.set(r.id,{...opponentDisplay(r),id:r.id,level:r.level,levelKnown:true,levelAt:r.observedAt,factionId:null,factionKnown:true,factionAt:r.observedAt,activityKnown:true,activityAt:r.observedAt,lastActionAt:r.lastActionAt,lastActionStatus:r.lastActionStatus,status:'ready',statusAt:r.observedAt,location:'Torn',...(r.protectionBasis==='torn-profile-age-civilian'&&r.protectionAt===r.observedAt?{protectionBasis:r.protectionBasis,protectionAt:r.protectionAt}:{}),modes:r.modes.slice()});
 }
 for(const r of raw.policy){
  const p=profiles.get(r.id);
  if(!ids.has(r.id)||!p||r.relationship!=='opponent'||r.relationshipAt!==p.statusAt||r.excluded!==false||!['standard','hard','personal-ff'].includes(r.difficulty)||r.difficulty==='personal-ff'&&(r.basis!=='torn-profile-protection'||p.protectionAt!==p.statusAt||r.policyAt!==p.statusAt)||!fresh(r.policyAt,now,86400000)||r.policyAt>raw.at||!fresh(r.reservation?.at,now,15000)||r.reservation.at>raw.at||typeof r.reservation.blocked!=='boolean'||Object.hasOwn(r.reservation,'owner')||!modes(r.modes)||r.modes.some(m=>!p.modes.includes(m)))return null;
  policies.set(r.id,{relationship:'opponent',relationshipAt:r.relationshipAt,excluded:false,difficulty:r.difficulty,...(r.difficulty==='personal-ff'?{basis:r.basis}:{}),reservation:{blocked:r.reservation.blocked,at:r.reservation.at},modes:r.modes.slice()});
 }
 const meta={actorId:scope.actorId,epoch:scope.epoch,pageToken:scope.pageToken,verified:true,at:raw.at};
 const rows={},policyRows=new Map();
 for(const mode of modeList)rows[mode]=[...profiles.values()].filter(p=>p.modes.includes(mode)&&policies.get(p.id)?.modes.includes(mode));
 for(const [target,p] of policies)policyRows.set(target,p);
 return {profiles:{...meta,source:'torn-outside-profiles',rows},policy:{...meta,source:'verified-outside-target-policy',rows:policyRows}};
}
function createCoreOutsideClient({readContext,request,readPersonalFF=()=>null}={}){
 if(typeof readContext!=='function'||typeof request!=='function')throw TypeError('Outside target client dependencies required');
 let owner=null,value=null,pending=null,closed=false,lease=null,lastNow=0;
 function context(){
  if(closed)return null;
  try{
   const s=readContext();
   if(!s||!id(s.actorId)||typeof s.epoch!=='string'||!s.epoch||typeof s.pageToken!=='string'||!s.pageToken||typeof s.auth!=='string'||!/^[a-f0-9]{64}$/.test(s.auth)||!Number.isSafeInteger(s.revision)||s.revision<0||!Number.isSafeInteger(s.now)||s.now<lastNow||!fresh(s.authorizationAt,s.now,60000)||s.foreground!==true||s.enabled!==true||s.location!=='Torn'||s.travelling!==false||!['chain','mug','chain-save'].includes(s.mode)||s.mode==='chain-save'&&!id(s.warId))return null;
   lastNow=s.now;return {...s};
  }catch{return null;}
 }
 function current(){
  const s=context();
  if(!same(owner,s)){owner=s;value=null;lease=null;pending=null;}
  return s;
 }
 function snapshot(){
  const s=current();
  if(!s||!value||!fresh(value.profiles.at,s.now,15000))return null;
  const mode=s.mode==='chain-save'?'chain':s.mode;
  const profiles={...value.profiles,rows:{[mode]:value.profiles.rows[mode].map(p=>({...p,modes:p.modes.slice()}))}};
  const policy={...value.policy,rows:new Map([...value.policy.rows].map(([k,p])=>[k,{...p,reservation:{...p.reservation},modes:p.modes.slice()}]))};
  return {profiles,policy};
 }
 async function invoke(body,accept,onFailure){
  const s=current();
  if(!s||pending)return false;
  const op={};pending=op;
  const live=()=>{const after=current();return pending===op&&same(s,after);};
  try{
   if(!live())return false;
   const raw=await request(route,'POST',s.auth,body,live);
   if(!live())return false;
   return accept(raw,current())===true;
  }catch(e){
   if(live()&&typeof onFailure==='function')onFailure([400,401,403,404,409,429,503].includes(e?.status)?e.status:0);
   return false;
  }finally{if(pending===op)pending=null;}
 }
 async function read(ids,refresh=false,onFailure){
  const s=current();
  if(!s||!validIds(ids,s.actorId)||refresh&&ids.length!==1||pending)return false;
  const requested=ids.slice();value=null;lease=null;
  return invoke({version:1,action:refresh?'refresh':'read',ids:requested},(raw,after)=>{
   value=projectCoreOutsideResponse(raw,after,requested);return value!==null;
  },onFailure);
 }
 function eligible(s,target,mode){
  if(!s||s.mode!==mode||!id(target)||target===s.actorId)return false;
  const v=snapshot();if(!v)return false;
  const feed=projectOutsideFeeds({scope:s,now:s.now,limits:{discoveryMs:15000,statusMs:15000,relationshipMs:15000,reservationMs:15000},...v});
  const row=feed[mode==='chain-save'?'chain':mode]?.rows.find(r=>r.id===target);
  if(!row)return false;
  if(row.difficulty!=='personal-ff')return mode!=='chain-save'||row.difficulty==='standard';
  const evidence=readPersonalFF(s),f=evidence?.rows instanceof Map&&evidence.actorId===s.actorId&&evidence.keyOwnerId===s.actorId&&evidence.verified===true?evidence.rows.get(target):null;
  const difficulty=outsideDifficulty(row,f,s.now,{statusMs:15000,ffMs:86400000,ffSourceMs:2419200000}),p=mode==='chain-save'?s.preferences?.chainSave:s.preferences?.modes?.[mode];
  return !!difficulty&&!!p&&Number.isFinite(p.minFF)&&Number.isFinite(p.maxFF)&&f.ff>=p.minFF&&f.ff<=p.maxFF&&(difficulty==='standard'||mode!=='chain-save'&&p.allowHard===true);
 }
 // Called only after the existing controller's explicit user gesture and
 // personal FF/energy/chain/war verification. A lease is not an attack permit.
 async function claim(target,mode,onFailure,renew){
  const s=current();
  if(!eligible(s,target,mode)||pending)return false;
  const original=value,observed=original.profiles.rows[mode]?.find(r=>r.id===target)?.statusAt;
  lease=null;
  let expires=0;
  const accepted=await invoke({version:1,action:'claim',target,mode},(raw,after)=>{
   if(raw?.actorId!==after.actorId||raw.target!==target||!Number.isSafeInteger(raw.expires)||raw.expires<=after.now||raw.expires>after.now+45000)return false;
   expires=raw.expires;return true;
  },status=>{
   // An explicit conflict invalidates the displayed row immediately.
   if(status===409&&modeList.includes(mode)&&value===original)value=null;
   onFailure?.(status);
  });
  const after=current();
  if(!accepted||!same(s,after)||original!==value||pending)return false;
  // An accepted reservation is not evidence of current eligibility. If
  // the original profile expired in transit, recheck that ID once before
  // storing the lease. Never repeat a claim or retry a denial.
  if(modeList.includes(mode)&&Number.isSafeInteger(observed)&&after.now-observed>=15000&&typeof renew==='function'){
   if(await renew())return false;
  }
  const latest=current();
  if(!same(s,latest)||pending||expires<=latest.now||!eligible(latest,target,mode))return false;
  lease={target,mode,expires};return true;
 }
 function hasClaim(target,mode){
  const s=current();return !!s&&lease?.target===target&&lease.mode===mode&&lease.expires>s.now&&eligible(s,target,mode);
 }
 return Object.freeze({read:(ids,fail)=>read(ids,false,fail),refresh:(target,fail)=>read([target],true,fail),snapshot,claim,hasClaim,close(){closed=true;owner=null;value=null;pending=null;lease=null;}});
}
// Bind to the controller's existing user-click verification/navigation seam.
// Do not bypass native final checks, and never fall back to an unclaimed
// outside target. Other modes preserve their original verification path.
function createCoreOutsideOpenBoundary({client,readContext,verifyOpen,navigate,reserveBeforeProof=false}={}){
 if(!client||[client.claim,client.hasClaim,readContext,verifyOpen,navigate].some(f=>typeof f!=='function'))throw TypeError('Outside open boundary dependencies required');
 const outside=a=>['chain','mug','chain-save'].includes(a?.mode);
 const matches=a=>{try{
  const s=readContext();return !!s&&s.actorId===a.actorId&&s.pageToken===a.pageToken&&s.mode===a.mode&&(s.warId??null)===(a.warId??null)&&s.foreground===true&&s.enabled===true&&a.signal?.aborted!==true;
 }catch{return false;}};
 return Object.freeze({
  async verifyOpen(a){
   if(!outside(a))return verifyOpen(a);
   if(!matches(a))return {allowed:false};
   const early=reserveBeforeProof&&modeList.includes(a.mode);
   let attempted=false,reserved=false,reason='';
   const reserve=async renew=>{
    if(attempted||!matches(a))return false;
    attempted=true;
    const fail=status=>{reason=status===409?'conflict':status===429?'busy':[401,403].includes(status)?'denied':'offline';};
    reserved=await client.claim(a.targetId,a.mode,fail,renew);
    return reserved;
   };
   const proof=await verifyOpen(a,early?reserve:undefined);
   if(!matches(a)||proof?.allowed!==true||!!a.navigationOnly!==!!proof.navigationOnly||['actorId','targetId','source','mode','warId','pageToken'].some(k=>a[k]!==proof[k]))return {allowed:false,reason:reason||proof?.reason||'expired'};
   if(!(early?reserved:await reserve())||!matches(a)||!client.hasClaim(a.targetId,a.mode))return {allowed:false,reason:reason||'claim'};
   return proof;
  },
  navigate(a){
   if(outside(a)&&(!matches(a)||!client.hasClaim(a.targetId,a.mode)))return false;
   return navigate(a)===true;
  }
 });
}
// Advisory ranking only. No shared record may assert personal victories,
// proceeds or FF. Private results never become claim or eligibility proof.
// A page visit proves nothing about a fight. Only use the verified member's
// completed outgoing results. Local summaries may suppress or demote
// suggestions, never grant eligibility or bypass a fresh FF check.
function createPersonalResults({io,readPersonalLog,current,refresh}){
 const day=86400000,choices={hours:[24,48,0,6,12],days:[7,30,0,1]};
 const known=/^(Attacked|Mugged|Hospitali[sz]ed|Lost|Stalemate|Escape|Escaped|Timeout|Defended|Assist|Assisted)$/i;
 const number=n=>typeof n==='string'&&/^\d+$/.test(n)?Number(n):n;
 const key=actor=>'fs-aa-results-v1-'+actor;
 let cache,job,pendingFinish=null,resumed=false;
 // Only decided personal fights count. Use a single source per estimate.
 // Retain aggregate counts in memory. The tab still stores just ten results.
 function samples(rows){
  const byId=new Map();
  for(const r of rows){
   if(!/^(Lost|Attacked|Mugged|Hospitali[sz]ed)$/i.test(r.result))continue;
   const m=byId.get(r.target)??{wins:0,losses:0,oldest:r.at,measured:0,earned:0};
   if(Number.isFinite(r.respect)&&r.respect>=0){m.measured++;m.earned+=r.respect;}
   m.oldest=Math.min(m.oldest,r.at);
   if(/^Lost$/i.test(r.result))m.losses++;else m.wins++;
   byId.set(r.target,m);
  }
  return byId;
 }
 function load(actor,now){
  if(cache?.actor===actor)return cache;
  let raw,prefs,recent;
  try{raw=io?.read(key(actor),true);prefs=io?.read(key(actor)+'-options');recent=io?.read(key(actor)+'-recent');}catch{}
  const c={actor,checked:0,attempt:0,rows:[],hints:new Map()};
  for(const [name,list] of Object.entries(choices))c[name]=list.includes(prefs?.[name])?prefs[name]:list[0];
  if(raw?.actor===actor&&fresh(raw.checked,now,90*day)){
   c.checked=raw.checked;
   if(fresh(raw.autoAt,now,14999))c.autoAt=raw.autoAt;
   if(fresh(raw.attempt,now,60000))c.attempt=raw.attempt;
   if(Array.isArray(raw.rows))for(const r of raw.rows.slice(0,10)){
    if(id(r?.fight)&&id(r.target)&&r.target!==actor&&typeof r.result==='string'&&known.test(r.result)&&fresh(r.at,now,90*day))
     c.rows.push({fight:r.fight,target:r.target,result:r.result,at:r.at});
   }
  }
  // Only opponent IDs and expiry inputs survive closing a tab. Never
  // persist raw logs, earnings, credentials or attack IDs on the device.
  if(recent?.actor===actor&&fresh(recent.at,now,30*day)&&Array.isArray(recent.hints)){
   for(const h of recent.hints.slice(0,100)){
    if(id(h?.target)&&h.target!==actor)c.hints.set(h.target,{target:h.target,
     regular:fresh(h.regular,now,30*day)?h.regular:0,loss:fresh(h.loss,now,30*day)?h.loss:0,mug:fresh(h.mug,now,2*day)?h.mug:0});
   }
  }
  c.samples=samples(c.rows);
  // Existing tab history can already contain a run before the first refresh.
  for(const [target,m] of c.samples){
   if(m.wins<3||m.losses||!fresh(m.oldest,now,30*day))continue;
   const matches=c.rows.filter(r=>r.target===target);
   if(matches.some(r=>!/^(Attacked|Mugged|Hospitali[sz]ed)$/i.test(r.result))||
      new Set(matches.map(r=>r.fight)).size<3)continue;
   const h=c.hints.get(target)||{target,mug:0,loss:0};
   h.regular=Math.max(h.regular||0,m.oldest);c.hints.set(target,h);
  }
  return cache=c;
 }
 function accept(data,incremental=false){
  const s=current();
  if(!id(s?.actorId)||s.enabled===false||data?.actorId!==s.actorId||!fresh(data.at,s.now,60000)||!Array.isArray(data.records)||data.records.length>(incremental?1000:100))return false;
  const c=load(s.actorId,s.now),seen=new Map();
  if(c.checked>data.at)return false;
  for(const a of data.records){
   const target=number(a?.defender?.id??a?.defender_id),fight=number(a?.id??a?.attack_id);
   const end=number(a?.ended??a?.timestamp_ended),at=end<1e12?end*1000:end,result=a?.result;
   if(number(a?.attacker?.id??a?.attacker_id)!==s.actorId||!id(fight)||!id(target)||target===s.actorId||
      !fresh(at,data.at,90*day)||typeof result!=='string'||!known.test(result))continue;
   const prev=seen.get(fight);
   if(prev!==undefined&&(prev?.at!==at||prev?.target!==target||prev?.result!==result)){seen.set(fight,null);continue;}
   const respect=a.respect_gain;
   seen.set(fight,{fight,target,at,result,...(Number.isFinite(respect)&&respect>=0?{respect}:{})});
  }
  if(incremental)for(const r of c.rows)if(!seen.has(r.fight)&&fresh(r.at,s.now,90*day))seen.set(r.fight,r);
  const rows=[...seen.values()].filter(Boolean).sort((a,b)=>b.at-a.at||b.fight-a.fight);
  const latest=new Set(),runs=new Map();
  for(const r of rows){
   const h=c.hints.get(r.target)||{target:r.target,mug:0,loss:0};
   // Keep only the oldest timestamp of three consecutive direct wins.
   // A defeat, timeout, escape or stalemate breaks the streak. Ignore assists.
   if(!/^Assist(ed)?$/i.test(r.result)&&fresh(r.at,s.now,30*day)){
    const n=runs.get(r.target)??0;
    if(n>=0&&n<3){
     if(/^(Attacked|Mugged|Hospitali[sz]ed)$/i.test(r.result)){
      runs.set(r.target,n+1);
      if(n===2)h.regular=r.at;
     }else{
      runs.set(r.target,-1);
      if(!h.regular||r.at>=h.regular)h.regular=0;
     }
    }
   }
   if(/^Mugged$/i.test(r.result))h.mug=Math.max(h.mug,r.at);
   if(!latest.has(r.target)&&/^(Lost|Attacked|Mugged|Hospitali[sz]ed)$/i.test(r.result)){
    if(r.at>=h.loss)h.loss=/^Lost$/i.test(r.result)?r.at:0;
    latest.add(r.target);
   }
   c.hints.set(r.target,h);
  }
  const hints=[...c.hints.values()].filter(h=>fresh(h.mug,s.now,2*day)||fresh(h.loss,s.now,30*day)||fresh(h.regular,s.now,30*day))
   .sort((a,b)=>Math.max(b.mug,b.loss,b.regular||0)-Math.max(a.mug,a.loss,a.regular||0)).slice(0,100);
  c.hints=new Map(hints.map(h=>[h.target,h]));
  c.samples=samples(rows);
  c.rows=rows.slice(0,10).map(({fight,target,at,result})=>({fight,target,at,result}));c.checked=data.at;
  if(!incremental)c.attempt=data.at;
  try{io?.write(key(c.actor),{actor:c.actor,checked:c.checked,attempt:c.attempt,autoAt:c.autoAt,rows:c.rows},true);}catch{}
  try{io?.write(key(c.actor)+'-recent',{actor:c.actor,at:c.checked,hints});}catch{}
  return true;
 }
 function policy(actor,now){
  const c=load(actor,now);
  const active=(at,span)=>span>0&&fresh(at,now,span-1);
  return {hours:c.hours,days:c.days,
   respect:target=>{
    const m=c.samples.get(target);
    return m&&active(m.oldest,90*day)&&m.measured>=3&&m.measured===m.wins+m.losses?m.earned/m.measured:null;
   },
   // FF is a difficulty indicator, not a probability. Use the verified
   // viewer's outcomes against comparable players, excluding this target.
   similar:(target,value,rows)=>{
    if(!(rows instanceof Map)||!Number.isFinite(value)||value<1)return null;
    let wins=0,losses=0,players=0;
    for(const [other,m] of c.samples){
     const f=rows.get(other);
     if(other===target||!active(m.oldest,90*day)||!Number.isFinite(f?.ff)||f.ff<1||
        Math.abs(f.ff-value)>0.25||!fresh(f.at,now,86400000)||!fresh(f.updatedAt,now,28*day)||f.updatedAt>f.at)continue;
     wins+=m.wins;losses+=m.losses;players++;
    }
    const n=wins+losses;
    return players>=3&&n>=5?{wins,losses,players,chance:Math.max(1,Math.min(99,Math.round(100*(wins+1)/(n+2))))}:null;
   },
   matchup:target=>{
    const m=c.samples.get(target);
    return m&&active(m.oldest,90*day)?{wins:m.wins,losses:m.losses}:null;
   },
   remaining:target=>{
    const at=c.hints.get(target)?.mug,span=c.hours*3600000;
    return active(at,span)?at+span-now:0;
   },
   regular:(target,ff)=>{
    const h=c.hints.get(target);
    return Number.isFinite(ff)&&ff>=1&&ff<=1.5&&active(h?.regular,30*day)&&!active(h?.loss,30*day);
   },
   cooling:target=>active(c.hints.get(target)?.mug,c.hours*3600000),
   lost:target=>active(c.hints.get(target)?.loss,c.days*day),
   previous:target=>active(c.hints.get(target)?.loss,30*day)};
 }
 function cycle(actor,name){
  const s=current(),list=choices[name];
  if(!list||!s||s.actorId!==actor||s.enabled===false)return;
  const c=load(actor,s.now);
  c[name]=list[(list.indexOf(c[name])+1)%list.length];
  try{io?.write(key(actor)+'-options',{hours:c.hours,days:c.days});}catch{}
  refresh?.();
 }
 async function read(actor,visible){
  const s=current();
  if(!id(actor)||s?.actorId!==actor||s.enabled===false||!visible())return null;
  const c=load(actor,s.now);
  const live=()=>{const a=current();return visible()&&a?.enabled!==false&&same(a,s)&&cache===c;};
  if(!job&&(!c.attempt||s.now-c.attempt>=60000)){
   c.attempt=s.now;job=c;
   try{
    const data=await readPersonalLog('attacks',actor,live);
    if(live()&&accept(data))refresh?.();
   }catch{}finally{job=null;}
  }
  return live()?{checked:c.checked,rows:c.rows,stale:c.attempt>c.checked}:null;
 }
 // An admitted active-to-finished transition schedules one low-priority
 // history read. Never infer an outcome from the page or wait on navigation.
 function finished(scope,target){
  if(!id(target)||target===scope.actorId)return;
  const s=current();
  if(!s||s.enabled===false||!s.foreground||!['actorId','pageToken','epoch','auth'].every(k=>s[k]===scope[k])||
     (s.preview?scope.warId!==null:s.warId!==scope.warId))return;
  pendingFinish={scope:s,target,at:s.now};
  resumed=true;
  void io?.pendingResult?.('save',s,pendingFinish);
 }
 async function tick(){
  if(job||!pendingFinish&&resumed)return;
  if(!pendingFinish){
   const before=current();
   if(!before?.foreground||before.enabled===false)return;
   resumed=true;
   const saved=await io?.pendingResult?.('resume',before);
   if(!saved||pendingFinish||job)return;
   pendingFinish={scope:before,target:saved.target,at:saved.at};
  }
  const s=current(),item=pendingFinish;
  if(!same(s,item.scope)||!s.foreground||s.enabled===false||!fresh(item.at,s.now,74999)){pendingFinish=null;return;}
  const c=load(s.actorId,s.now);
  if(s.now-item.at<1000||item.due>s.now||fresh(c.autoAt,s.now,14999))return;
  pendingFinish=null;
  const clear=()=>io?.pendingResult?.('clear',s,item);
  if(c.rows.some(r=>r.target===item.target&&r.at>=item.at-1000&&c.checked>=item.at)){void clear();return;}
  job=c;
  const live=()=>{const a=current();return same(a,s)&&a.foreground===true&&a.enabled!==false&&cache===c;};
  try{
   const data=await readPersonalLog('attacks',s.actorId,live,true);
   if(!live())return;
   if(!item.due&&!pendingFinish&&Number.isSafeInteger(data?.retryDelayMs)&&data.retryDelayMs>0&&data.retryDelayMs<=60000){
    pendingFinish={...item,due:s.now+data.retryDelayMs+250};return;
   }
   c.autoAt=s.now;
   const updated=Array.isArray(data?.records)&&data.records.length<=100&&accept(data,true);
   // The first official read may still predate the confirmed finish.
   // Retry once on the existing foreground pulse and respect the shared limit.
   if(updated&&!item.due&&!pendingFinish&&!c.rows.some(r=>r.target===item.target&&r.at>=item.at-2000))
    pendingFinish={...item,due:s.now+15000};
   else if(!pendingFinish)void clear();
   if(updated)refresh?.();
  }catch{}finally{job=null;}
 }
 function snapshot(actor){
  if(!cache?.checked||cache.actor!==actor)return null;
  const s=current();return s?.actorId===actor&&s.enabled!==false?{checked:cache.checked,rows:cache.rows}:null;
 }
 return {accept,policy,cycle,read,finished,tick,snapshot};
}
function rankSavedOpponents(rows,s,ff,attacks,mugs,ownerAge=60000){
 const actor=s.actorId,now=s.now,mode=s.mode,p=s.preferences?.modes?.[mode];
 if(!id(actor)||!p||!modeList.includes(mode)||!Number.isFinite(p.minFF)||!Number.isFinite(p.maxFF)||
    ff?.actorId!==actor||ff.keyOwnerId!==actor||ff.epoch!==s.epoch||ff.verified!==true||ff.ownerVerified!==true||
    !ff.ownerGeneration||ff.ownerGeneration!==ff.cacheGeneration||!(ff.rows instanceof Map)||!fresh(ff.at,now,ownerAge))return null;
 const read=v=>v?.actorId===actor&&fresh(v.at,now,60000)&&Array.isArray(v.records)&&v.records.length<=100?v.records:null;
 const fights=read(attacks),logs=mode==='mug'?read(mugs):null;
 const outcomes=new Map(),samples=new Map(),fightIds=new Set(),income=new Map(),seen=new Set();
 const time=t=>Number.isSafeInteger(t)&&t>0?(t<1e12?t*1000:t):0;
 for(const a of fights||[]){
  const target=a?.defender?.id??a?.defender_id,at=time(a?.ended??a?.timestamp_ended);
  if((a?.attacker?.id??a?.attacker_id)!==actor||!id(target)||target===actor||!id(a?.id??a?.attack_id)||!fresh(at,now,90*86400000))continue;
  const win=/^(Attacked|Mugged|Hospitali[sz]ed)$/i.test(a.result||'');
  const fight=a.id??a.attack_id;
  if(fightIds.has(fight)||!win&&!/^(Lost|Stalemate|Escape|Escaped|Timeout|Defended)$/i.test(a.result||''))continue;
  fightIds.add(fight);
  const sample=samples.get(target)||{wins:0,count:0};
  sample.count++;if(win)sample.wins++;samples.set(target,sample);
  const prev=outcomes.get(target);
  if(!prev||at>prev.at||at===prev.at&&!win)outcomes.set(target,{at,win});
 }
 for(const r of logs||[]){
  const t=r?.data?.defender,amount=r?.data?.money_mugged;
  if(r?.details?.id!==8155||!id(t)||t===actor||!Number.isSafeInteger(amount)||amount<0||
     typeof r.id!=='string'||!r.id||seen.has(r.id)||!fresh(time(r.timestamp),now,90*86400000))continue;
  seen.add(r.id);const prev=income.get(t)||{total:0,count:0,paid:0,values:[]};
  if(Number.isSafeInteger(prev.total+amount))income.set(t,{total:prev.total+amount,count:prev.count+1,paid:prev.paid+Number(amount>0),values:[...prev.values,amount]});
 }
 const ranked=rows.map(({id:target,level,days,minutes,name,lastActionStatus})=>{
  const f=ff.rows.get(target),m=income.get(target);
  const value=Number.isFinite(f?.ff)&&f.ff>=1&&fresh(f.at,now,86400000)&&fresh(f.updatedAt,now,2419200000)&&f.updatedAt<=f.at?f.ff:null;
  const win=outcomes.get(target)?.win===true;
  const average=m?Math.round(m.total/m.count):null;
  const sample=samples.get(target),fightsSeen=sample?.count??0,wins=sample?.wins??0;
  // Laplace smoothing prevents a perfect or impossible forecast on small samples.
  const chance=fightsSeen>=3?Math.round(100*(wins+1)/(fightsSeen+2)):null;
  const mugCount=m?.count??0,paid=m?.paid??0;
  const amounts=m?.values.slice().sort((a,b)=>a-b)??[];
  const typical=mugCount?amounts[Math.floor((mugCount-1)/2)]:null;
  // Include zero payouts. Apply a personal win estimate only when both
  // histories have enough observations. Never assume an unknown chance is 100%.
  const per25=mode==='mug'&&chance!==null&&mugCount>=3?Math.round(average*(chance/100)):null;
  const repeat=mugCount>=3&&paid*3>=mugCount*2&&typical>0;
  const outside=value!==null&&(value<p.minFF||value>p.maxFF||value>2&&!p.allowHard);
  const tier=value===null?1:outside?2:0;
  // A past win is a preference, never a way around the member's FF range.
  const history=s.preferences.outsideTargets?.preferWins!==false;
  const payout=repeat?typical:Math.min(average??0,typical??0);
  const score=(history?(win?2:0)+(chance===null?0:(chance-50)/25):0)-
   (value??0)+(mode==='mug'?1/(1+days)+(repeat?2:0)+Math.min(4,Math.log10(1+(payout+Math.min(average??0,500000)*0.5)/1000)):0);
  return {...opponentDisplay({name,lastActionStatus}),id:target,level,days,minutes,value,win,average,outside,tier,score,chance,fightsSeen,wins,mugCount,paid,typical,repeat,per25,
   ...(value!==null?{ffUntil:Math.min(f.at+86400000,f.updatedAt+2419200000)}:{}),
   ...(outcomes.get(target)?.win===false?{loss:true}:{})};
 });
 ranked.sort((a,b)=>a.tier-b.tier||b.score-a.score);
 return {rows:ranked,history:!!fights,proceeds:!!logs};
}
function createSavedOpponents({results,readContext,request,rankPersonal,queueCache,readTrail,writeTrail,currentTarget,openPage,sortIO}){
 // Saved hints are manual page links only. They never enter the live
 // evidence, reservation or game action paths.
 const sorts={chain:['Easy wins','Balanced','Higher FF','Favourites','Fastest'],mug:['Easy wins','Payout','Recent activity','Favourites']};
 let ordering,favourites;
 function stars(actor,mode){
  const s=context();if(!s||s.actorId!==actor||s.mode!==mode||!sortIO)return null;
  if(!favourites){
   let saved;
   try{saved=sortIO.read('fs-aa-stars-'+actor);}catch{}
   favourites=new Set(Array.isArray(saved)?saved.filter(n=>id(n)&&n!==actor).slice(0,100):[]);
  }
  return [...favourites];
 }
 function star(actor,mode,target,remove){
  const ids=stars(actor,mode),s=context();
  if(!s||!ids||!id(target)||target===actor)return false;
  if(remove?!ids.includes(target):ids.length>=100||ids.includes(target)||!contains(actor,mode,target)||!ranking?.live())return false;
  const next=remove?ids.filter(n=>n!==target):[...ids,target];
  try{sortIO.write('fs-aa-stars-'+actor,next);}catch{return false;}
  favourites=new Set(next);if(trail)trail.order=[];
  return true;
 }
 const key=s=>'fs-aa-order-'+s.actorId+'-'+s.mode;
 function priority(actor,mode,cycle=false){
  const s=context();
  if(!s||s.actorId!==actor||s.mode!==mode)return null;
  const list=sorts[mode];
  if(!ordering){
   try{ordering=sortIO?.read(key(s));}catch{}
   if(!list.includes(ordering))ordering=list[0];
  }
  if(cycle){
   ordering=list[(list.indexOf(ordering)+1)%list.length];
   if(trail)trail.order=[];
   try{sortIO?.write(key(s),ordering);}catch{}
  }
  return ordering;
 }
 let diagnostics=null,threshold=null,recency=null,lastShown=null,warning=null;
 // Device-only refinements can narrow the member's approved activity range.
 function activeHours(actor,cycle=false){
  const s=context();if(!s||s.actorId!==actor||s.mode!=='mug')return null;
  const cap=24*(s.preferences.outsideTargets?.mugActiveDays??7);
  const values=[...new Set([cap,72,24,6].filter(v=>v<=cap))],key='fs-aa-mug-hours-'+actor;
  if(recency===null){
   try{recency=sortIO?.read(key);}catch{}
   if(!values.includes(recency))recency=cap;
  }
  if(cycle){
   recency=values[(values.indexOf(recency)+1)%values.length];
   if(trail)trail.order=[];
   try{sortIO?.write(key,recency);}catch{}
  }
  return Math.min(cap,recency);
 }
 function timer(actor,cycle=false){
  const s=context();if(!s||s.actorId!==actor||s.mode!=='chain')return null;
  const values=[60,90,30,0],key='fs-aa-chain-timer-'+actor;
  if(threshold===null){
   try{threshold=sortIO?.read(key);}catch{}
   if(!values.includes(threshold))threshold=60;
  }
  if(cycle){
   threshold=values[(values.indexOf(threshold)+1)%values.length];
   try{sortIO?.write(key,threshold);}catch{}
  }
  return threshold;
 }
 function report(actor,mode){
  const s=context();
  if(!s||s.actorId!==actor||s.mode!==mode||!pool||s.now>=expires||!ranking?.live()||diagnostics?.batch!==batch)return null;
  return {...diagnostics,refreshIn:Math.ceil((expires-s.now)/1000)};
 }
 let trail=null,lastTap=0,seen=new Map(),batch=0;
 let headerRead=null,headerDue=0,awaitingView=false;
 let owner=null,rows=null,pool=null,page=0,expires=0,due=0,pending=null,lastOffer=0,ranking=null,active=null,cooldown=0;
 function clearRanking(){ranking=null;active=null;}
 function context(){
  let s;
  try{s=readContext();}catch{}
  if(!s?.enabled||s.foreground!==true||!modeList.includes(s.mode)||!fresh(s.authorizationAt,s.now,60000))s=null;
  if(!same(s,owner)||s.phase!==owner.phase||s.schedule!==owner.schedule){
   owner=s;lastShown=warning=diagnostics=threshold=recency=null;ordering=null;favourites=null;trail=null;seen.clear();awaitingView=false;headerRead=null;headerDue=0;rows=null;pool=null;page=0;expires=0;pending=null;due=0;clearRanking();cooldown=0;
  }
  return s;
 }
 function available(actor,mode){
  const s=context();return !!s&&s.actorId===actor&&s.mode===mode;
 }
 // Use the existing visible header pulse and the same member-scoped list
 // as Find. A closed dashboard must never request profile maintenance.
 function total(actor,mode){
  const s=context();
  return s&&s.actorId===actor&&s.mode===mode&&s.now<expires?pool?.total??null:null;
 }
 function warm(actor,mode,visible){
  const s=context();
  if(!s||!visible()||s.actorId!==actor||s.mode!==mode||active||pending||headerRead||
     s.now<headerDue||s.now<expires&&rows||!rows&&s.now<due)return;
  headerDue=s.now+60000;
  // Only rotate an exhausted batch on its normal renewal. This uses the
  // same single read and never turns a manual tap into a network wait.
  const exhausted=diagnostics?.batch===batch&&diagnostics.eligible===0;
  const pages=Math.min(40,Math.ceil((pool?.total||0)/25));
  const offset=pool?.scanned??page+(pool?.wide?2:1);
  const next=exhausted&&pages>1?(offset<pages?offset:0):undefined;
  const task=poll(actor,mode,visible,()=>{},next,true);
  headerRead=task;
  return task.finally(()=>{if(headerRead===task)headerRead=null;});
 }
 function validateList(raw,actor,mode,requested,limit,cached,now){
   if(raw?.actorId!==actor||raw.mode!==mode||!fresh(raw.at,now,cached?60000:15000)||!unique(raw.candidates,limit)||
      raw.candidates.some(r=>r.id===actor||!Number.isSafeInteger(r.level)||r.level<1||r.level>100||!fresh(r.observedAt,raw.at,86400000)||!Number.isSafeInteger(r.lastActionAt)||r.lastActionAt<=0||r.lastActionAt>r.observedAt))throw Error('Invalid list');
   // Let a long-idle entry get its first maintenance slot in an ordinary
   // list visit. The first paint never waits on the provider.
   const stats=raw.pool;
   if(stats!=null){
    if(![0,requested].includes(stats.page)||!Number.isSafeInteger(stats.total)||stats.total<0||
       !Number.isSafeInteger(stats.recent)||stats.recent<0||stats.recent>stats.total||
       Math.min(limit,stats.total-stats.page*25)!==raw.candidates.length||
       stats.total&&(!fresh(stats.oldest,raw.at,86400000)||!fresh(stats.latest,raw.at,86400000)||stats.oldest>stats.latest))throw Error('Invalid totals');
   }
   return {stats,until:Math.min(raw.at+60000,...raw.candidates.map(r=>r.observedAt+86400000)),
    items:raw.candidates.map(r=>({...opponentDisplay(r),id:r.id,level:r.level,days:Math.floor((raw.at-r.lastActionAt)/86400000),minutes:Math.floor((raw.at-r.observedAt)/60000)}))};
 }
 // Extend a filtered preview only. Never replace the first batch on a
 // failed extra read, cache extra pages as page zero, or extend freshness.
 async function extend(start,live,fits){
  if(!pool||!rankingAllowed(start)||!live()||pool.scanned)return rows;
  const first=page+(pool.wide?2:1),end=Math.min(40,Math.ceil(pool.total/25),first+2);
  for(let n=first;n<end;n++){
   if(!live()||!rankingAllowed(start))break;
   try{
    const raw=await request(route,'POST',start.auth,{version:1,action:'list',mode:start.mode,page:n},live);
    if(!live()||!rankingAllowed(start))break;
    const now=context().now;
    const {stats,until,items}=validateList(raw,start.actorId,start.mode,n,25,false,now);
    if(stats?.page!==n||stats.total!==pool.total||until<=now)break;
    const extra=items.filter(r=>!seen.has(r.id));
    for(const r of raw.candidates)if(!seen.has(r.id))seen.set(r.id,r.lastActionAt);
    rows=rows.concat(extra);pool={...pool,scanned:n+1};
    expires=Math.min(expires,until);headerDue=Math.min(headerDue,expires);
    if(fits(rows))break;
   }catch{break;}
  }
  return rows;
 }
 function rankingAllowed(start){
  const s=context();
  return same(start,s)&&!!pool&&!!rows&&!!active&&s.now<expires;
 }
 async function poll(actor,mode,visible,paint,requested,manual=false){
  if(!visible()||!available(actor,mode)||pending)return;
  const s=context();
  if(!s)return;
  if(active)return;
  if(requested!==undefined){
   if(!Number.isInteger(requested)||requested<0||requested>=40||requested*25>=(pool?.total??0))return;
   page=requested;rows=null;pool=null;ranking=null;due=0;
  }
  // Expiry invalidates all rows, but a visible first page can still offer
  // one server-chosen recheck. No expired IDs are sent or used for selection.
  const maintenance=!manual&&page===0&&!!rows;
  if(s.now>=expires&&rows){rows=null;pool=null;ranking=null;due=0;}
  if(ranking&&!ranking.live())ranking=null;
  if(!manual&&awaitingView&&rows){
   awaitingView=false;
   if(!ranking)due=Math.max(lastOffer+60000,s.now+5000);
  }
  if(s.now<due){paint(ranking?.rows??rows,ranking,pool);return;}
  const op={};pending=op;due=s.now+60000;
  const live=()=>visible()&&available(actor,mode)&&pending===op;
  try{
   // Initial open is cache only. Maintenance gets one offer per minute
   // while the list stays visible. Core applies the shared lease and budget.
   const action=maintenance&&(!lastOffer||s.now-lastOffer>=60000)?'recheck':'list';
   if(action==='recheck')lastOffer=s.now;
   const wide=manual&&!page&&s.preferences?.modes?.[mode]?.queueSize>25;
   const limit=wide?50:25;
   const cached=manual&&!page&&requested===undefined&&!rows&&queueCache?await queueCache(s,live):null;
   if(!live())return;
   const raw=cached||await request(route,'POST',s.auth,{version:1,action:wide?'queue':action,mode,...(page?{page}:{})},live);
   if(!live())return;
   const {stats,until,items}=validateList(raw,actor,mode,page,limit,cached,context().now);
   if(stats!=null){
    page=stats.page;
    pool={total:stats.total,recent:stats.recent,page,...(wide?{wide:true}:{}),latest:stats.total?Math.floor((raw.at-stats.latest)/60000):null};
   }else{pool=null;page=0;}
   expires=until;
   if(pool&&raw.candidates.length&&expires>s.now){
    diagnostics=null;batch++;
    due=Math.min(due,expires);
    headerDue=Math.min(headerDue,expires);
    if(!page&&!cached&&queueCache){
     const {total,recent,oldest,latest}=stats;
     await queueCache(s,live,{actorId:actor,mode,at:raw.at,pool:{page:0,total,recent,oldest,latest},
      candidates:raw.candidates.map(r=>({...opponentDisplay(r),id:r.id,level:r.level,observedAt:r.observedAt,lastActionAt:r.lastActionAt}))});
     if(!live())return;
    }
   }
   const old=!page&&action==='list'&&raw.candidates.length>0&&raw.at-raw.candidates[0].observedAt>900000;
   awaitingView=manual&&old;
   if(!manual&&old)due=Math.max(lastOffer+60000,s.now+5000);
   ranking=null;
   seen=new Map(raw.candidates.map(r=>[r.id,r.lastActionAt]));
   rows=items;
  }catch{if(live()){rows=null;ranking=null;pool=null;}}
  finally{
   if(pending===op){
    const show=live();pending=null;
    if(show)paint(rows,null,pool);else due=0;
   }
  }
 }
 async function rank(actor,mode,visible,notify,quick=false){
  if(!visible()||!available(actor,mode)||active||pending||!rows?.length||!rankPersonal)return false;
  const s=owner,op={},start=context();
  if(!start||owner!==s)return false;
  const upgrade=!quick&&ranking?.quick===true&&ranking.live();
  if(start.now<cooldown&&!upgrade){notify('Please wait '+Math.ceil((cooldown-start.now)/1000)+'s');return false;}
  if(upgrade)ranking={...ranking,quick:false};
  cooldown=quick&&pool?Math.min(expires,start.now+60000):start.now+60000;active=op;
  const live=()=>visible()&&available(actor,mode)&&owner===s&&active===op;
  try{
   const result=await rankPersonal(rows,start,live,(message,at)=>{
    if(message==='API budget'&&live())cooldown=0;
    notify(message,at);
   },quick,!!pool,quick&&pool?(current,fits)=>extend(start,()=>live()&&current(),fits):null);
   if(!live()||!result||!result.live())return false;
   const latest=context();
   if(!latest||latest.now>=expires||!live())return false;
   if(!quick&&trail)trail.order=[];
   ranking={...result,quick};due=Math.min(expires,latest.now+60000);return true;
  }catch{return false;}
  finally{if(active===op)active=null;}
 }
 function contains(actor,mode,target){
  const s=context();return !!s&&s.actorId===actor&&s.mode===mode&&s.now<expires&&!(mode==='mug'&&results?.policy(actor,s.now).cooling(target))&&rows?.some(r=>r.id===target)===true;
 }
 // A lookup can select one suggestion, never open it or claim it.
 async function best(actor,mode,live,notify,skips=[]){
  if(!live()||!available(actor,mode)||active)return null;
  const token=owner;
  const current=()=>live()&&available(actor,mode)&&owner===token;
  if(headerRead)await headerRead;
  if(!current()||pending||active)return null;
  if(!rows||context().now>=expires)await poll(actor,mode,current,()=>{},undefined,true);
  if(!current()||!rows||pending||active)return null;
  if(!rows.length)return 0;
  if(!ranking?.live()&&!await rank(actor,mode,current,notify,true))return null;
  const s=context();
  if(!s||!current()||!ranking?.live()||s.now>=expires)return null;
  const tips=results?.policy(actor,s.now);
  const best=ranking.rows.slice().sort((a,b)=>tips?Number(tips.lost(a.id))-Number(tips.lost(b.id)):0).find(r=>
   !(mode==='mug'&&tips?.cooling(r.id))&&(!tips?.previous(r.id)||s.preferences.modes[mode].allowRecentLoss)&&r.tier===0&&Number.isFinite(r.value)&&!r.outside&&
   !skips.some(x=>x.actorId===actor&&x.mode===mode&&x.targetId===r.id&&x.until>s.now));
  return best&&contains(actor,mode,best.id)?best.id:0;
 }
 // A tab remembers only order and recent opens. Stored IDs cannot
 // introduce a target, extend list freshness or override personal filters.
 function history(s){
  if(!trail){
   let raw;
   try{raw=readTrail?.();}catch{}
   const ok=raw?.actor===s.actorId&&raw.mode===s.mode&&raw.revision===s.revision;
   trail={actor:s.actorId,mode:s.mode,revision:s.revision,
    order:ok&&fresh(raw.at,s.now,300000)&&Array.isArray(raw.order)?raw.order.filter(id).slice(0,50):[],
    recent:ok&&Array.isArray(raw.recent)?raw.recent.slice(-50):[]};
  }
  trail.recent=trail.recent.filter(r=>id(r?.id)&&fresh(r.at,s.now,300000));
  return trail;
 }
 function queue(actor,mode,skips=[],exclude,prefer,urgent=false){
  const s=context();
  if(!s||s.actorId!==actor||s.mode!==mode||!pool?.total||s.now>=expires||!ranking?.live())return [];
  const size=s.preferences.modes[mode].queueSize,p=s.preferences.outsideTargets??{};
  if(!Number.isInteger(size)||size<1||size>50)return [];
  const h=history(s),blocked=new Set([actor,exclude,currentTarget?.(),...h.recent.map(v=>v.id)]);
  for(const v of skips??[])if(v?.actorId===actor&&v.mode===mode&&v.until>s.now)blocked.add(v.targetId);
  for(const str of (p.blacklist??'').split(','))blocked.add(Number(str));
  const tips=results?.policy(actor,s.now);
  const demote=(a,b)=>tips?Number(tips.lost(a.id))-Number(tips.lost(b.id)):0;
  const stats={batch,cooling:0,minFF:s.preferences.modes[mode].minFF,maxFF:s.preferences.modes[mode].maxFF,rangeMiss:0,eligible:0,reviewed:ranking.rows.length,missing:0,excluded:0,history:ranking.history===true,proceeds:ranking.proceeds===true,
   inactive:p.chainInactiveDays??21,hours:mode==='mug'?activeHours(actor):null};
  // Revalidate against the already verified local cache, including on
  // tap. A cached preview may lose eligibility, never introduce a new ID.
  const latest=ranking.latestFF?.(),limits=s.preferences.modes[mode];
  const warn=(r,reason)=>{
   if(r.id===lastShown&&!blocked.has(r.id))warning={id:r.id,at:s.now,reason};
   return false;
  };
  const eligible=ranking.rows.filter(r=>{
   const f=latest?.get?.(r.id);
   if(!Number.isFinite(r.value)||s.now>=r.ffUntil||ranking.latestFF&&
      (!Number.isFinite(f?.ff)||f.ff<1||!fresh(f.at,s.now,86400000)||!fresh(f.updatedAt,s.now,2419200000)||f.updatedAt>f.at)){
    stats.missing++;return warn(r,'FF unconfirmed');
   }
   if(mode==='mug'&&tips?.cooling(r.id)){stats.cooling++;return warn(r,'Mug cooldown');}
   if(r.outside||f&&(f.ff<limits.minFF||f.ff>limits.maxFF||f.ff>2&&!limits.allowHard)){
    stats.rangeMiss++;return warn(r,'Outside FF range');
   }
   if(r.tier!==0||blocked.has(r.id)||!seen.has(r.id)||r.level<(p.minLevel??1))return false;
   if((r.loss||tips?.previous(r.id))&&limits.allowRecentLoss!==true)return warn(r,'Previous loss');
   const age=s.now-seen.get(r.id);
   if(!(mode==='chain'?age>=(p.chainInactiveDays??21)*86400000:age<=stats.hours*3600000))return warn(r,'Activity changed');
   return true;
  }).map(r=>{
   const f=latest?.get?.(r.id);
   const row=f&&f.ff!==r.value?{...r,value:f.ff,score:r.score+r.value-f.ff}:r;
   return {...row,regular:tips?.regular?.(r.id,row.value)===true,total:Number.isFinite(f?.total)&&f.total>0?f.total:null};
  });
  if(warning){
   if(!fresh(warning.at,s.now,7999)||blocked.has(warning.id)||eligible.some(r=>r.id===warning.id))warning=null;
   else stats.risk='#'+warning.id+' \u00b7 '+warning.reason;
  }
  stats.eligible=eligible.length;stats.excluded=stats.reviewed-eligible.length-stats.missing;
  diagnostics=stats;
  const rush=urgent===true&&mode==='chain';
  const sort=rush?'Fastest':priority(actor,mode);
  if(sort==='Favourites'){
   const marked=new Set(stars(actor,mode));
   eligible.sort((a,b)=>Number(marked.has(b.id))-Number(marked.has(a.id))||a.value-b.value);
  }
  if(sort==='Easy wins')eligible.sort((a,b)=>a.value-b.value||b.score-a.score);
  // Speed proxy only. Compare estimated totals within quarter-FF bands.
  // Unknown totals fall back to difficulty after known estimates in the band.
  if(sort==='Fastest')eligible.sort((a,b)=>Math.floor(4*a.value)-Math.floor(4*b.value)||
   Number(b.regular)-Number(a.regular)||(a.total??Infinity)-(b.total??Infinity)||a.value-b.value||b.score-a.score||a.id-b.id);
  if(sort==='Higher FF')eligible.sort((a,b)=>b.value-a.value);
  if(sort==='Recent activity')eligible.sort((a,b)=>seen.get(b.id)-seen.get(a.id));
  if(sort==='Payout'){
   // Prefer repeat payers, then a supported personal return per 25E.
   // A single exceptional mug cannot outrank repeat evidence on its own.
   const evidence=r=>r.repeat?3:Number.isFinite(r.per25)&&r.per25>0?2:r.typical>0?1:0;
   eligible.sort((a,b)=>evidence(b)-evidence(a)||(b.per25??0)-(a.per25??0)||
    (b.typical??0)-(a.typical??0)||a.value-b.value||b.score-a.score);
  }
  if(mode==='mug')for(const r of eligible){
   const minutes=Math.floor((s.now-seen.get(r.id))/60000);
   r.activity=minutes<1?'<1m':minutes<60?minutes+'m':minutes<1440?Math.floor(minutes/60)+'h':Math.floor(minutes/1440)+'d';
  }
  // An urgent chain temporarily supersedes even pinned and saved order.
  const project=list=>list.map((r,i)=>{
   if(i>=3||r.chance!=null||!tips?.similar)return r;
   const similar=tips.similar(r.id,r.value,latest);
   return similar?{...r,similar}:r;
  });
  if(rush){eligible.sort(demote);lastShown=eligible[0]?.id;return project(eligible.slice(0,size));}
  const ordered=new Set([prefer,...h.order]);
  const result=[...[...ordered].map(n=>eligible.find(r=>r.id===n)).filter(Boolean),
   ...eligible.filter(r=>!ordered.has(r.id))].sort(demote).slice(0,size);
  lastShown=result[0]?.id;h.order=result.map(r=>r.id);
  return project(result);
 }
 function openQueued(actor,mode,target,skips,exclude,urgent=false){
  const list=queue(actor,mode,skips,exclude,undefined,urgent),s=context();
  if(!s||!id(target)||list[0]?.id!==target||s.now-lastTap<1500||!openPage?.(target,actor))return false;
  lastTap=s.now;
  const h=history(s);
  h.at=s.now;h.order=h.order.filter(n=>n!==target);h.recent.push({id:target,at:s.now});
  try{writeTrail?.(h);}catch{}
  return true;
 }
 return Object.freeze({available,poll,contains,rank,best,total,warm,queue,report,timer,activeHours,openQueued,priority,stars,star,batch:()=>batch,reading:()=>!!headerRead});
}
// A preview uses search or a saved ID. Only fresh evidence from
// CoreStaxx may enter the personal Fair Fight and claim pipeline.
function createCoreOutsideFinder({readContext,offerSearch,client}={}){
 if([readContext,offerSearch,client?.read,client?.refresh].some(f=>typeof f!=='function'))throw TypeError('Outside finder dependencies required');
 let owner=null,ids=[],tried=new Set(),cursor=null,pages=0,busy=null,closed=false,lastSearch=0,lastRefresh=0,cacheChecked=false;
 function context(){
  if(closed)return null;
  try{const s=readContext();return s&&{...s};}catch{return null;}
 }
 function current(){
  const s=context();
  if(!same(owner,s)){owner=s;ids=[];tried=new Set();cursor=null;pages=0;busy=null;cacheChecked=false;}
  return s;
 }
 async function find(signal,notice=()=>{},savedId,automatic=false){
  const s=current();if(!s||busy||signal?.aborted)return false;
  const op={};busy=op;
  const wait=(at,ms)=>{notice('Wait',at+ms);return false;};
  let step='Torn search',failure='';
  const failed=status=>{failure=status?'Core '+status:'Core offline';};
  const live=()=>{const after=current();return !signal?.aborted&&busy===op&&same(s,after);};
  try{
   if(savedId!==undefined&&(!modeList.includes(s.mode)||!validIds([savedId],s.actorId)))return false;
   if(savedId===undefined&&(!ids.length||tried.size>=ids.length)){
    if(lastSearch&&s.now-lastSearch<60000)return wait(lastSearch,60000);
    const path=outsideSearchPath(s.mode==='chain-save'?'chain':s.mode,cursor);
    if(!path)return false;
    const previousSearch=lastSearch;
    lastSearch=s.now;
    const res=await offerSearch(path,live,automatic);
    const after=current();
    if(!live()||!after){notice('Check location');return false;}
    if(res?.status!==200||res.original!==true||!fresh(res.at,after.now,15000)||res.at<s.now||res.body?.error||!Array.isArray(res.body?.search)||res.body.search.length>25){
     // A denied local reservation made no Torn call. Keep the real
     // budget deadline instead of adding an artificial minute to it.
     if(res?.reason==='API budget'){
      lastSearch=previousSearch;
      notice('API budget',after.now+res.retryAfterMs);
     }else notice(res?.reason||'Search failed');
     return false;
    }
    const blacklist=new Set(String(s.preferences?.outsideTargets?.blacklist??'').split(',').map(x=>x.trim()));
    const min=s.preferences?.outsideTargets?.minLevel??1;
    ids=[...new Set(res.body.search.filter(r=>id(r?.id)&&r.id!==s.actorId&&(r.faction_id===null||r.faction_id===0)&&Number.isSafeInteger(r.level)&&r.level>=min&&r.level<=100&&!blacklist.has(String(r.id))).map(r=>r.id))];
    tried=new Set();cacheChecked=false;pages++;
    const next=outsideNextCursor(res.body,s.mode==='chain-save'?'chain':s.mode);
    cursor=pages<5&&next&&next!==cursor?next:null;if(!cursor)pages=0;
   }
   if(!live())return false;
   if(savedId===undefined&&!ids.length){notice('No matches');return false;}
   step='Core lookup';
   // For a single saved ID, Core refresh already reads its cache first.
   // Avoid a second round trip on a miss. During local spacing allow only
   // a read, and keep multi-ID search and Chain Save on their original path.
   const direct=savedId!==undefined&&modeList.includes(s.mode)&&(!lastRefresh||s.now-lastRefresh>=10000);
   if(!direct&&(savedId!==undefined||!cacheChecked)){
    const checked=await client.read(savedId===undefined?ids:[savedId],failed);
    if(!live()||checked!==true){notice(live()?failure||'Invalid lookup':'Check location');return false;}
    if(savedId===undefined)cacheChecked=true;
    // Only a verified empty result can use the same gesture for one
    // candidate. Never fan out or retry a failed read in the background.
    if(!modeList.includes(s.mode))return true;
    const cached=client.snapshot?.()?.profiles?.rows?.[s.mode];
    if(!Array.isArray(cached)||cached.length)return true;
   }
   const afterRead=current();
   if(!live()||!afterRead)return false;
   if(lastRefresh&&afterRead.now-lastRefresh<10000)return wait(lastRefresh,10000);
   step='Core refresh';
   const target=savedId??ids.find(n=>!tried.has(n));if(!target)return false;
   lastRefresh=afterRead.now;
   const refreshed=await client.refresh(target,failed);
   if(!live()){notice('Check location');return false;}
   if(refreshed===true){if(savedId===undefined)tried.add(target);}
   else notice(failure||'Invalid refresh');
   return refreshed===true;
  }catch(e){
   notice([400,401,403,404,409,429,503].includes(e?.status)?'Core '+e.status:step+' failed');
   return false;
  }
  finally{if(busy===op)busy=null;}
 }
 return Object.freeze({find,close(){closed=true;owner=null;busy=null;ids=[];tried.clear();}});
}
return {createPersonalResults,rankSavedOpponents,createSavedOpponents,createCoreOutsideClient,projectCoreOutsideResponse,createCoreOutsideOpenBoundary,createCoreOutsideFinder};
 })();
 const part36=(()=>{
'use strict';
// Native host action adapter. It opens only the game's ordinary attack page
// after explicit controller verification. No automatic attack or finish action.
const {createAttackPreferencePolicy}=part4;
const {adaptExistingFS}=part18;
const {outsideTargetEligibility,outsideDifficulty,phaseWindow}=part1;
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
return {createNativeAttackActions};
 })();
 const part37=(()=>{
'use strict';
// Current visible Torn attack-page observation only. No requests, clicks,
// network interception, timers, cross-tab inspection or history inference.
const id=n=>Number.isSafeInteger(n)&&n>0&&n<=9999999999;
const origins=new Set(['https://www.torn.com','https://torn.com']);
const routeTarget=href=>{
 try{
  const u=new URL(href);
  if(!origins.has(u.origin)||u.username||u.password||u.hash||!['/page.php','/loader.php'].includes(u.pathname)||u.searchParams.getAll('sid').length!==1||u.searchParams.get('sid')!=='attack'||u.searchParams.getAll('user2ID').length!==1)return null;
  const raw=u.searchParams.get('user2ID');return /^[1-9][0-9]{0,9}$/.test(raw)&&id(Number(raw))?Number(raw):null;
 }catch{return null;}
};
// Only recognised ordinary Torn pages may offer manual navigation. A route
// is not combat evidence, and an attack root still present blocks this lane.
function ordinaryPage(href){
 try{
  const u=new URL(href);
  if(!origins.has(u.origin)||u.username||u.password||u.searchParams.has('user2ID'))return false;
  const sids=u.searchParams.getAll('sid');
  if(['/index.php','/factions.php','/gym.php','/profiles.php','/items.php','/travelagency.php','/education.php','/properties.php','/city.php','/messages.php','/events.php','/job.php','/companies.php'].includes(u.pathname))return sids.length===0;
  return ['/page.php','/loader.php'].includes(u.pathname)&&sids.length===1&&['crimes','gym','items','education','city','travel','factions'].includes(sids[0]);
 }catch{return false;}
}
const blank=reason=>({state:'unknown',reason});
function observeCombatPage({document,href,readStyle,actorId}={}){
 try{
  if(!id(actorId)||document?.visibilityState!=='visible'||document.hasFocus?.()!==true||typeof readStyle!=='function')return blank('not-focused');
  const target=routeTarget(href);
  if(!target||target===actorId)return {...blank('outside-attack-page'),...(ordinaryPage(href)&&document.querySelectorAll('#attack-root').length===0?{ordinary:true}:{})};
  const roots=document.querySelectorAll('#attack-root');
  if(roots.length!==1||roots[0].isConnected!==true)return blank('native-root-unavailable');
  const root=roots[0],nodes=root.querySelectorAll('button[class*="torn-btn"]');
  if(nodes.length>100)return blank('ambiguous-controls');
  const visible=n=>{
   if(n?.isConnected!==true||!root.contains(n)||n.closest('[hidden],[inert],[aria-hidden="true"],#factionstaxx-root,#factionstaxx-status-host,[data-fs-aa-owned]')||!n.getClientRects().length)return false;
   for(let el=n;el;el=el.parentElement){
    const css=readStyle(el);
    if(!css||css.display==='none'||css.visibility==='hidden'||css.visibility==='collapse'||css.opacity==='0')return false;
    if(el===root)break;
   }
   return true;
  };
  const label=n=>String(n.innerText??'').trim().replace(/\s+/g,' ').toUpperCase();
  const exposed=n=>{
   const r=n.getBoundingClientRect?.(),w=document.documentElement?.clientWidth,h=document.documentElement?.clientHeight;
   if(!r||!Number.isFinite(w)||!Number.isFinite(h)||r.width<=0||r.height<=0||r.right<=0||r.bottom<=0||r.left>=w||r.top>=h||typeof document.elementFromPoint!=='function')return false;
   const x=(Math.max(0,r.left)+Math.min(w,r.right))/2,y=(Math.max(0,r.top)+Math.min(h,r.bottom))/2;
   const top=document.elementFromPoint(x,y);return top===n||n.contains(top);
  };
  const controls=[...nodes].filter(visible).map(n=>({label:label(n),enabled:n.disabled!==true&&n.getAttribute('aria-disabled')!=='true',exposed:exposed(n)}));
  // A pending finish choice is still unsafe to leave. An explicit Escape
  // control is a positive fight indication even if native cooldown disables it.
  const blocking=controls.filter(r=>['ESCAPE','LEAVE','MUG','HOSPITALIZE','HOSPITALISE'].includes(r.label));
  // Require a unique visible terminal message and an official completed-log
  // link in the same result container. Never follow that link or retain its ID.
  // Candidate DOM contract: unsupported layouts remain unknown.
  const logLinks=[...root.querySelectorAll('a[href]')].filter(n=>{
   if(!visible(n)||!exposed(n)||!['VIEW LOG','VIEW ATTACK LOG','ATTACK LOG'].includes(label(n)))return false;
   try{
    const u=new URL(n.getAttribute('href'),href);
    return origins.has(u.origin)&&!u.username&&!u.password&&!u.hash&&['/loader.php','/page.php'].includes(u.pathname)&&u.searchParams.getAll('sid').length===1&&u.searchParams.get('sid')==='attackLog'&&u.searchParams.getAll('ID').length===1&&/^[a-f0-9]{32}$/i.test(u.searchParams.get('ID'))&&[...u.searchParams.keys()].every(k=>['sid','ID'].includes(k));
   }catch{return false;}
  });
  const terminal=logLinks.length===1&&visible(logLinks[0].parentElement)&&
   /^THE FIGHT IS OVER[.!]? (?:VIEW LOG|VIEW ATTACK LOG|ATTACK LOG)$/.test(label(logLinks[0].parentElement));
  if(blocking.length)return {state:'active',targetId:target,marker:'native-active-confirmed',reason:'fight-or-finish-pending',...(terminal?{terminalPresent:true}:{})};
  const starts=controls.filter(r=>r.label==='START FIGHT');
  const ambiguous=controls.some(r=>['JOIN FIGHT','CONTINUE','ATTACK AGAIN','RELOAD','FIGHT','ATTACK'].includes(r.label));
  if(terminal){
   if(starts.length||controls.some(r=>['JOIN FIGHT','CONTINUE','RELOAD','FIGHT','ATTACK'].includes(r.label)))return blank('ambiguous-controls');
   return {state:'finished',targetId:target,marker:'native-finished-confirmed',reason:'native-terminal-confirmed'};
  }
  // The Start Fight control is positive preflight evidence for this attack
  // page, not a statement about other tabs or account-wide active combat.
  if(starts.length===1&&starts[0].enabled&&starts[0].exposed&&!ambiguous)return {state:'idle',marker:'native-idle-confirmed',reason:'current-page-preflight'};
  if(starts.length>1||ambiguous)return blank('ambiguous-controls');
  // The visible energy refusal permits another manual page link only.
  // It proves neither a completed fight nor an idle combat session.
  if(!controls.length&&!logLinks.length&&/YOU DO NOT HAVE ENOUGH ENERGY/.test(label(root))){
   const messages=[...root.querySelectorAll('div,span,p,strong,h2,h3,h4')].filter(n=>
    /^YOU DO NOT HAVE ENOUGH ENERGY[.!]?$/.test(label(n))&&visible(n)&&exposed(n));
   if(messages.length&&messages.every(n=>n.contains(messages.at(-1))))
    return {...blank('energy-refused'),navigationOnly:true};
  }
  // Do not infer completion from disappeared buttons, elapsed time, a prior
  // log or a missing attack root.
  return blank('native-state-unconfirmed');
 }catch{return blank('native-state-unconfirmed');}
}
const same=(a,b)=>!!a&&!!b&&['actorId','epoch','pageToken','auth','warId'].every(k=>a[k]===b[k])&&b.foreground===true;
function createCombatPageSampler({current,capture,record,readPage,onFinished}={}){
 if([current,capture,record,readPage].some(f=>typeof f!=='function'))throw TypeError('Combat observation dependencies required');
 let last=null,closed=false;
 function sample(){
  if(closed)return null;
  try{
   const before=current();if(!before||before.foreground!==true){last=null;return null;}
   const ticket=capture();if(!ticket){last=null;return null;}
   const s=current();if(!same(before,s)){last=null;return null;}
   const result=readPage(s.actorId),after=current();
   if(!same(s,after)||!Number.isSafeInteger(after.now)||after.now<s.now){last=null;return null;}
   const safeReasons=['not-focused','outside-attack-page','native-root-unavailable','ambiguous-controls','fight-or-finish-pending','current-page-preflight','native-terminal-confirmed','native-state-unconfirmed'];
   const recognized=safeReasons.includes(result?.reason),marker=result?.state==='idle'&&result.reason==='current-page-preflight'&&result.marker==='native-idle-confirmed'||result?.state==='active'&&result.reason==='fight-or-finish-pending'&&result.marker==='native-active-confirmed'&&id(result.targetId)&&result.targetId!==s.actorId||result?.state==='finished'&&result.reason==='native-terminal-confirmed'&&result.marker==='native-finished-confirmed'&&id(result.targetId)&&result.targetId!==s.actorId;
   const followsFight=result?.state!=='finished'||last&&same(last.scope,after)&&last.targetId===result.targetId&&after.now>=last.scope.now&&after.now-last.scope.now<=5000&&last.terminalPresent!==true&&['active','finished'].includes(last.state);
   const state=recognized&&marker&&followsFight?result.state:'unknown';
   const input={actorId:s.actorId,pageToken:s.pageToken,at:after.now,source:'explicit-native-combat-state',state,...(state==='idle'?{marker:result.marker}:['active','finished'].includes(state)?{marker:result.marker,targetId:result.targetId}:{})};
   const accepted=record('combat',ticket,input); // Unknown withdraws previous evidence.
   const justFinished=accepted===true&&state==='finished'&&last?.state==='active';
   last={scope:{...after},state,terminalPresent:result?.terminalPresent===true,targetId:state==='active'||state==='finished'?result.targetId:null,reason:recognized&&followsFight?result.reason:'native-state-unconfirmed',ordinary:state==='unknown'&&result.reason==='outside-attack-page'&&result.ordinary===true};
   if(justFinished)try{onFinished?.(after,result.targetId);}catch{}
   return last.reason;
  }catch{last=null;return null;}
 }
 function status(){try{const s=current();return last&&same(last.scope,s)&&s.now>=last.scope.now&&s.now-last.scope.now<=5000?last.reason:null;}catch{return null;}}
 return Object.freeze({sample,status,navigationAvailable:()=>status()==='outside-attack-page'&&last?.ordinary===true,close(){closed=true;last=null;}});
}
return {observeCombatPage,createCombatPageSampler,routeTarget,ordinaryPage};
 })();
 const part38=(()=>{
'use strict';
const {retaliationHaptic}=part6;
// Advisory page links only. Keep FF, settings and tab history private to the viewer.
const id=n=>Number.isSafeInteger(n)&&n>0&&n<=9999999999;
const fresh=(t,n,ms)=>Number.isSafeInteger(t)&&t>0&&t<=n&&n-t<ms;
const choices={efficiency:['On','Off'],wins:['On','Off'],strategy:['Balanced','Easy','Respect'],activity:['Online first','Offline first','Any activity'],lead:[10,5,15,30,0],overflow:['Auto','Off'],spread:['On','Off'],hospital:['Off','On']};
const modes=['war','chain','mug'];
// Respect is already the member's mean per recorded attempt. Multiplying
// by the win probability again would penalise unsuccessful attempts twice.
function estimateWar(t,summary,tips){
 const count=t.wins+t.losses;
 const past=count<3?tips?.matchup?.(t.id):null;
 const wins=past?.wins??t.wins,losses=past?.losses??t.losses,n=wins+losses;
 const chance=Number.isSafeInteger(n)&&n>=3?Math.min(99,Math.max(1,Math.round(100*(wins+1)/(n+2)))):null;
 const complete=Number.isSafeInteger(summary?.attempts)&&summary.attempts>=count&&summary.measured===summary.attempts;
 const history=tips?.respect?.(t.id);
 const respect=complete&&count>=3&&Number.isFinite(t.respect)&&t.respect>=0?t.respect:
  Number.isFinite(history)&&history>=0?history:null;
 return {chance,wins,losses,past:!!past,respect};
}
function eligibility(t,f,s,excluded){
 if(excluded.has(t.id))return 'Excluded';
 if(!Number.isFinite(f?.ff)||!fresh(f.at,s.now,86400000)||!fresh(f.updatedAt,s.now,2419200000)||f.updatedAt>f.at)return 'FF unconfirmed';
 const p=s.preferences.modes.war,low=p.minFF,high=s.maxFF??(low>=2?p.maxFF:2);
 const proven=t.wins>0||t.priorWin===true;
 if(f.ff<low||f.ff>3||f.ff>high&&!(low<2&&s.maxFF==null&&proven)||f.ff>2&&!proven&&!p.allowHard)return 'Outside FF range';
 if((s.tips?.previous(t.id)||t.losses>0||t.previousLoss)&&!p.allowRecentLoss)return 'Previous loss';
 if(t.until&&(!Number.isSafeInteger(t.until)||t.until<=s.now))return 'Release unconfirmed';
 return '';
}
function rankWar(rows,ff,s,config,blocked){
 const ready=[],soon=[];
 const excluded=new Set(String(s.preferences.outsideTargets?.blacklist||'').split(',').map(Number));
 for(const t of rows){
  if(!id(t.id)||t.id===s.actorId||blocked.has(t.id))continue;
  const f=ff.get(t.id);
  if(eligibility(t,f,s,excluded))continue;
  const proven=t.wins>0||t.priorWin===true;
  const recentLoss=s.tips?.lost(t.id)===true;
  const preference=config.activity==='Any activity'?0:Number((config.activity==='Online first')===t.online);
  const reliability=(t.wins+1)/(t.wins+t.losses+2);
  const yieldValue=Number.isFinite(t.respect)?Math.min(5,t.respect):f.ff;
  const score=config.strategy==='Easy'?-f.ff:config.strategy==='Respect'?yieldValue:
   2*reliability+Number(proven)*0.4+yieldValue*0.35-Math.max(0,f.ff-1.6)*0.8+Math.min(t.hits,3)*0.1;
  const finish=t.hits>=2||t.online&&t.hits>0||s.order==='suppression'?'Hospitalise':
   !t.online&&!t.hits&&config.strategy!=='Respect'&&!['push','chain'].includes(s.order)?'Mug':'Leave';
  const estimate=estimateWar(t,s.summary,s.tips);
  // Only direct results can mark a win. Similar FF samples are forecasts.
  const regular=!t.losses&&s.tips?.regular?.(t.id,f.ff)===true;
  const beaten=regular||proven||estimate.wins>0||s.tips?.matchup?.(t.id)?.wins>0;
  if(estimate.chance===null){
   const peers=s.tips?.similar?.(t.id,f.ff,ff);
   if(peers)Object.assign(estimate,{...peers,viaFF:true});
  }
  const total=Number.isFinite(f.total)&&f.total>0?f.total:null;
  const perEnergy=estimate.respect===null?null:estimate.respect/25;
  (t.until?soon:ready).push({...t,beaten,regular,recentLoss,ff:f.ff,total,perEnergy,preference,score,finish,estimate});
 }
 // In a coordinated pool, a repeat hitter who is neither this member's
 // first choice nor their reserve can be handled by another teammate.
 // This is a ranking preference, never proof that anyone has claimed them.
 const spread=config.spread==='On'&&config.overflow==='Auto'&&config.strategy==='Balanced'&&
  config.activity==='Online first'&&s.order!=='suppression'&&
  rows.some(t=>t.online&&t.firstChoice===true)&&rows.some(t=>t.online&&t.reserveChoice===true)&&
  !ready.some(t=>t.assigned||t.allocated);
 const priority=t=>t.hits>=2&&(!spread||!t.online||t.firstChoice===true||t.reserveChoice===true||!!t.until);
 // Prefer the assigned starting point and its local backup in a busy pool.
 // A blocked or unsuitable first choice falls back to personal scores.
 let useReserve=false;
 function preferred(t){
  // When the shared online slot is likely contested, fall back to the
  // member-specific distribution if the reserve is also unavailable.
  if(useReserve&&t.online&&!t.until)return t.reserveChoice===true?2:Number(!!t.preferred);
  return config.strategy==='Balanced'&&config.activity!=='Any activity'&&typeof t.firstChoice==='boolean'?
   (t.firstChoice?2:t.reserveChoice===true?1:0):Number(!!t.preferred);
 }
 // Auto moves one eligible, uncontested offline opponent up only under
 // estimated pressure. Keep explicit orders, allocations and repeat threats.
 if(config.overflow==='Auto'&&config.activity==='Online first'&&config.strategy==='Balanced'&&
    ready.some(t=>t.online)&&!ready.some(t=>t.assigned||t.allocated||t.online&&priority(t))){
  const spare=ready.find(t=>!t.online&&t.firstChoice===true&&t.overflow===true);
  if(spare){spare.preference=2;spare.fallback=true;}
  // An overflow member shares their first online slot with a teammate.
  // If the offline pick was filtered, try the existing online reserve.
  else useReserve=rows.some(t=>!t.online&&t.firstChoice===true&&t.overflow===true);
 }
 const winRank=t=>config.wins==='On'&&config.strategy==='Balanced'?(t.estimate.chance??-1):0;
 // Respect is already averaged over attempts, including zeroes. Leave
 // unmeasured players eligible and respect explicit assignments and Easy.
 const efficiency=t=>config.strategy==='Respect'||config.strategy==='Balanced'&&config.efficiency==='On'?
  (t.perEnergy===null?0:t.perEnergy===0?-1:t.perEnergy):0;
 const compare=(a,b)=>Number(!!b.assigned)-Number(!!a.assigned)||Number(a.recentLoss)-Number(b.recentLoss)||
  efficiency(b)-efficiency(a)||winRank(b)-winRank(a)||b.preference-a.preference||
  Number(priority(b))-Number(priority(a))||(priority(b)&&priority(a)?b.hits-a.hits:0)||
  Number(!!b.allocated)-Number(!!a.allocated)||Number(preferred(b))-Number(preferred(a))||b.score-a.score||a.id-b.id;
 ready.sort(compare);soon.sort((a,b)=>a.until-b.until||compare(a,b));
 return {ready,soon};
}
function createWarQueue({results,current,io,request,readFF,prepare,verify,offer,openPage,page,refresh,readSkips=()=>[]}){
 // A display-only snapshot can survive a short budget wait or a renewed
 // admission in the same tab. It never populates ready, target or proof.
 const memory=io?.memory||{};
 const scopeKeys=['actorId','auth','connectionEpoch','consentEpoch','pageToken','warId','opponentId','kickoff','preview','revision'];
 function remember(s,ff,rows,observed){
  if(!rows.length){memory.previous=null;return;}
  memory.previous={scope:Object.fromEntries(scopeKeys.map(k=>[k,s[k]])),key:ff.cacheScope,epoch:ff.combatEpoch,observed,
   rows:rows.slice(0,3).map(({id,name,ff})=>({id,name,ff}))};
 }
 function lastSeen(s,base,wait){
  const saved=memory.previous;
  if(!saved||!wait)return base;
  const f=readFF();
  if(!f?.enabled||!f.consent||f.cacheScope!==saved.key||f.combatEpoch!==saved.epoch||
     !fresh(saved.observed,s.now,180000)||!scopeKeys.every(k=>saved.scope[k]===s[k])){
   memory.previous=null;return base;
  }
  return {...base,safe:false,previous:saved.rows,age:Math.floor((s.now-saved.observed)/1000)};
 }
 let viewerWait=null,rosterWait=null;
 function waiting(wait,now){
  if(!wait||wait.until<=now)return '';
  return wait.label+' '+Math.ceil((wait.until-now)/1000)+'s';
 }
 let backup=null,cursor=null,lastChecked=null,hospitalWatch=null,shown=null,changed=null;
 let muted=new Set(),owner=null,board=null,nextRead=0,op=null,config={},mode,trail=[],proof=null,ffDue=0,error='',lastOpen=0;
 const get=(key,tab=false)=>{try{return io.read(key,tab);}catch{return null;}};
 const set=(key,value,tab=false)=>{try{io.write(key,value,tab);}catch{}};
 const slot=(s,kind)=>'fs-aa-war-'+kind+'-'+s.actorId;
 function sync(){
  const s=current();
  if(!s||!id(s.warId)||!id(s.opponentId)||!fresh(s.warAt,s.now,s.preview?360000:600000)||
     s.preview&&(!Number.isSafeInteger(s.kickoff)||s.kickoff<=s.now))return null;
  if(!owner||['actorId','warId','opponentId','auth','epoch','revision','preview','kickoff','pageToken'].some(k=>owner[k]!==s[k])){
   owner={...s};viewerWait=rosterWait=null;backup=cursor=shown=changed=lastChecked=hospitalWatch=null;nextRead=ffDue=lastOpen=0;board=op=proof=null;error='';
   const local=get(slot(s,'settings'))||{},saved=get(slot(s,'mode')),last=get(slot(s,'trail'),true);
   const hidden=get(slot(s,'hidden'));
   muted=new Set(hidden?.war===s.warId&&Array.isArray(hidden.ids)?hidden.ids.filter(id).slice(0,250):[]);
   mode=!s.preview&&saved?.war===s.warId&&modes.includes(saved.mode)?saved.mode:'war';
   config=Object.fromEntries(Object.entries(choices).map(([k,v])=>[k,v.includes(local[k])?local[k]:v[0]]));
   trail=!s.preview&&last?.war===s.warId&&Array.isArray(last.rows)?last.rows.slice(-25):[];
   // A stored opponent never supplies a target or authorises a reservation.
  }
  return s;
 }
 function update(key,value){
  const s=sync();if(!s)return false;
  backup=shown=changed=null;memory.previous=null;
  if(s.preview){
   if(key==='cycle'){
    const v=view(s.actorId,value?.skips);
    if(value?.war!==s.warId||v?.target?.id!==value?.target||v.ready.length<2)return false;
    cursor=v.ready[1].id;return true;
   }
   if(!['strategy','activity','wins','hospital','efficiency'].includes(key))return false;
   cursor=null;
  }
  if(key==='hide'||key==='restore'){
   if(mode!=='war'||value?.war!==s.warId)return false;
   if(key==='hide'){
    if(!id(value.target)||view(s.actorId,value.skips).target?.id!==value.target)return false;
    muted.add(value.target);
   }else muted.clear();
   set(slot(s,'hidden'),{war:s.warId,ids:[...muted]});return true;
  }
  if(key==='mode'){
   if(!modes.includes(value))return false;
   hospitalWatch=null;mode=value;set(slot(s,'mode'),{war:s.warId,mode});nextRead=0;
  }else{
   if(!Object.hasOwn(choices,key))return false;
   if(key==='hospital')hospitalWatch=null;
   const values=choices[key];config={...config,[key]:values[(values.indexOf(config[key])+1)%values.length]};
   if(!s.preview)set(slot(s,'settings'),config);
   else if(key==='hospital'||key==='wins'||key==='efficiency')set(slot(s,'settings'),{...get(slot(s,'settings')),[key]:config[key]});
  }
  return true;
 }
 const live=(s,token)=>{const a=sync();return !!a&&owner===token&&s.pageToken===a.pageToken;};
 const send=(s,action,fields,ok)=>request('attack-outside-targets','POST',s.auth,{version:1,action,warId:s.warId,...fields},ok);
 function valid(b,s){
  return !!s&&b?.version===1&&b.actorId===s.actorId&&b.warId===s.warId&&b.opponentId===s.opponentId&&
   fresh(b.at,s.now,s.preview?90000:60000)&&fresh(b.observed,s.now,s.preview?120000:360000)&&Array.isArray(b.rows)&&b.rows.length<=250&&
   b.rows.every(r=>id(r?.id)&&r.id!==s.actorId&&typeof r.name==='string'&&typeof r.online==='boolean'&&
    [r.hits,r.wins,r.losses,r.until].every(n=>Number.isSafeInteger(n)&&n>=0))&&new Set(b.rows.map(r=>r.id)).size===b.rows.length;
 }
 function held(s){
  const target=page().target;
  const item=trail.findLast(r=>r?.id===target&&fresh(r.at,s.now,30000));
  return item&&/^[a-f0-9]{32}$/.test(item.ticket)?item:null;
 }
 function finish(s){
  const item=held(s);
  if(!item||item.done||page().state!=='finished')return;
  item.done=true;
  const token=owner;
  void send(s,'war-finish',{target:item.id,ticket:item.ticket},()=>live(s,token)).catch(()=>{});
  nextRead=0;
 }
 // The first successful snapshot sets a silent baseline. Later alerts require
 // current eligibility, a focused page and durable deduplication before vibration.
 function checkRetal(s){
  if(mode!=='war'||!valid(board,s)||lastChecked===board.at)return;
  const baseline=lastChecked===null||s.now-lastChecked>60000;
  const r=view(s.actorId,readSkips())?.retal;
  lastChecked=board.at;
  if(!r)return;
  const key=slot(s,'buzz'),actorId=s.actorId,targetId=r.id;
  const opportunity={id:[s.warId,targetId,r.retaliationUntil].join('-'),actorId,targetId,verified:true,at:board.at,until:r.retaliationUntil};
  const previous=io.read(key);
  if(previous?.seen?.some(v=>v?.id===opportunity.id))return;
  const {state,effect}=retaliationHaptic({now:s.now,actor:{id:actorId,authorized:true,authorizationAt:s.authorizationAt},
   opportunity,preferences:s.preferences,baseline,previous,limits:{authorizationMs:60000,retaliationMs:60000},
   view:{state:'ready',queueMode:'retaliation',icon:'hospital',targetId},capability:{foreground:s.foreground,vibration:typeof io.vibrate==='function'}});
  if(!state?.seen.some(e=>e.id===opportunity.id))return;
  io.write(key,state);
  if(effect&&live(s,owner)&&io.read(key)?.seen?.some(e=>e.id===opportunity.id))io.vibrate(effect.pattern);
 }
 // A timer alone never proves a discharge. Compare two authenticated,
 // focused snapshots and require the opponent to pass all current filters.
 function checkHospital(s){
  if(mode!=='war'||config.hospital!=='On'||!s?.foreground||!fresh(s.authorizationAt,s.now,60000)||
     !valid(board,s)||!fresh(board.observed,s.now,120000)||typeof io.vibrate!=='function'){
   hospitalWatch=null;return;
  }
  if(hospitalWatch?.at===board.at)return;
  const previous=hospitalWatch,v=view(s.actorId,readSkips());
  hospitalWatch={at:board.at,observed:board.observed,scope:proof?.scope,page:s.pageToken,
   waiting:new Map(v.soon.map(t=>[t.id,t.until]))};
  if(!previous|| !fresh(previous.at,s.now,s.preview?90000:60000)||previous.page!==s.pageToken||previous.scope!==proof?.scope||
     previous.observed>board.observed||!(s.preview?v.canVisit:v.safe))return;
  // A stale hospital row can disappear at its deadline before the next
  // roster observation. Keep that watch briefly, never infer availability.
  for(const [target,until] of previous.waiting){
   if(!hospitalWatch.waiting.has(target)&&!v.ready.some(t=>t.id===target)&&
      s.now>=until&&s.now-until<45000&&board.observed<=until)hospitalWatch.waiting.set(target,until);
  }
  if(previous.observed===board.observed)return;
  const opened=v.ready.filter(t=>previous.waiting.has(t.id)).map(t=>t.id+'-'+previous.waiting.get(t.id));
  if(!opened.length)return;
  const key=slot(s,'releases'),old=io.read(key);
  const seen=old?.war===s.warId&&Array.isArray(old.seen)?old.seen:[];
  if(opened.every(n=>seen.includes(n)))return;
  const token=owner;
  io.write(key,{war:s.warId,seen:[...new Set([...seen,...opened])].slice(-250)});
  const saved=io.read(key);
  if(saved?.war===s.warId&&opened.every(n=>saved.seen.includes(n))&&live(s,token))io.vibrate([85]);
 }
 let finishedPage=null;
 async function tick(){
  const s=sync();if(!s){hospitalWatch=null;return;}
  if(!s.preview)finish(s);
  if(op||mode!=='war')return;
  // Refresh once per confirmed finish on the next foreground tick. Keep
  // the usable backup while the budgeted read runs. Respect retry windows.
  const info=page();
  const finished=info.state==='finished'&&id(info.target)?s.pageToken+':'+info.target:null;
  if(info.state==='active'||info.state==='idle')finishedPage=null;
  const afterFight=!!finished&&finished!==finishedPage&&!waiting(rosterWait,s.now)&&!error;
  if(afterFight){finishedPage=finished;nextRead=0;}
  const token=owner,job={};op=job;
  const ok=()=>live(s,token)&&op===job&&mode==='war';
  try{
   if(s.now>=nextRead){
    nextRead=s.now+(s.preview?60000:15000);
    if(s.preview&&!prepare(s.actorId)){error='Check FFScouter';nextRead=s.now+5000;return;}
    const b=s.preview?await io.preview(s,ok,false,afterFight):await send(s,'war-board',{},ok);
    if(!ok())return;
    if(!valid(b,sync()))throw Error('Board unavailable');
    if(memory.previous){
     // Drop withdrawn, hospitalised or reserved players on the next board.
     const present=new Set(b.rows.filter(r=>!r.until).map(r=>r.id));
     memory.previous.rows=memory.previous.rows.filter(t=>present.has(t.id));
     if(!memory.previous.rows.length)memory.previous=null;
    }
    // Reusing a prepared roster must not restart its refresh window.
    if(s.preview)nextRead=Math.min(nextRead,b.at+60000,b.observed+90000);
    board=b;rosterWait=null;error='';refresh();
   }
   if(!board?.rows.length||s.now<ffDue||s.preview&&!valid(board,sync()))return;
   ffDue=s.now+30000;
   if(!prepare(s.actorId)) {error='Check FFScouter';return;}
   const f=readFF();
   if(!f?.cacheScope||!f.enabled||!f.consent){error='Check FFScouter';return;}
   const same=()=>ok()&&readFF()?.cacheScope===f.cacheScope;
   viewerWait=null;
   const at=await verify(same,(message,until)=>{
    if(!same())return;
    error=message;
    // Use the shared governor's actual deadline. A board refresh must
    // neither cancel the wait nor postpone verification by another 30s.
    if(['API budget','Torn limit'].includes(message)&&Number.isSafeInteger(until)&&until>s.now){
     ffDue=until;
     viewerWait={label:message==='API budget'?'Retry in':'Torn limit',until};
    }
   },true);
   if(!same())return;
   if(!at){proof=null;if(!viewerWait)memory.previous=null;return;}
   proof={at,scope:f.cacheScope};error='';
   if(!f.busy&&s.now>=f.cooldownUntil){
    ffDue=s.now+60000;
    await offer({actorId:s.actorId,ids:board.rows.map(t=>t.id),key:f.key,cacheScope:f.cacheScope,combatEpoch:f.combatEpoch,live:same});
   }else ffDue=Math.max(s.now+2000,f.cooldownUntil);
  }catch(e){
   if(ok()){
    if([401,403,409].includes(e?.status)){board=null;memory.previous=null;}
    error=e?.status===429?'Retrying later':s.preview?'Roster unavailable':'Checking war';
    nextRead=s.now+30000;
    if((e?.status===429||s.preview&&(typeof e?.cooldownActive==='boolean'||[5,14].includes(e?.apiCode)))){
     const delay=Number.isFinite(e.retryDelayMs)&&e.retryDelayMs>0?e.retryDelayMs:30000;
     nextRead=sync().now+Math.max(1000,Math.ceil(delay));
     rosterWait={label:e.cooldownActive===false?'Roster in':s.preview?'Torn limit':'Retry in',until:nextRead};
    }
   }
  }finally{
   if(op===job){
    op=null;
    if(live(s,token)){
     refresh();
     if(!s.preview){
      try{checkRetal(sync());}catch{}
     }
     try{checkHospital(sync());}catch{}
    }
   }
  }
 }
 function view(actor,skips=[]){
  const s=sync();if(!s||actor!==s.actorId)return null;
  const info=page(),active=info.state==='active',safe=info.ordinary||info.state==='unknown'&&info.navigationOnly===true&&info.reason==='energy-refused'||['idle','finished'].includes(info.state);
  const warning=(valid(board,s)&&board.order)||s.order;
  const wait=waiting(rosterWait,s.now)||waiting(viewerWait,s.now);
  const base={mode,config,hidden:muted.size,summary:valid(board,s)?board.summary:null,war:s.warId,warning:['hold','stack','travel','turtle'].includes(warning)?warning.toUpperCase():'',
   current:info.state==='finished'?null:trail.findLast(r=>r?.id===info.target&&fresh(r.at,s.now,600000)&&['Hospitalise','Mug','Leave'].includes(r.finish))?.finish,ready:[],soon:[],safe:!!safe,active,reason:wait||error||'Checking war'};
  if(mode!=='war')return base;
  if(s.preview){
   Object.assign(base,{preview:true,opponentId:s.opponentId,safe:false,warning:'',current:null,
    reason:wait||error||'Checking roster',total:valid(board,s)?board.total:null});
   if(!valid(board,s))return lastSeen(s,base,wait);
  }
  if(wait)return lastSeen(s,base,wait);
  const watching=info.state==='idle'&&base.current&&id(info.target);
  if(!valid(board,s)){
   if(watching&&(board||error))base.risk='#'+info.target+' \u00b7 War data unavailable';
   return base;
  }
  // Reconcile on the destination page even when navigation discarded the POST
  // response. A missing row or generic 409 alone never means 'teammate'.
  const visible=new Set(board.rows.map(t=>t.id)),reserved=new Set();
  base.reservations=[];
  if(Array.isArray(board.claimed)&&board.claimed.length<=250)for(const r of board.claimed){
   if(!id(r?.id)||visible.has(r.id)||reserved.has(r.id)||!Number.isSafeInteger(r.until)||
      r.until<=s.now||r.until>board.at+30000)continue;
   reserved.add(r.id);
   base.reservations.push({id:r.id,seconds:Math.ceil((r.until-s.now)/1000)});
  }
  base.reservations.sort((a,b)=>a.seconds-b.seconds||a.id-b.id);
  const claim=info.state==='idle'&&base.reservations.find(t=>t.id===info.target);
  if(claim){base.contested=claim.id;base.claimSeconds=claim.seconds;}
  const f=readFF();
  if(s.preview&&!board.rows.length)return {...base,reason:'None available'};
  if(!proof||!f?.enabled||!f.consent||proof.scope!==f.cacheScope||!fresh(proof.at,s.now,300000)||!(f.rows instanceof Map))
   return {...base,...(watching&&!claim&&(proof||error)?{risk:'#'+info.target+' \u00b7 FF unconfirmed'}:{}),reason:wait||error||(!board.rows.length?'No opponents':'Checking FF')};
  const range=s.preferences.modes.war;
  const ceiling=s.maxFF??(range.minFF>=2?range.maxFF:2);
  base.ffRange=range.minFF===ceiling?'FF '+ceiling.toFixed(2)+' only':'FF '+range.minFF.toFixed(2)+'\u2013'+ceiling.toFixed(2);
  const blocked=new Set([info.target,...muted]);
  for(const r of trail)if(fresh(r?.at,s.now,60000))blocked.add(r.id);
  for(const r of skips)if(r.actorId===actor&&r.mode==='war'&&r.until>s.now)blocked.add(r.targetId);
  const tips=results?.policy(actor,s.now);
  const scoped={...s,tips,order:warning,summary:board.summary};
  const {ready,soon}=rankWar(board.rows,f.rows,scoped,config,blocked);
  if(s.preview){
   // Rotate only the displayed list. No claims, notifications, live leases or persisted skips.
   const offset=ready.findIndex(t=>t.id===cursor);
   if(offset>0)ready.push(...ready.splice(0,offset));
  }
  // Hold only an ID across the fight boundary. A fresh ranking must still
  // contain the opponent before they can be displayed or opened.
  if(!id(info.target)||!active&&info.state!=='finished'||backup&&backup.fight!==info.target)backup=null;
  if(backup){
   const index=ready.findIndex(t=>t.id===backup.id);
   if(index<0)backup=null;
   else if(index>0)ready.unshift(...ready.splice(index,1));
  }
  if(safe&&!active&&ready.length&&io.departure){
   // The current page and temporary rotation are gone after navigation.
   // Reproject only the inert name. The next document decides eligibility.
   const following=s.preview&&(id(info.target)||cursor)?
    rankWar(board.rows,f.rows,scoped,config,new Set([ready[0].id])).ready[0]:ready[1];
   io.departure(s,ready[0],following);
  }
  if(active&&id(info.target)&&ready.length)backup={fight:info.target,id:ready[0].id};
  if(s.preview){
   remember(s,f,ready,board.observed);
   const seconds=soon.length?Math.ceil((soon[0].until-s.now)/1000):0;
   // Chain or Mug may have just used this member's shared FF batch.
   const missing=board.rows.some(t=>!f.rows.has(t.id));
   const retry=missing&&f.cooldownUntil>s.now?Math.ceil((f.cooldownUntil-s.now)/1000):0;
   return {...base,ready,soon,seconds,prepared:active?ready[0]:null,target:ready[0],retry,kickoff:s.kickoff,canVisit:!!safe&&!active&&ready.length>0,reason:error||(retry?'FF in '+retry+'s':
    missing?'FF pending':soon.length?'In hospital':'No FF match')};
  }
  // Explain a lost suggestion only from this verified snapshot. A missing
  // row is ambiguous, and a stale hospital deadline cannot prove recovery.
  function risk(target){
   if(reserved.has(target))return 'Reserved by teammate';
   const t=board.rows.find(r=>r.id===target);
   if(!t)return 'No longer listed';
   if(t.until>s.now)return 'In hospital';
   return eligibility(t,f.rows.get(target),scoped,new Set(String(s.preferences.outsideTargets?.blacklist||'').split(',').map(Number)));
  }
  if(watching&&!claim){
   const reason=risk(info.target);
   if(reason)base.risk='#'+info.target+' \u00b7 '+reason;
  }
  if(info.ordinary){
   if(shown&&shown!==ready[0]?.id&&!blocked.has(shown)&&risk(shown))changed={id:shown,at:s.now};
   shown=ready[0]?.id;
   if(changed){
    const reason=risk(changed.id);
    if(!fresh(changed.at,s.now,8000)||!reason||blocked.has(changed.id))changed=null;
    else base.risk='#'+changed.id+' \u00b7 '+reason;
   }
  }else shown=changed=null;
  // Retal is a separate, expiring manual option. Never switch the main button.
  const rp=s.preferences.modes.retaliation;
  const retal=rp&&safe&&fresh(board.observed,s.now,120000)?ready.filter(t=>
   Number.isSafeInteger(t.retaliationUntil)&&s.now<t.retaliationUntil&&t.retaliationUntil<=board.at+300000&&
   t.ff>=rp.minFF&&t.ff<=rp.maxFF&&(t.ff<=2||rp.allowHard)&&
   (!(tips?.previous(t.id)||t.losses||t.previousLoss)||rp.allowRecentLoss)&&
   !skips.some(r=>r.actorId===actor&&r.mode==='retaliation'&&r.targetId===t.id&&r.until>s.now)
  ).sort((a,b)=>a.retaliationUntil-b.retaliationUntil||a.ff-b.ff)[0]:null;
  const seconds=soon.length?Math.ceil((soon[0].until-s.now)/1000):0;
  const early=!claim&&seconds&&seconds<=config.lead?soon[0]:null;
  const releases=soon.filter(t=>t.until-s.now<=30000).map(t=>({id:t.id,name:t.name,ff:t.ff,seconds:Math.ceil((t.until-s.now)/1000)}));
  // Keep a ready replacement visible during combat, even after a stalled
  // reservation. No early link, lease, navigation or hidden page load here.
  const prepared=active&&ready.length?ready[0]:null;
  remember(s,f,ready,board.observed);
  return {...base,prepared,ready,soon,seconds,early,releases,retal:retal?{...retal,remaining:Math.ceil((retal.retaliationUntil-s.now)/1000)}:null,target:ready[0]||(claim||watching&&base.risk?null:early),reason:error||(!board.rows.length?'No opponents':board.rows.every(t=>muted.has(t.id))?'All hidden':!board.rows.some(t=>f.rows.has(t.id))?'FF pending':range.minFF===ceiling?base.ffRange:'No FF match')};
 }
 // Before kickoff a manual tap only navigates. Re-rank against the current
 // match and selected row, without creating a live claim or a fight record.
 function visitMatched(actor,target,skips,war,opponent,kickoff,slot){
  if(!id(target)||!Number.isSafeInteger(slot)||slot<0||slot>=250)return false;
  const v=view(actor,skips),token=owner,s=sync();
  if(!s?.preview||owner!==token||!v?.preview||!v.canVisit||s.warId!==war||s.opponentId!==opponent||
     s.kickoff!==kickoff||v.ready[slot]?.id!==target||s.now-lastOpen<1500)return false;
  if(!openPage(target,actor))return false;
  backup=null;lastOpen=s.now;
  return true;
 }
 function open(actor,target,skips,war,early=false,retaliation=false){
  const v=view(actor,skips),s=sync(),pick=retaliation?v?.retal:early?v?.early:v?.target;
  if(!s||s.preview||!v?.safe||s.warId!==war||mode!=='war'||!id(target)||pick?.id!==target||s.now-lastOpen<1500)return false;
  const token=owner;
  // Dispatch the browser navigation first. Never await the claim or retry a click.
  if(!openPage(target,actor))return false;
  backup=shown=changed=null;lastOpen=s.now;
  const item={id:target,at:s.now,finish:retaliation?'Hospitalise':pick.finish};
  try{item.ticket=io.ticket();}catch{}
  trail=[...trail.slice(-24),item];set(slot(s,'trail'),{war:s.warId,rows:trail},true);
  if(item.ticket)try{void send(s,'war-pick',{target,ticket:item.ticket},()=>live(s,token)).catch(e=>{
   if(e?.status===409&&live(s,token)&&trail.at(-1)===item)nextRead=0;
  });}catch{}
  return true;
 }
 return {view,tick,open,visitMatched,update,mode:()=>sync()?mode:null};
}
return {rankWar,createWarQueue,estimateWar};
 })();
 const part39=(()=>{
'use strict';
// Browser composition root. Construction alone does not register or activate.
const {createAttackShellBinding}=part23;
const {createAttackRegistryEntry}=part24;
const {createAttackShellSignals,createAttackShellRegistration}=part22;
const {createNativeHandoff}=part21;
const {projectRuntimeInput}=part14;
const {createAttackLifecycleAdapter}=part20;
const {createUnifiedAttackAssistant}=part10;
const {createVerificationBridge}=part19;
const {adaptExistingFS}=part18;
const {measureProtectedBar}=part17;
const {createAttackRuntimeServices}=part16;
const {createAttackPreferencePolicy}=part4;
const {createNativeProducerAdapters,createOwnLocationSampler}=part15;
const {createNativeEvidenceInput}=part25;
const {createAttackSettingsShell,createAttackSettingsPreview}=part29;
const {createFFEvidenceBridge}=part26;
const {createReceiptConsentClient,createReceiptOffer}=part30;
const {createIntentJournal,createReceiptDelivery}=part31;
const {createReceiptSettingsShell}=part32;
const {createWarPolicyBridge}=part34;
const {createOutsideDiscovery,agreedKickoff}=part1;
const {createPersonalResults,rankSavedOpponents,createSavedOpponents,createCoreOutsideClient,createCoreOutsideFinder,createCoreOutsideOpenBoundary}=part35;
const {createNativeAttackActions}=part36;
const {routeTarget,observeCombatPage,createCombatPageSampler}=part37;
const {createWarQueue}=part38;
const parts=Object.freeze({createAttackShellSignals,createAttackShellRegistration,createNativeHandoff,projectNativeObservations:projectRuntimeInput,createAttackLifecycleAdapter,createUnifiedAttackAssistant,createVerificationBridge,adaptExistingFS,measureProtectedBar});
function createAttackBrowserCandidate({manager,isAdmitted,isHostAvailable,runtime,document,readInput,readStatusHost,helpers,services,readFFState=()=>null,offerNativeFF,verifyFFOwner,verifyQueueViewer,warIO,queueCache,readTrail,writeTrail,offerOutsideRead,prepareRanking,readPersonalLog,readOutsidePolicy,useCoreOutside=false,nativeActions,nativeCombatPage,offerOwnLocation}={}){
 const preferencePolicy=createAttackPreferencePolicy();
 let outside=null,core=null,finder=null,nativeActionOwner=null;
 function outsideContext(requestedMode){
  try{
   const a=isAdmitted()===true?runtime.current():null,r=runtime.snapshot();
   if(!a||a.foreground!==true||isHostAvailable(a)!==true||!r?.preferenceRecord||r.actorId!==a.actorId||r.epoch!==a.epoch||r.pageToken!==a.pageToken)return null;
   const pref=preferencePolicy.runtime(preferencePolicy.record(r.preferenceRecord,a.actorId).values);
   const raw=evidence.read(a),native=raw?projectRuntimeInput(raw,helpers):null;
   if(!native?.location||native.location.name!=='Torn'||native.location.travelling!==false||native.location.availability!=='ready')return null;
   // Outside targets are collected only for an explicitly selected outside mode,
   // or the chain-save queue during an allowed active war.
   const adapted=adaptExistingFS({...native,now:a.now,session:{authenticated:true,expires:raw.session.expires}},helpers),war=adapted.war,chain=adapted.chain;
   const save=pref.chainSave?.enabled===true&&war?.active===true&&war.order==='attack'&&chain?.active===true&&chain.endsAt>a.now&&r.leadership?.verified===true&&r.leadership.warId===war.id&&Number.isSafeInteger(r.leadership.at)&&r.leadership.at>0&&r.leadership.at<=a.now&&a.now-r.leadership.at<=native.limits.orderMs&&(r.leadership.mode==='always'||r.leadership.mode==='below'&&chain.endsAt-a.now<=r.leadership.maxSeconds*1000);
   const mode=useCoreOutside===true?(war?.active===true?(save&&r.leadership.mode==='always'?'chain-save':null):war?.active===false?pref.preferredMode:null):save?'chain':pref.preferredMode;
   if(!['chain','mug','chain-save'].includes(mode)||pref.enabled!==true||pref.showTopBar!==true||requestedMode&&requestedMode!==mode)return null;
   return {...a,revision:r.preferenceRecord.revision,enabled:true,preferences:pref,mode,warId:war?.active===true?war.id:null,locationAt:native.location.at,location:native.location.name,travelling:false};
  }catch{return null;}
 }
 const evidence=createNativeEvidenceInput({runtime,isAdmitted,readInput});
 let warQueue=null,prewarDue=0,prewarBusy=false;
 function warContext(preload=false){
  const s=isAdmitted()===true?runtime.current():null;
  if(!s?.foreground||!isHostAvailable(s)||document.visibilityState!=='visible'||document.hasFocus?.()!==true||
     !Number.isSafeInteger(s.authorizationAt)||s.now<s.authorizationAt||s.now-s.authorizationAt>=60000)return null;
  const r=runtime.snapshot(),raw=readInput(s),w=raw?.verified?.war;
  if(!r?.preferenceRecord||r.actorId!==s.actorId||s.epoch!==r.epoch||s.pageToken!==r.pageToken||
     !w||raw.session?.token!==s.auth||raw.scope?.consent!==true||raw.scope?.permitted!==true||
     !Number.isSafeInteger(w.startAt)||w.startAt<=0)return null;
  const kickoff=agreedKickoff(raw.verified,s.now);
  if(kickoff){
   if(s.warId!==null||!warIO?.preview||w.opponentId===raw.sourceScope?.factionId||
      !Number.isFinite(raw.limits?.scheduleMs)||s.now-w.observed>=raw.limits.scheduleMs)return null;
  }else if(!s.warId||w.mode!=='war'||w.warId!==s.warId||w.startAt>s.now)return null;
  const record=preferencePolicy.record(r.preferenceRecord,s.actorId),preferences=preferencePolicy.runtime(record.values);
  if(!preferences.enabled||!preferences.showTopBar||kickoff&&!preload&&preferences.preferredMode!=='war')return null;
  // This projection belongs only to the local queue. Runtime war authority stays null.
  if(kickoff)return {...s,preferences,maxFF:record.values['modes.war.maxFF'],revision:record.revision,
   preview:true,kickoff,warId:w.warId,opponentId:w.opponentId,warAt:w.observed};
  return {...s,preferences,maxFF:record.values['modes.war.maxFF'],revision:record.revision,opponentId:w.opponentId,
   order:raw.adviceReference?.override?.order||raw.adviceReference?.order};
 }
 // Cache only the public projection for this admitted match. Never
 // carry a preview into the live queue or advance its observation time.
 const memory=warIO?.memory||{};
 function sameMatch(a,b){
  return a?.preview&&b?.preview&&['actorId','auth','connectionEpoch','consentEpoch','pageToken','warId','opponentId','kickoff'].every(k=>a[k]===b[k]);
 }
 function prepared(s){
  const saved=memory.roster;
  if(!sameMatch(s,saved?.scope))return null;
  const b=saved.board;
  return b.at<=s.now&&s.now-b.at<60000&&b.observed<=s.now&&s.now-b.observed<90000?b:null;
 }
 async function readPreview(s,live,passive=false,refresh=false){
  if(refresh)memory.roster=null;
  const hit=prepared(s);
  if(hit)return hit;
  const board=await warIO.preview(s,live,passive,refresh);
  if(!live()||!board||board.actorId!==s.actorId||board.warId!==s.warId||board.opponentId!==s.opponentId||
     !Array.isArray(board.rows)||board.rows.length>250)return null;
  const {actorId,auth,connectionEpoch,consentEpoch,pageToken,warId,opponentId,kickoff}=s;
  memory.roster={scope:{preview:true,actorId,auth,connectionEpoch,consentEpoch,pageToken,warId,opponentId,kickoff},board};
  return board;
 }
 // The current foreground queue gets first use of FF. During preparation
 // the other modes can preload War on the existing pulse, without a claim.
 async function warmWar(state){
  if(!warIO||!state?.foreground||state.warId||prewarBusy||state.now<prewarDue)return;
  const s=warContext(true);
  if(!s?.preview||s.preferences.preferredMode==='war'||!prepareRanking(s.actorId))return;
  const f=readFFState();
  if(!f?.enabled||!f.consent||!f.cacheScope)return;
  const live=()=>{
   const a=warContext(true),ff=readFFState();
   return !!sameMatch(s,a)&&s.revision===a.revision&&a.preferences.preferredMode!=='war'&&
    ff?.enabled===true&&ff.consent===true&&ff.cacheScope===f.cacheScope&&ff.combatEpoch===f.combatEpoch;
  };
  prewarBusy=true;
  prewarDue=s.now+60000;
  try{
   const board=await readPreview(s,live,true);
   if(!live()||!board?.rows.length)return;
   const latest=readFFState();
   if(latest.busy||latest.cooldownUntil>s.now)return;
   // Give an initial Chain/Mug ranking time to include these IDs in its
   // own batch. Never delay an outside queue waiting for this roster.
   if(s.now-s.authorizationAt<5000){prewarDue=s.authorizationAt+5000;return;}
   const ids=board.rows.map(t=>t.id).slice(0,205);
   if(await verifyQueueViewer(live,()=>{})&&live())
    await offerNativeFF({actorId:s.actorId,ids,key:f.key,cacheScope:f.cacheScope,combatEpoch:f.combatEpoch,live});
  }finally{prewarBusy=false;}
 }
 function locationContext(){
  const s=isAdmitted()===true?runtime.current():null,r=runtime.snapshot();
  if(s?.warId){
   const mode=warQueue?.mode(),active=warContext();
   if(!active||!['chain','mug'].includes(mode))return null;
   return {...active,mode,enabled:true,phase:'war',schedule:s.warId};
  }
  if(!s||s.foreground!==true||s.warId!==null||isHostAvailable(s)!==true||r?.actorId!==s.actorId||r.epoch!==s.epoch||r.pageToken!==s.pageToken||!r.preferenceRecord)return null;
  const pref=preferencePolicy.runtime(preferencePolicy.record(r.preferenceRecord,s.actorId).values),raw=readInput(s),phase=raw?.verified?.war;
  const scheduled=agreedKickoff(raw?.verified,s.now);
  const age=scheduled?(raw.limits?.scheduleMs??raw.limits?.orderMs):raw?.limits?.orderMs;
  if(raw?.actorId!==s.actorId||raw.epoch!==s.epoch||raw.pageToken!==s.pageToken||raw.identity?.id!==s.actorId||raw.verified?.id!==s.actorId||raw.session?.id!==s.actorId||raw.session?.token!==s.auth||raw.session.expires<=s.now||raw.scope?.actorId!==s.actorId||raw.scope.at!==s.authorizationAt||raw.scope?.permitted!==true||raw.scope?.consent!==true||!raw.verified?.permissions?.includes('personal')||(!scheduled&&phase?.mode!=='peace')||!Number.isSafeInteger(phase.observed)||phase.observed<=0||phase.observed>s.now||!Number.isFinite(age)||s.now-phase.observed>=age||!Number.isSafeInteger(s.authorizationAt)||s.authorizationAt<=0||s.authorizationAt>s.now||!Number.isFinite(raw.limits?.authorizationMs)||s.now-s.authorizationAt>=raw.limits.authorizationMs||!['chain','mug'].includes(pref.preferredMode))return null;
  return {...s,revision:r.preferenceRecord.revision,mode:pref.preferredMode,preferences:pref,phase:phase.mode,schedule:scheduled?phase.warId:null,enabled:pref.enabled===true&&pref.showTopBar===true};
 }
 const results=warIO&&readPersonalLog?createPersonalResults({io:warIO,readPersonalLog,
  current:()=>{
   if(document.visibilityState!=='visible'||document.hasFocus?.()!==true)return null;
   const s=warContext()||locationContext();
   return s&&readInput(s)?.verified?.permissions?.includes('personal')?s:null;
  },refresh:()=>entry.onNativeRefresh()}):null;
 let usingPool=()=>false;
 const ownLocation=typeof offerOwnLocation==='function'?createOwnLocationSampler({current:locationContext,capture:evidence.capture,record:evidence.record,offer:offerOwnLocation}):null;
 function manualLookup(mode){
  if(!ownLocation||!['chain','mug'].includes(mode))return false;
  try{const s=locationContext();return !!s?.enabled&&!!s.schedule&&s.mode===mode;}catch{return false;}
 }
 const combatPage=nativeCombatPage&&typeof nativeCombatPage.href==='function'&&typeof nativeCombatPage.readStyle==='function'?createCombatPageSampler({onFinished:results?.finished,current:()=>isAdmitted()===true?runtime.current():null,capture:evidence.capture,record:evidence.record,readPage:actorId=>observeCombatPage({document,href:nativeCombatPage.href(),readStyle:nativeCombatPage.readStyle,actorId})}):null;
 if(useCoreOutside===true&&typeof offerOutsideRead==='function'&&typeof runtime.request==='function'){
  core=createCoreOutsideClient({readContext:outsideContext,request:runtime.request,readPersonalFF:s=>{try{const v=ff.snapshot(readFFState()?.rows),r=runtime.current();return v?.actorId===s.actorId&&v.keyOwnerId===s.actorId&&v.verified===true&&r?.epoch===s.epoch&&r.pageToken===s.pageToken&&r.auth===s.auth?v:null;}catch{return null;}}});
  finder=createCoreOutsideFinder({readContext:outsideContext,offerSearch:offerOutsideRead,client:core});
 }else if(useCoreOutside!==true&&typeof offerOutsideRead==='function'&&typeof readOutsidePolicy==='function')outside=createOutsideDiscovery({readContext:outsideContext,request:offerOutsideRead});
 const ffCurrent=()=>{if(isAdmitted()!==true)return null;const s=runtime.current(),f=readFFState();return s&&f?{...s,key:f.key,cacheScope:f.cacheScope,combatEpoch:f.combatEpoch,consent:f.consent,enabled:f.enabled}:null;};
 const ff=createFFEvidenceBridge({current:ffCurrent});
 function captureFF(key){const s=ffCurrent();return s&&s.key===key?ff.capture():null;}
 function read(s){
  combatPage?.sample();
  const latest=runtime.current();if(!latest||latest.actorId!==s.actorId||latest.epoch!==s.epoch||latest.pageToken!==s.pageToken||latest.auth!==s.auth||latest.warId!==s.warId||latest.foreground!==true||latest.now<s.now)return null;
  s=latest;const raw=evidence.read(s);if(!raw)return null;
  let verifiedFF=null;try{verifiedFF=ff.snapshot(readFFState()?.rows);}catch{}
  let outsideEvidence;try{if(core)outsideEvidence=core.snapshot();else if(outside)outsideEvidence={profiles:outside.snapshot(),policy:readOutsidePolicy(s)};}catch{}
  return {...raw,navigationOnly:combatPage?.navigationAvailable()===true,...(nativeActionOwner?{skips:nativeActionOwner.readSkips()}:{}),outsideEvidence,coreOutside:!!core,sourceScope:raw.sourceScope?{...raw.sourceScope,ffGeneration:verifiedFF?.ownerGeneration}:raw.sourceScope,opponentEvidence:{...raw.opponentEvidence,ff:verifiedFF}};
 }
 // Use the existing FF batch governor; provider metadata never contains credentials.
 const matches=(a,b)=>!!a&&!!b&&['actorId','epoch','pageToken','auth','key','cacheScope','combatEpoch','ownerGeneration'].every(k=>a[k]===b[k]);
 function ffProvider(){
  try{
   const s=ffCurrent(),f=readFFState(),proof=ff.ownerProof();
   if(!s||s.foreground!==true||!proof||proof.actorId!==s.actorId||proof.epoch!==s.epoch||proof.at>s.now||s.now-proof.at>=60000||f?.key!==s.key||f.cacheScope!==s.cacheScope||f.combatEpoch!==s.combatEpoch||f.enabled!==true||f.consent!==true||typeof f.busy!=='boolean'||!Number.isFinite(f.cooldownUntil))return null;
   return {...s,ownerGeneration:proof.ownerGeneration,busy:f.busy,cooldownUntil:f.cooldownUntil};
  }catch{return null;}
 }
 function readVerificationProviders(){
  const s=isAdmitted()===true?runtime.current():null;if(!s||s.foreground!==true)return null;
  const f=typeof offerNativeFF==='function'?ffProvider():null;
  return {actorId:s.actorId,epoch:s.epoch,pageToken:s.pageToken,maxStatus:0,maxFF:20,ffEnabled:!!f,providers:{status:{available:false},ff:f?{available:true,actorId:s.actorId,ownerVerified:true,busy:f.busy,cooldownUntil:f.cooldownUntil,retryMs:60000}:{available:false}}};
 }
 async function offerFF({actorId,epoch,ids,priority}={}){
  const a=ffProvider();
  if(!a||actorId!==a.actorId||epoch!==a.epoch||priority!=='normal'||!Array.isArray(ids)||!ids.length||ids.length>20||new Set(ids).size!==ids.length||ids.some(id=>!Number.isSafeInteger(id)||id<=0||id===actorId)||typeof offerNativeFF!=='function')return {status:'unavailable'};
  if(a.busy||a.cooldownUntil>a.now)return {status:'deferred',retryAfterMs:Math.max(60000,a.cooldownUntil-a.now)};
  const live=()=>matches(a,ffProvider());
  try{
   if(!live())return {status:'unavailable'};
   await offerNativeFF({actorId,ids:ids.slice(),key:a.key,cacheScope:a.cacheScope,combatEpoch:a.combatEpoch,live});
   const b=ffProvider();if(!matches(a,b))return {status:'unavailable'};
   const evidence=ff.snapshot(readFFState()?.rows);if(!evidence||!live())return {status:'unknown'};
   const ready=ids.every(id=>{const r=evidence.rows.get(id);return r&&b.now-r.at<86400000&&(!r.updatedAt||b.now-r.updatedAt<2419200000);});
   return {status:ready?'completed':'unknown'};
  }catch{return {status:'unknown'};}
 }
 if(nativeActions)nativeActionOwner=createNativeAttackActions({runtime,isAdmitted,isHostAvailable,readNative:s=>{
  // The native confirmation can pause the header pulse. Observe the
  // visible sidebar again without advancing any cached energy timestamp.
  if(typeof nativeActions.readEnergy==='function'){
   const ticket=evidence.capture(),value=ticket&&nativeActions.readEnergy();
   if(value){
    evidence.record('energy',ticket,{at:Date.now(),source:'native-energy',value});
    if(!Number.isSafeInteger(value.current)||value.current<0)return null;
   }
  }
  const raw=read(s);return raw?projectRuntimeInput(raw,helpers):null;
 },helpers,openAttackPage:nativeActions.openAttackPage,openCombatSettings:nativeActions.openCombatSettings,recheckPhase:nativeActions.recheckPhase,confirmNavigation:nativeActions.confirmNavigation});
 const shellServices=nativeActionOwner?{...services,...nativeActionOwner,trustedActions:true}:services;
 let providerServices=typeof offerNativeFF==='function'?{...shellServices,readProviders:readVerificationProviders,offerFF,offerStatus:async()=>({status:'unavailable'})}:shellServices;
 if(core&&finder&&typeof shellServices?.verifyOpen==='function'&&typeof shellServices?.navigate==='function'){
  // A preview or reservation can outlast the original 15-second
  // observation. Recheck only the exact ID explicitly chosen on this page.
  function verifySelection(a,reserve){
   if(!reserve||!a.navigationOnly)return shellServices.verifyOpen(a,reserve);
   const before=locationContext(),owner=ffProvider();
   const valid=()=>{
    const s=locationContext();
    return !a.signal?.aborted&&!!before&&!!s&&s.enabled&&s.mode===a.mode&&s.actorId===a.actorId&&
     s.now>=before.now&&s.now-before.now<60000&&matches(owner,ffProvider())&&
     ['epoch','auth','pageToken','revision','phase','schedule'].every(k=>s[k]===before[k]);
   };
   if(!valid())return {allowed:false,reason:'expired'};
   let checkedTarget=false;
   const renew=async()=>{
    if(!valid())return 'expired';
    let reason='expired';
    const notice=label=>{reason=label==='API budget'?'budget':label==='Core 429'?'busy':label==='Core 409'?'conflict':'expired';};
    const s=outsideContext(a.mode);
    if(!s||s.now-s.locationAt>=12000){
     if(!ownLocation)return 'expired';
     await ownLocation.tick(a.mode,notice);
     if(!valid()||!outsideContext(a.mode))return reason;
    }
    const row=core.snapshot()?.profiles.rows[a.mode]?.find(r=>r.id===a.targetId);
    if(!row||locationContext()?.now-row.statusAt>=15000){
     if(checkedTarget||!valid())return 'expired';
     checkedTarget=true;
     if(!await finder.find(a.signal,notice,a.targetId))return reason;
    }
    return valid()?null:'expired';
   };
   return shellServices.verifyOpen(a,()=>valid()&&reserve(renew),renew);
  }
  const boundary=createCoreOutsideOpenBoundary({client:core,readContext:outsideContext,verifyOpen:verifySelection,navigate:shellServices.navigate,reserveBeforeProof:!!nativeActionOwner});
  async function rankPersonal(rows,start,live,notice,quick=false,pool=false,extend=null){
   if(!live()||typeof prepareRanking!=='function'||!prepareRanking(start.actorId)){
    notice('Check your FFScouter settings');return null;
   }
   const before=ffCurrent();
   if(!before||before.actorId!==start.actorId||before.auth!==start.auth||before.epoch!==start.epoch||before.pageToken!==start.pageToken||!live()){
    notice('Check your FFScouter settings');return null;
   }
   const bound=()=>matches(before,ffCurrent());
   const queued=quick&&pool&&typeof verifyQueueViewer==='function';
   const at=queued?await verifyQueueViewer(()=>live()&&bound(),notice):null;
   if(queued&&!at)return null;
   if(!queued&&!ffProvider()&&(typeof verifyFFOwner!=='function'||!await verifyFFOwner(()=>live()&&bound(),notice)))return null;
   const state=readFFState();
   const owner=queued?{...before,busy:state?.busy,cooldownUntil:state?.cooldownUntil}:ffProvider();
   if(!owner||!bound()||!live())return null;
   const valid=()=>{
    if(!queued)return matches(owner,ffProvider());
    const f=ffCurrent();
    return matches(before,f)&&f.consent&&f.enabled&&f.foreground&&at<=f.now&&f.now-at<300000;
   };
   const current=()=>live()&&valid();
   // A tight range can reject an entire first page. Combine at most two
   // more list pages in this same FF offer. A usable cached fit wins now.
   const evidenceFor=data=>queued?{actorId:before.actorId,keyOwnerId:before.actorId,epoch:before.epoch,
    ownerVerified:true,verified:true,ownerGeneration:before.cacheScope,cacheGeneration:before.cacheScope,at,rows:data}:ff.snapshot(data);
   if(queued&&extend&&current()){
    const preview=list=>rankSavedOpponents(list,{...start,now:ffCurrent()?.now},evidenceFor(readFFState()?.rows),null,null,300000);
    const prior=preview(rows)?.rows,p=start.preferences.modes[start.mode];
    if(prior?.length&&!prior.some(r=>r.tier===0)&&(p.minFF>1||p.maxFF<2||prior.every(r=>r.outside))){
     rows=await extend(current,list=>preview(list)?.rows.some(r=>r.tier===0));
     if(!current()||!rows?.length)return null;
    }
   }
   const ids=rows.map(r=>r.id);
   // Foreground ranking uses the existing FF batch and cooldown. No
   // background job has access to either credential or personal estimate.
   if(!owner.busy&&owner.cooldownUntil<=owner.now&&typeof offerNativeFF==='function'&&ids.length<=100)
   {
    const match=queued?warContext(true):null,extra=prepared(match);
    const batch=extra?[...new Set([...ids,...extra.rows.map(t=>t.id)])].slice(0,205):ids;
    await offerNativeFF({actorId:owner.actorId,ids:batch,key:owner.key,cacheScope:owner.cacheScope,combatEpoch:owner.combatEpoch,
     live:extra?()=>current()&&sameMatch(match,warContext(true)):current});
   }
   if(!current())return null;
   // Attack Next needs current personal FF, not a history download.
   // Only the explicit full ranking requests optional fight and mug logs.
   let attacks=null,mugs=null;
   if(!quick&&typeof readPersonalLog==='function'){
    try{
     attacks=await readPersonalLog('attacks',start.actorId,current);
     if(attacks&&current())results?.accept(attacks);
     if(start.mode==='mug'&&current())mugs=await readPersonalLog('mugs',start.actorId,current);
    }catch{}
   }
   if(!current())return null;
   const data=readFFState()?.rows,s=locationContext();
   const evidence=evidenceFor(data);
   if(!s||!current())return null;
   const result=rankSavedOpponents(rows,s,evidence,attacks,mugs,queued?300000:60000);
   return result?{...result,live:valid,latestFF:()=>readFFState()?.rows}:null;
  }
  if(warIO&&nativeCombatPage&&verifyQueueViewer){
   const page=()=>{
    const href=nativeCombatPage.href(),o=observeCombatPage({document,href,readStyle:nativeCombatPage.readStyle,actorId:runtime.current()?.actorId});
    return {...o,target:routeTarget(href)};
   };
   warQueue=createWarQueue({results,current:warContext,io:{...warIO,memory,preview:readPreview},readSkips:()=>nativeActionOwner?.readSkips()??[],request:runtime.request,readFF:readFFState,
    prepare:prepareRanking,verify:verifyQueueViewer,offer:offerNativeFF,page,
    openPage:target=>nativeActions.openAttackPage('/loader.php?sid=attack&user2ID='+target)===true,
    refresh:()=>entry.onNativeRefresh()});
  }
  const savedOpponents=createSavedOpponents({results,readContext:locationContext,request:runtime.request,rankPersonal,queueCache,readTrail,writeTrail,sortIO:warIO,
   currentTarget:()=>routeTarget(nativeCombatPage?.href()),
   openPage:(target,actorId)=>{
    const observed=observeCombatPage({document,href:nativeCombatPage.href(),readStyle:nativeCombatPage.readStyle,actorId});
    if(!observed.ordinary&&!['idle','finished'].includes(observed.state))return false;
    return nativeActions.openAttackPage('/loader.php?sid=attack&user2ID='+target)===true;
   }});
  usingPool=mode=>{
   const s=locationContext();
   return !!s&&(!mode||s.mode===mode)&&(savedOpponents.total(s.actorId,s.mode)>0||
    !mode&&savedOpponents.reading()&&!!ffCurrent());
  };
  // Automatic previews are limited to the focused command bar. A passive list read
  // alone cannot claim a target, prepare a navigation proof or open a tab.
  function canPrepare(actor,mode){
   const s=locationContext(),f=ffCurrent();
   if(!s?.enabled||s.actorId!==actor||s.mode!==mode||!f?.consent||!f.enabled||
      document.visibilityState!=='visible'||document.hasFocus?.()!==true||
      savedOpponents.total(actor,mode)===null)return false;
   return true;
  }
  // Retained previews must disappear on a key change. Expose only the
  // opaque generation, never the credential or cache scope.
  const viewer=()=>ffProvider()?.ownerGeneration;
  // The list can arrive just after a pulse, including on renewed access.
  // Re-evaluate the visible bar on completion instead of waiting a second.
  function warm(actor,mode,visible){
   const task=savedOpponents.warm(actor,mode,visible);
   return task?.then(()=>{
    if(visible()&&canPrepare(actor,mode))entry.onNativeRefresh();
   });
  }
  providerServices={...providerServices,...boundary,savedOpponents:{...savedOpponents,results,myStats:warIO?.myStats,budget:warIO?.budget,nativeChain:warIO?.nativeChain,warQueue,warm,canPrepare,viewer,sameViewer:v=>!!v&&v===viewer()},
   canFindOutside:mode=>usingPool(mode)||!!outsideContext(mode)||manualLookup(mode),
   findOutside:async({actorId,mode,signal,notice=()=>{},savedId,automatic=false,skips:omitted,excludeId,omit,onPick,locationOnly=false})=>{
    if(signal?.aborted)return false;
    const checkKey=typeof verifyFFOwner==='function'&&['chain','mug'].includes(mode);
    const before=checkKey?ffCurrent():null;
    if(checkKey&&!before){notice('FFS off');return false;}
    if(checkKey&&usingPool(mode)){
     const live=()=>!signal?.aborted&&canPrepare(actorId,mode);
     const found=await savedOpponents.best(actorId,mode,live,notice,omitted);
     if(found===null||!live())return false;
     const first=savedOpponents.queue(actorId,mode,omitted,excludeId,savedId)[0];
     if(!first||savedId!==undefined&&first.id!==savedId){notice('No saved match');return false;}
     return true;
    }
    // A preview may request our own current location. It cannot authorise a
    // target, start a fight, or bypass any of the normal find/claim checks.
    const location=outsideContext(mode);
    if(locationOnly){
     if(!automatic||!ownLocation||!savedOpponents.contains(actorId,mode,savedId))return false;
     return await ownLocation.tick(mode,notice,false,true)&&!!outsideContext(mode);
    }
    if(!location&&(manualLookup(mode)||automatic&&ownLocation&&savedId!==undefined&&canPrepare(actorId,mode))){
     notice('Check location');
     await ownLocation.tick(mode,notice,checkKey&&!ffProvider(),automatic);
    }
    const start=outsideContext(mode);
    if(signal?.aborted||!start)return false;
    if(checkKey){
     // The first availability read can initialise the combat cache.
     // Bind its generation after that initialisation, preserving the original
     // player, session, page and selected key across the entire gesture.
     const bound=ffCurrent();
     if(!bound||!['actorId','epoch','pageToken','auth','key','cacheScope'].every(k=>before[k]===bound[k]))return false;
     const live=()=>{
      const current=outsideContext(mode);
      return !signal?.aborted&&!!current&&current.revision===start.revision&&matches(bound,ffCurrent());
     };
     if(!live())return false;
     // With the default key the location response already supplied proof.
     // Check a separate key before spending a search.
     if(!ffProvider()){
      notice('FFS unverified');
      if(!await verifyFFOwner(live,notice,automatic))return false;
     }
     if(!live()||!ffProvider()||!ff.snapshot(readFFState()?.rows)){
      notice('FFS unverified');return false;
     }
    }
    if(savedId===undefined&&checkKey&&savedOpponents.available(actorId,mode)){
     const account=ffProvider();
     const current=()=>{
      const c=outsideContext(mode);
      return !signal?.aborted&&c?.actorId===actorId&&c.revision===start.revision&&c.auth===start.auth&&
       c.pageToken===start.pageToken&&c.epoch===start.epoch&&matches(account,ffProvider());
     };
     notice('Check saved list');
     const skips=nativeActionOwner?.readSkips()??[];
     for(const targetId of [excludeId,omit])if(targetId)skips.push({actorId,mode,targetId,until:start.now+60000});
     const pick=await savedOpponents.best(actorId,mode,current,notice,skips);
     if(!current()||pick===null)return false;
     if(pick){savedId=pick;onPick?.(pick);}
     else if(automatic&&savedOpponents.total(actorId,mode)!==0){notice('No saved match');return false;}
    }
    if(savedId!==undefined&&!savedOpponents.contains(actorId,mode,savedId)){notice('Reopen list');return false;}
    return finder.find(signal,notice,savedId,automatic);
   }};
 }
 const binding=createAttackShellBinding({runtime,document,readInput:read,readStatusHost,helpers,services:providerServices,parts});
 const entry=createAttackRegistryEntry({binding,manager,runtime,isAdmitted,isHostAvailable});
 return Object.freeze({...entry,async onShellTick(){const result=await entry.onShellTick();if(result&&results)void results.tick().catch(()=>{});if(result&&warQueue){void warQueue.tick().catch(()=>{});void warmWar(runtime.current()).catch(()=>{});}
 if(result&&ownLocation&&!runtime.current()?.warId&&!usingPool()&&await ownLocation.tick())entry.onNativeRefresh();if(result&&outside&&await outside.tick())entry.onNativeRefresh();return result;},readVerificationProviders,offerFF,readNativeProjection(){try{const s=runtime.current();if(isAdmitted()!==true||!s?.foreground)return null;const raw=read(s),out=raw?projectRuntimeInput(raw,helpers):null,after=runtime.current();return out&&isAdmitted()===true&&after?.actorId===s.actorId&&after.epoch===s.epoch&&after.pageToken===s.pageToken&&after.auth===s.auth?out:null;}catch{return null;}},readCombatPageStatus:()=>combatPage?.status()??null,captureNativeEvidence:evidence.capture,recordNativeEvidence(kind,ticket,input){
  const accepted=evidence.record(kind,ticket,input);
  if(accepted&&kind==='history'&&results){
   try{results.accept({actorId:runtime.current()?.actorId,at:input.at,records:input.body?.attacks},true);}catch{}
  }
  return accepted;
 },captureFFOwner:captureFF,confirmFFOwner:ff.confirmOwner,retireNativeEvidence(){evidence.close();ff.close();outside?.close();core?.close();finder?.close();nativeActionOwner?.close();combatPage?.close();ownLocation?.close();}});
}
function createRuntime(dependencies){return createAttackRuntimeServices({...dependencies,policy:createAttackPreferencePolicy({memberDefaults:true})});}
return {createAttackBrowserCandidate,createRuntime,createNativeProducerAdapters,projectRuntimeInput,createNativeEvidenceInput,createAttackSettingsShell,createAttackSettingsPreview,createReceiptConsentClient,createReceiptOffer,createIntentJournal,createReceiptDelivery,createReceiptSettingsShell,createWarPolicyBridge};
 })();
 return Object.freeze(part39);
}
