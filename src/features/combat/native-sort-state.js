 // Sorting evidence is independent of the visible/live status and attack eligibility.
 const fsNativeSortStates=new WeakMap(),fsNativeSortGrace=10000;
 function fsNativeSortState(list,scope){
  let state=fsNativeSortStates.get(list);
  if(!state||state.scope!==scope){state={scope,mode:null,samples:new Map(),places:new Map()};fsNativeSortStates.set(list,state);}
  return state;
 }
 function fsNativeSortObservation(samples,id,status,hospital,now){
  const old=samples.get(id),known=status!=='unknown',same=!known||old?.status===status;
  const statusAt=known?now:old?.statusAt,stableStatus=known?status:old&&now-old.statusAt<fsNativeSortGrace?old.status:status;
  const seconds=hospital?.seconds,valid=status==='hospital'&&Number.isFinite(seconds);
  const until=valid?now+seconds*1000:same?old?.until:null,timerAt=valid?now:same?old?.timerAt:null;
  samples.set(id,{status:stableStatus,statusAt,until,timerAt});
  return {status:stableStatus,hospital:stableStatus==='hospital'&&Number.isFinite(until)&&now-timerAt<fsNativeSortGrace?{seconds:Math.ceil((until-now)/1000)}:hospital};
 }
 function fsNativeSortRoster(state,rows,source,now){
  const result=new Map();
  for(const row of rows){
   const id=fsCombatRows.get(row);if(!id)continue;
   const current=source?.get(id),prior=state.places.get(id);
   const known=current&&fsNativePlace(current).country!=='Unknown';
   if(known){state.places.set(id,{p:current,at:now});result.set(id,current);}
   else if(prior&&now-prior.at<fsNativeSortGrace&&(!current||current.status==='unknown'||current.status===prior.p.status))result.set(id,prior.p);
   else if(current)result.set(id,current);
  }
  return result;
 }
 function fsNativeSortHold(state,mode,expanded,conflict){
  if(conflict){state.mode=null;return false;}
  const hold=state.mode===mode&&expanded;state.mode=mode;return hold;
 }
 function fsRestoreNativeOrder(list,original){const rows=[...list.children].filter(r=>original.has(r));fsOrderNativeRows(list,rows.sort((a,b)=>original.get(a)-original.get(b)));}
