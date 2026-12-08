'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'FactionStaxx-0.7.0-candidate.js'),'utf8');
function extract(start,end){
 const i=source.indexOf(start),j=source.indexOf(end,i+1);
 assert(i>=0&&j>i,'Missing '+start);
 return source.slice(i,j);
}
const models=extract('function fsScoutingWars(', 'function renderOpponentScouting(')
 +extract('function fsOfficialRows(', 'function fsParseOfficialScore(')
 +extract('function fsFFExternalLink(', 'function fsIntelActivityHeatmap(')
 +extract('function fsFFParseResponse(', 'async function fsFFRequest(');
const load=new Function('const validId=x=>Number.isSafeInteger(x)&&x>0;'+models+';return {fsScoutingWars,fsScoutingRows,fsFFActivityWindow,fsFFActivityModel,fsFFParseResponse,fsFFPremiumLabel};');
const {fsScoutingWars,fsScoutingRows,fsFFActivityWindow,fsFFActivityModel,fsFFParseResponse,fsFFPremiumLabel}=load();
const now=Date.UTC(2026,11,8,12,11),nowSeconds=now/1000;

test('scouting compares the last five completed wars for the current roster',()=>{
 const input=[1,2,6,4,3,5,6,7,8].map(warId=>({warId,end:warId===8?0:warId===7?nowSeconds+1:nowSeconds-100+warId}));
 const wars=fsScoutingWars(input,now);
 assert.deepEqual(wars.map(w=>w.warId),[6,5,4,3,2]);
 const reports=new Map([
  [6,{members:[{id:3201332,score:319.3},{id:2487353,score:428.3},{id:9999,score:9000}]}],
  [5,{members:[{id:3201332,score:279.7},{id:2487353,score:0}]}],
  [3,{members:[{id:3201332,score:null}]}],
  [2,{members:[{id:2487353,score:0}]}]
 ]);
 const roster={3201332:{name:'LittleD29',level:79},2487353:{name:'Shoby',level:40},8888:{name:'New recruit'}};
 const byId=new Map(fsScoutingRows(roster,wars,reports).map(row=>[row.id,row]));
 const shoby=byId.get(2487353),little=byId.get(3201332),newRecruit=byId.get(8888);
 assert.equal(shoby.total,428.3);
 assert.deepEqual(shoby.scores.map(x=>[x.state,x.score]),[['reported',428.3],['reported',0],['unavailable',null],['absent',null],['reported',0]]);
 assert.equal(little.total,599);
 assert.equal(little.known,2);
 assert.equal(little.partial,true);
 assert.equal(newRecruit.total,null);
 assert.equal(fsScoutingRows(roster,wars.slice(0,1),reports).find(row=>row.id===2487353).partial,false);
});

function activityPayload(type,id,range,buckets){
 return {code:0,meta:{subject_type:type,subject_id:id,start:range.start,end:range.end,bucket_seconds:range.bucket,truncated:false},buckets};
}
test('player activity keeps five-minute TCT cells and distinguishes zero, gaps and future time',()=>{
 const range=fsFFActivityWindow('player',now);
 assert.equal(range.start,Date.UTC(2026,11,2)/1000);
 assert.equal(range.end,Date.UTC(2026,11,8,12,10)/1000);
 const id=3201332,at=range.start+22*3600;
 const payload=activityPayload('player',id,range,[{ts:at,activity_score:1},{ts:at+300,activity_score:0},{ts:at+600,activity_score:null},{ts:range.end,activity_score:1}]);
 const model=fsFFActivityModel(payload,'player',id,range);
 assert.equal(model.peak.i,22);
 assert.equal(model.returned,2);
 assert.equal(model.partial,true);
 assert.deepEqual(model.days[0].hours[22].values.slice(0,3),[1,0,null]);
 assert.deepEqual(model.days[6].hours[12].values.slice(0,3),[null,null,'future']);
 assert.deepEqual(model.hours[22],{days:1,sum:1,known:2});
 assert.throws(()=>fsFFActivityModel(payload,'player',2487353,range),/Invalid FFScouter/);
 assert.equal(fsFFActivityModel(activityPayload('player',id,range,[]),'player',id,range).returned,0);
});

test('faction activity keeps observed player counts instead of treating them as sightings for one player',()=>{
 const id=51933,range=fsFFActivityWindow('faction',now),at=range.start+2*3600;
 const payload=activityPayload('faction',id,range,[{ts:at,activity_score:44,active_players:41},{ts:at+86400,activity_score:0,active_players:0},{ts:at+3600,activity_score:9}]);
 const model=fsFFActivityModel(payload,'faction',id,range);
 assert.equal(model.peak.i,2);
 assert.deepEqual(model.days[0].hours[2].values,[41]);
 assert.deepEqual(model.days[1].hours[2].values,[0]);
 assert.equal(model.hours[2].days,1);
 assert.deepEqual(model.days[0].hours[3].values,[null]);
 assert.equal(model.returned,2);
});

test('entitlement status and provider errors do not surface response secrets',()=>{
 assert.equal(fsFFPremiumLabel({is_premium:true,premium_entitlement_source:'faction'},now),'FFScouter Premium via faction');
 assert.equal(fsFFPremiumLabel({is_premium:true,premium_entitlement_source:'both',faction_premium_expires_at:nowSeconds+60},now),'FFScouter Premium via faction');
 assert.equal(fsFFPremiumLabel({is_premium:false,premium_entitlement_source:'faction'},now),'Registered key verified. Premium inactive.');
 assert.throws(()=>fsFFParseResponse({status:429,responseText:JSON.stringify({code:20,error:'Response echoes a credential',retry_after_seconds:12})}),e=>e.message==='FFScouter HTTP 429'&&e.apiCode===20&&e.retryAfter===12);
 assert.throws(()=>fsFFParseResponse({status:503,responseText:'<html>Provider error</html>'}),e=>e.message==='FFScouter HTTP 503');
});

test('Premium lookup requires consent, a current user-owned key and provider entitlement',async()=>{
 const viewerKey='Viewer0000000001',alternateKey='Viewer0000000002';
 let chosen=viewerKey,consent=true,allowed=true,confirmOwner=77,policy=false,premium=true,registered=true,calls=[];
 const access=new Function('deps',`const {identity,validApiKey}=deps;let fsCombatEpoch=1;
 const PDA_KEY='${viewerKey}',fsCombatAllowed=()=>true,fsCombatPref=deps.consent,fsFFKey=deps.key;
 const tornRead=deps.torn,fsFFRequest=deps.ffs;
 ${extract('function fsFFPremiumLabel(', 'function fsFFShowNotice(')}
 return fsFFPremiumAccess;`)({identity:{id:77},validApiKey:x=>/^[A-Za-z0-9]{16}$/.test(x),consent:()=>consent,key:()=>chosen,torn:async(_route,key)=>{calls.push(['torn',key]);return {profile:{id:confirmOwner}};},ffs:async route=>{calls.push(['ffs',new URLSearchParams(route.split('?')[1]).get('key')]);return {is_registered:registered,is_premium:premium,policy_update_required:policy,premium_entitlement_source:'faction',key:chosen};}});
 const live=()=>allowed;
 consent=false;await assert.rejects(access(live),/consent/);assert.deepEqual(calls,[]);
 consent=true;premium=false;await assert.rejects(access(live),/premium/);assert.deepEqual(calls,[['ffs',viewerKey]]);
 premium=true;policy=true;await assert.rejects(access(live),/policy/);
 policy=false;registered=false;await assert.rejects(access(live),/unregistered/);
 registered=true;chosen=alternateKey;confirmOwner=78;calls=[];
 await assert.rejects(access(live),/owner/);assert.deepEqual(calls,[['torn',alternateKey]]);
 confirmOwner=77;calls=[];
 const authorised=await access(live);
 assert.equal(authorised.label,'FFScouter Premium via faction');
 assert.deepEqual(calls,[['torn',alternateKey],['ffs',alternateKey]]);
 assert(authorised.live());allowed=false;assert(!authorised.live());
 assert.equal(await access(live),null);
});
