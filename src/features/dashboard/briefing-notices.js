function briefingDay(n){return Number.isSafeInteger(n)&&n>0&&n%86400===0&&n===Math.floor(Date.now()/86400000)*86400-86400}
function briefingSeen(day){
 try{return localStorage.getItem('factionstaxx-brief-seen-'+identity?.id)===String(day)}catch{return false}
}
let seenBriefDay=null;
// Public DOM transport carries only generic action categories, never member data or keys.
function publishFactionActions(){
 const live=!!(identity?.member&&session?.expires>Date.now()&&verified);
 const flags=[];
 if(live){
  if(!briefingButton.hidden)flags.push('briefing');
  if(!developmentNotice.hidden)flags.push('development');
  const phase=verified.war?.phase,at=verified.war?.observed;
  if(verified.permissions.includes('war')&&['war','preparation'].includes(phase)&&Number.isFinite(at)&&Date.now()-at>=0&&Date.now()-at<=600000)flags.push('orders');
 }
 const payload=flags.join(',');
 if(root.getAttribute('data-staxx-actions')!==payload){root.setAttribute('data-staxx-actions',payload);root.setAttribute('data-staxx-action-expires',String(live?Math.min(session.expires,Date.now()+600000):0));document.dispatchEvent(new CustomEvent('staxx:faction-actions-changed'))}
 else if(live)root.setAttribute('data-staxx-action-expires',String(Math.min(session.expires,Date.now()+600000)));
}
function updateBriefingNotice(){
 fsPaintNotificationBell();
 const b=verified?.briefingNotice;
 const allowed=!!(identity?.member&&session?.expires>Date.now()&&verified?.permissions?.includes('reports'));
 const unread=allowed&&briefingDay(b?.day)&&Number.isFinite(b?.asOf)&&seenBriefDay!==identity.id+':'+b.day&&!briefingSeen(b.day);
 briefingButton.hidden=!unread;
 briefingButton.textContent=unread?'New daily briefing - '+new Date(b.day*1000).toISOString().slice(0,10)+' TCT':'Daily briefing available';
 if(!developmentAlertAllowed()||developmentAlertPlayer!==identity?.id){developmentAlertCount=0;developmentAlertAt=0;developmentAlertPlayer=null}
 const alerts=developmentAlertAllowed()?developmentAlertCount:0;
 developmentNotice.hidden=!alerts;developmentNotice.textContent=alerts+' member'+(alerts===1?'':'s')+' require development review';
 toggle.textContent=alerts?'FS !':unread?'FS *':'FS';barOpen.textContent=toggle.textContent;
 const noticeLabels=[alerts?alerts+' development reviews':'',unread?'new daily briefing':''].filter(Boolean);const launcherLabel='Open FactionStaxx'+(noticeLabels.length?' - '+noticeLabels.join(', '):'');
 toggle.setAttribute('aria-label',launcherLabel);
 barOpen.setAttribute('aria-label',launcherLabel);
 publishFactionActions();
}
function markBriefingSeen(brief){
 if(!briefingDay(brief?.day)||!brief.hasData||!allowedFeature('reports')||!identity?.id)return;
 seenBriefDay=identity.id+':'+brief.day;
 try{localStorage.setItem('factionstaxx-brief-seen-'+identity.id,String(brief.day))}catch{}
 updateBriefingNotice();
}
