const fsCacheSettings=make('section',null,identityBox,'fs-settings-section');
make('h3','Cache manager',fsCacheSettings);
make('p','Native storage is preferred. Only historical display snapshots are saved; access and live readiness are always verified separately.',fsCacheSettings,'sx-caption');
const fsCacheStatus=make('p','Checking storage...',fsCacheSettings,'sx-caption');
const fsCacheTraffic=make('div',null,fsCacheSettings,'sx-card');
async function fsCacheManagerPaint(){
 fsPaintApiMetrics(fsCacheTraffic);
 const d=await fsCacheStorage.info(),reads=d.hits+d.misses;
 fsCacheStatus.textContent=d.mode+' | '+Math.ceil(d.bytes/1024)+' KB cached | '+d.entries+' datasets | '+(reads?Math.round(100*d.hits/reads)+'% local hit rate':'No reads yet')+' | '+d.writes+' saved'+(d.pending?' | '+d.pending+' pending':'')+(d.usage&&Number.isFinite(d.usage.used)&&Number.isFinite(d.usage.quota)?' | '+Math.ceil(d.usage.used/1024)+' / '+Math.ceil(d.usage.quota/1024)+' KB script storage':'')+(d.error?' | '+d.error:'');
}
const fsCacheControls=make('div',null,fsCacheSettings,'sx-tabs');
button('Refresh cache status',fsCacheControls,()=>void fsCacheManagerPaint());
button('Clear display cache',fsCacheControls,()=>{fsClearWarDisplay();clearPageCache();void fsCacheStorage.flush().then(fsCacheManagerPaint);},'fs-settings-caution');

const fsAccessDiagnostic=make('p','',fsCacheSettings,'sx-caption');fsAccessDiagnostic.setAttribute('role','status');
const fsAccessDiagnosticButton=button('Check feature access',fsCacheControls,async()=>{
 if(fsAccessDiagnosticButton.disabled)return;
 fsAccessDiagnosticButton.disabled=true;fsAccessDiagnostic.textContent='Checking verified feature access...';
 try{fsAccessDiagnostic.textContent=await fsAttackCheckSupport();}finally{fsAccessDiagnosticButton.disabled=false;}
});

const fsDeveloperAccessStatus=make('p','',fsCacheSettings,'sx-caption');fsDeveloperAccessStatus.setAttribute('role','status');
const fsDeveloperAccessButton=make('button','Check developer access',fsCacheControls);fsDeveloperAccessButton.type='button';fsDeveloperAccessButton.hidden=true;fsDeveloperAccessButton.addEventListener('click',fsDeveloperCheckAccess);
