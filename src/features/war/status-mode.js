function warMode(w,now=Date.now()){
 if(!w||!Number.isSafeInteger(w.warId)||w.warId<=0)return w?.phase==='unknown'||!w?'unknown':'normal';
 if(w.phase==='war')return 'war';
 if(w.phase==='preparation'){
  if(Number.isFinite(w.startAt)&&w.startAt>0)return w.startAt-now<=172800000?'stacking':'preparing';
  return w.mode==='stacking'?'stacking':'preparing';
 }
 return 'unknown';
}
function warWorkspaceActive(){return ['preparing','stacking','war'].includes(warMode(verified?.war));}
function warTime(at,now=Date.now()){
 if(!Number.isFinite(at))return 'Unknown';
 const m=Math.max(0,Math.ceil((at-now)/60000)),d=Math.floor(m/1440),h=Math.floor(m%1440/60);
 return (d?d+'d ':'')+(h?h+'h ':'')+m%60+'m';
}
function freshWarResources(now=Date.now()){
 return verified?.permissions?.includes('personal')&&resourceCache?.player===identity?.id&&now-resourceCache.at<180000?resourceCache:null;
}
function warStackSummary(data,now=Date.now()){
 const e=Number.isSafeInteger(data?.energy?.current)&&data.energy.current>=0?data.energy.current:null;
 const ready=Number.isFinite(data?.drugReadyAt)?data.drugReadyAt:null;
 return {energy:e,remaining:e===null?null:Math.max(0,(fsSharedPrepCurrent()?.energyTarget??1000)-e),drug:ready===null?'Unknown':ready<=now?'Ready':warTime(ready,now)};
}
