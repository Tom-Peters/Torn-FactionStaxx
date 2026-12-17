 function fsNativeMemberKey(){const key=fsWarDisplayKey();return key&&fsCombatAllowed()?key+':'+connectionEpoch+':'+session.token:'';}
 function fsSharedPublicTotal(row,now){
  return row?.source==='public BSS'&&Number.isFinite(row.total)&&row.total>0&&Number.isSafeInteger(row.at)&&row.at>0&&row.at<=now&&now-row.at<=86400000&&Number.isSafeInteger(row.totalAt)&&row.totalAt>0&&row.totalAt<=now&&now-row.totalAt<=28*86400000?row.total:null;
 }
 function fsNativeMemberData(now){const key=fsNativeMemberKey();return key&&key===fsNativeMember.key&&now-fsNativeMember.at<=120000?fsNativeMember.data:null;}
 async function fsPollNativeMember(){
  const key=fsNativeMemberKey(),now=Date.now();
  if(key!==fsNativeMember.key)fsNativeMember={key,at:0,data:null};
  // The member-safe Worker route reads existing D1 snapshots, not upstream Torn/FFS.
  // Warm the display cache during an active war even before the native list exists.
  if(!key||document.hidden||fsNativeMemberBusy||now-fsNativeMember.at<60000||!fsCombatPref('native')||document.getElementById('wsnw-toolbar'))return;
  fsNativeMemberBusy=true;fsNativeMember.at=now;
  let attackReservationChanged=false;
  try{
   const attackReservationTicket=typeof fsAttackCaptureNativeEvidence==='function'?fsAttackCaptureNativeEvidence():null;
   const r=await v3('war-native-roster','GET',session.token);
   if(fsNativeMemberKey()!==key)return;
   if(r?.phase?.warId!==verified.war.warId||!Array.isArray(r.friendly)||!Array.isArray(r.roster?.rows))throw Error('Native roster unavailable');
   if(attackReservationTicket)attackReservationChanged=fsAttackRecordNativeEvidence('reservations',attackReservationTicket,{at:r.asOf,body:r,opponentId:verified.war.opponentId});
   fsNativeMember.data={publicEstimates:r.publicEstimates&&typeof r.publicEstimates==='object'?r.publicEstimates:{},friendly:new Map(r.friendly.filter(p=>validId(Number(p.id))).map(p=>[Number(p.id),p])),enemies:new Map((r.roster.rosterFresh?r.roster.rows:[]).filter(p=>validId(Number(p.id))).map(p=>[Number(p.id),p]))};
   const observed=fsSharedPublicRoster(fsNativeMember.data.enemies,Date.now());if(observed&&warMode(verified.war)!=='war')fsWarDisplayObserve('roster',observed,Date.now());fsWarDisplayFlights(fsNativeMember.data.enemies);
  }catch{if(fsNativeMemberKey()===key)fsNativeMember.data=null;}
  finally{fsNativeMemberBusy=false;if(fsNativeMemberKey()===key){if(attackReservationChanged&&!document.hidden)fsQueueLiveTacticalRefresh();else fsSyncNativeCombat();}}
 }
