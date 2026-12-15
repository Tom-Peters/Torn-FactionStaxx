'use strict';
// Development-only, passive historical view. No API calls or game controls.
// Caller supplies verified history authority and synchronous change publisher.
// Any authority change retires the entire private view; never auto-remount.
const {readRrReport}=require('./casino-rr-history-client.cjs');
function createRrHistoricalDashboard({make,toolbar,metricCard,setWorkspaceState,authority,now=Date.now}={}){
 if(![make,toolbar,metricCard,setWorkspaceState,authority?.readState,authority?.subscribe,now].every(v=>typeof v==='function'))
  throw Error('Invalid historical dashboard dependencies');
 const views=new WeakMap();
 const counter=n=>Number.isSafeInteger(n)&&n>=0;
 function capture(){
  try{
   const s=authority.readState(),id=s?.identity?.id,t=s?.session,g=s?.casinoGrant,w=now();
   if(s?.casinoEnabled!==true||s.foreground!==true||s.connectionConsent!==true||s.historyConsent!==true||
    !counter(id)||id===0||id>9999999999||s.identity.member!==true||s.verified?.id!==id||
    !Array.isArray(s.verified.permissions)||!s.verified.permissions.includes('personal')||
    t?.id!==id||typeof t.token!=='string'||!/^[a-f0-9]{64}$/.test(t.token)||!counter(t.expires)||t.expires<=w||
    g?.owner!==id||g.allowed!==true||!counter(g.expiresAt)||g.expiresAt<=w||!counter(s.historyGeneration)||s.historyGeneration===0||
    ![s.connectionEpoch,s.admissionEpoch,s.consentEpoch,w].every(counter))return null;
   return {id,generation:s.historyGeneration,key:JSON.stringify([id,t.token,t.expires,g.expiresAt,s.historyGeneration,s.connectionEpoch,s.admissionEpoch,s.consentEpoch])};
  }catch{return null;}
 }
 function mount(host,record,query){
  if(!host||typeof host.appendChild!=='function')throw Error('Invalid historical dashboard host');
  views.get(host)?.dispose();
  const first=capture();if(!first)return Object.freeze({status:'UNAVAILABLE'});
  let data;try{data=readRrReport(record,first.id,first.generation,query);}catch{return Object.freeze({status:'INVALID_REPORT'});}
  // Snapshot every field before rendering; no external reference is retained.
  const r=data.report,c=r.coverage;
  let root=null,stop=null,closed=false;
  const dispose=()=>{
   closed=true;if(root){root.remove();root=null;}
   if(views.get(host)===handle)views.delete(host);
   if(stop){const unsubscribe=stop;stop=null;try{unsubscribe();}catch{stop=unsubscribe;}}
  };
  const handle=Object.freeze({status:'MOUNTED',dispose});
  try{
   const unsubscribe=authority.subscribe(dispose);
   if(typeof unsubscribe!=='function')throw Error('Invalid authority subscription');
   stop=unsubscribe;
   if(closed||capture()?.key!==first.key){dispose();return Object.freeze({status:'STALE'});}
   root=make('section',null,null,'fs-casino-workspace');
   root.setAttribute('aria-label','Private Russian Roulette historical report');
   toolbar(root,'Russian Roulette history',null,{topLevel:true});
   setWorkspaceState(root,'ready');
   const note=make('div',null,root,'fs-empty');note.setAttribute('role','status');
   make('strong',c.state==='verified'?'Verified outcome coverage':c.state==='partial'?'Partial outcome coverage':'Outcome coverage unavailable',note);
   make('p','Settled outcomes only. Missing history is not zero activity. Financial results and actual playing time are not verified.',note,'sx-caption');
   const totals=r.calendar.reduce((a,b)=>({wins:a.wins+b.wins,losses:a.losses+b.losses}),{wins:0,losses:0});
   const metrics=make('div',null,root,'fs-ui-category-grid');
   metricCard(metrics,'Recorded wins',String(totals.wins),{note:'Observed only'});
   metricCard(metrics,'Recorded losses',String(totals.losses),{note:'Observed only'});
   metricCard(metrics,'Outcome coverage',(100*c.coveredSeconds/c.totalSeconds).toFixed(1)+'%',{note:'Requested UTC period'});
   metricCard(metrics,'Financial results','--',{note:'Not verified'});
   make('h3','Historical calendar (UTC)',root,'fs-ui-home-section');
   const table=make('div',null,root,'fs-ui-category-grid');table.setAttribute('role','list');table.setAttribute('aria-label','Historical periods');
   for(const b of r.calendar){
    const tile=make('div',null,table,'sx-card');tile.setAttribute('role','listitem');tile.dataset.coverage=b.coverage;
    make('strong',b.period,tile);
    make('p',b.coverage==='verified'?String(b.count)+' recorded outcomes':String(b.observed)+' observed; total unknown',tile,'sx-caption');
    make('p',b.coverage==='verified'?'Verified':b.coverage==='partial'?'Partial coverage':'Missing coverage',tile,'sx-caption');
   }
   make('h3','Observed session clusters',root,'fs-ui-home-section');
   const list=make('div',null,root,'fs-ui-category-grid');list.setAttribute('role','list');list.setAttribute('aria-label','Observed sessions');
   if(!r.sessions.length)make('p','No observed sessions in this report.',list,'sx-caption');
   for(const s of r.sessions){
    const tile=make('div',null,list,'sx-card');tile.setAttribute('role','listitem');
    make('strong',new Date(s.first*1000).toISOString(),tile);
    make('p',String(s.observed)+' recorded outcomes',tile,'sx-caption');
    make('p',s.complete?'Verified cluster boundaries':'Incomplete cluster boundaries',tile,'sx-caption');
   }
   if(closed||capture()?.key!==first.key){dispose();return Object.freeze({status:'STALE'});}
   host.appendChild(root);views.set(host,handle);return handle;
  }catch{dispose();return Object.freeze({status:'FAILED'});}
 }
 return Object.freeze({mount});
}
module.exports={createRrHistoricalDashboard};
