function fsUiOcPreferences(){return fsViewState('ui-oc-filters',()=>({query:'',participation:'all',historySort:'completed',roleSort:'lastAt',historyReverse:false,roleReverse:false}));}
function fsUiRosterPrefs(){return fsViewState('member-roster',()=>({expanded:new Set(),limit:25,query:'',sort:'total',filter:'all',reversed:false,layout:'comparison',compareView:'overview',tableScroll:0}));}
function fsUiWarHistoryMode(r){return r?.tab==='archive'||(r?.tab!=='comparison'&&validId(Number(r?.id)))?'archive':'comparison';}
function fsUiWarReportPrefs(){return fsViewState('ui-war-report',()=>({range:'10',sortKey:'officialScore',query:'',metric:'officialScore',view:'overview',timelinePage:0,trendFilter:'all',selected:null}));}
function fsUiMemberPrefs(id){return fsViewState('ui-member-view:'+id,()=>({tab:'overview',timelineType:'all',folds:{},tabScroll:{}}));}
// Session-local presentation preferences only; no DOM or evidence stored.
function fsUiMemberFold(card,prefs,key,defaultOpen=false){
 const folds=prefs.folds??(prefs.folds={});
 card.open=typeof folds[key]==='boolean'?folds[key]:defaultOpen;
 card.addEventListener('toggle',()=>{if(card.isConnected)folds[key]=card.open;});
 return card;
}
