function fsUiOpenOverlay(title){const previous=fsUiOverlay?fsUiOverlayReturn:document.activeElement;fsUiCloseOverlay(false);fsUiOverlayReturn=previous;const o=make('section',null,featureTabs,'fs-ui-overlay sx-card');fsUiOverlay=o;o.setAttribute('role','region');o.setAttribute('aria-label',title);const {close}=fsOverlayHeading(o,title,()=>fsUiCloseOverlay());close.focus({preventScroll:true});return o;}

// Shared overlay chrome, with caller-owned dismissal and focus.
function fsOverlayHeading(parent,title,onClose){
 const head=make('div',null,parent,'sx-row fs-ui-overlay-head'),heading=make('strong',title,head);
 heading.setAttribute('role','heading');heading.setAttribute('aria-level','2');
 const close=button('Close',head,onClose);return {head,heading,close};
}
// Navigation result presentation only; callers retain all admission checks and route state.
function fsOverlayResult(parent,label,detail,action){
 const control=button(null,parent,action,'fs-ui-result');make('strong',label,control);make('small',detail,control,'sx-caption');return control;
}
// Announce changes in an open overlay without moving focus or creating a second modal.
function fsOverlayFeedback(parent,text,classes='sx-caption',urgent=false){
 const note=make('p',text,parent,classes);note.setAttribute('role',urgent?'alert':'status');note.setAttribute('aria-live',urgent?'assertive':'polite');return note;
}
// Notification metadata is explicit; no status is inferred from message content.
function fsNotificationCard(parent,title,meta,message,read,priority){
 const card=make('section',null,parent,'sx-card fs-notification-card');card.dataset.read=String(Boolean(read));card.dataset.priority=String(Boolean(priority));
 make('strong',title,card);make('p',meta,card,'fs-notification-meta sx-caption');
 const body=make('p',message,card);body.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere';return card;
}
