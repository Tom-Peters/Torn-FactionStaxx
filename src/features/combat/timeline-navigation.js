function fsUiTimelineRows(data,access,perm,range,now=Date.now()){
 const rows=[],floor=now-range*86400000,add=(at,type,text)=>{if(Number.isFinite(at)&&at>=floor&&at<=now&&text)rows.push({at,type,text});};
 if(access.activity)for(const d of Array.isArray(data.activity)?data.activity:[]){if(!d.recorded)continue;const fields=[['gym','Gym E'],['hits','Hits'],['warE','War E'],['xanax','Xanax'],['refills','Refills']].filter(([k])=>Number.isFinite(d[k])&&d[k]>0).map(([k,l])=>l+' '+fmt(d[k]));add(d.day*1000,'Daily contribution',fields.join(' / '));}
 if(access.activity&&perm.includes('reports'))for(const o of data.contribution?.oc?.roles||[])add(o.at*1000,'Organised crime',String(o.name||'OC')+' / '+String(o.role||'Role unknown')+' / '+(o.success?'Successful':'Failed'));
 if(access.stats)for(const x of Array.isArray(data.scouterHistory)?data.scouterHistory:[])if(Number.isFinite(x.value)&&x.value>0)add(x.at,'FFScouter estimate','~'+fmt(x.value)+' / '+String(x.source||'Source unknown'));
 return rows.sort((a,b)=>b.at-a.at||a.type.localeCompare(b.type)).slice(0,150);
}
function fsUiTimelineGroups(rows,type='all'){
 const groups=new Map();for(const r of rows){if(type!=='all'&&r.type!==type)continue;const day=new Date(r.at).toISOString().slice(0,10);if(!groups.has(day))groups.set(day,[]);groups.get(day).push(r);}return [...groups].map(([day,entries])=>({day,entries}));
}
function fsUiRenderTimeline(parent,data,access,perm,range,pref){
 make('h3','Recorded member timeline / '+range+'d',parent);
 const rows=fsUiTimelineRows(data,access,perm,range);
 make('p','Captured activity, training, combat, OC and estimates. Competition and seasonal evidence are not included in this source. Dates are TCT.',parent,'sx-caption');
 const nav=fsSubnav(parent,'Timeline evidence filters'),list=make('div',null,parent,'fs-ui-timeline'),types=['all',...new Set(rows.map(r=>r.type))];
 function draw(type){pref.timelineType=type;fsSelectTab(nav,type);list.replaceChildren();const groups=fsUiTimelineGroups(rows,type);if(!groups.length)fsUiStatus(list,'empty','No dated evidence','No matching captured evidence is available in this period.');for(const group of groups){const section=make('section',null,list,'fs-ui-timeline-day');make('h4',group.day+' TCT',section);for(const r of group.entries){const card=make('div',null,section,'fs-ui-timeline-entry');make('strong',r.type,card);make('small',new Date(r.at).toISOString().slice(11,16)+' TCT',card,'sx-caption');make('div',r.text,card);}}}
 if(types.length>1)for(const type of types){const b=button(type==='all'?'All evidence':type,nav,()=>draw(type));b.dataset.tab=type;}else nav.hidden=true;draw(types.includes(pref.timelineType)?pref.timelineType:'all');
}
// Primary member tabs stay visible; less frequent authorised views use the shared picker.
function fsIntelNavigation(access,perm){
 const primary=[['overview','Overview',true],['activity','Activity',access.activity],['training','Training',access.stats||access.activity]];
 const groups=[['Contribution',[['combat','Combat',access.activity&&perm.includes('reports')],['oc','Crimes & OC',access.activity&&perm.includes('reports')],['resources','Resources',access.activity]]],['Progress and review',[['timeline','Timeline',access.activity||access.stats],['development','Development',access.stats],['today','Today',access.objectives],['cases','Cases',access.cases]]]];
 const allowed=rows=>rows.filter(r=>r[2]).map(r=>r.slice(0,2));
 return {primary:allowed(primary),groups:groups.map(([label,rows])=>[label,allowed(rows)]).filter(g=>g[1].length)};
}
function fsIntelViews(parent,data,me,player,daysRange,sections){
 const own=me.id===player,perm=me.permissions,access={stats:sections.has('stats')&&(own?perm.includes('personal'):perm.includes('stats_all')),activity:sections.has('activity')&&perm.includes('activity_all'),objectives:sections.has('objectives')&&(own?perm.includes('objectives'):perm.includes('review')),cases:sections.has('cases')&&perm.includes('case_management')};
 parent.classList.add('fs-intel-dashboard');
 const nav=fsSubnav(parent,'Member intelligence views','sx-tabs fs-intel-tabs');
 const views={},pref=fsUiMemberPrefs(player),navigation=fsIntelNavigation(access,perm),scrolls=pref.tabScroll??(pref.tabScroll={});
 let displayed=null,tabSerial=0;
 const go=(key,record=true)=>{
  if(!views[key]||displayed===key)return;
  if(record&&displayed)scrolls[displayed]=fsUiScrollValue(panel.scrollTop);
  if(record&&fsUiRoute?.key==='circle_member'&&fsUiRoute.id===player)fsUiRecord({key:'circle_member',id:player,tab:key},false);
  displayed=key;pref.tab=key;for(const [id,view] of Object.entries(views))view.hidden=id!==key;syncPicker(key);
  const serial=++tabSerial;
  if(record)fsUiRestoreScroll(scrolls[key],()=>serial===tabSerial&&parent.isConnected&&fsUiValid()&&!panel.hidden&&!document.hidden&&fsUiRoute?.key==='circle_member'&&fsUiRoute.id===player&&pref.tab===key);
 };
 const syncPicker=fsUiWorkspacePicker(nav,'More member views',navigation.primary,navigation.groups,key=>go(key));
 for(const [key,label] of [...navigation.primary,...navigation.groups.flatMap(g=>g[1])]){
  views[key]=make('section',null,parent,'fs-intel-view');views[key].setAttribute('aria-label',label);
 }
 fsIntelOverview(views.overview,data,daysRange,access,go);fsIntelContributionViews(views,data,daysRange);if(views.timeline)fsUiRenderTimeline(views.timeline,data,access,perm,daysRange,pref);go(views[pref.tab]?pref.tab:'overview',false);return views;
}
