'use strict';
// Preview-only client boundary for the shared outside-target service.
// No timer, automatic refresh, attack execution or permission grant.
const {projectOutsideFeeds,outsideSearchPath,outsideNextCursor,outsideDifficulty}=require('./discovery.cjs');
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
   else stats.risk='#'+warning.id+' · '+warning.reason;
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
module.exports={createPersonalResults,rankSavedOpponents,createSavedOpponents,createCoreOutsideClient,projectCoreOutsideResponse,createCoreOutsideOpenBoundary,createCoreOutsideFinder};
