 // Shared server observations are accepted only within the same live window,
 // never from persisted display history or by resetting their observation time.
 function fsFreshWarRoster(kind,now){
  const direct=fsLiveValue(kind,now,25000),member=fsNativeMemberData(now);
  const shared=fsSharedPublicRoster(kind==='roster'?member?.enemies:member?.friendly,now,25000);
  if(!direct)return shared;if(!shared)return direct;
  const result=new Map(shared);
  for(const [id,p] of direct){const other=result.get(id);if(!other||p.observedAt>=other.observedAt)result.set(id,p);}
  return result;
 }
 function fsEffectiveEnemyRoster(now,liveOnly=false){
   if(liveOnly)return fsFreshWarRoster('roster',now);
  const official=fsLiveValue('roster',now,90000),shared=fsSharedPublicRoster(fsNativeMemberData(now)?.enemies,now);
  if(!official)return shared;if(!shared)return official;
  const result=new Map(shared);
  for(const [id,p] of official){
   const fallback=shared.get(id),same=p.status===fallback?.status,place=fsNativePlace(p),other=fsNativePlace(fallback),compatible=same&&(p.status!=='away'||(place.country===other.country&&place.phase===other.phase));
   const borrowedLast=Number.isFinite(fallback?.lastAt)&&(!Number.isFinite(p.lastAt)||fallback.lastAt>p.lastAt||fallback.lastAt===p.lastAt&&(fallback.lastObservedAt??fallback.observedAt)>(p.lastObservedAt??p.observedAt)),borrowedLocation=!p.location&&same&&Boolean(fallback?.location),borrowedDestination=!p.destination&&compatible&&Boolean(fallback?.destination);
   result.set(id,{...p,until:p.until??(compatible?fallback.until:null),lastAt:borrowedLast?fallback.lastAt:p.lastAt??null,lastStatus:borrowedLast?fallback.lastStatus||'':p.lastStatus||'',lastObservedAt:borrowedLast?fallback.lastObservedAt??fallback.observedAt:p.lastObservedAt??p.observedAt,location:p.location||(same?fallback?.location:'')||'',destination:p.destination||(compatible?fallback?.destination:'')||'',placeObservedAt:borrowedLocation||borrowedDestination?Math.min(p.placeObservedAt??p.observedAt??now,fallback.placeObservedAt??fallback.observedAt??now):p.placeObservedAt??p.observedAt});
  }
  return result;
 }
 function fsLiveClock(seconds){const n=Math.max(0,Math.ceil(seconds));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');}
