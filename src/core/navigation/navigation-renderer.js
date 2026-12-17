function fsUiRefreshRelated(){if(fsUiValid()&&fsUiRoute)fsUiDrawRelatedStrip(fsUiRelatedHost,fsUiSnapshot());}
function fsUiPaintNav(){
 const active=document.activeElement,hadFocus=!!active&&featureTabs.contains(active),label=hadFocus?active.textContent.trim():'';
 fsUiPhaseSeen=fsUiPhaseKey();fsUiCloseOverlay(false);featureTabs.replaceChildren();featureTabs.hidden=false;featureTabs.dataset.fsUiSeasonal=String(fsUiAllowed('seasonal'));featureTabs.classList.remove('fs-task-nav','fs-circle-nav','fs-grouped-nav','fs-simple-nav');featureTabs.classList.add('fs-ui-nav');
 const tools=make('div',null,featureTabs,'fs-ui-tools fs-ui-simple-tools');tools.setAttribute('role','navigation');tools.setAttribute('aria-label','Main navigation');
 const back=button('Back',tools,fsUiBack);addNavigationIcon(back,'nav_back','Back');back.setAttribute('aria-label','Back within FactionStaxx');
 const home=button('Home',tools,()=>{if(fsUiRoute?.key!=='@home')void fsUiGo({key:'@home'});});addNavigationIcon(home,'nav_home','Home');home.setAttribute('aria-current',fsUiRoute?.key==='@home'?'page':'false');
 const search=button(null,tools,fsUiOpenAllTools);fsControlIcon(search,'search');make('span','Tools',search,'fs-nav-label');search.setAttribute('aria-label','All tools');
 if(fsNotificationsAllowed()){const notifications=button('Notifications',tools,()=>void fsOpenNotifications());addNavigationIcon(notifications,'nav_bell','Alerts');notifications.setAttribute('aria-label','Notifications');}
 fsUiDrawRelatedStrip(fsUiRelatedHost,fsUiSnapshot());
 if(hadFocus)([...tools.querySelectorAll('button')].find(b=>b.textContent.trim()===label)||home).focus({preventScroll:true});
}
