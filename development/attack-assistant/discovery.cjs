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
module.exports={agreedKickoff,phaseWindow,outsideDifficulty,discoverTargets,outsideTargetEligibility,outsideSearchPath,outsideNextCursor,outsideProfilePath,outsideProfileObservation,projectOutsideFeeds,createOutsideDiscovery};
