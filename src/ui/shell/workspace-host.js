const featureHost=make('section',null,panel,'fs-ui-workspace-host');featureHost.hidden=true;
const featureTabs=make('nav',null,featureHost,'sx-tabs');
const fsUiRelatedHost=make('nav',null,featureHost,'fs-ui-related-strip');fsUiRelatedHost.hidden=true;fsUiRelatedHost.setAttribute('aria-label','Related tools');
const featureBody=make('div',null,featureHost,'fs-feature-body fs-compact-workspace');
 let usualWarView=false,warViewNodes=null,renderedWarMode=null,renderedWarId=null,warReadinessView=null;
 const warViewToggle=button(null,headerActions,()=>{if(fsUiValid()&&fsUiAllowed('@war'))void fsUiGo({key:fsUiRoute?.key==='@war'?'@home':'@war'});},'fs-dashboard-switch');headerActions.insertBefore(warViewToggle,settingsButton);warViewToggle.hidden=true;warViewToggle.setAttribute('aria-label','Show usual dashboard');
 featureTabs.classList.add('fs-feature-nav');featureTabs.setAttribute('aria-label','Faction sections');
 const notices=make('div',null,panel,'fs-notices');notices.setAttribute('role','group');notices.setAttribute('aria-label','Faction notifications');briefingButton.dataset.notice='briefing';developmentNotice.dataset.notice='development';notices.append(developmentNotice,briefingButton);identityBox.after(notices,featureHost);
 const ordersBox=make('details',null,panel,'fs-orders');make('summary','Current orders & shortcuts',ordersBox);ordersBox.append(action,metrics,refresh,status,results,nav);identityBox.append(settings);fsSettingsTag('account',settings);ordersBox.open=false;
