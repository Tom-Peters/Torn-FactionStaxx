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
module.exports={observeCombatPage,createCombatPageSampler,routeTarget,ordinaryPage};
