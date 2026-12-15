function fsWorkspaceError(parent,message,retry,label){
 const card=make('section',null,parent,'fs-empty fs-workspace-error');card.dataset.state='error';card.setAttribute('role','alert');const heading=make('div',null,card,'fs-empty-heading');fsControlIcon(heading,'empty');make('strong','Section unavailable',heading);
 make('p',message,card,'sx-caption');
 if(retry){const b=button('Retry this section',card,retry,'sx-primary');b.setAttribute('aria-label','Retry '+label);fsControlIcon(b,'refresh');}
 return card;
}
