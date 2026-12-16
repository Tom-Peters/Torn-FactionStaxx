const briefingButton=button('Daily briefing available',panel,()=>{open(true);void selectFeature('reports')},'sx-primary');
const developmentNotice=button('Development alerts',panel,()=>{open(true);void selectFeature('manage_faction')},'sx-primary');developmentNotice.hidden=true;developmentNotice.style.cssText='width:100%;margin:6px 0';developmentNotice.setAttribute('aria-live','polite');
let developmentAlertAt=0,developmentAlertCount=0,developmentAlertPlayer=null,developmentAlertBusy=false;
function developmentAlertAllowed(){return !!(identity?.member&&session?.expires>Date.now()&&verified?.groups?.includes('leadership')&&['manage_faction','stats_all','activity_all','reports','review','targets','orders'].every(p=>verified?.permissions?.includes(p)))}
async function refreshDevelopmentAlerts(){
 if(!developmentAlertAllowed()||document.hidden||developmentAlertBusy)return;
 const player=identity.id,auth=session.token,epoch=connectionEpoch;
 if(developmentAlertPlayer===player&&Date.now()-developmentAlertAt<15*60000)return;
 developmentAlertBusy=true;developmentAlertPlayer=player;developmentAlertAt=Date.now();
 try{const result=await v3('admin?view=attention','GET',auth);if(epoch!==connectionEpoch||session?.token!==auth||!developmentAlertAllowed())return;developmentAlertCount=Array.isArray(result?.attention)?result.attention.length:Array.isArray(result?.alerts)?new Set(result.alerts.map(a=>a.id)).size:0;updateBriefingNotice()}
 catch{if(epoch===connectionEpoch&&session?.token===auth){developmentAlertCount=0;updateBriefingNotice()}}
 finally{developmentAlertBusy=false}
}
briefingButton.hidden=true;briefingButton.style.cssText='width:100%;margin:8px 0';briefingButton.setAttribute('aria-live','polite');
