'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','FactionStaxx.user.js'),'utf8');
const code=src.slice(src.indexOf('function fsReferenceData('),src.indexOf('const fsGymCatalogKey='));
const now=1797208000000,session={token:'fixture',expires:now+60000},verified={permissions:['personal','war']};
const {fsReferenceData:select,fsReadPublicReference:read}=new Function('session','verified','Date','v3',code+'return {fsReferenceData,fsReadPublicReference}')(session,verified,{now:()=>now},null);
const data={gyms:{gyms:[{id:1,name:'Gym',energy_cost:5}]},education:{education:{1:{name:'Intravenous Therapy'}}},bloodlogtypes:{logtypes:{2:{title:'Blood bag fill'}}},rankedwartemplates:{rankedwartemplates:{modes:[{name:'Mode',description:'Rule'}],rules:[]}}};
const response=(kind,at=now-1000)=>({version:1,kind,status:'fresh',observedAt:at,data:data[kind]});
test('all four shared references retain provider observation age and reject stale or malformed payloads',()=>{
 for(const kind of Object.keys(data)){
  assert.deepEqual(select(kind,response(kind),now),{body:data[kind],observedAt:now-1000});
  assert.equal(select(kind,response(kind,now-86400000),now),null);
  assert.equal(select(kind,response(kind,now+1),now),null);
  assert.equal(select(kind,{...response(kind),data:{}},now),null);
 }
 assert.equal(select('education',response('gyms'),now),null);
});
test('usable references avoid direct requests; older backend and stale data use existing fallback',async()=>{
 let calls=0;
 const fallback=async()=>{calls++;return data.gyms;};
 const first=await read('gyms',fallback,()=>true,async(route,method,auth)=>{assert.equal(route,'reference-data?kind=gyms');assert.equal(auth,'fixture');return response('gyms');});
 assert.equal(first.observedAt,now-1000);assert.equal(calls,0);
 await read('gyms',fallback,()=>true,async()=>{throw Object.assign(Error('disabled'),{status:503});});
 await read('gyms',fallback,()=>true,async()=>response('gyms',now-86400000));assert.equal(calls,2);
 await assert.rejects(read('gyms',fallback,()=>true,async()=>{throw Object.assign(Error('denied'),{status:403});}),/denied/);
 let live=true;await assert.rejects(read('gyms',fallback,()=>live,async()=>{live=false;return response('gyms');}),/access changed/);assert.equal(calls,2);
});
test('personal education, active gym and personal logs retain their direct evidence paths',()=>{
 assert.ok(src.includes("tornRead('gym')"));
 assert.ok(src.includes("https://api.torn.com/user/?selections=education"));
 assert.ok(src.includes("https://api.torn.com/user/?selections=log&log="));
 for(const kind of Object.keys(data))assert.ok(src.includes("fsReadPublicReference('"+kind+"'"));
 assert.doesNotThrow(()=>new Function(src));
});

test('war-only medical profile access retains direct public lookup without requesting a denied shared route',async()=>{
 const previous=verified.permissions;verified.permissions=['war'];let calls=0;
 try{
  for(const kind of ['education','bloodlogtypes']){
   const r=await read(kind,async()=>{calls++;return data[kind];},()=>true,async()=>{assert.fail('shared personal reference must not be requested');});
   assert.deepEqual(r.body,data[kind]);
  }
  await assert.rejects(read('gyms',async()=>{assert.fail('gym access denied');},()=>true),/access changed/);
  assert.equal(calls,2);
  const r=await read('rankedwartemplates',async()=>{assert.fail('shared war reference available');},()=>true,async()=>response('rankedwartemplates'));
  assert.deepEqual(r.body,data.rankedwartemplates);
 }finally{verified.permissions=previous;}
});

test('only the four exact reference GET kinds have a bounded scoped cache',()=>{
 const start=src.indexOf('function fsDashboardReadTTL('),end=src.indexOf('function fsWorkerReadKey(',start);
 const ttl=new Function(src.slice(start,end)+';return fsDashboardReadTTL')();
 for(const kind of Object.keys(data))assert.equal(ttl('reference-data?kind='+kind),60000);
 for(const route of ['reference-data','reference-data?kind=unknown','reference-data?kind=gyms&kind=education','reference-data?kind=gyms&withAccess=1','reference-data?kind=gyms&extra=1'])assert.equal(ttl(route),0);
});
