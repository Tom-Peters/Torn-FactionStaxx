async function fsOpenNotifications(){
 if(!fsNotificationsAllowed())return;
 open(true);if(!fsUiValid()||!fsNotificationsAllowed()||featureHost.hidden)return;
 const overlay=fsUiOpenOverlay('Notification Centre'),auth=session.token,epoch=connectionEpoch,player=identity.id;
 const live=()=>fsUiOverlay===overlay&&overlay.isConnected&&fsUiValid()&&fsNotificationsAllowed()&&session.token===auth&&connectionEpoch===epoch&&identity.id===player;
 const host=make('div',null,overlay,'fs-notification-list');let busy=false;
 const render=async()=>{
  if(!live()||busy)return;busy=true;host.replaceChildren();make('p','Loading faction notifications\u2026',host,'sx-caption');
  try{
   const data=await v3('inbox','GET',auth);if(!live())return;
   if(!Array.isArray(data?.messages))throw Error('Invalid inbox');
   const n=Number.isSafeInteger(data.unreadCount)&&data.unreadCount>=0?data.unreadCount:null;
   if(n!==null){verified.messageNotice={...verified.messageNotice,unread:n};fsPaintNotificationBell();}
   host.replaceChildren();const summary=make('div',null,host,'fs-notification-summary');make('small','Faction notifications',summary,'sx-caption');make('strong',n===null?'Unread count unavailable':n+' unread faction messages',summary);
   if(!data.messages.length)make('p','No current faction messages.',host,'fs-notification-empty sx-caption');
   for(const m of data.messages){
    if(typeof m.id!=='string'||!/^[a-f0-9]{32}$/.test(m.id))continue;
    const card=make('section',null,host,'sx-card fs-notification-card');card.dataset.read=String(Boolean(m.acknowledged));card.dataset.priority=String(m.priority==='priority');
    make('strong',String(m.title||'Faction message'),card);
    make('p',(m.acknowledged?'Read':'Unread')+(m.priority==='priority'?' \u00b7 Priority':'')+' \u00b7 '+stamp(m.created),card,'fs-notification-meta sx-caption');
    const body=make('p',String(m.text||''),card);body.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere';
    if(m.id.startsWith('a10d3e52')&&fsUiAllowed('@war'))button('Open My War',card,()=>{if(live())void fsUiGo({key:'@war',tab:'mine:mine'});});
    if(!m.acknowledged)button('Mark as read',card,async()=>{
     if(!live()||busy)return;busy=true;const status=make('p','Saving\u2026',card,'sx-caption');
     try{await v3('inbox','PUT',auth,{id:m.id});if(live()){busy=false;await render();}}
     catch{if(live())status.textContent='Could not mark as read. Please retry.';}
     finally{busy=false;}
    });
   }
   if(n!==null&&data.messages.length===100)make('p','Showing up to 100 current messages. Unread messages appear first.',host,'sx-caption');
   const actions=make('div',null,host,'fs-notification-actions');const refresh=button('Refresh notifications',actions,()=>void render());fsControlIcon(refresh,'refresh');
   if(fsUiAllowed('@settings'))button('Discord notification settings',actions,()=>{if(live())void fsUiGo({key:'@settings',tab:'discord'});});
  }catch{if(live()){host.replaceChildren();make('p','Notifications unavailable. Please retry.',host,'sx-warn');button('Retry',host,()=>void render());}}
  finally{busy=false;}
 };
 await render();
}
