'use strict';
// Pure existing-feed discovery contract, no network or runtime registration.
// v0.8.1 outside-target policy, independently implemented; inspired by erebos_styx.
const DAY_MS=86400000;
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
   if(!usable){
    // Only describe bounded demand to the existing scheduler, never request data here.
    if(ffValid&&demand.size<maxDemand)demand.add(t.id);
    partial=true;continue;
   }
   // Never round an estimate to FF1, or cap an uncapped score at 3.
   const normalized={...t,ff:{actorId:actor.id,value:f.ff,at:f.at}};
   if(t.status==='hospital')out.upcoming[mode].push({id:t.id,releaseAt:t.releaseAt,ff:f.ff,canOpen:false});
   else out.targets[mode].push(normalized);
  }
  out.coverage[mode]=partial?'partial':'complete';
 }
 out.ffDemand=[...demand];
 out.state=Object.values(out.coverage).some(s=>s!=='unavailable')?'available':'unavailable';
 return out;
}
module.exports={discoverTargets,outsideTargetEligibility};
