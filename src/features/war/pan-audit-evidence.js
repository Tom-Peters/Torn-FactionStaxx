 function fsPanAuditKey(){
  const w=verified?.war;
  return fsLiveContext()&&verified?.permissions?.includes('war')&&fsNativeFryingWar()&&Number(w.startAt)>0&&Number(w.startAt)<=Date.now()?identity.id+':'+faction+':'+w.warId+':'+w.opponentId+':'+w.startAt:'';
 }
 function fsPanAttackRow(a,our,enemy,from,now){
  const id=Number(a?.id??a?.attack_id),attacker=Number(a?.attacker?.id??a?.attacker_id),af=Number(a?.attacker?.faction?.id??a?.attacker_faction_id??a?.attacker_faction),df=Number(a?.defender?.faction?.id??a?.defender_faction_id??a?.defender_faction);
  const raw=Number(a?.timestamp_ended??a?.ended??a?.timestamp_started??a?.started),at=raw<1e12?raw*1000:raw;
  if(!validId(id)||!validId(attacker)||af!==Number(our)||df!==Number(enemy)||!Number.isFinite(at)||at<from||at>now)return null;
  return {id,attacker,code:typeof a.code==='string'?a.code:'',at};
 }
 function fsPanHitEvidence(attacker,body){
  const entries=body?.attacklog?.log;
  if(!Array.isArray(entries)||!entries.length)return null;
  let wrong=0,unknown=0,damaging=0,seen=false;
  for(const x of entries){
   if(Number(x?.attacker?.id)===attacker)seen=true;
   if(Number(x?.attacker?.id)!==attacker||!['hit','critical hit'].includes(String(x?.action||'').toLowerCase()))continue;
   damaging++;
   const item=x?.attacker?.item,id=Number(item?.id),name=String(item?.name||'').trim();
   if(Number.isSafeInteger(id)&&id>0){if(id!==FS_FRYING_PAN_ID)wrong++;}
   else if(/^frying pan$/i.test(name)){}
   else if(/^(?:fists?|kick|kicks|punch|punches|unarmed)$/i.test(name)||(!item&&/\b(?:with (?:their |his |her )?(?:fists?|feet)|punched|kicked)\b/i.test(String(x?.text||''))))wrong++;
   else unknown++;
  }
  // A log with no damaging hits is not positive evidence of compliance.
  return {wrong,unknown:unknown+(damaging||seen?0:1)};
 }
 function fsPanAuditLoad(key){
  const records=new Map();
  try{const prior=localStorage.getItem('fs-pan-audit-v3:'+key),rows=JSON.parse(prior||localStorage.getItem('fs-pan-audit-v2:'+key)||localStorage.getItem('fs-pan-audit-v1:'+key)||'[]');if(Array.isArray(rows))for(const x of rows.slice(-10000))if(Array.isArray(x)&&validId(x[0])&&validId(x[1])&&Number.isSafeInteger(x[2])&&x[2]>=0&&Number.isSafeInteger(x[3])&&x[3]>=0&&(prior!==null||x[3]===0))records.set(x[0],{attacker:x[1],wrong:x[2],unknown:x[3]});}catch{}
  return {key,records,pending:new Map(),headAt:0,logAt:0,cursor:null,complete:false,headOK:false,busy:false,error:''};
 }
 function fsPanAuditSave(s){
  try{localStorage.setItem('fs-pan-audit-v3:'+s.key,JSON.stringify([...s.records].slice(-10000).map(([id,x])=>[id,x.attacker,x.wrong,x.unknown])));}catch{}
 }
