async function fsOpenNotifications(){
 if(!fsNotificationsAllowed())return;
 open(true);if(!fsUiValid()||!fsNotificationsAllowed()||featureHost.hidden)return;
 const overlay=fsUiOpenOverlay('Notification Centre'),auth=session.token,epoch=connectionEpoch,player=identity.id;
 const live=()=>fsUiOverlay===overlay&&overlay.isConnected&&fsUiValid()&&fsNotificationsAllowed()&&session.token===auth&&connectionEpoch===epoch&&identity.id===player;
 const host=make('div',null,overlay,'fs-notification-list');let busy=false;
 const render=async()=>{
  if(!live()||busy)return;busy=true;host.replaceChildren();fsOverlayFeedback(host,'Loading faction notifications\u2026');
  try{
   const data=await v3('inbox','GET',auth);if(!live())return;
   if(!Array.isArray(data?.messages))throw Error('Invalid inbox');
   const n=Number.isSafeInteger(data.unreadCount)&&data.unreadCount>=0?data.unreadCount:null;
   if(n!==null){verified.messageNotice={...verified.messageNotice,unread:n};fsPaintNotificationBell();}
   host.replaceChildren();const summary=make('div',null,host,'fs-notification-summary');make('small','Faction notifications',summary,'sx-caption');make('strong',n===null?'Unread count unavailable':n+' unread faction messages',summary);
   if(!data.messages.length)fsOverlayFeedback(host,'No current faction messages.','fs-notification-empty sx-caption');
   for(const m of data.messages){
    if(typeof m.id!=='string'||!/^[a-f0-9]{32}$/.test(m.id))continue;
    const card=fsNotificationCard(host,String(m.title||'Faction message'),(m.acknowledged?'Read':'Unread')+(m.priority==='priority'?' \u00b7 Priority':'')+' \u00b7 '+stamp(m.created),String(m.text||''),m.acknowledged,m.priority==='priority');
    if(m.id.startsWith('a10d3e52')&&fsUiAllowed('@war'))button('Open My War',card,()=>{if(live())void fsUiGo({key:'@war',tab:'mine:mine'});});
    if(!m.acknowledged)button('Mark as read',card,async()=>{
     if(!live()||busy)return;busy=true;const status=fsOverlayFeedback(card,'Saving\u2026');
     try{await v3('inbox','PUT',auth,{id:m.id});if(live()){busy=false;await render();}}
     catch{if(live())status.textContent='Could not mark as read. Please retry.';}
     finally{busy=false;}
    });
   }
   if(n!==null&&data.messages.length===100)make('p','Showing up to 100 current messages. Unread messages appear first.',host,'sx-caption');
   const actions=make('div',null,host,'fs-notification-actions');const refresh=fsActionButton(actions,'Refresh notifications',()=>void render(),{icon:'refresh'});
   if(fsUiAllowed('@settings'))button('Discord notification settings',actions,()=>{if(live())void fsUiGo({key:'@settings',tab:'discord'});});
  }catch{if(live()){host.replaceChildren();fsOverlayFeedback(host,'Notifications unavailable. Please retry.','sx-warn',true);button('Retry',host,()=>void render());}}
  finally{busy=false;}
 };
 await render();
}
