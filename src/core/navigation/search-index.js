function fsUiIndexRows(key,items){
 fsUiSyncOwner();if(!fsUiAllowed(key)||!Array.isArray(items))return;
 fsUiIndexScans.set(key,{at:Date.now(),revision:featureCacheRevision});
 for(const [id,x] of fsUiIndex)if(x.key===key)fsUiIndex.delete(id);
 for(const x of items){if(x.id==null||!x.name)continue;const id=String(x.id);if(id.length>100)continue;fsUiIndex.set(key+':'+id,{key,id,name:String(x.name).slice(0,120),tab:x.tab??null,at:Date.now()});}
 while(fsUiIndex.size>900)fsUiIndex.delete(fsUiIndex.keys().next().value);
}
function fsUiIndexData(k,d){
 if((k==='circle_home'||k==='stats_all'||k==='circle_development')&&fsUiAllowed('circle_member')&&Array.isArray(d?.members))fsUiIndexRows('circle_member',d.members.filter(m=>validId(m.id)).map(m=>({id:m.id,name:m.name})));
 if(k==='competitions'&&Array.isArray(d?.competitions)){
  const manage=d.manage===true&&['inner_circle','leadership'].some(x=>verified.groups?.includes(x))&&['reports','targets'].every(x=>verified.permissions?.includes(x));
  const mine=Array.isArray(d.history)?d.history:[];
  fsUiIndexRows(k,d.competitions.filter(c=>c.status!=='scheduled'&&(c.status!=='finished'||manage||mine.some(h=>h.title===c.title))||c.status==='scheduled'&&manage).map(c=>({id:c.id,name:c.title,tab:c.status==='finished'||c.awaitingResults?'history':c.status==='scheduled'?'queue':'overview'})));
 }
}
