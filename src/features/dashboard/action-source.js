function fsUiActionRemember(key,d){
 if(!fsUiActionSourceAllowed(key)||!['circle_development','competitions','circle_oc','case_management','discord-personal'].includes(key))return;
 const at=Date.now(),model=fsUiActionModel(key,d,at,key==='competitions'&&fsUiCanManageCompetitions(d));
 fsUiActionCache.set(key,{owner:fsUiOwner,at,model});
}
function fsUiActionValue(source,id,now=Date.now()){
 const row=fsUiActionCache.get(source);
 if(!row||row.owner!==fsUiOwner||now-row.at>60000)return null;
 return row.model[id]||null;
}
async function fsUiReadActionSource(key,force=false){
 if(!fsUiActionSourceAllowed(key))return;
 const auth=session.token,owner=fsUiOwner,existing=fsUiActionCache.get(key);
 if(!force&&existing?.owner===owner&&Date.now()-existing.at<=60000)return;
 if(fsUiActionPending.has(key))return fsUiActionPending.get(key);
 const task=(async()=>{const route=key==='discord-personal'?null:featureRoute(key),c=route&&!force&&readFeatureCache(key,route,auth),r=key==='discord-personal'?{me:verified,data:await v3('discord-personal','GET',auth)}:c?{me:verified,data:c.data}:await fetchFeatureCached(key,route,auth);
 if(!fsUiValid()||fsUiOwner!==owner||session?.token!==auth||!fsUiActionSourceAllowed(key)||accessSignature(r.me)!==accessSignature(verified))return;
 fsUiActionRemember(key,r.data);})();
 fsUiActionPending.set(key,task);
 try{await task}finally{if(fsUiActionPending.get(key)===task)fsUiActionPending.delete(key);}
}
