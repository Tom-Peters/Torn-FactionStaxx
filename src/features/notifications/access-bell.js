// Use existing authenticated member session and inbox; do not revive retired routes.
function fsNotificationsAllowed(){return !!(identity?.member&&verified?.id===identity.id&&session?.token&&session.expires>Date.now()&&verified.permissions?.includes('inbox'));}
function fsPaintNotificationBell(){
 const allowed=fsNotificationsAllowed(),count=allowed&&Number.isSafeInteger(verified?.messageNotice?.unread)&&verified.messageNotice.unread>=0?verified.messageNotice.unread:null;
 fsNotificationBell.hidden=!allowed;
 const label=count===null?'Open Notification Centre \u2014 unread count unavailable':'Open Notification Centre \u2014 '+count+' unread';
 fsNotificationBell.textContent='\ud83d\udd14'+(count>0?' '+(count>99?'99+':count):'');
 fsNotificationBell.title=label;fsNotificationBell.setAttribute('aria-label',label);
}
