function fsUiIndexFresh(key,now=Date.now()){
 const scan=fsUiIndexScans.get(key),age=now-Number(scan?.at);
 return fsUiAllowed(key)&&!!scan&&scan.revision===featureCacheRevision&&age>=0&&age<300000;
}
function fsUiLoadSearchRecords(live,draw,note){
 const auth=session.token,owner=fsUiOwner,valid=()=>live()&&session?.token===auth&&fsUiOwner===owner;
 const freshIndex=fsUiIndexFresh;
 const tasks=[];
 if(fsUiAllowed('circle_member')&&!freshIndex('circle_member'))tasks.push((async()=>{const route=featureRoute('circle_home'),c=readFeatureCache('circle_home',route,auth),r=c?{me:verified,data:c.data}:await fetchFeatureCached('circle_home',route,auth);if(valid()&&accessSignature(r.me)===accessSignature(verified))fsUiIndexData('circle_home',r.data);})());
 if(fsUiAllowed('competitions')&&!freshIndex('competitions'))tasks.push((async()=>{const r=await fetchFeatureCached('competitions',featureRoute('competitions'),auth);if(valid()&&accessSignature(r.me)===accessSignature(verified))fsUiIndexData('competitions',r.data);})());
 if(fsUiAllowed('war_history')&&!freshIndex('war_history'))tasks.push((async()=>{const r=await v3('war-archive','GET',auth);if(valid()&&Array.isArray(r?.archive))fsUiIndexRows('war_history',r.archive.map(a=>({id:a.warId,name:a.opponentName||'Faction #'+a.opponent})));})());
 if(fsUiAllowed('@event_archive'))fsUiIndexEvents();
 if(!tasks.length){draw();return;}
 note.textContent='Checking authorised search records...';
 void Promise.allSettled(tasks).then(results=>{if(valid()){note.textContent=results.some(x=>x.status==='rejected')?'Some records unavailable; available tools and records are shown.':'Search available tools and records.';draw();}});
}

function fsUiName(r,now=Date.now()){
 if(r.key==='@settings'&&r.tab){const label={cpr:'My CPR sharing',discord:'Discord verification & notifications',ffscouter:'FFScouter settings',medical:'My medical profile'}[r.tab]||fsSettingsCategories.find(x=>x[0]===r.tab)?.[1];if(label)return label;}
 const e=r.id!=null?fsUiIndex.get(r.key+':'+r.id):null,member=r.id!=null&&['reports','circle_development','case_management'].includes(r.key)?fsUiIndex.get('circle_member:'+r.id):null;
 const label=fsUiLabels[r.key]||r.key;
 if(member&&now-member.at<300000&&fsUiAllowed('circle_member'))return label+' / '+member.name;
 if(e&&now-e.at<300000&&fsUiAllowed(r.key))return e.name;
 return r.id!=null&&['reports','circle_development','case_management','circle_member'].includes(r.key)?label+' / #'+r.id:label;
}
