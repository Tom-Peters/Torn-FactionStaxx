function fsSeasonalContext(now=Date.now()){
 const year=new Date(now).getUTCFullYear();
 const prior=fsSeasonalEngine.christmasTown(year-1,fsOfficialChristmasWindow(year-1));
 const current=fsSeasonalEngine.christmasTown(year,fsOfficialChristmasWindow(year));
 const event=fsSeasonalEngine.phase(prior,now)!=='off-season'?prior:current;
 return {event,phase:fsSeasonalEngine.phase(event,now),now};
}
function fsSeasonalAllowed(member,account,grant,warActive,now=Date.now()){
 return !!(account?.member&&member?.id===account.id&&grant?.token&&grant.expires>now&&!warActive&&fsSeasonalContext(now).phase!=='off-season');
}
// Preserve caller-supplied visibility/authority and only then inspect the owner and event year.
function fsSeasonalOwnerCurrent(check,member,year){return check()&&verified?.id===member&&fsSeasonalContext().event.year===year;}
function fsSeasonalReadJson(key,fallback){try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch{return fallback}}
function fsSeasonalReadPrefixedJson(prefix,suffix,fallback){try{return fsSeasonalReadJson(prefix+suffix,fallback)}catch{return fallback}}
function fsSeasonalTiming(context){
 const {event,phase,now}=context;
 if(phase==='preparation')return warTime(event.startMs,now)+(event.confirmed?' to opening':' to estimated opening');
 if(phase==='active'||phase==='ending')return warTime(event.endMs,now)+' remaining';
 if(phase==='review')return 'Event finished';
 return 'Awaiting official confirmation';
}
// BEGIN CHRISTMAS EVENT TIME
// Presentation only: never change the server's phase, orders or objective targets.
function fsChristmasEventState(context,factionPhase,mode,allowed){
 if(!allowed||!context?.event||!['training','peace','recovery'].includes(factionPhase)||['preparing','stacking','war'].includes(mode))return null;
 if(context.event.confirmed===true&&['active','ending'].includes(context.phase))return 'event';
 if(['preparation','awaiting-confirmation'].includes(context.phase))return 'preview';
 return null;
}
function fsChristmasEventProgress(raw,now){
 const rewards=fsCtDaily(raw,fsCtDay(now)),done=rewards.coupons+[rewards.santa,rewards.wheel,rewards.present].filter(Boolean).length;
 const next=rewards.present===false?'Pick a Present':rewards.coupons<5?'Collect '+(5-rewards.coupons)+' remaining coupons':!rewards.wheel?'Spin the Wheel':!rewards.santa?'Find roaming Santa':'Explore for loot or missing globes';
 return {done,total:8,next,complete:done===8};
}
// END CHRISTMAS EVENT TIME
function fsChristmasDisplayMode(now=Date.now(),w=verified?.war){
 return fsChristmasEventState(fsSeasonalContext(now),w?.phase,warMode(w,now),allowedFeature('seasonal'));
}
// Live native UI is evidence for on-page personal tools, not a confirmed
// faction calendar, competition window, or permission to share rewards.
function fsChristmasNativeLivePage(){
 if(location.pathname!=='/christmas_town.php'||document.hidden||!document.hasFocus()||!allowedFeature('seasonal')||warWorkspaceActive())return false;
 const town=document.querySelector('#christmastownroot'),map=town?.querySelector('.items-layer');
 if(!map?.isConnected||!town.getClientRects().length||!map.getClientRects().length)return false;
 const r=map.getBoundingClientRect();
 return r.width>0&&r.height>0&&getComputedStyle(town).visibility==='visible'&&getComputedStyle(map).visibility==='visible';
}
function fsChristmasPersonalToolsActive(){
 return fsChristmasOverlayCurrent()&&(fsChristmasDisplayMode()==='event'||fsChristmasNativeLivePage());
}
function fsChristmasStatusProgress(now=Date.now()){
 const context=fsSeasonalContext(now);let raw={};
 try{raw=JSON.parse(localStorage.getItem('factionstaxx-christmas-sessions-v1:'+verified.id+':'+context.event.year+':daily')||'null')??{}}catch{}
 return fsChristmasEventProgress(raw,now);
}
function fsOpenChristmasStatus(view='overview'){
 if(!allowedFeature('seasonal')||warWorkspaceActive())return;
 open(true);if(fsUiAllowed('seasonal'))void fsUiGo({key:'seasonal',tab:view});
}
