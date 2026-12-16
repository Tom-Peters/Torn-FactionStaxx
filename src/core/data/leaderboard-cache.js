const PAGE_CACHE_MS=30000,fsDashboardLocalSlot='factionstaxx-dashboard-cache-v1';
// Persistent storage is restricted to objective leaderboard snapshots (no
// underlying stats, private resources, tokens, or management payloads).
function fsDashboardLocalClear(){fsCacheStorage.set(fsDashboardLocalSlot,null);}
function fsDashboardLocalScope(){return verified?.id===identity?.id&&session?.expires>Date.now()&&allowedFeature('leaderboard')?JSON.stringify([identity.id,faction,accessSignature(verified)]):'';}
function fsDashboardLocalLoad(k,route,auth,now=Date.now()){
 if(k!=='leaderboard'||session?.token!==auth)return null;
 const scope=fsDashboardLocalScope();if(!scope)return null;
 try{const saved=fsCacheStorage.get(fsDashboardLocalSlot),entry=saved?.entries?.[route];if(saved.scope!==scope||!entry||!Number.isFinite(entry.at)||entry.at>now||now-entry.at>=PAGE_CACHE_MS||Math.floor(now/86400000)!==Math.floor(entry.at/86400000)||entry.data?.kind!=='objective-completion'||!Array.isArray(entry.data.rows))return null;return {...entry,auth,signature:accessSignature(verified)};}catch{return null;}
}
function fsDashboardLocalSave(k,route,result,now=Date.now()){
 if(k!=='leaderboard'||result?.kind!=='objective-completion'||!Array.isArray(result.rows))return;
 const scope=fsDashboardLocalScope();if(!scope)return;
 try{const saved=fsCacheStorage.get(fsDashboardLocalSlot),entries=saved?.scope===scope?{...saved.entries}:{};entries[route]={at:now,data:result};const next={scope,entries};if(JSON.stringify(next).length<=100000)fsCacheStorage.set(fsDashboardLocalSlot,next);}catch{}
}
