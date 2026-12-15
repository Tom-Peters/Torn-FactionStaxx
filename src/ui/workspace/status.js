function fsUiStatus(parent,state,title,detail,retry=null){
 const card=make('section',null,parent,'fs-ui-status');card.dataset.state=state;
 card.setAttribute('role',state==='error'?'alert':'status');card.setAttribute('aria-live',state==='error'?'assertive':'polite');
 if(state==='loading')card.setAttribute('aria-busy','true');
 const head=make('div',null,card,'fs-ui-status-heading');fsControlIcon(head,state==='loading'?'refresh':'empty');make('strong',title,head);
 if(detail)make('p',detail,card,'sx-caption');
 if(retry&&state==='error'){const b=button('Retry',card,retry);b.setAttribute('aria-label','Retry '+title);fsControlIcon(b,'refresh');}
 return card;
}
