 function fsCombatPlayerId(a){
  try{const u=new URL(a.getAttribute('href'),location.href);if(u.protocol!=='https:'||!/^(www\.)?torn\.com$/i.test(u.hostname)||u.pathname.toLowerCase()!=='/profiles.php')return null;
   const v=[...u.searchParams].find(([k])=>k.toLowerCase()==='xid')?.[1];return /^[1-9][0-9]{0,9}$/.test(v||'')?Number(v):null;
  }catch{return null;}
 }
 function fsCombatTarget(id){return Number.isSafeInteger(id)&&id>0&&id!==Number(identity?.id);}
 function fsCombatName(a){
  return /^[A-Za-z0-9_-]{1,40}(?:\s*\[\d+\])?$/.test(String(a.textContent||'').trim())&&!a.closest('#factionstaxx-status-host,#warstaxx-root,#staxx-hub-root,[role="tooltip"],[role="menu"],[contenteditable="true"],.wsnw-intel,.fsnw-intel,.ws-page-bse,.fs-page-bse,#factionstaxx-root,#factionstaxx-profile-intel,#tch-root,#hhj-compact-panel');
 }
 function fsCombatBand(ff){return !Number.isFinite(ff)||ff<1?'unknown':ff<=2?'easy':ff<=3.5?'moderate':ff<=4.5?'hard':'extreme';}
 function fsCombatTotal(n){if(!Number.isFinite(n)||n<=0)return '?';for(const [d,u] of [[1e12,'t'],[1e9,'b'],[1e6,'m'],[1e3,'k']])if(n>=d){const v=n/d;return Number(v.toFixed(v>=100?0:v>=10?1:2)).toLocaleString('en-GB')+u;}return n.toLocaleString('en-GB');}
