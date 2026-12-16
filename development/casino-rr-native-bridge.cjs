'use strict';
// Native bridge: one controller for the lifetime of the installed page. The
// server remains the consent/compliance authority; no cached grant is imported.
const {createRrPilotController}=require('./casino-rr-pilot-controller.cjs');
const {createRrPilotView}=require('./casino-rr-pilot-view.cjs');
function createNativeRrPilot({readState,readKey,workerHttp,baseUrl,make,toolbar,metricCard,setWorkspaceState,
 now=Date.now,elapsedNow=()=>performance.now(),scheduleExpiry,cancelExpiry,isManualEvent=e=>e?.isTrusted===true}={}){
 if(![readState,readKey,workerHttp,make,toolbar,metricCard,setWorkspaceState,now,elapsedNow,scheduleExpiry,cancelExpiry,isManualEvent].every(f=>typeof f==='function')||
 typeof baseUrl!=='string'||!/^https:\/\/[^/?#]+\/v3\/faction\/$/.test(baseUrl))throw Error('Invalid native Casino dependencies');
 const listeners=new Set();let scope=null,revision=0,timer=null,view=null,retiring=false;
 const count=n=>Number.isSafeInteger(n)&&n>=0;
 const keys=(v,expected)=>v&&typeof v==='object'&&Object.keys(v).length===expected.length&&expected.every(k=>Object.hasOwn(v,k));
 const deny=()=>Object.assign(Error('Private Casino access unavailable'),{status:403});
 function current(){
  try{
   const s=readState(),id=s?.identity?.id,t=s?.session,w=now();
   if(!count(id)||id===0||id>9999999999||s.approvedOwner!==id||s.identity.member!==true||s.verified?.id!==id||
    s.connectionConsent!==true||s.foreground!==true||t?.id!==id||!/^[a-f0-9]{64}$/.test(t.token||'')||
    !count(t.expires)||!count(w)||t.expires<=w||!count(s.connectionEpoch))return null;
   const normal=s.casinoEnabled===true&&s.verified.permissions?.includes('personal')===true,privacy=s.privacyTransportEnabled===true;
   if(!normal&&!privacy)return null;
   const key=JSON.stringify([id,t.token,t.expires,s.connectionEpoch,normal,privacy,s.context]);
   return {key,normal,privacy,wall:w,state:{identity:{id,member:true},verified:{id,permissions:normal?['personal']:[]},
    session:{id,token:t.token,expires:t.expires},foreground:true,connectionConsent:true,casinoEnabled:normal,privacyTransportEnabled:privacy,
    connectionEpoch:s.connectionEpoch,admissionEpoch:revision,consentEpoch:revision}};
  }catch{return null;}
 }
 function transition(){
  if(retiring)return;retiring=true;scope=null;revision++;
  try{
   if(timer!==null){cancelExpiry(timer);timer=null;}
   for(const fn of [...listeners])try{fn();}catch{}
   view?.close();
  }finally{retiring=false;}
 }
 function live(){
  const c=current();
  if(!scope||!c||c.key!==scope.key||c.wall<scope.wall){if(scope)transition();return null;}
  scope.wall=c.wall;return c;
 }
 const authority={readState:()=>live()?.state||{},subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn);}};
 function range(from,to,max){return count(from)&&from>0&&count(to)&&to>=from&&to<=253402300799&&to<=Math.floor(now()/1000)&&to-from+1<=max*86400;}
 async function dispatch(route,method,headers,body,privacy=false){
  const c=live(),ticket=scope;
  if(!c||!(privacy?c.privacy:c.normal)||headers.Authorization!=='Bearer '+c.state.session.token)throw deny();
  let res;
  try{res=await workerHttp(baseUrl+route,method,headers,body);}catch{throw Object.assign(Error('Private Casino service unavailable'),{status:503});}
  if(!live()||scope!==ticket)throw deny();
  if(res?.status===401||res?.status===403){transition();throw deny();}
  return res;
 }
 async function request(route,method,auth,body){
  const c=live();if(!c||auth!==c.state.session.token)throw deny();
  const privacy=route==='casino-history-withdrawal';
  const m=typeof route==='string'&&/^casino-rr-history\?from=([1-9][0-9]{0,11})&to=([1-9][0-9]{0,11})&groupBy=(day|month)&inactivitySeconds=([1-9][0-9]{0,4})$/.exec(route);
  const allowed=privacy?method==='PUT'&&keys(body,['version','enabled'])&&body.version===1&&body.enabled===false:
   route==='casino-history-consent'?(method==='GET'&&body===null)||(method==='PUT'&&keys(body,['version','expectedGeneration','enabled'])&&body.version===1&&body.enabled===true&&count(body.expectedGeneration)):
   m&&m[0]===route&&method==='GET'&&body===null&&range(Number(m[1]),Number(m[2]),366)&&Number(m[4])>=60&&Number(m[4])<=86400;
  if(!allowed)throw deny();
  const res=await dispatch(route,method,{Authorization:'Bearer '+auth,Accept:'application/json',...(body?{'Content-Type':'application/json'}:{})},body?JSON.stringify(body):undefined,privacy);
  if(res?.ok!==true)throw Object.assign(Error('Private Casino service unavailable'),{status:[400,404,405,409,413,429,503].includes(res?.status)?res.status:503});
  return res.data;
 }
 function ownKey(){const c=live();if(!c?.normal)return null;const k=readKey();return typeof k==='string'&&/^[A-Za-z0-9]{16}$/.test(k)?k:null;}
 async function send(route,method,headers,body){
  const c=live(),k=ownKey();let input;
  try{input=JSON.parse(body);}catch{throw deny();}
  if(!c?.normal||!k||route!=='casino-rr-import'||method!=='PUT'||!keys(headers,['Authorization','X-CoreStaxx-Casino-Key','Accept','Content-Type'])||
   headers.Authorization!=='Bearer '+c.state.session.token||headers['X-CoreStaxx-Casino-Key']!=='ApiKey '+k||headers.Accept!=='application/json'||headers['Content-Type']!=='application/json'||
   !keys(input,['version','confirmed','from','to'])||input.version!==1||input.confirmed!==true||!range(input.from,input.to,31))throw deny();
  return dispatch(route,method,headers,JSON.stringify(input));
 }
 const controller=createRrPilotController({enabled:true,privacyEnabled:true,authority,request,send,readKey:ownKey,make,toolbar,metricCard,setWorkspaceState,now,elapsedNow,scheduleExpiry,cancelExpiry});
 view=createRrPilotView({controller,authority,make,toolbar,now,scheduleExpiry,cancelExpiry,isManualEvent});
 function mount(host){
  transition();const c=current();if(!c)return {status:'UNAVAILABLE'};
  scope={key:c.key,wall:c.wall};
  try{
   timer=scheduleExpiry(transition,Math.min(2147483647,c.state.session.expires-now()));
   if(timer===null||timer===undefined)throw deny();
   const result=view.mount(host);if(result.status!=='MOUNTED')transition();return result;
  }catch{transition();return {status:'UNAVAILABLE'};}
 }
 return Object.freeze({mount,transition,available:()=>!!current()});
}
module.exports={createNativeRrPilot};
