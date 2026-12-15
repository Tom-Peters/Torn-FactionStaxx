'use strict';
// Pure existing-feed discovery contract, no network or runtime registration.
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
module.exports={discoverTargets};
