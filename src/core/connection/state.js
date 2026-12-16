const identityCache='factionstaxx-recognition-v1',sessionCache='factionstaxx-verified-session-v1',resumeCache='factionstaxx-resume-v1';
let identity=null,recognizing=false,connecting=false,verified=null,session=null,identityCheckedAt=0,identityRetryAt=0;
let connectionEpoch=0,lastSessionAttempt=0,sessionSyncTimer=null,identityKeyProof=null;
let identityWarning='',lastWarDataAt=0,ordersLastAt=0;
function lastWarUpdateLabel(){return lastWarDataAt>0?new Date(lastWarDataAt).toISOString().slice(11,16)+' TCT':'unknown';}
function updateReliabilityUI(){
 const valid=identity?.member&&verified?.id===identity.id&&session?.expires>Date.now();
 const cooling=fsTornCooldownUntil()>Date.now();
 const show=!!((identityWarning||cooling)&&valid),war=show&&warWorkspaceActive();
 reliabilityNotice.hidden=!show;barRetryNotice.hidden=!show;
 reliabilityNotice.textContent=show?'Temporary API issue: '+(identityWarning||'Torn API cooldown')+'. '+(war?'Cached war information last verified '+lastWarUpdateLabel()+'. Not live; target availability may have changed.':'Existing verified session remains valid.')+' Retrying automatically.':'';
 barRetryNotice.textContent=show?(war?'Cached '+lastWarUpdateLabel():'Retrying'):'';
 barRetryNotice.title=reliabilityNotice.textContent;
}
function setReliabilityWarning(text){if(text&&typeof fsCasinoNativeTransition==='function')fsCasinoNativeTransition();identityWarning=text||'';updateReliabilityUI();}
function temporaryWorkerError(e){return e?.status===408||e?.status===429||e?.status>=500||!e?.status&&/unavailable|timed out|cross-origin|transport|network|connection failed/i.test(e?.message||'');}
const readSession=k=>{try{return JSON.parse(sessionStorage.getItem(k)||'null')}catch{return null}};
const writeSession=(k,v)=>{try{if(v===null)sessionStorage.removeItem(k);else sessionStorage.setItem(k,JSON.stringify(v))}catch{}};
