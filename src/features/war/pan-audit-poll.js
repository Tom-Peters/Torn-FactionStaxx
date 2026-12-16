 async function fsPollPanAudit(){
  const key=fsPanAuditKey();
  if(key!==fsPanAudit.key)fsPanAudit=fsPanAuditLoad(key);
  const s=fsPanAudit;
  if(!key||s.busy||document.hidden||!fsCombatPref('native')||!/^\/factions\.php$/i.test(location.pathname)||!/^#\/war(?:\/|$)/i.test(location.hash||'')||!document.querySelector('.faction-war li.your'))return;
  const now=Date.now(),w=verified.war,from=Number(w.startAt),head=now-s.headAt>=60000;
  if(!head&&now-s.logAt<6000)return;
  s.busy=true;
  try{
   // One bounded page or one attack log per poll; all use the shared Torn budget guard.
   const ready=[...s.pending].filter(([,x])=>!x.retryAt||x.retryAt<=now).sort((a,b)=>b[1].at-a[1].at);
   if(head||s.cursor&&now-s.logAt>=6000&&!ready.length){
    const to=head?null:s.cursor;
    if(head)s.headAt=now;else s.logAt=now;
    const body=await fsReadTornUrl('https://api.torn.com/v2/faction/attacks?filters=outgoing&limit=100&sort=DESC&from='+Math.floor(from/1000)+(to?'&to='+to:''),PDA_KEY,true);
    if(fsPanAudit!==s||fsPanAuditKey()!==key)return;
    if(!Array.isArray(body?.attacks))throw Error('Faction attacks unavailable');
    const rows=body.attacks;let matched=0;
    for(const a of rows){const x=fsPanAttackRow(a,faction,Number(w.opponentId),from,now);if(x){matched++;if(!s.records.has(x.id)&&!s.pending.has(x.id)){if(x.code)s.pending.set(x.id,x);else s.records.set(x.id,{attacker:x.attacker,wrong:0,unknown:1});}}}
    const times=rows.map(a=>Number(a.timestamp_ended??a.ended)).filter(x=>Number.isFinite(x)&&x>0).map(x=>Math.floor(x<1e12?x:x/1000));
    const oldest=times.length?Math.min(...times):null;
    if(head){s.headOK=true;s.lastRows=rows.length;s.lastMatched=matched;}
    if(rows.length<100){if(!head||!s.cursor){s.cursor=null;s.complete=true;}}
    else if(oldest!==null&&oldest>=Math.floor(from/1000)){
     if(head){if(!s.complete&&!s.cursor)s.cursor=oldest;else if(s.complete){s.complete=false;s.cursor=oldest;}}
     else if(oldest<to)s.cursor=oldest;
     else{s.cursor=null;s.complete=false;}
    }else{s.cursor=null;s.complete=false;}
    s.error='';fsPanAuditSave(s);
   }else if(now-s.logAt>=6000&&ready.length){
    const [id,x]=ready[0];s.logAt=now;
    let evidence=null,reason='Empty attack log';
    try{const body=await fsReadTornUrl('https://api.torn.com/v2/torn/attacklog?striptags=true&log='+encodeURIComponent(x.code),PDA_KEY,true);evidence=fsPanHitEvidence(x.attacker,body);if(evidence&&body?._metadata?.links?.next)evidence.unknown++;}catch(e){reason='Attack log '+fsPanErrorLabel(e);}
    if(fsPanAudit!==s||fsPanAuditKey()!==key)return;
    if(evidence===null){x.failures=(x.failures||0)+1;x.retryAt=Date.now()+Math.min(300000,15000*2**Math.min(x.failures-1,5));s.error=reason+'; retry scheduled';}
    else{s.pending.delete(id);s.records.set(id,{attacker:x.attacker,...evidence});s.error='';fsPanAuditSave(s);}
   }
  }catch(e){s.error='Faction attacks '+fsPanErrorLabel(e)+'; retry scheduled';if(head){s.headOK=false;s.headAt=now;}else{s.cursor=null;s.complete=false;}}
  finally{s.busy=false;}
 }
