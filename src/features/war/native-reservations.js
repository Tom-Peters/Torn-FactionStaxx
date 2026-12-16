 // Only consume projected own roles and claim ownership for ordinary members.
 function fsNativeReservation(intel,owner,canSkull,now){
  if(!intel)return {label:'',tone:'',blocked:null,assigned:null,detail:''};
  const role=['primary','backup','duty'].includes(intel.assignmentRole)?intel.assignmentRole:null;
  const claim=intel.claim&&typeof intel.claim.mine==='boolean'&&Number.isFinite(intel.claim.expires)&&intel.claim.expires>now?intel.claim:null;
  const legacyClaim=intel.activeClaim&&Number.isFinite(intel.activeClaim.expires)&&intel.activeClaim.expires>now?{mine:Number(intel.activeClaim.hitter)===owner,expires:intel.activeClaim.expires}:null;
  const c=claim||legacyClaim,a=intel.assignment;
  const ownRole=role||(canSkull&&Number(a?.primary)===owner?'primary':canSkull&&Array.isArray(a?.backups)&&a.backups.map(Number).includes(owner)?'backup':null);
  const assigned=Boolean(ownRole||a||intel.heavy==='assigned');
  const blocked=c&&!c.mine?true:typeof intel.reservation==='boolean'?intel.reservation:ownRole==='backup'?true:a&&ownRole!=='primary'?true:ownRole==='primary'?false:null;
  const expiry=c?' | Claim expires '+new Date(c.expires).toISOString().slice(11,16)+' TCT':'';
  if(c&&!c.mine)return {label:ownRole==='backup'?'Backup - claimed':'Reserved - claimed',tone:'reserved',blocked:true,assigned,detail:'Another member has an active claim'+expiry};
  if(blocked===true)return {label:ownRole==='backup'?'Your backup - wait':'Reserved - do not hit',tone:'reserved',blocked,assigned,detail:'Active assignment; coordinate with the primary hitter before attacking'+expiry};
  if(ownRole)return {label:ownRole==='primary'?'Your primary':ownRole==='backup'?'Your backup':'Your duty',tone:'assigned',blocked,assigned,detail:'Your verified '+ownRole+' role'+expiry};
  if(c?.mine)return {label:'Your claim',tone:'assigned',blocked,assigned,detail:'Your active claim'+expiry};
  if(assigned)return {label:'Skull assigned - check orders',tone:'reserved',blocked,assigned,detail:'Assignment detected; personal permission not confirmed'};
  return {label:'',tone:'',blocked,assigned:typeof intel.reservation==='boolean'?false:null,detail:''};
 }
 // Black Skull targets are protected for ordinary members; the online
 // turtle warning requires a fresh observation plus Torn's ready status.
 function fsNativeSkullSignal(intel,status,now){
  const kind=['assigned','manual','claimed','potential'].includes(intel?.skullTarget)?intel.skullTarget:intel?.heavy==='assigned'?'assigned':intel?.heavy==='potential'?'potential':null;
  if(!kind)return null;
  if(kind==='potential')return {kind,turtle:false,blocked:null,label:'POTENTIAL BLACK SKULL - NOT RESERVED'};
  const claim=intel?.claim,activeClaim=Number.isFinite(claim?.expires)&&claim.expires>now;
  const authorised=intel?.reservation===false&&!(activeClaim&&claim.mine===false)&&(intel?.assignmentRole==='primary'||(activeClaim&&claim.mine===true));
  const fresh=Number.isFinite(intel?.observedAt)&&intel.observedAt<=now&&now-intel.observedAt<=90000;
  const turtle=fresh&&intel?.actionStatus==='Online'&&status==='ready'&&!authorised;
  return {kind,turtle,blocked:!authorised,label:turtle?'BLACK SKULL ONLINE - TURTLE':authorised?'BLACK SKULL - YOUR TARGET':kind==='manual'?'BLACK SKULL MANUAL - DO NOT HIT':'BLACK SKULL RESERVED - DO NOT HIT'};
 }
 // Match WarStaxx's visible name-side skull; use only server-projected member-safe flags.
 function fsNativeSkullBadge(row,anchor,signal){
  const existing=row.querySelector('.fsnw-skull-mark');
  if(!signal||!anchor){existing?.remove();return;}
  const badge=existing||document.createElement('span');
  if(!existing){badge.className='fsnw-skull-mark';row.append(badge);}
  const candidate=signal.kind==='potential';badge.textContent=candidate?'\u2620?':'\u2620';badge.setAttribute('data-fsnw-kind',signal.kind);
  const label=candidate?'Potential Black Skull target (strength evidence only; not assigned or reserved)':signal.blocked?'Black Skull protected target - do not hit':'Black Skull - your authorised target';
  if(badge.title!==label)badge.title=label;
  badge.setAttribute('aria-label',label);
 }
 function fsNativeProtectedReservation(reservation,signal){
  if(!signal?.blocked)return reservation;
  return {...reservation,blocked:true,assigned:true,tone:'reserved',label:signal.label,detail:signal.label};
 }
 function fsNativeAssignmentMatch(match,reservation){
  if(reservation.blocked===true)return {...match,label:match.role?match.role+' - unavailable':match.label,recommended:false,tone:'reserved'};
  if(reservation.assigned&&reservation.blocked===null&&!match.recommended)return {...match,recommended:false,tone:'reserved'};
  return match;
 }
