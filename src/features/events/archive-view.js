function fsUiEventYears(now=Date.now()){
 if(!fsUiAllowed('@event_archive'))return [];
 const prefix='factionstaxx-christmas-sessions-v1:'+verified.id+':',years=new Set(),current=new Date(now).getUTCFullYear();
 try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k?.startsWith(prefix))continue;const m=/^(\d{4}):(sessions|daily)$/.exec(k.slice(prefix.length));if(!m)continue;const year=Number(m[1]);if(year>=2000&&year<current)years.add(year);}}catch{}
 return [...years].sort((a,b)=>b-a);
}
function fsUiIndexEvents(){fsUiIndexRows('@event_archive',fsUiEventYears().map(year=>({id:year,name:'Christmas Town '+year})));}
function fsUiDrawEventArchive(route){
 featureBody.replaceChildren();make('h2','Seasonal event archive',featureBody);
 make('p','Completed years with saved personal Christmas Town journal records on this device. This is not a faction-wide archive.',featureBody,'sx-caption');
 const years=fsUiEventYears();fsUiIndexEvents();
 if(!years.length){fsUiStatus(featureBody,'empty','No saved event history','No earlier seasonal journal records are available on this device.');return;}
 const pick=make('select',null,featureBody);pick.setAttribute('aria-label','Archived event year');
 for(const year of years){const o=make('option','Christmas Town '+year,pick);o.value=String(year);}
 pick.value=String(years.includes(Number(route.id))?Number(route.id):years[0]);
 pick.onchange=()=>void fsUiGo({key:'@event_archive',id:pick.value});
 const year=Number(pick.value),keys=fsChristmasBackupKeys(verified.id,year),read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k)||'null')??f}catch{return f}};
 const summary=fsCtSeasonReview(read(keys.sessions,[]),read(keys.daily,{}),year),j=summary.sessions;
 const grid=make('div',null,featureBody,'sx-grid fs-ui-evidence-grid');grid.setAttribute('role','group');grid.setAttribute('aria-label','Seasonal archive summary');
 for(const [label,value] of [['Recorded days',summary.recordedDays],['Session days',summary.sessionDays],['Recorded playtime',j.minutes+' min'],['Presents',j.presents],['Chests',j.chests],['Estimated loot',j.valued?'$'+fmt(j.value):'Unknown']])featureCard(grid,label,String(value));
 make('p','Only saved records are included. Missing days are not treated as failures.',featureBody,'sx-caption');
 if(fsUiAllowed('seasonal'))button('Current Christmas Town',featureBody,()=>void fsUiGo({key:'seasonal'}));
 if(fsUiAllowed('competitions'))button('Related competitions',featureBody,()=>void fsUiGo({key:'competitions',tab:'history'}));
}
