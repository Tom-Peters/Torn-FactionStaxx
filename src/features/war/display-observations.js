 // Page-memory only: retain absolute last-action timestamps, never a stale
 // online flag, across failed/delayed refreshes within the same war.
 const fsWarSeenMemory={scope:'',roster:new Map(),friendly:new Map()};
 function fsWarSeenSample(kind,id,fresh,now){
  const scope=fsLiveContext();
  if(fsWarSeenMemory.scope!==scope){fsWarSeenMemory.scope=scope;fsWarSeenMemory.roster.clear();fsWarSeenMemory.friendly.clear();}
  if(!scope)return null;
  const rows=fsWarSeenMemory[kind],prior=rows.get(id);
  if(fresh&&Number.isFinite(fresh.lastAt)&&fresh.lastAt>0&&fresh.lastAt<=now&&Number.isFinite(fresh.observedAt)&&fresh.observedAt<=now&&(!prior||fresh.observedAt>=prior.observedAt&&fresh.lastAt>=prior.lastAt)){
   const sample={lastAt:fresh.lastAt,observedAt:fresh.observedAt};rows.set(id,sample);return sample;
  }
  return prior&&prior.lastAt<=now&&prior.observedAt<=now?prior:null;
 }
 function fsWarDisplayPlayer(kind,id,live,status,now,nativeText='',liveOnly=false){
  const old=fsWarDisplayState(now)[kind].get(id);
  const native=status==='unknown'?null:{status,rawState:String(nativeText),description:String(nativeText),details:'',location:'',destination:'',until:null,observedAt:now};
  if(liveOnly){
    const fresh=live&&Number.isFinite(live.observedAt)&&live.observedAt<=now&&now-live.observedAt<=25000?live:null;
    const base=nativeText&&native?native:fresh||native||{status:'unknown',rawState:'',description:'',details:'',location:'',destination:'',until:null,observedAt:now};
    let place=base,cached=false;
    if(status==='away'){
     const current=fsNativePlace(base),direct=fresh?.status==='away'?fsNativePlace(fresh):null,prior=old?.status==='away'&&now-old.observedAt<=fsWarDisplayMax&&old.observedAt<=now?fsNativePlace(old):null;
     if(current.country==='Unknown'&&direct&&direct.country!=='Unknown')place=fresh;
     else if(current.country==='Unknown'&&prior&&prior.country!=='Unknown'){place=old;cached=true;}
    }else if(status==='hospital'&&fsNativePlace(base).country==='Unknown'){
     if(fresh?.status==='hospital'&&fsNativePlace(fresh).country!=='Unknown')place=fresh;
     else if(!fresh||fresh.status==='hospital')place={...base,location:'Torn',locationProvisional:true};
    }
    const last=fsWarSeenSample(kind,id,fresh,now),lastSeenCached=!!last&&now-last.observedAt>25000;
    return {...place,status,until:status==='hospital'&&fresh?.status==='hospital'?fresh.until:null,lastAt:last?.lastAt??null,lastStatus:fresh?.lastStatus??'',lastObservedAt:last?.observedAt??null,lastSeenCached,placeCached:cached};
   }
   if(!live&&!old&&!native)return null;
  const compatible=p=>p&&(status==='unknown'||p.status===status)&&now-(p.placeObservedAt??p.observedAt??now)<=fsWarDisplayMax;
  const nativePlace=fsNativePlace(native),livePlace=fsNativePlace(live),oldPlace=fsNativePlace(old);
  const differs=p=>p.country!==nativePlace.country||p.phase!==nativePlace.phase;
  const nativeKnown=compatible(native)&&nativePlace.country!=='Unknown';
  const place=nativeKnown&&((compatible(live)&&livePlace.country!=='Unknown'&&differs(livePlace))||(!compatible(live)||livePlace.country==='Unknown')&&(!compatible(old)||differs(oldPlace)))?native:compatible(live)&&livePlace.country!=='Unknown'?live:compatible(old)&&oldPlace.country!=='Unknown'?old:nativeKnown?native:compatible(live)?live:native;
  // Last action has a shorter evidence lifetime than country or flight history.
  const observed=p=>p?.lastObservedAt??p?.observedAt;
  const last=[live,old].filter(p=>Number.isFinite(p?.lastAt)&&p.lastAt<=now&&Number.isFinite(observed(p))&&observed(p)<=now&&now-observed(p)<=300000).sort((a,b)=>b.lastAt-a.lastAt||observed(b)-observed(a))[0];
  const lastSeenCached=!!last&&(last===old||now-observed(last)>60000);
  const placeCached=!!place&&(place===old||now-(place.placeObservedAt??place.observedAt??now)>90000);
  return {...(place||{status,rawState:'',description:'',details:'',location:'',destination:'',until:null}),lastAt:last?.lastAt??null,lastStatus:last?.lastStatus??'',lastObservedAt:last?observed(last):null,lastSeenCached,placeCached};
 }
 function fsWarDisplayArrival(id,p,intel,now,status='unknown'){
  const place=fsNativePlace(p),state=fsWarDisplayState(now),cached=state.flights.get(id);
  // Confirmed current status/location changes invalidate a previous journey.
  if(cached&&status!=='unknown'&&((status!=='away')||(place.country!=='Unknown'&&(place.phase!=='flight'||place.country!==cached.destination)))){
   state.flights.delete(id);fsWarDisplaySave(state,now);
  }
  if(place.phase!=='flight')return null;
  if(fsNativeArrivalWindow(intel,place,now))return intel;
  const historical=intel?.displayArrival?{destination:intel.destination,arrival:intel.displayArrival,cachedFlight:true}:null;
  if(fsNativeArrivalWindow(historical,place,now))return historical;
  const stored=state.flights.get(id),previous=stored&&stored.destination===place.country?{...stored,cachedFlight:true}:null;
  if(!previous?.inferredFlight&&fsNativeArrivalWindow(previous,place,now))return previous;
  const inferred=intel?.inferredArrival?.source==='roster'?{destination:intel.destination,arrival:intel.inferredArrival,cachedFlight:true,inferredFlight:true}:null;
  if(fsNativeArrivalWindow(inferred,place,now)&&(!fsNativeArrivalWindow(previous,place,now)||inferred.arrival.at>=previous.arrival.at))return inferred;
  return previous;
 }
