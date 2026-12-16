function fsUiStatus(parent,state,title,detail,retry=null){
 const card=make('section',null,parent,'fs-ui-status');card.dataset.state=state;
 card.setAttribute('role',state==='error'?'alert':'status');card.setAttribute('aria-live',state==='error'?'assertive':'polite');
 if(state==='loading')card.setAttribute('aria-busy','true');
 const head=make('div',null,card,'fs-ui-status-heading');fsControlIcon(head,state==='loading'?'refresh':'empty');make('strong',title,head);
 if(detail)make('p',detail,card,'sx-caption');
 if(retry&&state==='error'){const b=button('Retry',card,retry);b.setAttribute('aria-label','Retry '+title);fsControlIcon(b,'refresh');}
 return card;
}

// Existing live-region notice, preserving its tag, classes and explicit politeness.
function fsStatusNotice(parent,text,classes='sx-caption',tag='p',polite=false){
 const node=make(tag,text,parent,classes);node.setAttribute('role','status');
 if(polite)node.setAttribute('aria-live','polite');
 return node;
}
// Replace only the presentation fields the caller previously replaced.
function fsPaintStatusNotice(node,text,classes){node.textContent=text;node.className=classes;}

// Inline evidence/status text: tone is selected by the existing feature, never inferred here.
function fsStatusIndicator(parent,text,tone,tag='span'){return make(tag,text,parent,'sx-'+tone);}
