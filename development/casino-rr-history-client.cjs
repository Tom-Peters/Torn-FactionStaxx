'use strict';
// Fixture-only historical read client. No live callers, persistence or polling.
// History consent/generation/grant must be supplied by independent trusted
// admission; settings consent is never sufficient. No financial inference.
const exact=(v,keys)=>v!==null&&typeof v==='object'&&[Object.prototype,null].includes(Object.getPrototypeOf(v))&&Reflect.ownKeys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const count=n=>Number.isSafeInteger(n)&&n>=0;
const time=n=>count(n)&&n>0&&n<=253402300799;
const fail=()=>{throw Error('Invalid RR historical report');};
const queryKeys=['from','to','groupBy','inactivitySeconds'];
function normalizeQuery(q,now){
 if(!exact(q,queryKeys)||!time(q.from)||!time(q.to)||q.from>q.to||q.to-q.from+1>366*86400||q.to>Math.floor(now/1000)||
 !['day','month'].includes(q.groupBy)||!count(q.inactivitySeconds)||q.inactivitySeconds<60||q.inactivitySeconds>86400)fail();
 return Object.freeze({from:q.from,to:q.to,groupBy:q.groupBy,inactivitySeconds:q.inactivitySeconds});
}
function readRrReport(value,owner,generation,query){
 if(!exact(value,['version','owner','generation','query','report'])||value.version!==1||value.owner!==owner||value.generation!==generation||
 !exact(value.query,queryKeys)||!queryKeys.every(k=>value.query[k]===query[k]))fail();
 const r=value.report,c=r?.coverage;
 if(!exact(r,['scope','financialCoverageVerified','coverage','calendar','sessions'])||r.scope!=='rr-settled-outcomes-v1'||r.financialCoverageVerified!==false||
 !exact(c,['from','to','coveredSeconds','totalSeconds','state','gaps'])||c.from!==query.from||c.to!==query.to||
 !Array.isArray(c.gaps)||c.gaps.length>513||!Array.isArray(r.calendar)||r.calendar.length>367||!Array.isArray(r.sessions)||r.sessions.length>2000)fail();
 let last=query.from-2;
 const gaps=c.gaps.map(g=>{
  if(!exact(g,['from','to'])||!time(g.from)||!time(g.to)||g.from<query.from||g.to>query.to||g.to<g.from||g.from<=last+1)fail();
  last=g.to;return Object.freeze({from:g.from,to:g.to});
 });
 const covered=(from,to)=>to-from+1-gaps.reduce((n,g)=>n+Math.max(0,Math.min(to,g.to)-Math.max(from,g.from)+1),0);
 const coverageState=(n,total)=>n===total?'verified':n===0?'missing':'partial';
 const total=query.to-query.from+1,known=covered(query.from,query.to);
 if(c.totalSeconds!==total||c.coveredSeconds!==known||c.state!==coverageState(known,total))fail();
 const counts=v=>count(v.wins)&&count(v.losses)&&count(v.observed)&&v.observed===v.wins+v.losses&&v.observed<=2000;
 let start=query.from,wins=0,losses=0;
 const calendar=r.calendar.map(b=>{
  const date=new Date(start*1000),period=date.toISOString().slice(0,query.groupBy==='day'?10:7);
  let next;if(query.groupBy==='day')next=(Math.floor(start/86400)+1)*86400;
  else{date.setUTCDate(1);date.setUTCHours(0,0,0,0);date.setUTCMonth(date.getUTCMonth()+1);next=date.getTime()/1000;}
  const end=Math.min(query.to,next-1),seconds=end-start+1,n=covered(start,end),state=coverageState(n,seconds);
  if(start>query.to||!exact(b,['period','from','to','coverage','coveredSeconds','totalSeconds','observed','wins','losses','count'])||
   b.period!==period||b.from!==start||b.to!==end||b.totalSeconds!==seconds||b.coveredSeconds!==n||b.coverage!==state||!counts(b)||b.count!==(state==='verified'?b.observed:null))fail();
  start=end+1;wins+=b.wins;losses+=b.losses;return Object.freeze({...b});
 });
 if(start!==query.to+1||wins+losses>2000)fail();
 let prior=0,sw=0,sl=0;
 const sessions=r.sessions.map(s=>{
  if(!exact(s,['first','last','observed','wins','losses','observedSpanSeconds','complete','kind'])||!time(s.first)||!time(s.last)||s.first<query.from||s.last>query.to||s.last<s.first||s.first<prior||
  !counts(s)||s.observed===0||s.observedSpanSeconds!==s.last-s.first||s.kind!=='derived-observation-cluster')fail();
  const left=s.first-query.inactivitySeconds,right=s.last+query.inactivitySeconds;
  const complete=left>=query.from&&right<=query.to&&covered(left,right)===right-left+1;
  if(s.complete!==complete)fail();
  prior=s.last;sw+=s.wins;sl+=s.losses;return Object.freeze({...s});
 });
 if(sw!==wins||sl!==losses)fail();
 return Object.freeze({version:1,owner,generation,query,report:Object.freeze({scope:r.scope,financialCoverageVerified:false,
 coverage:Object.freeze({from:c.from,to:c.to,coveredSeconds:known,totalSeconds:total,state:c.state,gaps:Object.freeze(gaps)}),
 calendar:Object.freeze(calendar),sessions:Object.freeze(sessions)})});
}
function createCasinoRrHistoryClient({readState,request,now=Date.now,elapsedNow=()=>performance.now()}={}){
 if(![readState,request,now,elapsedNow].every(v=>typeof v==='function'))throw Error('Invalid RR history dependencies');
 let closed=false,pending=null;
 const result=(status,record=null)=>Object.freeze({status,record});
 function capture(){
  try{
   const s=readState(),id=s?.identity?.id,t=s?.session,g=s?.casinoGrant,w=now(),e=elapsedNow();
   if(closed||s.casinoEnabled!==true||s.foreground!==true||s.connectionConsent!==true||s.historyConsent!==true||
   !count(id)||id===0||id>9999999999||s.identity.member!==true||s.verified?.id!==id||!Array.isArray(s.verified.permissions)||!s.verified.permissions.includes('personal')||
   t?.id!==id||typeof t.token!=='string'||!/^[a-f0-9]{64}$/.test(t.token)||!count(t.expires)||t.expires<=w||
   g?.owner!==id||g.allowed!==true||!count(g.expiresAt)||g.expiresAt<=w||!count(s.historyGeneration)||s.historyGeneration===0||
   ![s.connectionEpoch,s.admissionEpoch,s.consentEpoch,w].every(count)||!Number.isFinite(e)||e<0)return null;
   return {id,auth:t.token,generation:s.historyGeneration,w,e,key:JSON.stringify([id,t.token,t.expires,g.expiresAt,s.historyGeneration,s.connectionEpoch,s.admissionEpoch,s.consentEpoch])};
  }catch{return null;}
 }
 const live=t=>{const s=capture();return pending===t&&s&&s.key===t.key&&s.w>=t.w&&s.e>=t.e&&s.w-t.w<30000&&s.e-t.e<30000;};
 async function load(input){
  if(pending)return result('BUSY');
  const t=capture();if(!t)return result('UNAVAILABLE');
  let q;try{q=normalizeQuery(input,t.w);}catch{return result('INVALID_QUERY');}
  pending=t;
  try{
   const route='casino-rr-history?from='+q.from+'&to='+q.to+'&groupBy='+q.groupBy+'&inactivitySeconds='+q.inactivitySeconds;
   const value=await request(route,'GET',t.auth,null);
   if(!live(t))return result('STALE');
   return result('READY',readRrReport(value,t.id,t.generation,q));
  }catch(e){if(!live(t))return result('STALE');return result([401,403].includes(e?.status)?'ACCESS_REQUIRED':e?.status===413?'RANGE_TOO_LARGE':[404,503].includes(e?.status)?'UNAVAILABLE':'FAILED');}
  finally{if(pending===t)pending=null;}
 }
 return Object.freeze({load,invalidate(){pending=null;},dispose(){closed=true;pending=null;}});
}
module.exports={createCasinoRrHistoryClient,readRrReport};
