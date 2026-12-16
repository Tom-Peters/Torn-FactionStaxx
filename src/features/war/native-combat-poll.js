 async function fsPollNativeCombatFeed(){
  const key=fsNativeCombatKey(),now=Date.now();
  if(key!==fsNativeCombatFeed.key){fsNativeCombatFeed={key,attempt:0,at:0,data:null,status:'Connecting'};fsFinishSharedMomentum={key,data:null};}
  if(!key||document.hidden||fsNativeCombatBusy||now-fsNativeCombatFeed.attempt<60000)return;
  fsNativeCombatBusy=true;fsNativeCombatFeed.attempt=now;
  const cache=fsNativeCombatFeed;let failure='Worker unavailable';
  try{
   const auth=session.token,scope=canViewWarReadiness(verified)?'all':'members';
   // Only combine contribution when its native consumer is actually eligible.
   const includeContribution=fsCombatPref('native')&&!document.getElementById('wsnw-toolbar')&&/^#\/war(?:\/|$)/i.test(location.hash||'')&&document.querySelector('.faction-war ul.members-list > li.your');
   const shared=includeContribution?await fsReadOperationalFeed(auth,scope):null;
   if(fsNativeCombatKey()!==key)return;
   const r=shared||await v3('war-native-combat','GET',auth);
   if(fsNativeCombatKey()!==key)return;
   if(r?.phase?.warId!==verified.war.warId||!Array.isArray(r.rows)||!Array.isArray(r.friendly)||!r.energy)throw Error('Combat summary unavailable');
   fsFinishSharedMomentum={key,data:r.momentum??null};
   const audit=r.panAudit;
   if(audit?.source==='CoreStaxx'&&Array.isArray(audit.rows)){const rows=new Map(audit.rows.filter(p=>validId(Number(p.id))&&[p.wrong,p.checked,p.pending,p.unknown].every(n=>Number.isSafeInteger(n)&&n>=0)).map(p=>[Number(p.id),p]));cache.panAudit={version:audit.version,at:Date.now(),rows,outgoing:new Map(r.friendly.filter(p=>validId(Number(p.id))&&Number.isSafeInteger(p.outgoing)&&p.outgoing>=0).map(p=>[Number(p.id),p.outgoing]))};}
   else cache.panAudit=null;
   const memberCombat=Array.isArray(r.memberCombat)?new Map(r.memberCombat.filter(p=>validId(Number(p.id))&&[faction,Number(verified.war.opponentId)].includes(Number(p.side))).map(p=>[Number(p.side)+':'+Number(p.id),p])):null;
   if(cache.panAudit&&memberCombat)cache.panAudit.combat=new Map([...memberCombat.values()].filter(p=>Number(p.side)===faction).map(p=>[Number(p.id),p]));
   cache.data={memberCombat,officialScore:r.officialScore??null,energy:fsWarEnergyFromSummary(r),lastRecorded:r.lastRecorded??null,underFire:r.underFire,coverage:r.coverage??null,enemies:new Map(r.rows.filter(p=>validId(Number(p.id))).map(p=>[Number(p.id),p])),friendly:new Map(r.friendly.filter(p=>validId(Number(p.id))).map(p=>[Number(p.id),p])),source:'CoreStaxx'};
   cache.at=Date.now();cache.status=memberCombat?.size?'Connected':'Combat detail unavailable';
  }catch(e){
   failure=Number.isInteger(e?.status)?'Worker HTTP '+e.status:e?.message==='Worker archive empty'?'Worker archive empty':'Worker unavailable';
   if(fsNativeCombatKey()!==key||cache!==fsNativeCombatFeed)return;
   cache.status=failure;
   // Keep the last fresh shared observation; never replace it with a personal API sample.
  }
  finally{fsNativeCombatBusy=false;if(fsNativeCombatKey()===key){fsPaintLiveWarStrip(Date.now());fsSyncNativeCombat();}}
 }
