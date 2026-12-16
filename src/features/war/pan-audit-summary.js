 function fsSharedPanAudit(now=Date.now()){const key=fsNativeCombatKey(),a=fsNativeCombatFeed.panAudit;return key&&key===fsNativeCombatFeed.key&&a&&now-a.at>=0&&now-a.at<=180000?a:null;}
 function fsPanSummaryCounts(a){
  const totals={valid:0,nonPan:0,unavailable:0,awaiting:0,queued:0};
  const ids=new Set([...a.rows.keys(),...a.outgoing.keys()]);
  for(const id of ids){
   const p=a.rows.get(id),counts=fsPanContributionCounts(a.combat?.get(id),p,a.outgoing.get(id),Number(a.version)===2),split=fsPanEvidenceSplit(counts,p);
   totals.valid+=counts.valid??0;totals.nonPan+=counts.nonPan??0;totals.unavailable+=split.unavailable??0;totals.awaiting+=split.awaiting??0;
   totals.queued+=Math.min(split.awaiting??0,Number.isSafeInteger(p?.pending)&&p.pending>0?p.pending:0);
  }
  return {...totals,recovery:totals.awaiting-totals.queued};
 }
 function fsSharedPanAuditStatus(now){
  if(warMode(verified?.war)!=='war')return '';
  const a=fsSharedPanAudit(now);if(!a||Number(a.version)!==2)return ' | Waiting for CoreStaxx audit';
  const t=fsPanSummaryCounts(a);
  return ' | CoreStaxx: '+t.valid+' valid \u00b7 '+t.nonPan+' non-pan \u00b7 '+t.unavailable+' N/A \u00b7 '+t.awaiting+' pending ('+t.queued+' queued, '+t.recovery+' awaiting recovery)';
 }
 function fsPanPartition(p,outgoing,supported){
  if(!supported)return {nonPan:null,valid:null,unresolved:null};
  if(!p)return {nonPan:null,valid:null,unresolved:Number.isSafeInteger(outgoing)&&outgoing>0?outgoing:null};
  if(![p.total,p.nonPan,p.valid,p.unresolved].every(n=>Number.isSafeInteger(n)&&n>=0)||p.nonPan+p.valid+p.unresolved!==p.total)return {nonPan:null,valid:null,unresolved:null};
  const extra=Number.isSafeInteger(outgoing)?Math.max(0,outgoing-p.total):0;
  return {nonPan:p.nonPan,valid:p.valid,unresolved:p.unresolved+extra};
 }
 // Prefer the backend's reconciled partition when supplied; only legacy
 // responses may use the older client reconciliation.
 function fsPanContributionCounts(row,p,outgoing,supported){
  if(!row||!Object.hasOwn(row,'panContribution'))return fsPanPartition(p,outgoing,supported);
  const v=row.panContribution,unknown={nonPan:null,valid:null,unresolved:null};
  if(!supported||!v||![v.attempts,v.confirmedValid,v.confirmedNonPan,v.unresolved,v.afterConfirmedDeductions].every(n=>Number.isSafeInteger(n)&&n>=0)||v.attempts!==outgoing||v.confirmedValid+v.confirmedNonPan+v.unresolved!==v.attempts||v.afterConfirmedDeductions!==v.attempts-v.confirmedNonPan||v.verifiedAdjustedOutgoing!==(v.unresolved===0?v.confirmedValid:null))return unknown;
  return {nonPan:v.confirmedNonPan,valid:v.confirmedValid,unresolved:v.unresolved,afterConfirmedDeductions:v.afterConfirmedDeductions,verifiedAdjustedOutgoing:v.verifiedAdjustedOutgoing};
 }
 function fsPanEvidenceSplit(counts,p){
  const n=p?.unavailable;
  if(!Number.isSafeInteger(counts.unresolved)||!Number.isSafeInteger(n)||n<0||n>counts.unresolved||n>p.unresolved)return {unavailable:null,awaiting:counts.unresolved};
  return {unavailable:n,awaiting:counts.unresolved-n};
 }
 function fsPanAuditMember(id,now=Date.now()){
  if(fsNativeFryingWar()&&['preparing','stacking'].includes(warMode(verified.war)))return {wrong:0,nonPan:0,valid:0,unresolved:0,unavailable:0,awaiting:0,checked:0,partial:false};
  const a=fsSharedPanAudit(now),p=a?.rows.get(Number(id)),combat=fsNativeMemberCombat(id,false,now),outgoing=combat?.outgoing;
  const checked=p?.checked??0,pending=p?.pending??0,unknown=p?.unknown??0,wrong=p?.wrong??0,missing=Number.isFinite(outgoing)?Math.max(0,outgoing-checked-pending):0;
  const partial=!a||pending>0||unknown>0||missing>0||!Number.isFinite(outgoing)||checked!==outgoing;
  const counts=fsPanContributionCounts(combat,p,outgoing,Number(a?.version)===2);
  return {wrong:wrong>0||checked>0&&unknown===0?wrong:null,checked,partial,pending,unknown,missing,outgoing,...counts,...fsPanEvidenceSplit(counts,p)};
 }
 function fsPanErrorLabel(e){const code=e?.apiCode;if([2,7,10,13,16].includes(code)||e?.status===403)return 'access denied'+(Number.isInteger(code)?' (API '+code+')':'');if(Number.isInteger(code))return 'API error '+code;if(Number.isInteger(e?.status))return 'HTTP '+e.status;return 'unavailable';}
