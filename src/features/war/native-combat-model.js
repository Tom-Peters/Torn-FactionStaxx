 // Enemy command intelligence remains scoped to the existing server-side permissions.
 let fsNativeEnemyIntel={key:'',at:0,fresh:false,rows:new Map()},fsNativeEnemyBusy=false;
 let fsNativeMember={key:'',at:0,data:null},fsNativeMemberBusy=false;
 let fsNativeCombatFeed={key:'',attempt:0,at:0,data:null,status:'Connecting'},fsNativeCombatBusy=false;
 function fsNativeCombatKey(){return fsLiveContext()&&verified?.permissions?.includes('war')?fsLiveContext()+':'+session.token:'';}
 function fsNativeCombatData(now){const key=fsNativeCombatKey();return key&&key===fsNativeCombatFeed.key&&now-fsNativeCombatFeed.at<=180000?fsNativeCombatFeed.data:null;}
 function fsNativeEnergySplit(energy){const a=energy?.ours,b=energy?.theirs;if(![a,b].every(n=>Number.isFinite(n)&&n>=0)||a+b<=0||!Number.isFinite(a+b))return null;return {ours:100*a/(a+b),theirs:100*b/(a+b)};}
 function fsCoreCombatScore(now){const score=fsNativeCombatData(now)?.officialScore;return score&&Number.isFinite(score.at)&&score.at<=now&&now-score.at<=600000&&[score.ours,score.theirs].every(n=>Number.isFinite(n)&&n>=0)?{...score,gap:score.ours-score.theirs,start:Number(verified?.war?.startAt)/1000,target:null,observedAt:score.at,source:'CoreStaxx'}:null;}
 function fsNativeEnergyLabel(now){const e=fsNativeCombatData(now)?.energy;const show=n=>Number.isFinite(n)&&n>=0?'~'+n.toLocaleString('en-GB')+' E':'?';return 'Attack E: Us '+show(e?.ours)+' | Them '+show(e?.theirs);}
 function fsNativeArchiveStatus(c){
  if(!c||!Number.isSafeInteger(c.checkedMs)||!Number.isSafeInteger(c.matureMs)||c.checkedMs<0||c.matureMs<0||c.checkedMs>c.matureMs)return 'Archive coverage unknown';
  if(!c.matureMs)return 'Archive checks warming up';
  const pct=Math.floor(c.checkedMs/c.matureMs*100);
  return 'Archive '+pct+'% checked (older history)'+(Number.isSafeInteger(c.gaps)&&c.gaps>0?' | '+c.gaps+' unchecked '+(c.gaps===1?'gap':'gaps'):'')+' | Recent tail unchecked';
 }
 function fsNativeCombatStatus(now){const d=fsNativeCombatData(now);const age=at=>Number.isFinite(at)&&at<=now?Math.floor((now-at)/60000)+'m ago':'unknown';return d?d.source+' | '+(Number.isFinite(d.energy?.ours)||Number.isFinite(d.energy?.theirs)?'Recorded war attacks':'No captured war attacks')+(d.lastRecorded?' | Last recorded war attack: us '+age(d.lastRecorded.ours)+', them '+age(d.lastRecorded.theirs):'')+(d.source==='CoreStaxx'?' | '+fsNativeArchiveStatus(d.coverage):''):fsNativeCombatFeed.data?'Feed stale | '+fsNativeCombatFeed.status:fsNativeCombatFeed.status;}
 function fsWarEnergyFromSummary(r){
   const sum=rows=>{const total=(Array.isArray(rows)?rows:[]).reduce((n,p)=>n+(Number.isSafeInteger(p?.outgoing)&&p.outgoing>=0?p.outgoing:0),0);return total>0?total*25:null;};
   if(r?.warEnergy&&Object.hasOwn(r.warEnergy,'ours')&&Object.hasOwn(r.warEnergy,'theirs')){
    const valid=n=>Number.isFinite(n)&&n>=0?n:null;
    return {ours:valid(r.warEnergy.ours),theirs:valid(r.warEnergy.theirs)};
   }
   return {ours:sum(r?.friendly),theirs:sum(r?.rows)};
  }
  function fsNativeDirectCombat(body,our,enemy,start,now){
  if(!Array.isArray(body?.attacks))throw Error('Attack log unavailable');
  const seen=new Set(),friendly=new Map(),enemies=new Map(),defenders=new Set();let ours=0,theirs=0,lastOurs=null,lastTheirs=null;
  for(const a of body.attacks){const id=Number(a.id??a.attack_id),at=Number(a.timestamp_ended??a.ended)*1000,af=Number(a.attacker?.faction?.id??a.attacker_faction_id??a.attacker_faction),df=Number(a.defender?.faction?.id??a.defender_faction_id??a.defender_faction),attacker=Number(a.attacker?.id??a.attacker_id),defender=Number(a.defender?.id??a.defender_id);
   if(!validId(id)||seen.has(id)||!Number.isFinite(at)||at<start||at>now||![our,enemy].includes(af)||af!==our&&df!==our)continue;seen.add(id);
   if(af===our&&df===enemy){ours++;lastOurs=Math.max(lastOurs??0,at);}else if(af===enemy&&df===our){theirs++;lastTheirs=Math.max(lastTheirs??0,at);}
   if(!validId(attacker))continue;
   const map=af===our?friendly:enemies,p=map.get(attacker)||{id:attacker,outgoing:0,recentHits:0},cross=af===our?df===enemy:df===our;
   if(cross){p.outgoing++;if(now-at<=300000&&/^(attacked|mugged|hospitali[sz]ed)$/i.test(String(a.result||''))){p.recentHits++;if(af===enemy&&validId(defender))defenders.add(defender);}}
   map.set(attacker,p);
  }
  return {energy:{ours:ours?ours*25:null,theirs:theirs?theirs*25:null},lastRecorded:{ours:lastOurs,theirs:lastTheirs},underFire:theirs?defenders.size:null,friendly,enemies,source:'Torn API (latest 100, partial)'};
 }
 const fsNativeEnergyTitle='Estimated recorded attacks between these two factions only: 25 E per captured attempt, including losses and stalemates. Lower bounds, not total energy spent. Missing records may undercount.';
