 // Display cache only: never used by attack eligibility, orders or live radar.
 const fsWarDisplaySlot='factionstaxx-war-display-v1',fsWarDisplayLocalSlot='factionstaxx-war-display-local-v1',fsWarDisplayMax=1800000,fsWarFlightDisplayMax=6*3600000;
 let fsWarDisplay={key:'',roster:new Map(),friendly:new Map(),flights:new Map()},fsWarDisplayPrunedAt=0;
 function fsWarDisplayLocalRead(){return fsCacheStorage.get(fsWarDisplayLocalSlot);}
 function fsWarDisplayLocalWrite(value){fsCacheStorage.set(fsWarDisplayLocalSlot,value);}
 function fsClearWarDisplay(){fsWarDisplay={key:'',roster:new Map(),friendly:new Map(),flights:new Map()};fsWarDisplayPrunedAt=0;writeSession(fsWarDisplaySlot,null);fsWarDisplayLocalWrite(null);}
 function fsWarDisplayKey(){
  const w=verified?.war;
  return fsCombatAllowed()&&verified.permissions?.includes('war')&&['preparing','stacking','war'].includes(warMode(w))&&validId(w.warId)&&validId(w.opponentId)&&validId(faction)?[identity.id,faction,w.warId,w.opponentId].join(':'):'';
 }
 function fsWarDisplayState(now=Date.now()){
  const key=fsWarDisplayKey();
  if(fsWarDisplay.key!==key){
   fsWarDisplay={key,roster:new Map(),friendly:new Map(),flights:new Map()};fsWarDisplayPrunedAt=0;
   // Persist display-only observations across full PDA/browser restarts. Never
   // restore another identity, faction or match; require current server access.
   const valid=r=>r?.key===key&&Number.isFinite(r.at)&&r.at<=now&&now-r.at<=fsWarFlightDisplayMax;
   const r=key?[readSession(fsWarDisplaySlot),fsWarDisplayLocalRead()].filter(valid).sort((a,b)=>b.at-a.at)[0]:null;
   if(r){
    for(const kind of ['roster','friendly','flights'])if(Array.isArray(r[kind]))for(const [id,p] of r[kind].slice(0,250))if(validId(id)&&Number.isFinite(p?.observedAt)&&p.observedAt<=now&&now-p.observedAt<=(kind==='flights'?fsWarFlightDisplayMax:fsWarDisplayMax))fsWarDisplay[kind].set(id,p);
   }
   if(!key){writeSession(fsWarDisplaySlot,null);if(verified)fsWarDisplayLocalWrite(null);}
  }
  if(now<fsWarDisplayPrunedAt||now-fsWarDisplayPrunedAt>=1000){fsWarDisplayPrunedAt=now;for(const kind of ['roster','friendly','flights'])for(const [id,p] of fsWarDisplay[kind])if(p.observedAt>now||now-p.observedAt>(kind==='flights'?fsWarFlightDisplayMax:fsWarDisplayMax))fsWarDisplay[kind].delete(id);}
  return fsWarDisplay;
 }
 function fsWarDisplaySave(state,now){
  if(!state.key||state.key!==fsWarDisplayKey())return;
  const snapshot={key:state.key,at:now,...Object.fromEntries(['roster','friendly','flights'].map(k=>[k,[...state[k]].slice(0,250)]))};
  writeSession(fsWarDisplaySlot,snapshot);fsWarDisplayLocalWrite(snapshot);
 }
 function fsWarDisplayObserve(kind,rows,at,now=Date.now(),travelOnly=false){
  const state=fsWarDisplayState(now);if(!state.key||!rows||!Number.isFinite(at)||at>now||now-at>fsWarDisplayMax)return;
  let changed=false;
  for(const [id,p] of rows){
   if(!validId(id)||!p)continue;
   const observedAt=Number.isFinite(p.observedAt)?p.observedAt:at,old=state[kind].get(id);
   if(observedAt>now||now-observedAt>fsWarDisplayMax||old&&observedAt<old.observedAt)continue;
   if(travelOnly&&p.status!=='away'){if(state[kind].delete(id))changed=true;continue;}
   const text=v=>typeof v==='string'?v.slice(0,300):'';
   const time=v=>Number.isFinite(v)&&v>0?v:null;
   const sample={status:['ready','hospital','away','unavailable','unknown'].includes(p.status)?p.status:'unknown',until:time(p.until),lastAt:time(p.lastAt),lastStatus:text(p.lastStatus),description:text(p.description),details:text(p.details),rawState:text(p.rawState),location:text(p.location),destination:text(p.destination),observedAt};
   // A partial observation must not erase the last action or a compatible country.
   if(old&&(!sample.lastAt||sample.lastAt<old.lastAt)&&now-(old.lastObservedAt??old.observedAt)<=300000){sample.lastAt=old.lastAt;sample.lastStatus=old.lastStatus;sample.lastObservedAt=old.lastObservedAt??old.observedAt;}else sample.lastObservedAt=observedAt;
   const place=fsNativePlace(sample),prior=fsNativePlace(old);
   if(old&&sample.status===old.status&&place.country==='Unknown'&&prior.country!=='Unknown'&&now-(old.placeObservedAt??old.observedAt)<=fsWarDisplayMax){
    for(const field of ['description','details','rawState','location','destination'])sample[field]=old[field];
    sample.until=old.until;sample.placeObservedAt=old.placeObservedAt??old.observedAt;
   }else sample.placeObservedAt=observedAt;
   if(travelOnly){sample.lastAt=null;sample.lastStatus='';sample.lastObservedAt=null;sample.until=null;}
   if(JSON.stringify(old)!==JSON.stringify(sample)){state[kind].set(id,sample);changed=true;}
  }
  if(changed)fsWarDisplaySave(state,now);
 }
 function fsWarDisplayFlights(rows,now=Date.now()){
  const state=fsWarDisplayState(now);if(!state.key)return;let changed=false;
  for(const [id,p] of rows||[]){
   const confirmed=p?.arrival??p?.displayArrival,inferred=!confirmed&&p?.inferredArrival?.source==='roster',a=confirmed??(inferred?p.inferredArrival:null),destination=fsCountryName(p?.destination);
   if(!validId(id)||!destination||![a?.at,a?.earliest,a?.latest].every(Number.isFinite)||a.at>now||now-a.at>fsWarFlightDisplayMax||a.earliest<=0||a.latest<a.earliest||a.latest>a.at+86400000||inferred&&a.latest<=now)continue;
   const old=state.flights.get(id),same=old?.destination===destination;
   // A current confirmed estimate outranks an inferred window for the same journey.
   if(old&&(old.observedAt>a.at||same&&inferred&&!old.inferredFlight&&old.arrival.latest>now||same&&old.observedAt===a.at&&(!old.inferredFlight||inferred)))continue;
   state.flights.set(id,{destination,arrival:{at:a.at,earliest:a.earliest,latest:a.latest},observedAt:a.at,inferredFlight:Boolean(inferred)});changed=true;
  }
  if(changed)fsWarDisplaySave(state,now);
 }
