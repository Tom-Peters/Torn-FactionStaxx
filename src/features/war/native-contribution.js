 function fsNativeMemberCombat(id,enemy=false,now=Date.now()){
  const data=fsNativeCombatData(now);if(data?.source!=='CoreStaxx')return null;
  id=Number(id);const side=enemy?Number(verified?.war?.opponentId):faction;
  const row=data.memberCombat?.get(side+':'+id),legacy=(enemy?data.enemies:data.friendly)?.get(id);
  const audit=enemy?null:fsSharedPanAudit(now)?.rows.get(id);
  const counts=[row?.outgoing,legacy?.outgoing,audit?.total].filter(n=>Number.isSafeInteger(n)&&n>=0);
  if(!row&&!legacy&&!audit)return null;
  // Preserve independently verified counts if the new projection is unavailable.
  // Never fabricate respect, incoming wins or net from an attack count.
  return {...row,outgoing:counts.length?Math.max(...counts):null};
 }
 function fsNativeEarned(row,id=fsCombatRows.get(row),enemy=row.classList.contains('enemy')){return fsNativeMemberCombat(id,enemy)?.earned??null;}
 function fsNativeImpactNumber(value){return Number.isFinite(value)?Number(value.toFixed(2)).toLocaleString('en-GB',{maximumFractionDigits:2}):'\u2014';}
 function fsNativeFriendlyNet(row,impact){return {value:fsNativeMemberCombat(fsCombatRows.get(row))?.net??null,assumed:false};}
